import { useState, type FormEvent } from 'react'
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
import { addDoc, collection, serverTimestamp } from 'firebase/firestore'
import { useAppFeedback } from '../contexts/AppFeedbackContext'
import { db } from '../firebase'

export function ContactPage() {
  const feedback = useAppFeedback()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const trimmedName = name.trim()
    const trimmedEmail = email.trim()
    const trimmedSubject = subject.trim()
    const trimmedMessage = message.trim()

    if (!trimmedName || !trimmedEmail || !trimmedSubject || !trimmedMessage) {
      feedback.showNotification('Please complete all fields before sending.', 'warning')
      return
    }

    setIsSubmitting(true)
    feedback.showLoader('Sending message...')

    try {
      await addDoc(collection(db, 'contactMessages'), {
        name: trimmedName,
        email: trimmedEmail,
        subject: trimmedSubject,
        message: trimmedMessage,
        createdAt: serverTimestamp(),
      })

      setName('')
      setEmail('')
      setSubject('')
      setMessage('')
      feedback.showNotification('Message sent successfully. We will get back to you soon.')
    } catch (error) {
      feedback.showError(error, 'Unable to send message right now.')
    } finally {
      setIsSubmitting(false)
      feedback.hideLoader()
    }
  }

  return (
    <Container sx={{ py: { xs: 8, md: 12 } }}>
      <Grid container spacing={4}>
        <Grid size={{ xs: 12, md: 5 }}>
          <Stack spacing={2}>
            <Typography variant="overline">Contact Us</Typography>
            <Typography variant="h2">Talk to us about the product.</Typography>
            <Typography color="text.secondary">
              Use this page as the public contact point for feedback, support requests, or product
              conversations.
            </Typography>
          </Stack>
        </Grid>
        <Grid size={{ xs: 12, md: 7 }}>
          <Card>
            <CardContent>
              <Stack component="form" onSubmit={handleSubmit} spacing={2.5}>
                <TextField
                  fullWidth
                  label="Name"
                  onChange={(event) => setName(event.target.value)}
                  required
                  value={name}
                />
                <TextField
                  fullWidth
                  label="Email"
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  type="email"
                  value={email}
                />
                <TextField
                  fullWidth
                  label="Subject"
                  onChange={(event) => setSubject(event.target.value)}
                  required
                  value={subject}
                />
                <TextField
                  fullWidth
                  label="Message"
                  minRows={5}
                  multiline
                  onChange={(event) => setMessage(event.target.value)}
                  required
                  value={message}
                />
                <Button
                  disabled={isSubmitting}
                  sx={{ alignSelf: 'flex-start' }}
                  type="submit"
                  variant="contained"
                >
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
