import {
  Button,
  Card,
  CardContent,
  Container,
  Grid,
  Stack,
  TextField,
  Typography,
} from '@mui/material'

export function ContactPage() {
  return (
    <Container sx={{ py: { xs: 8, md: 12 } }}>
      <Grid container spacing={4}>
        <Grid size={{ xs: 12, md: 5 }}>
          <Stack spacing={2}>
            <Typography variant="overline">Contact Us</Typography>
            <Typography variant="h2">Talk to us about the product.</Typography>
            <Typography color="text.secondary">
              Use this page as the public contact point for feedback, support requests, or product
              conversations. You can wire it to email or a backend form handler later.
            </Typography>
          </Stack>
        </Grid>
        <Grid size={{ xs: 12, md: 7 }}>
          <Card>
            <CardContent>
              <Stack component="form" spacing={2.5}>
                <TextField fullWidth label="Name" />
                <TextField fullWidth label="Email" type="email" />
                <TextField fullWidth label="Subject" />
                <TextField fullWidth label="Message" minRows={5} multiline />
                <Button sx={{ alignSelf: 'flex-start' }} variant="contained">
                  Send Message
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  )
}
