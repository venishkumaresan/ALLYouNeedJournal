import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Grid,
  Stack,
  Typography,
} from '@mui/material'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded'
import InsightsRoundedIcon from '@mui/icons-material/InsightsRounded'
import ShieldRoundedIcon from '@mui/icons-material/ShieldRounded'
import TimelineRoundedIcon from '@mui/icons-material/TimelineRounded'
import { Link as RouterLink } from 'react-router-dom'

const highlights = [
  'Calendar-first trade review',
  'Journal, checklist, and analytics in one place',
  'Built for disciplined execution, not clutter',
]

const features = [
  {
    title: 'Journal Every Setup',
    description:
      'Capture market, direction, tag, entry model, and notes in a structure that stays consistent every day.',
    icon: <TimelineRoundedIcon color="success" />,
  },
  {
    title: 'See the Story Fast',
    description:
      'Surface what is working through a clean overview, monthly calendar, and analytics panels that stay readable.',
    icon: <InsightsRoundedIcon color="primary" />,
  },
  {
    title: 'Build Repeatable Process',
    description:
      'Use checklists and rating systems to make decision quality visible before it becomes a PnL problem.',
    icon: <ShieldRoundedIcon color="action" />,
  },
]

export function MarketingHomePage() {
  return (
    <Box>
      <Container sx={{ py: { xs: 8, md: 12 } }}>
        <Grid alignItems="center" container spacing={6}>
          <Grid size={{ xs: 12, lg: 6 }}>
            <Stack spacing={3}>
              <Chip
                label="Trading journal for focused execution"
                sx={{ alignSelf: 'flex-start', fontWeight: 600 }}
              />
              <Typography sx={{ maxWidth: 12 }} variant="h2">
                Everything a trader needs to review, refine, and repeat.
              </Typography>
              <Typography color="text.secondary" sx={{ fontSize: '1.1rem', maxWidth: 560 }}>
                ALLYouNeedJournal gives traders a calm operating system for journaling setups,
                tracking outcomes, and spotting the patterns behind consistent performance.
              </Typography>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <Button
                  component={RouterLink}
                  endIcon={<ArrowForwardRoundedIcon />}
                  size="large"
                  to="/login"
                  variant="contained"
                >
                  Try Now
                </Button>
                <Button component={RouterLink} size="large" to="/about" variant="outlined">
                  Learn More
                </Button>
              </Stack>
              <Stack spacing={1.2}>
                {highlights.map((item) => (
                  <Stack alignItems="center" direction="row" key={item} spacing={1.5}>
                    <CheckCircleRoundedIcon color="success" fontSize="small" />
                    <Typography color="text.secondary">{item}</Typography>
                  </Stack>
                ))}
              </Stack>
            </Stack>
          </Grid>
          <Grid size={{ xs: 12, lg: 6 }}>
            <Box
              sx={{
                position: 'relative',
                minHeight: 420,
              }}
            >
              <Card
                sx={{
                  left: 0,
                  position: 'absolute',
                  top: 24,
                  transform: { md: 'rotate(-5deg)' },
                  width: { xs: '100%', md: '72%' },
                }}
              >
                <CardContent>
                  <Stack spacing={2}>
                    <Typography variant="overline">Journal Snapshot</Typography>
                    <Typography variant="h5">Review trades without noise</Typography>
                    <Typography color="text.secondary">
                      Tag entries, direction, timing, and notes in a format that stays clear
                      across desktop and mobile.
                    </Typography>
                  </Stack>
                </CardContent>
              </Card>

              <Card
                sx={{
                  background: 'linear-gradient(135deg, #1F8F5F 0%, #7AA6C2 100%)',
                  color: '#FFFFFF',
                  position: 'absolute',
                  right: 0,
                  top: 160,
                  transform: { md: 'rotate(4deg)' },
                  width: { xs: '92%', md: '68%' },
                }}
              >
                <CardContent>
                  <Stack spacing={2}>
                    <Typography variant="overline">Overview</Typography>
                    <Typography variant="h5">See your month at a glance</Typography>
                    <Typography sx={{ color: 'rgba(255,255,255,0.86)' }}>
                      Visualize outcomes across the calendar and connect behavior with actual
                      performance.
                    </Typography>
                  </Stack>
                </CardContent>
              </Card>
            </Box>
          </Grid>
        </Grid>
      </Container>

      <Container sx={{ pb: { xs: 8, md: 12 } }}>
        <Grid container spacing={3}>
          {features.map((feature) => (
            <Grid key={feature.title} size={{ xs: 12, md: 4 }}>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Stack spacing={2.5}>
                    <Box>{feature.icon}</Box>
                    <Typography variant="h5">{feature.title}</Typography>
                    <Typography color="text.secondary">{feature.description}</Typography>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  )
}
