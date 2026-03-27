import { useEffect, useState } from 'react'
import {
  Card,
  CardContent,
  Chip,
  Grid,
  Stack,
  Typography,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Divider,
  CircularProgress,
} from '@mui/material'
import MailOutlineRoundedIcon from '@mui/icons-material/MailOutlineRounded'
import DeleteIcon from '@mui/icons-material/Delete'
import PersonIcon from '@mui/icons-material/Person'
import EmailIcon from '@mui/icons-material/Email'
import ScheduleIcon from '@mui/icons-material/Schedule'
import {
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  Timestamp,
  deleteDoc,
  doc,
} from 'firebase/firestore'
import { format } from 'date-fns'
import { useAppFeedback } from '../contexts/AppFeedbackContext'
import { db } from '../firebase'

interface ContactMessage {
  id: string
  name: string
  email: string
  subject: string
  message: string
  createdAt?: Timestamp
}

function formatCreatedAt(value?: Timestamp) {
  if (!value) {
    return 'Unknown time'
  }

  return format(value.toDate(), 'dd MMM yyyy, hh:mm a')
}

export function ContactMessagesPage() {
  const feedback = useAppFeedback()
  const [messages, setMessages] = useState<ContactMessage[]>([])
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; message: ContactMessage | null }>({
    open: false,
    message: null,
  })
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDeleteMessage = async (message: ContactMessage) => {
    setIsDeleting(true)
    try {
      await deleteDoc(doc(db, 'contactMessages', message.id))
      feedback.showNotification('Message deleted successfully.', 'success')
      setDeleteDialog({ open: false, message: null })
    } catch (error) {
      feedback.showError(error, 'Failed to delete message.')
    } finally {
      setIsDeleting(false)
    }
  }

  useEffect(() => {
    const messagesQuery = query(
      collection(db, 'contactMessages'),
      orderBy('createdAt', 'desc'),
      limit(100),
    )

    const unsubscribe = onSnapshot(
      messagesQuery,
      (snapshot) => {
        setMessages(
          snapshot.docs.map((snapshotDoc) => {
            const data = snapshotDoc.data() as Partial<ContactMessage>

            return {
              id: snapshotDoc.id,
              name: data.name ?? 'Unknown sender',
              email: data.email ?? 'Unknown email',
              subject: data.subject ?? 'No subject',
              message: data.message ?? '',
              createdAt: data.createdAt,
            }
          }),
        )
      },
      (error) => {
        feedback.showError(error, 'Unable to load contact messages.')
      },
    )

    return unsubscribe
  }, []) // Remove feedback from dependencies

  return (
    <>
      <Stack spacing={4}>
        <Stack spacing={1}>
          <Typography variant="h4">Contact Messages</Typography>
          <Typography color="text.secondary">
            Messages submitted from the public Contact page.
          </Typography>
        </Stack>

        {messages.length ? (
          <Grid container spacing={3}>
            {messages.map((item) => (
              <Grid key={item.id} size={{ xs: 12, lg: 6 }}>
                <Card
                  sx={{
                    height: '100%',
                    transition: 'all 0.2s ease-in-out',
                    '&:hover': {
                      boxShadow: (theme) => theme.shadows[4],
                      transform: 'translateY(-2px)',
                    },
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Stack spacing={2.5}>
                      {/* Header with subject and delete button */}
                      <Stack
                        alignItems="center"
                        direction="row"
                        justifyContent="space-between"
                        spacing={2}
                      >
                        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 0, flex: 1 }}>
                          <MailOutlineRoundedIcon color="primary" fontSize="small" />
                          <Typography
                            variant="h6"
                            sx={{
                              fontWeight: 600,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {item.subject}
                          </Typography>
                        </Stack>
                        <Tooltip title="Delete message">
                          <span>
                            <IconButton
                              size="small"
                              color="error"
                              onClick={(e) => {
                                e.stopPropagation()
                                setDeleteDialog({ open: true, message: item })
                              }}
                              disabled={isDeleting}
                              sx={{
                                transition: 'all 0.2s ease-in-out',
                                '&:hover': {
                                  backgroundColor: 'error.light',
                                  color: 'white',
                                  transform: 'scale(1.1)',
                                },
                                '&:disabled': {
                                  opacity: 0.5,
                                },
                              }}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </span>
                        </Tooltip>
                      </Stack>

                      <Divider />

                      {/* Sender info */}
                      <Stack spacing={1.5}>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <PersonIcon fontSize="small" color="action" />
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {item.name}
                          </Typography>
                        </Stack>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <EmailIcon fontSize="small" color="action" />
                          <Typography variant="body2" color="text.secondary">
                            {item.email}
                          </Typography>
                        </Stack>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <ScheduleIcon fontSize="small" color="action" />
                          <Typography variant="body2" color="text.secondary">
                            {formatCreatedAt(item.createdAt)}
                          </Typography>
                        </Stack>
                      </Stack>

                      <Divider />

                      {/* Message content */}
                      <Box>
                        <Typography
                          variant="body1"
                          sx={{
                            whiteSpace: 'pre-wrap',
                            lineHeight: 1.6,
                            color: 'text.primary',
                          }}
                        >
                          {item.message || 'No message body provided.'}
                        </Typography>
                      </Box>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        ) : (
          <Card sx={{ border: '2px dashed', borderColor: 'divider' }}>
            <CardContent sx={{ textAlign: 'center', py: 6 }}>
              <MailOutlineRoundedIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
              <Typography variant="h6" color="text.secondary" gutterBottom>
                No contact messages yet
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Messages from the contact form will appear here.
              </Typography>
            </CardContent>
          </Card>
        )}
      </Stack>

      {/* Delete confirmation dialog */}
      <Dialog
        open={deleteDialog.open}
        onClose={() => !isDeleting && setDeleteDialog({ open: false, message: null })}
        maxWidth="sm"
        fullWidth
        disableEscapeKeyDown={isDeleting}
      >
        <DialogTitle>Delete Message</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete the message from{' '}
            <strong>{deleteDialog.message?.name}</strong> with subject "{deleteDialog.message?.subject}"?
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setDeleteDialog({ open: false, message: null })}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button
            onClick={() => deleteDialog.message && handleDeleteMessage(deleteDialog.message)}
            color="error"
            variant="contained"
            disabled={isDeleting}
            startIcon={isDeleting ? <CircularProgress size={16} color="inherit" /> : null}
          >
            {isDeleting ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
