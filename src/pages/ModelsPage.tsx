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
import type { TradeModel } from '../types'

export function ModelsPage({
  models,
  onCreateModel,
  onDeleteModel,
}: {
  models: TradeModel[]
  onCreateModel: (entry: Omit<TradeModel, 'id'>) => Promise<void>
  onDeleteModel: (id: string) => Promise<void>
}) {
  const navigate = useNavigate()
  const feedback = useAppFeedback()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [modelToDelete, setModelToDelete] = useState<TradeModel | null>(null)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')

  const handleCreateModel = async () => {
    if (!name.trim()) {
      return
    }

    feedback.showLoader('Creating model...')
    try {
      await onCreateModel({ name: name.trim(), description: description.trim() })
      feedback.showNotification('Model created.')
      setDialogOpen(false)
      setName('')
      setDescription('')
    } catch (error) {
      feedback.showError(error, 'Unable to create model.')
    } finally {
      feedback.hideLoader()
    }
  }

  const handleDeleteModel = async () => {
    if (!modelToDelete) {
      return
    }

    feedback.showLoader('Deleting model...')

    try {
      await onDeleteModel(modelToDelete.id)
      feedback.showNotification('Model deleted.')
      setDeleteDialogOpen(false)
      setModelToDelete(null)
    } catch (error) {
      feedback.showError(error, 'Unable to delete model.')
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
          <Typography variant="h4">Models</Typography>
          <Typography color="text.secondary">
            Create trading models and track their performance separately.
          </Typography>
        </Box>
        <Button startIcon={<AddRoundedIcon />} onClick={() => setDialogOpen(true)} variant="contained">
          Create Model
        </Button>
      </Stack>

      <Grid container spacing={3}>
        {models.map((model) => (
          <Grid key={model.id} size={{ xs: 12, md: 6, xl: 4 }}>
            <Card sx={{ height: '100%', position: 'relative' }}>
              <IconButton
                aria-label={`Delete ${model.name}`}
                color="error"
                onClick={(event) => {
                  event.preventDefault()
                  event.stopPropagation()
                  setModelToDelete(model)
                  setDeleteDialogOpen(true)
                }}
                sx={{ position: 'absolute', right: 8, top: 8, zIndex: 1 }}
              >
                <DeleteOutlineIcon fontSize="small" />
              </IconButton>
              <CardActionArea sx={{ height: '100%' }} onClick={() => navigate(`/app/models/${model.id}`)}>
                <CardContent>
                  <Stack justifyContent="space-between" spacing={3} sx={{ minHeight: 180 }}>
                    <Stack spacing={1}>
                      <Typography variant="overline">Model</Typography>
                      <Typography variant="h5">{model.name}</Typography>
                      <Typography color="text.secondary">
                        {model.description || 'No description added yet.'}
                      </Typography>
                    </Stack>
                    <Stack alignItems="center" direction="row" spacing={1}>
                      <Typography color="text.secondary" variant="body2">
                        Open analytics
                      </Typography>
                      <ArrowForwardRoundedIcon fontSize="small" />
                    </Stack>
                  </Stack>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        ))}
      </Grid>

      {!models.length ? (
        <Card>
          <CardContent>
            <Container maxWidth="sm" sx={{ py: 4, textAlign: 'center' }}>
              <Stack spacing={2}>
                <Typography variant="h5">No models yet</Typography>
                <Typography color="text.secondary">
                  Create your first model to track strategy-level performance and compare what
                  works best over time.
                </Typography>
                <Button
                  sx={{ alignSelf: 'center' }}
                  variant="contained"
                  onClick={() => setDialogOpen(true)}
                >
                  Create Model
                </Button>
              </Stack>
            </Container>
          </CardContent>
        </Card>
      ) : null}

      <Dialog fullWidth maxWidth="sm" open={dialogOpen} onClose={() => setDialogOpen(false)}>
        <DialogTitle>Create Model</DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            <TextField fullWidth label="Model Name" value={name} onChange={(e) => setName(e.target.value)} />
            <TextField
              fullWidth
              label="Description"
              multiline
              minRows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button onClick={() => void handleCreateModel()} variant="contained">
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
        <DialogTitle>Delete Model</DialogTitle>
        <DialogContent>
          <Typography color="text.secondary">
            Delete "{modelToDelete?.name}" from your models?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setDeleteDialogOpen(false)
              setModelToDelete(null)
            }}
          >
            Cancel
          </Button>
          <Button color="error" onClick={() => void handleDeleteModel()} variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  )
}
