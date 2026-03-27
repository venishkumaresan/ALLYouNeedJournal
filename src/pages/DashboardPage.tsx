import { useMemo, useState } from 'react'
import { Grid, Stack, Typography } from '@mui/material'
import type { ChartOptions } from 'chart.js'
import { format } from 'date-fns'
import {
  buildDashboardDatasets,
  buildOverviewMetrics,
} from '../lib/tradeAnalytics'
import { AccountGrowthChart } from '../components/AccountGrowthChart'
import { ChartWidget } from '../components/ChartWidget'
import { StatCard } from '../components/StatCard'
import { TradingPerformanceGroupedBar } from '../components/TradingPerformanceGroupedBar'
import { useAppSelector } from '../store/hooks'
import type { TradeJournalEntry, WidgetConfig } from '../types'

const initialWidgets: WidgetConfig[] = [
  { id: 'accountGrowth', label: 'Account Growth', enabled: true },
  { id: 'tradesBySymbol', label: 'Trades by Symbol', enabled: true },
  { id: 'assetPerformance', label: 'Asset Performance', enabled: true },
  { id: 'dailyPerformance', label: 'Daily Performance', enabled: true },
  { id: 'weeklyPerformance', label: 'Weekly Performance', enabled: true },
  { id: 'monthlyPerformance', label: 'Monthly Performance', enabled: true },
  { id: 'yearlyPerformance', label: 'Yearly Performance', enabled: true },
  { id: 'modelPerformance', label: 'Model Performance', enabled: true },
  { id: 'pairwiseAnalysis', label: 'Pair-wise Analysis', enabled: true },
  { id: 'sessionAnalysis', label: 'Session Analysis', enabled: true },
  { id: 'winRateByStrategy', label: 'Win Rate by Strategy', enabled: true },
]

const positiveFill = 'rgba(31, 143, 95, 0.75)'
const positiveStroke = '#1F8F5F'
const negativeFill = 'rgba(214, 69, 69, 0.75)'
const negativeStroke = '#D64545'
const neutralPalette = [
  '#1F8F5F',
  '#8FD5B7',
  '#7AA6C2',
  '#B8C9D6',
  '#E3B86C',
  '#D97D54',
]

const weeklyChartOptions: ChartOptions<'bar'> = {
  responsive: true,
  maintainAspectRatio: false,
  scales: {
    x: {
      grid: {
        color: '#E4E7EC',
      },
      ticks: {
        autoSkip: false,
        color: '#9BA3AF',
        maxRotation: 45,
        minRotation: 45,
      },
    },
    y: {
      grid: {
        color: '#E4E7EC',
      },
      ticks: {
        color: '#9BA3AF',
      },
    },
  },
}

function buildSeriesColors(values: number[]) {
  return values.map((value) => (value >= 0 ? positiveFill : negativeFill))
}

function buildSeriesBorders(values: number[]) {
  return values.map((value) => (value >= 0 ? positiveStroke : negativeStroke))
}

function cyclePalette(length: number) {
  return Array.from({ length }, (_, index) => neutralPalette[index % neutralPalette.length])
}

function makeDataset(
  label: string,
  labels: string[],
  values: number[],
  chartType: WidgetConfig['id'] | 'line' | 'bar' | 'doughnut' | 'polarArea',
) {
  const categoricalChart = chartType === 'doughnut' || chartType === 'polarArea'
  const singleTonePositive = values.every((value) => value >= 0)
  const singleToneNegative = values.every((value) => value < 0)
  const backgroundColor = categoricalChart
    ? cyclePalette(values.length)
    : singleTonePositive
      ? positiveFill
      : singleToneNegative
        ? negativeFill
        : buildSeriesColors(values)
  const borderColor = categoricalChart
    ? cyclePalette(values.length)
    : singleTonePositive
      ? positiveStroke
      : singleToneNegative
        ? negativeStroke
        : buildSeriesBorders(values)

  return {
    labels,
    datasets: [
      {
        label,
        data: values,
        backgroundColor,
        borderColor,
        pointBackgroundColor: positiveStroke,
        pointBorderColor: '#FFFFFF',
        fill: chartType === 'line',
        tension: 0.35,
      },
    ],
  }
}

