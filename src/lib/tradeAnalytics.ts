import {
  endOfWeek,
  format,
  getYear,
  parseISO,
  startOfMonth,
  startOfWeek,
} from 'date-fns'
import type { TradeJournalEntry } from '../types'

interface MetricCard {
  label: string
  value: string
}

function normalizeAmount(amount: number) {
  return Number.isFinite(amount) ? amount : 0
}

function normalizeCapital(value: number | undefined) {
  return Number.isFinite(value) ? Number(value) : 0
}

function tradeDate(entry: TradeJournalEntry) {
  return parseISO(`${entry.date}T${entry.entryTime || entry.exitTime || '00:00'}`)
}

export function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(value)
}

function getCapitalSnapshot(entries: TradeJournalEntry[]) {
  const sortedEntries = [...entries].sort(
    (left, right) => tradeDate(left).getTime() - tradeDate(right).getTime(),
  )
  const totalPnl = entries.reduce((sum, entry) => sum + normalizeAmount(entry.amount), 0)
  const firstEntryWithInitialCapital = sortedEntries.find(
    (entry) => normalizeCapital(entry.initialCapital) > 0,
  )
  const initialCapital = normalizeCapital(firstEntryWithInitialCapital?.initialCapital)
  const resolvedInitialCapital = initialCapital
  const capitalGain = totalPnl
  const capitalGainPercent = resolvedInitialCapital
    ? (totalPnl / resolvedInitialCapital) * 100
    : 0

  return {
    capitalGain,
    capitalGainPercent,
    currentCapital: resolvedInitialCapital + totalPnl,
    initialCapital: resolvedInitialCapital,
  }
}

export function buildOverviewMetrics(entries: TradeJournalEntry[]): MetricCard[] {
  const wins = entries.filter((entry) => entry.outcome === 'Win')
  const losses = entries.filter((entry) => entry.outcome === 'Lose')
  const grossProfit = wins.reduce(
    (sum, entry) => sum + Math.max(normalizeAmount(entry.amount), 0),
    0,
  )
  const grossLoss = losses.reduce((sum, entry) => {
    const amount = normalizeAmount(entry.amount)
    return sum + Math.abs(amount < 0 ? amount : amount)
  }, 0)
  const totalPnl = entries.reduce((sum, entry) => sum + normalizeAmount(entry.amount), 0)
  const capitalSnapshot = getCapitalSnapshot(entries)
  const winRate = entries.length ? (wins.length / entries.length) * 100 : 0
  const returns = capitalSnapshot.initialCapital
    ? (totalPnl / capitalSnapshot.initialCapital) * 100
    : 0
  const profitFactor = grossLoss ? grossProfit / grossLoss : grossProfit ? grossProfit : 0

  return [
    { label: 'Win Rate', value: `${winRate.toFixed(1)}%` },
    { label: 'Current Capital', value: formatCurrency(capitalSnapshot.currentCapital) },
    { label: 'Total PnL', value: formatCurrency(totalPnl) },
    { label: 'Returns', value: `${returns.toFixed(1)}%` },
    {
      label: 'Capital Gain',
      value: `${formatCurrency(capitalSnapshot.capitalGain)} (${capitalSnapshot.capitalGainPercent.toFixed(1)}%)`,
    },
    { label: 'Profit Factor', value: profitFactor.toFixed(2) },
  ]
}

function aggregate(
  entries: TradeJournalEntry[],
  labelBuilder: (entry: TradeJournalEntry) => string,
) {
  const map = new Map<string, number>()

  entries.forEach((entry) => {
    const label = labelBuilder(entry)
    map.set(label, (map.get(label) ?? 0) + normalizeAmount(entry.amount))
  })

  return {
    labels: Array.from(map.keys()),
    values: Array.from(map.values()),
  }
}

