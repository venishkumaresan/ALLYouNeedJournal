import {
  Button,
  Card,
  CardContent,
  CardHeader,
  FormControlLabel,
  Stack,
  Switch,
  Typography,
} from '@mui/material'
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded'
import { format } from 'date-fns'
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

export interface AccountGrowthPoint {
  time: string
  balance: number
  equity: number
}

function parseTime(value: string) {
  const normalized = value.includes('T') ? value : value.replace(' ', 'T')
  const parsed = new Date(normalized)
  return Number.isNaN(parsed.getTime()) ? new Date(value) : parsed
}

function formatCompactCurrency(value: number) {
  const abs = Math.abs(value)

  if (abs >= 1000) {
    return `${value < 0 ? '-' : ''}$${(abs / 1000).toFixed(2)}k`
  }

  return `${value < 0 ? '-' : ''}$${abs.toFixed(0)}`
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(value)
}

function computeYDomain(data: AccountGrowthPoint[], currentBalance: number): [number, number] {
  const values = data.flatMap((point) => [point.balance, point.equity, currentBalance])
  const min = Math.min(...values)
  const max = Math.max(...values)
  const range = max - min
  const padding = range > 0 ? range * 0.12 : Math.max(Math.abs(max) * 0.05, 100)

  return [Math.floor(min - padding), Math.ceil(max + padding)]
}

export function AccountGrowthChart({
  data,
  enabled = true,
  onToggle = () => {},
  onPickDateRange,
}: {
  data: AccountGrowthPoint[]
  enabled?: boolean
  onToggle?: () => void
  onPickDateRange?: () => void
}) {
  const sortedData = [...data].sort(
    (left, right) => parseTime(left.time).getTime() - parseTime(right.time).getTime(),
  )
  const latestPoint = sortedData.at(-1)
  const currentBalance = latestPoint?.balance ?? 0
  const currentEquity = latestPoint?.equity ?? 0
  const yDomain = computeYDomain(sortedData, currentBalance)

  return (
    <Card sx={{ height: 360 }}>
      <CardHeader
        action={
          <Stack alignItems="center" direction="row" spacing={1}>
            <Button
              onClick={onPickDateRange}
              size="small"
              startIcon={<CalendarMonthRoundedIcon />}
              variant="outlined"
            >
              Pick date range
            </Button>
            <FormControlLabel
              control={<Switch checked={enabled} onChange={onToggle} />}
              label="Show"
            />
          </Stack>
        }
        title="Account Balance"
      />
      <CardContent
        sx={{
          height: 280,
          position: 'relative',
          borderRadius: 2,
          backgroundColor: 'rgba(240, 242, 245, 0.45)',
          mx: 2,
          mb: 2,
          px: 1,
          py: 1.5,
        }}
      >
        {!enabled ? (
          <Typography color="text.secondary" sx={{ pt: 10, textAlign: 'center' }} variant="body2">
            Turn on Show to display this chart.
          </Typography>
        ) : sortedData.length ? (
          <>
            <Stack direction="row" spacing={1} sx={{ left: 16, position: 'absolute', top: 12, zIndex: 2 }}>
              <Typography
                sx={{
                  backgroundColor: '#3b5bdb',
                  borderRadius: 1,
                  color: '#FFFFFF',
                  px: 1,
                  py: 0.35,
                }}
                variant="caption"
              >
                {`${formatCompactCurrency(currentBalance)} Balance`}
              </Typography>
              <Typography
                sx={{
                  backgroundColor: '#6c757d',
                  borderRadius: 1,
                  color: '#FFFFFF',
                  px: 1,
                  py: 0.35,
                }}
                variant="caption"
              >
                {`${formatCompactCurrency(currentEquity)} Equity`}
              </Typography>
            </Stack>

            <ResponsiveContainer height="100%" width="100%">
              <LineChart data={sortedData} margin={{ top: 32, right: 16, left: 8, bottom: 8 }}>
                <CartesianGrid stroke="#E4E7EC" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  axisLine={false}
                  dataKey="time"
                  tick={{ fill: '#9BA3AF', fontSize: 11 }}
                  tickFormatter={(value) => format(parseTime(String(value)), 'EEE d')}
                  tickLine={false}
                />
                <YAxis
                  axisLine={false}
                  domain={yDomain}
                  tick={{ fill: '#9BA3AF', fontSize: 11 }}
                  tickFormatter={(value) => formatCompactCurrency(Number(value))}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    border: '1px solid #E4E7EC',
                    borderRadius: 12,
                    boxShadow: '0 8px 24px rgba(26, 29, 35, 0.1)',
                  }}
                  formatter={(value, name) => {
                    const numericValue = typeof value === 'number' ? value : 0
                    const seriesName = String(name) === 'balance' ? 'Balance' : 'Equity'
                    return [formatCurrency(numericValue), seriesName]
                  }}
                  labelFormatter={(value) => format(parseTime(String(value)), 'MMM d, HH:mm')}
                />
                <ReferenceLine
                  ifOverflow="extendDomain"
                  stroke="#3b5bdb"
                  strokeDasharray="4 4"
                  y={currentBalance}
                />
                <Line
                  dataKey="balance"
                  dot={{ fill: '#3b5bdb', r: 3 }}
                  name="Balance"
                  stroke="#3b5bdb"
                  strokeWidth={2}
                  type="monotone"
                />
                <Line
                  dataKey="equity"
                  dot={{ fill: '#6c757d', r: 3 }}
                  name="Equity"
                  stroke="#6c757d"
                  strokeWidth={2}
                  type="monotone"
                />
              </LineChart>
            </ResponsiveContainer>
          </>
        ) : (
          <Typography color="text.secondary" sx={{ pt: 10, textAlign: 'center' }} variant="body2">
            No account growth data available yet.
          </Typography>
        )}
      </CardContent>
    </Card>
  )
}