export function DashboardPage({ trades }: { trades: TradeJournalEntry[] }) {
  const isGuestUser = useAppSelector((state) => state.auth.user?.accountType === 'guest')
  const datasets = useMemo(() => buildDashboardDatasets(trades), [trades])
  const metrics = useMemo(() => buildOverviewMetrics(trades), [trades])
  const accountGrowthSeries = useMemo(() => {
    const chronologicallySorted = [...trades].sort((left, right) => {
      const leftTime = new Date(
        `${left.date}T${left.entryTime || left.exitTime || '00:00'}`,
      ).getTime()
      const rightTime = new Date(
        `${right.date}T${right.entryTime || right.exitTime || '00:00'}`,
      ).getTime()

      return leftTime - rightTime
    })

    const initialBalance =
      chronologicallySorted.find((entry) => Number.isFinite(entry.initialCapital) && entry.initialCapital > 0)
        ?.initialCapital ?? 0

    return chronologicallySorted.reduce((acc, entry) => {
      const amount = Number.isFinite(entry.amount) ? entry.amount : 0
      const previousBalance = acc.length > 0 ? acc[acc.length - 1].balance : initialBalance
      const runningBalance = previousBalance + amount
      const equity =
        Number.isFinite(entry.currentCapital) && entry.currentCapital > 0
          ? entry.currentCapital
          : runningBalance

      acc.push({
        time: format(
          new Date(`${entry.date}T${entry.entryTime || entry.exitTime || '00:00'}`),
          'yyyy-MM-dd HH:mm',
        ),
        balance: Number(runningBalance.toFixed(2)),
        equity: Number(equity.toFixed(2)),
      })

      return acc
    }, [] as { time: string; balance: number; equity: number }[])

  }, [trades])
  const [widgets, setWidgets] = useState(initialWidgets)

  const toggleWidget = (id: string) => {
    setWidgets((current) =>
      current.map((widget) =>
        widget.id === id ? { ...widget, enabled: !widget.enabled } : widget,
      ),
    )
  }

  const widgetState = Object.fromEntries(
    widgets.map((widget) => [widget.id, widget.enabled]),
  ) as Record<string, boolean>

  return (
    <Stack spacing={4}>
      <Stack spacing={1}>
        <Typography variant="h4">Analytics Dashboard</Typography>
      </Stack>

      <Grid container spacing={2}>
        {metrics.map((metric) => (
          <Grid key={metric.label} size={{ xs: 12, sm: 6, lg: 3 }}>
            <StatCard label={metric.label} value={metric.value} />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, xl: 12 }}>
          <AccountGrowthChart
            data={accountGrowthSeries}
            enabled={widgetState.accountGrowth}
            onToggle={() => toggleWidget('accountGrowth')}
          />
        </Grid>
        <Grid size={{ xs: 12, xl: 6 }}>
          <ChartWidget
            chartType="doughnut"
            data={makeDataset(
              'Trades by Symbol',
              datasets.tradesBySymbol.labels,
              datasets.tradesBySymbol.values,
              'doughnut',
            )}
            enabled={widgetState.tradesBySymbol}
            onToggle={() => toggleWidget('tradesBySymbol')}
            title="Trades by Symbol"
          />
        </Grid>
        <Grid size={{ xs: 12, xl: 6 }}>
          <ChartWidget
            chartType="bar"
            data={makeDataset(
              'Asset Performance',
              datasets.assetPerformance.labels,
              datasets.assetPerformance.values,
              'bar',
            )}
            enabled={widgetState.assetPerformance}
            onToggle={() => toggleWidget('assetPerformance')}
            title="Asset Performance"
          />
        </Grid>
        <Grid size={{ xs: 12, xl: 6 }}>
          <TradingPerformanceGroupedBar
            data={datasets.dailyPerformance.labels.map((day, index) => ({
              day,
              profit: datasets.dailyPerformance.gainValues[index] ?? 0,
              loss: -(datasets.dailyPerformance.lossValues[index] ?? 0),
            }))}
            enabled={widgetState.dailyPerformance}
            onToggle={() => toggleWidget('dailyPerformance')}
            title="Daily Performance Comparison Chart"
          />
        </Grid>
        <Grid size={{ xs: 12, xl: 6 }}>
          <ChartWidget
            chartType="bar"
            data={makeDataset(
              'Weekly Performance',
              datasets.weeklyPerformance.labels,
              datasets.weeklyPerformance.values,
              'bar',
            )}
            enabled={widgetState.weeklyPerformance}
            onToggle={() => toggleWidget('weeklyPerformance')}
            options={weeklyChartOptions}
            title="Weekly Performance"
          />
        </Grid>
        <Grid size={{ xs: 12, xl: 6 }}>
          <ChartWidget
            chartType="bar"
            data={makeDataset(
              'Monthly Performance',
              datasets.monthlyPerformance.labels,
              datasets.monthlyPerformance.values,
              'bar',
            )}
            enabled={widgetState.monthlyPerformance}
            onToggle={() => toggleWidget('monthlyPerformance')}
            title="Monthly Performance"
          />
        </Grid>
        {!isGuestUser ? (
          <Grid size={{ xs: 12, xl: 6 }}>
            <ChartWidget
              chartType="bar"
              data={makeDataset(
                'Model Performance',
                datasets.modelPerformance.labels,
                datasets.modelPerformance.values,
                'bar',
              )}
              enabled={widgetState.modelPerformance}
              onToggle={() => toggleWidget('modelPerformance')}
              title="Performance by Model"
            />
          </Grid>
        ) : null}
        <Grid size={{ xs: 12, xl: 6 }}>
          <ChartWidget
            chartType="bar"
            data={makeDataset(
              'Yearly Performance',
              datasets.yearlyPerformance.labels,
              datasets.yearlyPerformance.values,
              'bar',
            )}
            enabled={widgetState.yearlyPerformance}
            onToggle={() => toggleWidget('yearlyPerformance')}
            title="Yearly Performance"
          />
        </Grid>
        <Grid size={{ xs: 12, xl: 6 }}>
          <ChartWidget
            chartType="polarArea"
            data={makeDataset(
              'Pair-wise Analysis',
              datasets.pairwiseAnalysis.labels,
              datasets.pairwiseAnalysis.values,
              'polarArea',
            )}
            enabled={widgetState.pairwiseAnalysis}
            onToggle={() => toggleWidget('pairwiseAnalysis')}
            title="Pair-wise Analysis"
          />
        </Grid>
        <Grid size={{ xs: 12, xl: 6 }}>
          <ChartWidget
            chartType="doughnut"
            data={makeDataset(
              'Session Analysis',
              datasets.sessionAnalysis.labels,
              datasets.sessionAnalysis.values,
              'doughnut',
            )}
            enabled={widgetState.sessionAnalysis}
            onToggle={() => toggleWidget('sessionAnalysis')}
            title="Session Analysis"
          />
        </Grid>
        {!isGuestUser ? (
          <Grid size={{ xs: 12, xl: 6 }}>
            <ChartWidget
              chartType="bar"
              data={makeDataset(
                'Win Rate by Strategy',
                datasets.winRateByStrategy.labels,
                datasets.winRateByStrategy.values,
                'bar',
              )}
              enabled={widgetState.winRateByStrategy}
              onToggle={() => toggleWidget('winRateByStrategy')}
              title="Win Rate by Strategy"
            />
          </Grid>
        ) : null}
      </Grid>
    </Stack>
  )
}