function buildDailyComparison(entries: TradeJournalEntry[]) {
  const weekdayOrder = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const byDay = new Map(
    weekdayOrder.map((day) => [
      day,
      {
        gains: 0,
        losses: 0,
      },
    ]),
  )

  entries.forEach((entry) => {
    const day = format(tradeDate(entry), 'EEE')
    const amount = normalizeAmount(entry.amount)
    const current = byDay.get(day)

    if (!current) {
      return
    }

    if (amount >= 0) {
      current.gains += amount
      return
    }

    current.losses += Math.abs(amount)
  })

  const tradedDays = weekdayOrder.filter((day) => {
    const current = byDay.get(day)
    return current ? current.gains > 0 || current.losses > 0 : false
  })

  return {
    labels: tradedDays,
    gainValues: tradedDays.map((day) => byDay.get(day)?.gains ?? 0),
    lossValues: tradedDays.map((day) => byDay.get(day)?.losses ?? 0),
    values: tradedDays.map((day) => {
      const current = byDay.get(day)
      return (current?.gains ?? 0) - (current?.losses ?? 0)
    }),
  }
}

export function buildDashboardDatasets(entries: TradeJournalEntry[]) {
  const chronologicallySorted = [...entries].sort(
    (left, right) => tradeDate(left).getTime() - tradeDate(right).getTime(),
  )

  let runningCapital = getCapitalSnapshot(chronologicallySorted).initialCapital
  const accountGrowth = {
    labels: chronologicallySorted.map((entry) => format(tradeDate(entry), 'MMM d')),
    values: chronologicallySorted.map((entry) => {
      const currentCapital = normalizeCapital(entry.currentCapital)

      if (currentCapital) {
        runningCapital = currentCapital
        return runningCapital
      }

      runningCapital += normalizeAmount(entry.amount)
      return runningCapital
    }),
  }

  const byAsset = aggregate(entries, (entry) => entry.asset || 'Unknown')
  const dailyPerformance = buildDailyComparison(entries)
  const byWeek = aggregate(entries, (entry) => {
    const start = startOfWeek(tradeDate(entry))
    const end = endOfWeek(tradeDate(entry))
    return `${format(start, 'MMM d')} - ${format(end, 'MMM d')}`
  })
  const byMonth = aggregate(entries, (entry) =>
    format(startOfMonth(tradeDate(entry)), 'MMM yyyy'),
  )
  const byYear = aggregate(entries, (entry) => String(getYear(tradeDate(entry))))
  const byModel = aggregate(entries, (entry) => entry.entryModel || 'Unassigned')
  const bySession = aggregate(entries, (entry) => entry.session || 'Unknown')
  const byStrategyWins = new Map<string, { total: number; wins: number }>()

  entries.forEach((entry) => {
    const key = entry.entryModel || 'Unassigned'
    const current = byStrategyWins.get(key) ?? { total: 0, wins: 0 }
    current.total += 1
    if (entry.outcome === 'Win') {
      current.wins += 1
    }
    byStrategyWins.set(key, current)
  })

  const winRateByStrategy = {
    labels: Array.from(byStrategyWins.keys()),
    values: Array.from(byStrategyWins.values()).map((item) =>
      item.total ? Number(((item.wins / item.total) * 100).toFixed(1)) : 0,
    ),
  }

  return {
    accountGrowth,
    tradesBySymbol: byAsset,
    assetPerformance: byAsset,
    dailyPerformance,
    weeklyPerformance: byWeek,
    monthlyPerformance: byMonth,
    yearlyPerformance: byYear,
    modelPerformance: byModel,
    pairwiseAnalysis: byAsset,
    sessionAnalysis: bySession,
    winRateByStrategy,
  }
}

export function buildCalendarMap(entries: TradeJournalEntry[]) {
  return entries.reduce<Record<string, number>>((accumulator, entry) => {
    accumulator[entry.date] = (accumulator[entry.date] ?? 0) + normalizeAmount(entry.amount)
    return accumulator
  }, {})
}

export function buildCapitalSummary(entries: TradeJournalEntry[]) {
  return getCapitalSnapshot(entries)
}
