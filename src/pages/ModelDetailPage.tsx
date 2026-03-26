import {
  Box,
  Button,
  Grid,
  Stack,
  Typography,
} from '@mui/material'
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded'
import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ChartWidget } from '../components/ChartWidget'
import { StatCard } from '../components/StatCard'
import { buildDashboardDatasets, buildOverviewMetrics, formatCurrency } from '../lib/tradeAnalytics'
import type { TradeJournalEntry, TradeModel } from '../types'

function buildModelTimingDataset(trades: TradeJournalEntry[]) {
  const byTime = new Map<string, number>()
  trades.forEach((trade) => {
    const key = trade.entryTime || trade.exitTime || 'Unknown'
    byTime.set(key, (byTime.get(key) ?? 0) + 1)
  })

  return {
    labels: Array.from(byTime.keys()),
    values: Array.from(byTime.values()),
  }
}

function buildOutcomeDataset(trades: TradeJournalEntry[]) {
  const wins = trades.filter((trade) => trade.outcome === 'Win').length
  const losses = trades.filter((trade) => trade.outcome === 'Lose').length
  return {
    labels: ['Wins', 'Losses'],
    values: [wins, losses],
  }
}

function buildBarDataset(label: string, labels: string[], values: number[]) {
  return {
    labels,
    datasets: [
      {
        label,
        data: values,
        backgroundColor: values.map((value) =>
          value >= 0 ? 'rgba(31, 143, 95, 0.75)' : 'rgba(214, 69, 69, 0.75)',
        ),
        borderColor: values.map((value) => (value >= 0 ? '#1F8F5F' : '#D64545')),
      },
    ],
  }
}

export function ModelDetailPage({
  models,
  trades,
}: {
  models: TradeModel[]
  trades: TradeJournalEntry[]
}) {
  const navigate = useNavigate()
  const { modelId = '' } = useParams()
  const model = models.find((item) => item.id === modelId) ?? null
  const filteredTrades = useMemo(
    () => trades.filter((trade) => trade.entryModelId === modelId || trade.entryModel === model?.name),
    [model?.name, modelId, trades],
  )
  const metrics = buildOverviewMetrics(filteredTrades)
  const datasets = buildDashboardDatasets(filteredTrades)
  const timingDataset = buildModelTimingDataset(filteredTrades)
  const outcomeDataset = buildOutcomeDataset(filteredTrades)
  const wins = filteredTrades.filter((trade) => trade.outcome === 'Win').length
  const losses = filteredTrades.filter((trade) => trade.outcome === 'Lose').length
  const totalPnl = filteredTrades.reduce((sum, trade) => sum + trade.amount, 0)

  if (!model) {
    return (
      <Stack spacing={3}>
        <Button
          startIcon={<ArrowBackRoundedIcon />}
          sx={{ alignSelf: 'flex-start' }}
          onClick={() => navigate('/app/models')}
          variant="outlined"
        >
          Back to Models
        </Button>
        <Typography variant="h5">Model not found</Typography>
      </Stack>
    )
  }

  return (
    <Stack spacing={4}>
      <Stack spacing={2}>
        <Button
          startIcon={<ArrowBackRoundedIcon />}
          sx={{ alignSelf: 'flex-start' }}
          onClick={() => navigate('/app/models')}
          variant="outlined"
        >
          Back to Models
        </Button>
        <Box>
          <Typography variant="h4">{model.name}</Typography>
          <Typography color="text.secondary">
            {model.description || 'Performance analytics for this trading model.'}
          </Typography>
        </Box>
      </Stack>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard label="Trades Taken" value={String(filteredTrades.length)} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard label="Wins / Losses" value={`${wins} / ${losses}`} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard label="Overall PnL" value={formatCurrency(totalPnl)} />
        </Grid>
        {metrics.map((metric) => (
          <Grid key={metric.label} size={{ xs: 12, sm: 6, lg: 3 }}>
            <StatCard label={metric.label} value={metric.value} />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, xl: 6 }}>
          <ChartWidget
            chartType="doughnut"
            data={buildBarDataset('Outcome Split', outcomeDataset.labels, outcomeDataset.values)}
            enabled
            onToggle={() => {}}
            title="Win / Loss Split"
          />
        </Grid>
        <Grid size={{ xs: 12, xl: 6 }}>
          <ChartWidget
            chartType="bar"
            data={buildBarDataset('Model Timing', timingDataset.labels, timingDataset.values)}
            enabled
            onToggle={() => {}}
            title="Timing of the Model"
          />
        </Grid>
        <Grid size={{ xs: 12, xl: 6 }}>
          <ChartWidget
            chartType="line"
            data={buildBarDataset('Overall Growth', datasets.accountGrowth.labels, datasets.accountGrowth.values)}
            enabled
            onToggle={() => {}}
            title="PnL Progression"
          />
        </Grid>
        <Grid size={{ xs: 12, xl: 6 }}>
          <ChartWidget
            chartType="bar"
            data={buildBarDataset('Session Analysis', datasets.sessionAnalysis.labels, datasets.sessionAnalysis.values)}
            enabled
            onToggle={() => {}}
            title="Session Breakdown"
          />
        </Grid>
        <Grid size={{ xs: 12, xl: 6 }}>
          <ChartWidget
            chartType="bar"
            data={buildBarDataset(
              'Daily Performance',
              datasets.dailyPerformance.labels,
              datasets.dailyPerformance.values,
            )}
            enabled
            onToggle={() => {}}
            title="Daily Performance"
          />
        </Grid>
        <Grid size={{ xs: 12, xl: 6 }}>
          <ChartWidget
            chartType="bar"
            data={buildBarDataset(
              'Win Rate by Strategy',
              datasets.winRateByStrategy.labels,
              datasets.winRateByStrategy.values,
            )}
            enabled
            onToggle={() => {}}
            title="Win Rate View"
          />
        </Grid>
      </Grid>
    </Stack>
  )
}
