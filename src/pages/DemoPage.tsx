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
import PlayCircleOutlineRoundedIcon from '@mui/icons-material/PlayCircleOutlineRounded'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded'
import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded'
import ChecklistRoundedIcon from '@mui/icons-material/ChecklistRounded'
import HubRoundedIcon from '@mui/icons-material/HubRounded'
import { Link as RouterLink } from 'react-router-dom'

const demoVideoEmbedUrl = 'https://www.youtube.com/embed/VIDEO_ID'

const demoBlocks = [
  {
    title: 'Overview Demo',
    description:
      'See monthly calendar review, account metrics, and daily trade visibility in one screen.',
    icon: <CalendarMonthRoundedIcon color="primary" />,
  },
  {
    title: 'Dashboard Demo',
    description:
      'Explore account growth, session analysis, pair-wise view, and performance breakdowns.',
    icon: <DashboardRoundedIcon color="success" />,
  },
  {
    title: 'Checklist Demo',
    description:
      'Walk through checklist collections, sections, ordering, and execution discipline flow.',
    icon: <ChecklistRoundedIcon color="warning" />,
  },
  {
    title: 'Model Analytics Demo',
    description:
      'Understand how strategy models are tracked and compared for repeatable setup quality.',
    icon: <HubRoundedIcon color="secondary" />,
  },
]

const quickTour = [
  'Open Guest mode from Plans',
  'Create a journal and add 2-3 sample trades',
  'Review the Overview calendar and Dashboard widgets',
  'Create a checklist collection for pre-trade rules',
]

export function DemoPage() {
  return (
    <Container sx={{ py: { xs: 8, md: 12 } }}>
      <Stack spacing={5}>
        <Stack spacing={2} sx={{ maxWidth: 760 }}>
          <Chip
            icon={<PlayCircleOutlineRoundedIcon />}
            label="Product Demo"
            sx={{ alignSelf: 'flex-start', fontWeight: 600 }}
          />
          <Typography variant="h2">See the Platform in Action</Typography>
          <Typography color="text.secondary" sx={{ fontSize: '1.05rem' }}>
            This demo page maps the exact app sections so users can understand what to explore
            first and how each part supports the trading review process.
          </Typography>
        </Stack>

        <Card>
          <CardContent>
            <Stack spacing={2}>
              <Typography variant="h5">Demo Video</Typography>
              <Typography color="text.secondary" variant="body2">
                Replace <code>demoVideoEmbedUrl</code> in this file with your final YouTube/Vimeo embed URL.
              </Typography>
              <Box
                sx={{
                  borderRadius: 2,
                  overflow: 'hidden',
                  position: 'relative',
                  pt: '56.25%',
                }}
              >
                <Box
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  component="iframe"
                  src={demoVideoEmbedUrl}
                  sx={{ border: 0, height: '100%', left: 0, position: 'absolute', top: 0, width: '100%' }}
                  title="ALLYouNeedJournal Demo Video"
                />
              </Box>
            </Stack>
          </CardContent>
        </Card>

        <Grid container spacing={3}>
          {demoBlocks.map((item) => (
            <Grid key={item.title} size={{ xs: 12, md: 6 }}>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Stack spacing={2.5}>
                    <Box>{item.icon}</Box>
                    <Typography variant="h5">{item.title}</Typography>
                    <Typography color="text.secondary">{item.description}</Typography>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        <Card>
          <CardContent>
            <Stack spacing={2.5}>
              <Typography variant="h5">Quick Tour Path</Typography>
              <Stack spacing={1.25}>
                {quickTour.map((item, index) => (
                  <Typography color="text.secondary" key={item}>
                    {index + 1}. {item}
                  </Typography>
                ))}
              </Stack>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                <Button
                  component={RouterLink}
                  endIcon={<ArrowForwardRoundedIcon />}
                  to="/plans"
                  variant="contained"
                >
                  Start Demo in Guest Mode
                </Button>
                <Button component={RouterLink} to="/tutorial" variant="outlined">
                  Open Tutorial
                </Button>
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      </Stack>
    </Container>
  )
}
