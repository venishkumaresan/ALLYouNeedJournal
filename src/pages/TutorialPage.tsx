import {
  Alert,
  Box,
  Card,
  CardContent,
  Chip,
  Container,
  Grid,
  Stack,
  Typography,
} from '@mui/material'
import SchoolRoundedIcon from '@mui/icons-material/SchoolRounded'

const tutorialVideoEmbedUrl = 'https://www.youtube.com/embed/VIDEO_ID'

const tutorialSteps = [
  {
    title: 'Create access and enter workspace',
    description:
      'Use Plans to start as Guest or Pro, then open the app shell where all modules are available from the left navigation.',
  },
  {
    title: 'Create your first journal',
    description:
      'Go to Journal, create a collection, and define strategy context so trades stay grouped and reviewable.',
  },
  {
    title: 'Log trades with complete data',
    description:
      'Add entries with date, session, direction, amount, rating, tags, and notes so analytics can reveal reliable patterns.',
  },
  {
    title: 'Review Overview and Dashboard weekly',
    description:
      'Use calendar + dashboard charts to inspect consistency, session quality, and strategy-level behavior.',
  },
  {
    title: 'Build checklist routines',
    description:
      'Create pre-trade and post-trade checklist collections to reduce impulse decisions and enforce process quality.',
  },
]

export function TutorialPage() {
  return (
    <Container sx={{ py: { xs: 8, md: 12 } }}>
      <Stack spacing={5}>
        <Stack spacing={2} sx={{ maxWidth: 780 }}>
          <Chip
            icon={<SchoolRoundedIcon />}
            label="User Tutorial"
            sx={{ alignSelf: 'flex-start', fontWeight: 600 }}
          />
          <Typography variant="h2">How to Use ALLYouNeedJournal</Typography>
          <Typography color="text.secondary" sx={{ fontSize: '1.05rem' }}>
            Follow this step-by-step flow to set up your journal, capture quality trade data,
            and turn your review routine into a repeatable system.
          </Typography>
        </Stack>

        <Card>
          <CardContent>
            <Stack spacing={2}>
              <Typography variant="h5">Tutorial Video</Typography>
              <Typography color="text.secondary" variant="body2">
                Replace <code>tutorialVideoEmbedUrl</code> in this file with your final tutorial embed URL.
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
                  src={tutorialVideoEmbedUrl}
                  sx={{ border: 0, height: '100%', left: 0, position: 'absolute', top: 0, width: '100%' }}
                  title="ALLYouNeedJournal Tutorial Video"
                />
              </Box>
            </Stack>
          </CardContent>
        </Card>

        <Grid container spacing={3}>
          {tutorialSteps.map((step, index) => (
            <Grid key={step.title} size={{ xs: 12, md: 6 }}>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Stack spacing={2}>
                    <Typography variant="overline">Step {index + 1}</Typography>
                    <Typography variant="h5">{step.title}</Typography>
                    <Typography color="text.secondary">{step.description}</Typography>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        <Alert severity="info">
          Tip: for first-time users, start in Guest mode and add sample data before moving to Pro.
        </Alert>
      </Stack>
    </Container>
  )
}
