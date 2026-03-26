import { useState } from 'react'
import {
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import { useNavigate } from 'react-router-dom'
import { useAppFeedback } from '../contexts/AppFeedbackContext'
import type { TradeModel } from '../types'

export function ModelsPage({
  models,
  onCreateModel,
}: {
  models: TradeModel[]
  onCreateModel: (entry: Omit<TradeModel, 'id'>) => Promise<void>
}) {
  const navigate = useNavigate()
  const feedback = useAppFeedback()
  const [dialogOpen, setDialogOpen] = useState(false)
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
            <Card sx={{ height: '100%' }}>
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
    </Stack>
  )
}
