import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Container,
  Grid,
  Stack,
  Typography,
} from '@mui/material'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded'
import ChecklistRoundedIcon from '@mui/icons-material/ChecklistRounded'
import InsightsRoundedIcon from '@mui/icons-material/InsightsRounded'
import ShieldRoundedIcon from '@mui/icons-material/ShieldRounded'
import TimelineRoundedIcon from '@mui/icons-material/TimelineRounded'
import ShowChartRoundedIcon from '@mui/icons-material/ShowChartRounded'
import ViewKanbanRoundedIcon from '@mui/icons-material/ViewKanbanRounded'
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded'
import BoltRoundedIcon from '@mui/icons-material/BoltRounded'
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded'
import { Link as RouterLink } from 'react-router-dom'

const highlights = [
  'Calendar-first trade review',
  'Journal, checklist, model analytics, and dashboard in one flow',
  'Guest mode for fast start and pro mode for full analytics depth',
]

const productSections = [
  {
    title: 'Journal & Trade Log',
    description:
      'Capture asset, direction, session, tag, entry and exit timing, rating, and custom fields in one structured entry.',
    icon: <TimelineRoundedIcon color="success" />,
  },
  {
    title: 'Calendar Overview',
    description:
      'Review the month with a day-by-day calendar, account health cards, and quick context for no-trade versus active days.',
    icon: <InsightsRoundedIcon color="primary" />,
  },
  {
    title: 'Checklist Collections',
    description:
      'Build repeatable pre-trade and post-trade routines with collections, sections, ordering, and completion tracking.',
    icon: <ChecklistRoundedIcon color="action" />,
  },
  {
    title: 'Analytics Dashboard',
    description:
      'Track performance with account growth, daily/weekly/monthly trends, pair-wise analysis, session analysis, and more.',
    icon: <ShowChartRoundedIcon color="warning" />,
  },
  {
    title: 'Model Tracking',
    description:
      'Create strategy models and monitor results by model to identify which setup types produce consistent outcomes.',
    icon: <ViewKanbanRoundedIcon color="secondary" />,
  },
  {
    title: 'Workspace Navigation',
    description:
      'Move across Overview, Journal, Models, Dashboard, and Checklist from a single app shell built for desktop and mobile.',
    icon: <ShieldRoundedIcon color="action" />,
  },
]

const workflow = [
  {
    step: '01',
    title: 'Record the trade with context',
    text: 'Log each execution with market details, timing, direction, amount, and notes so every decision is auditable.',
  },
  {
    step: '02',
    title: 'Review behavior and outcomes',
    text: 'Use the calendar overview and dashboard widgets to connect consistency, sessions, and model usage with performance.',
  },
  {
    step: '03',
    title: 'Improve process with checklists',
    text: 'Turn recurring mistakes into explicit checklist rules and enforce your routine before and after each trade.',
  },
]

const guestFeatures = [
  'No signup required',
  'Data stays in your browser',
  'Up to 2 journals',
  'Overview, Journal, Dashboard (limited), Checklist',
]

const proFeatures = [
  'Full account access',
  'Use with account sign-in when needed',
  'Unlimited journals and models',
  'Complete dashboard including model and strategy analytics',
]

const faqs = [
  {
    question: 'Can I use the app without creating an account?',
    answer:
      'Yes. You can start in Guest mode from the Plans page and use core modules directly in your browser.',
  },
  {
    question: 'What is the difference between Guest and Pro?',
    answer:
      'Guest is for quick evaluation with limits like up to 2 journals. Pro unlocks full access including model-based analytics.',
  },
  {
    question: 'What should I log in each trade entry?',
    answer:
      'At minimum include date, asset, session, direction, amount, outcome, and notes. Richer data improves dashboard insights.',
  },
  {
    question: 'How often should I review the dashboard?',
    answer:
      'A weekly review is recommended for behavior trends, with a deeper monthly review for strategy and process adjustments.',
  },
]

