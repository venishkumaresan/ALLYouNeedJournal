import { Card, CardContent, Container, Grid, Stack, Typography } from '@mui/material'

const principles = [
  {
    title: 'Clarity over clutter',
    description:
      'The product is designed to keep trade review readable, calm, and useful after long market sessions.',
  },
  {
    title: 'Process over impulse',
    description:
      'Checklists, ratings, and structured entry data make discipline measurable instead of aspirational.',
  },
  {
    title: 'Reflection over raw data',
    description:
      'Analytics matter, but only when they help you understand why a result happened and how to repeat the good.',
  },
]

export function AboutPage() {
  return (
    <Container sx={{ py: { xs: 8, md: 12 } }}>
      <Stack spacing={3} sx={{ maxWidth: 760 }}>
        <Typography variant="overline">About</Typography>
        <Typography variant="h2">A focused workspace for traders who want cleaner review.</Typography>
        <Typography color="text.secondary" sx={{ fontSize: '1.05rem' }}>
          ALLYouNeedJournal is built around a simple idea: good trading improves faster when
          journaling, review, and routine live in one system instead of across scattered notes and
          spreadsheets.
        </Typography>
      </Stack>

      <Grid container spacing={3} sx={{ mt: 2 }}>
        {principles.map((item) => (
          <Grid key={item.title} size={{ xs: 12, md: 4 }}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Stack spacing={2}>
                  <Typography variant="h5">{item.title}</Typography>
                  <Typography color="text.secondary">{item.description}</Typography>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Container>
  )
}
