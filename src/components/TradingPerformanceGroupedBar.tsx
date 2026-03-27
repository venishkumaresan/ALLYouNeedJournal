import { Card, CardContent, CardHeader, FormControlLabel, Switch, Typography } from '@mui/material'
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

export interface TradingPerformancePoint {
  day: string
  profit: number
  loss: number
}

const weekdayOrder = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']

function formatCompactCurrency(value: number) {
  const abs = Math.abs(value)

  if (abs >= 1000) {
    return `${value < 0 ? '-' : ''}$${(abs / 1000).toFixed(1)}k`
  }

  return `${value < 0 ? '-' : ''}$${Math.round(abs)}`
}

function formatTooltipCurrency(value: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(value)
}

export function TradingPerformanceGroupedBar({
  data,
  title = 'Daily Performance Comparison Chart',
  enabled = true,
  onToggle = () => {},
}: {
  data: TradingPerformancePoint[]
  title?: string
  enabled?: boolean
  onToggle?: () => void
}) {
  const orderedData = [...data].sort(
    (left, right) => weekdayOrder.indexOf(left.day) - weekdayOrder.indexOf(right.day),
  )
  const netByDay = new Map(
    orderedData.map((entry) => [entry.day, entry.profit + entry.loss]),
  )
  const bestDay =
    orderedData.reduce<TradingPerformancePoint | null>((currentBest, entry) => {
      if (!currentBest) {
        return entry
      }

      const currentNet = entry.profit + entry.loss
      const bestNet = currentBest.profit + currentBest.loss
      return currentNet > bestNet ? entry : currentBest
    }, null)?.day ?? 'N/A'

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
        subheader={`Best Day: ${bestDay}`}
        subheaderTypographyProps={{
          color: 'success.main',
          fontWeight: 700,
          sx: { textAlign: 'right' },
        }}
      />
      <CardContent
        sx={{
          height: 280,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'rgba(240, 242, 245, 0.45)',
          borderRadius: 2,
          mx: 2,
          mb: 2,
        }}
      >
        {!enabled ? (
          <Typography color="text.secondary" variant="body2">
            Turn on Show to display this chart.
          </Typography>
        ) : orderedData.length ? (
          <ResponsiveContainer height="100%" width="100%">
            <BarChart
              barCategoryGap="24%"
              data={orderedData}
              margin={{ top: 12, right: 16, left: 8, bottom: 24 }}
            >
              <XAxis
                axisLine={false}
                dataKey="day"
                tickLine={false}
                tick={({ x, y, payload }) => {
                  const day = String(payload.value)
                  const net = netByDay.get(day) ?? 0

                  return (
                    <g transform={`translate(${x},${y})`}>
                      <text
                        dy={10}
                        fill="#1A1D23"
                        fontSize={12}
                        fontWeight={600}
                        textAnchor="middle"
                      >
                        {day}
                      </text>
                      <text
                        dy={26}
                        fill="#6B7280"
                        fontSize={11}
                        textAnchor="middle"
                      >
                        {formatCompactCurrency(net)}
                      </text>
                    </g>
                  )
                }}
              />
              <YAxis
                axisLine={false}
                tick={{ fill: '#9BA3AF', fontSize: 11 }}
                tickFormatter={(value: number) => formatCompactCurrency(value)}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  border: '1px solid #E4E7EC',
                  borderRadius: 12,
                  boxShadow: '0 8px 24px rgba(26, 29, 35, 0.1)',
                }}
                formatter={(value) =>
                  formatTooltipCurrency(typeof value === 'number' ? value : 0)
                }
              />
              <Bar dataKey="profit" fill="#1F8F5F" name="Profit" radius={[8, 8, 0, 0]} />
              <Bar dataKey="loss" fill="#D64545" name="Loss" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <Typography color="text.secondary" variant="body2">
            No trade data available for this chart yet.
          </Typography>
        )}
      </CardContent>
    </Card>
  )
}