export function MarketingHomePage() {
  return (
    <Box>
      <Container sx={{ py: { xs: 8, md: 12 } }}>
        <Grid alignItems="center" container spacing={7}>
          <Grid size={{ xs: 12, lg: 6 }}>
            <Stack spacing={3}>
              <Chip
                label="Productized trading journal workspace"
                sx={{ alignSelf: 'flex-start', fontWeight: 600 }}
              />
              <Typography sx={{ maxWidth: 560 }} variant="h2">
                Run your trading process like a professional system.
              </Typography>
              <Typography color="text.secondary" sx={{ fontSize: '1.1rem', maxWidth: 560 }}>
                ALLYouNeedJournal is a focused platform for journaling executions, reviewing
                calendar performance, tracking strategy models, and enforcing checklist discipline
                in one connected workflow.
              </Typography>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <Button
                  component={RouterLink}
                  endIcon={<ArrowForwardRoundedIcon />}
                  size="large"
                  to="/plans"
                  variant="contained"
                >
                  Try Now
                </Button>
                <Button component={RouterLink} size="large" to="/demo" variant="outlined">
                  Watch Demo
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
                minHeight: { xs: 430, md: 470 },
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
                    <Typography variant="overline">Journal Workspace</Typography>
                    <Typography variant="h5">Capture every trade with structure</Typography>
                    <Typography color="text.secondary">
                      Keep setup details consistent across sessions so post-trade review is faster,
                      cleaner, and less subjective.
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
                    <Typography variant="h5">Turn raw entries into clarity</Typography>
                    <Typography sx={{ color: 'rgba(255,255,255,0.86)' }}>
                      Connect behavior, session quality, and outcome trends through analytics that
                      are actionable during weekly and monthly review.
                    </Typography>
                  </Stack>
                </CardContent>
              </Card>
            </Box>
          </Grid>
        </Grid>
      </Container>

      <Container sx={{ pb: { xs: 8, md: 12 } }}>
        <Stack spacing={2} sx={{ mb: 4, textAlign: 'center' }}>
          <Typography variant="h4">Built Around Real Trading Workflow</Typography>
          <Typography color="text.secondary">
            From entry logging to performance analysis and process correction.
          </Typography>
        </Stack>

        <Grid container spacing={3}>
          {workflow.map((item) => (
            <Grid key={item.step} size={{ xs: 12, md: 4 }}>
              <Card sx={{ height: '100%' }}>
                <CardContent sx={{ height: '100%' }}>
                  <Stack spacing={2}>
                    <Avatar sx={{ backgroundColor: 'primary.main', fontWeight: 700 }}>
                      {item.step}
                    </Avatar>
                    <Typography variant="h6">{item.title}</Typography>
                    <Typography color="text.secondary">{item.text}</Typography>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      <Container sx={{ pb: { xs: 8, md: 12 } }}>
        <Stack spacing={2} sx={{ mb: 4, textAlign: 'center' }}>
          <Typography variant="h4">Product Features</Typography>
          <Typography color="text.secondary">
            Everything currently available in the app, mapped to the way you operate.
          </Typography>
        </Stack>

        <Grid container spacing={3}>
          {productSections.map((feature) => (
            <Grid key={feature.title} size={{ xs: 12, md: 6, xl: 4 }}>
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

      <Container sx={{ pb: { xs: 8, md: 12 } }}>
        <Card>
          <CardContent sx={{ p: { xs: 3, md: 4 } }}>
            <Grid container spacing={3}>
              <Grid size={{ xs: 12, md: 6 }}>
                <Stack spacing={2}>
                  <Stack alignItems="center" direction="row" spacing={1}>
                    <PersonOutlineRoundedIcon color="action" />
                    <Typography variant="h6">Guest Access</Typography>
                  </Stack>
                  <Typography color="text.secondary">
                    Start immediately and evaluate the workflow before creating a full account.
                  </Typography>
                  <Divider />
                  <Stack spacing={1}>
                    {guestFeatures.map((item) => (
                      <Stack alignItems="center" direction="row" key={item} spacing={1.25}>
                        <CheckCircleRoundedIcon color="success" fontSize="small" />
                        <Typography color="text.secondary">{item}</Typography>
                      </Stack>
                    ))}
                  </Stack>
                </Stack>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Stack spacing={2}>
                  <Stack alignItems="center" direction="row" spacing={1}>
                    <BoltRoundedIcon color="success" />
                    <Typography variant="h6">Pro Access</Typography>
                  </Stack>
                  <Typography color="text.secondary">
                    Unlock the full experience for deeper strategy-level insight and scale.
                  </Typography>
                  <Divider />
                  <Stack spacing={1}>
                    {proFeatures.map((item) => (
                      <Stack alignItems="center" direction="row" key={item} spacing={1.25}>
                        <CheckCircleRoundedIcon color="success" fontSize="small" />
                        <Typography color="text.secondary">{item}</Typography>
                      </Stack>
                    ))}
                  </Stack>
                </Stack>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Container>

      <Container sx={{ pb: { xs: 8, md: 12 } }}>
        <Card
          sx={{
            background:
              'linear-gradient(135deg, rgba(31, 143, 95, 0.96) 0%, rgba(122, 166, 194, 0.96) 100%)',
            color: '#fff',
          }}
        >
          <CardContent sx={{ p: { xs: 3, md: 5 } }}>
            <Stack spacing={2.5}>
              <Typography variant="h4">Start Building a Repeatable Trading Process</Typography>
              <Typography sx={{ color: 'rgba(255,255,255,0.9)', maxWidth: 700 }}>
                Launch with guest mode in minutes, or continue as pro and run your full journaling
                and analytics workflow from one workspace.
              </Typography>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <Button
                  component={RouterLink}
                  endIcon={<ArrowForwardRoundedIcon />}
                  size="large"
                  sx={{ backgroundColor: '#fff', color: '#1A1D23', '&:hover': { backgroundColor: '#f6f7f8' } }}
                  to="/plans"
                  variant="contained"
                >
                  Go to Plans
                </Button>
                <Button
                  component={RouterLink}
                  size="large"
                  sx={{ borderColor: 'rgba(255,255,255,0.7)', color: '#fff' }}
                  to="/contact"
                  variant="outlined"
                >
                  Contact Us
                </Button>
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      </Container>

      <Container sx={{ pb: { xs: 8, md: 10 } }}>
        <Stack spacing={2} sx={{ mb: 3 }}>
          <Typography variant="h4">FAQ</Typography>
          <Typography color="text.secondary">
            Quick answers for new users getting started with the platform.
          </Typography>
        </Stack>
        <Stack spacing={1.5}>
          {faqs.map((faq) => (
            <Accordion key={faq.question} disableGutters>
              <AccordionSummary expandIcon={<ExpandMoreRoundedIcon />}>
                <Typography variant="subtitle1">{faq.question}</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Typography color="text.secondary">{faq.answer}</Typography>
              </AccordionDetails>
            </Accordion>
          ))}
        </Stack>
      </Container>
    </Box>
  )
}
