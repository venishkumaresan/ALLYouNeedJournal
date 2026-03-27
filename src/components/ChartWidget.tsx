import { Box, Card, CardContent, CardHeader, FormControlLabel, Switch, Typography } from '@mui/material'
import { Bar, Doughnut, Line, PolarArea } from 'react-chartjs-2'

type ChartKind = 'line' | 'bar' | 'doughnut' | 'polarArea'

type ChartDataset = {
  data?: number[]
}

type ChartData = {
  labels?: string[]
  datasets?: ChartDataset[]
}

const cartesianOptions = {
  responsive: true,
  maintainAspectRatio: false,
  scales: {
    x: {
      grid: {
        color: '#E4E7EC',
      },
      ticks: {
        color: '#9BA3AF',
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

const radialOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'bottom' as const,
      labels: {
        color: '#6B7280',
      },
    },
  },
}

function hasChartData(data: ChartData) {
  const labels = data.labels ?? []
  const values = data.datasets?.flatMap((dataset) => dataset.data ?? []) ?? []
  return labels.length > 0 && values.length > 0
}

export function ChartWidget({
  title,
  chartType,
  data,
  enabled,
  onToggle,
  options,
}: {
  title: string
  chartType: ChartKind
  data: ChartData
  enabled: boolean
  onToggle: () => void
  options?: unknown
}) {
  const resolvedOptions = options ?? (
    chartType === 'line' || chartType === 'bar' ? cartesianOptions : radialOptions
  )
  const chart = {
    line: <Line data={data as never} options={resolvedOptions as never} redraw />,
    bar: <Bar data={data as never} options={resolvedOptions as never} redraw />,
    doughnut: <Doughnut data={data as never} options={resolvedOptions as never} redraw />,
    polarArea: <PolarArea data={data as never} options={resolvedOptions as never} redraw />,
  }[chartType]

  return (
    <Card sx={{ height: 360 }}>
      <CardHeader
        action={
          <FormControlLabel
            control={<Switch checked={enabled} onChange={onToggle} />}
            label="Show"
          />
        }
        title={title}
      />
      <CardContent
        sx={{
          height: 280,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {!enabled ? (
          <Typography color="text.secondary" variant="body2">
            Turn on Show to display this chart.
          </Typography>
        ) : hasChartData(data) ? (
          <Box sx={{ height: '100%', width: '100%' }}>{chart}</Box>
        ) : (
          <Typography color="text.secondary" variant="body2">
            No trade data available for this chart yet.
          </Typography>
        )}
      </CardContent>
    </Card>
  )
}
