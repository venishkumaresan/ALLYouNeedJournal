import {
  addDays,
  addMonths,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  subMonths,
  startOfMonth,
  startOfWeek,
} from 'date-fns'
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  Chip,
  Grid,
  Stack,
  Typography,
} from '@mui/material'
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded'
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded'
import TodayRoundedIcon from '@mui/icons-material/TodayRounded'
import { useState } from 'react'
import {
  buildCalendarMap,
  buildOverviewMetrics,
  formatCurrency,
} from '../lib/tradeAnalytics'
import { StatCard } from '../components/StatCard'
import type { TradeJournalEntry } from '../types'

function PageHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <Stack spacing={1}>
      <Typography variant="h4">{title}</Typography>
      <Typography color="text.secondary">{subtitle}</Typography>
    </Stack>
  )
}

export function OverviewPage({ trades }: { trades: TradeJournalEntry[] }) {
  const metrics = buildOverviewMetrics(trades)
  const totalDaysTraded = new Set(trades.map((trade) => trade.date)).size
  const overviewMetrics = [
    ...metrics,
    { label: 'Total Days Traded', value: String(totalDaysTraded) },
  ]
  const today = new Date()
  const [visibleMonth, setVisibleMonth] = useState(startOfMonth(today))
  const monthStart = startOfMonth(visibleMonth)
  const monthEnd = endOfMonth(visibleMonth)
  const gridStart = startOfWeek(monthStart)
  const gridEnd = endOfWeek(monthEnd)
  const amountsByDate = buildCalendarMap(trades)

  const days: Date[] = []
  let cursor = gridStart
  while (cursor <= gridEnd) {
    days.push(cursor)
    cursor = addDays(cursor, 1)
  }

  return (
    <Stack spacing={4}>
      <PageHeader
        title="Overview"
        subtitle="A calendar-first view of your trading month and current account health."
      />

      <Grid container spacing={2}>
        {overviewMetrics.map((metric) => (
          <Grid key={metric.label} size={{ xs: 12, sm: 6, lg: 3 }}>
            <StatCard label={metric.label} value={metric.value} />
          </Grid>
        ))}
      </Grid>

      <Card>
        <CardHeader
          action={
            <Stack direction="row" spacing={1}>
              <Button
                size="small"
                startIcon={<ChevronLeftRoundedIcon />}
                onClick={() => setVisibleMonth((current) => subMonths(current, 1))}
              >
                Prev
              </Button>
              <Button
                size="small"
                startIcon={<TodayRoundedIcon />}
                onClick={() => setVisibleMonth(startOfMonth(today))}
              >
                Today
              </Button>
              <Button
                size="small"
                endIcon={<ChevronRightRoundedIcon />}
                onClick={() => setVisibleMonth((current) => addMonths(current, 1))}
              >
                Next
              </Button>
            </Stack>
          }
          title={format(monthStart, 'MMMM yyyy')}
          subheader="Trade amount is shown inside each day cell."
        />
        <CardContent>
          <Grid container spacing={1}>
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((label) => (
              <Grid key={label} size={{ xs: 12 / 7 }}>
                <Typography align="center" color="text.secondary" variant="body2">
                  {label}
                </Typography>
              </Grid>
            ))}
            {days.map((day) => {
              const isoDate = format(day, 'yyyy-MM-dd')
              const amount = amountsByDate[isoDate] ?? 0
              const inCurrentMonth = isSameMonth(day, monthStart)
              const isToday = isSameDay(day, today)

              return (
                <Grid key={isoDate} size={{ xs: 12 / 7 }}>
                  <Card
                    sx={{
                      minHeight: 120,
                      opacity: inCurrentMonth ? 1 : 0.45,
                      borderColor: amount !== 0 ? 'divider' : 'transparent',
                      ...(isToday
                        ? {
                            borderColor: 'primary.main',
                            boxShadow: '0 0 0 1px rgba(26, 29, 35, 0.08)',
                          }
                        : null),
                    }}
                    variant="outlined"
                  >
                    <CardContent>
                      <Stack spacing={1}>
                        <Typography variant="subtitle2">{format(day, 'd')}</Typography>
                        <Chip
                          color={amount >= 0 ? 'success' : 'error'}
                          label={amount ? formatCurrency(amount) : 'No trade'}
                          size="small"
                          variant={amount ? 'filled' : 'outlined'}
                          sx={{ fontWeight: amount ? 600 : 500 }}
                        />
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              )
            })}
          </Grid>
        </CardContent>
      </Card>
    </Stack>
  )
}
