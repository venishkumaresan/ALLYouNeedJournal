import { useState } from 'react'
import {
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import { useNavigate } from 'react-router-dom'
import { useAppFeedback } from '../contexts/AppFeedbackContext'
import type { JournalCollection } from '../types'

export function JournalCollectionsPage({
  journals,
  onCreateJournal,
  onDeleteJournal,
}: {
  journals: JournalCollection[]
  onCreateJournal: (entry: Omit<JournalCollection, 'id'>) => Promise<void>
  onDeleteJournal: (id: string) => Promise<void>
}) {
  const navigate = useNavigate()
  const feedback = useAppFeedback()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [journalToDelete, setJournalToDelete] = useState<JournalCollection | null>(null)
  const [name, setName] = useState('')
  const [strategy, setStrategy] = useState('')

  const handleCreateJournal = async () => {
    if (!name.trim()) {
      return
    }

    feedback.showLoader('Creating journal...')

    try {
      await onCreateJournal({
        name: name.trim(),
        strategy: strategy.trim(),
      })
      setDialogOpen(false)
      setName('')
      setStrategy('')
      feedback.showNotification('Journal created.')
    } catch (error) {
      feedback.showError(error, 'Unable to create journal.')
    } finally {
      feedback.hideLoader()
    }
  }

  const handleDeleteJournal = async () => {
    if (!journalToDelete) {
      return
    }

    feedback.showLoader('Deleting journal...')

    try {
      await onDeleteJournal(journalToDelete.id)
      feedback.showNotification('Journal deleted.')
      setDeleteDialogOpen(false)
      setJournalToDelete(null)
    } catch (error) {
      feedback.showError(error, 'Unable to delete journal.')
    } finally {
      feedback.hideLoader()
    }
  }

  return (
    <Stack spacing={4}>
      <Stack
        alignItems={{ xs: 'flex-start', md: 'center' }}
        direction={{ xs: 'column', md: 'row' }}
        justifyContent="space-between"
        spacing={2}
      >
        <Box>
          <Typography variant="h4">Journals</Typography>
          <Typography color="text.secondary">
            Organize trades into separate journals by strategy, market, or account.
          </Typography>
        </Box>
        <Button
          startIcon={<AddRoundedIcon />}
          onClick={() => setDialogOpen(true)}
          variant="contained"
        >
          Create Journal
        </Button>
      </Stack>

      <Grid container spacing={3}>
        {journals.map((journal) => (
          <Grid key={journal.id} size={{ xs: 12, md: 6, xl: 4 }}>
            <Card sx={{ height: '100%', position: 'relative' }}>
              <IconButton
                aria-label={`Delete ${journal.name}`}
                color="error"
                onClick={(event) => {
                  event.preventDefault()
                  event.stopPropagation()
                  setJournalToDelete(journal)
                  setDeleteDialogOpen(true)
                }}
                sx={{ position: 'absolute', right: 8, top: 8, zIndex: 1 }}
              >
                <DeleteOutlineIcon fontSize="small" />
              </IconButton>
              <CardActionArea
                sx={{ height: '100%' }}
                onClick={() => navigate(`/app/journal/${journal.id}`)}
              >
                <CardContent sx={{ height: '100%' }}>
                  <Stack justifyContent="space-between" spacing={3} sx={{ height: '100%' }}>
                    <Stack spacing={1}>
                      <Typography variant="overline">Journal</Typography>
                      <Typography variant="h5">{journal.name}</Typography>
                      <Typography color="text.secondary">
                        {journal.strategy || 'General trading journal'}
                      </Typography>
                    </Stack>
                    <Stack alignItems="center" direction="row" spacing={1}>
                      <Typography color="text.secondary" variant="body2">
                        Open journal
                      </Typography>
                      <ArrowForwardRoundedIcon fontSize="small" />
                    </Stack>
                  </Stack>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        ))}

        {!journals.length ? (
          <Grid size={{ xs: 12 }}>
            <Card>
              <CardContent>
                <Container maxWidth="sm" sx={{ py: 4, textAlign: 'center' }}>
                  <Stack spacing={2}>
                    <Typography variant="h5">Create your first journal</Typography>
                    <Typography color="text.secondary">
                      Start with a strategy name, account label, or market focus and keep each set
                      of records separated cleanly.
                    </Typography>
                    <Button
                      sx={{ alignSelf: 'center' }}
                      variant="contained"
                      onClick={() => setDialogOpen(true)}
                    >
                      Create Journal
                    </Button>
                  </Stack>
                </Container>
              </CardContent>
            </Card>
          </Grid>
        ) : null}
      </Grid>

      <Dialog fullWidth maxWidth="sm" open={dialogOpen} onClose={() => setDialogOpen(false)}>
        <DialogTitle>Create Journal</DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            <TextField
              fullWidth
              label="Journal Name"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
            <TextField
              fullWidth
              label="Strategy / Description"
              value={strategy}
              onChange={(event) => setStrategy(event.target.value)}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button onClick={() => void handleCreateJournal()} variant="contained">
            Create
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        fullWidth
        maxWidth="xs"
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
      >
        <DialogTitle>Delete Journal</DialogTitle>
        <DialogContent>
          <Typography color="text.secondary">
            Delete "{journalToDelete?.name}" and all trade entries in it?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setDeleteDialogOpen(false)
              setJournalToDelete(null)
            }}
          >
            Cancel
          </Button>
          <Button color="error" onClick={() => void handleDeleteJournal()} variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  )
}
