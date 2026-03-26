import { useState } from 'react'
import {
  Box,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import ChecklistRoundedIcon from '@mui/icons-material/ChecklistRounded'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import AddCircleOutlineRoundedIcon from '@mui/icons-material/AddCircleOutlineRounded'
import { useNavigate } from 'react-router-dom'
import type { ChecklistCollection } from '../types'

export function ChecklistCollectionsPage({
  collections,
  onCreateCollection,
  onDeleteCollection,
}: {
  collections: ChecklistCollection[]
  onCreateCollection: (entry: { name: string; description: string }) => Promise<void>
  onDeleteCollection: (id: string) => Promise<void>
}) {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)

  const handleCreate = async () => {
    if (!name.trim()) {
      return
    }

    await onCreateCollection({
      name: name.trim(),
      description: description.trim(),
    })
    setName('')
    setDescription('')
    setDialogOpen(false)
  }

  return (
    <Stack spacing={4}>
      <Box>
        <Card>
          <CardContent>
            <Stack
              alignItems={{ xs: 'flex-start', md: 'center' }}
              direction={{ xs: 'column', md: 'row' }}
              spacing={2}
            >
              <Box
                sx={{
                  alignItems: 'center',
                  backgroundColor: 'rgba(26, 29, 35, 0.06)',
                  borderRadius: 3,
                  display: 'inline-flex',
                  height: 56,
                  justifyContent: 'center',
                  width: 56,
                }}
              >
                <ChecklistRoundedIcon color="primary" />
              </Box>
              <Box>
                <Typography variant="h4">Checklist Collections</Typography>
                <Typography color="text.secondary">
                  Organize your routines into separate pre-trade, post-trade, or review checklists.
                </Typography>
              </Box>
            </Stack>
          </CardContent>
        </Card>
      </Box>

      <Card>
        <CardContent>
          <Stack spacing={3}>
            <Stack
              alignItems={{ xs: 'flex-start', sm: 'center' }}
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              spacing={2}
            >
              <Stack spacing={0.5}>
                <Typography variant="h6">Collections</Typography>
                <Typography color="text.secondary" variant="body2">
                  Create separate checklist groups and open them one by one.
                </Typography>
              </Stack>
              <IconButton
                aria-label="Add checklist collection"
                color="primary"
                onClick={() => setDialogOpen(true)}
                sx={{
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 3,
                }}
              >
                <AddCircleOutlineRoundedIcon />
              </IconButton>
            </Stack>

            <List disablePadding>
              {collections.map((collection) => (
                <ListItem
                  disablePadding
                  key={collection.id}
                  secondaryAction={
                    <Stack direction="row" spacing={1}>
                      <Button
                        endIcon={<ArrowForwardRoundedIcon />}
                        onClick={() => navigate(`/app/checklist/${collection.id}`)}
                        variant="outlined"
                      >
                        Open
                      </Button>
                      <IconButton
                        aria-label="Delete checklist collection"
                        color="error"
                        onClick={() => void onDeleteCollection(collection.id)}
                      >
                        <DeleteOutlineIcon />
                      </IconButton>
                    </Stack>
                  }
                  sx={{
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                    px: 0,
                  }}
                >
                  <ListItemButton sx={{ borderRadius: 2, py: 1.5 }}>
                    <ListItemText
                      primary={collection.name}
                      secondary={
                        collection.description ||
                        'Keep related checklist items together in one collection.'
                      }
                      primaryTypographyProps={{ sx: { fontWeight: 600 } }}
                    />
                  </ListItemButton>
                </ListItem>
              ))}
            </List>

            {collections.length === 0 ? (
              <Card
                sx={{
                  borderStyle: 'dashed',
                }}
                variant="outlined"
              >
                <CardContent>
                  <Typography color="text.secondary" sx={{ py: 2, textAlign: 'center' }}>
                    No checklist collections yet. Create one to start grouping checklist items.
                  </Typography>
                </CardContent>
              </Card>
            ) : null}
          </Stack>
        </CardContent>
      </Card>

      <Dialog fullWidth maxWidth="sm" onClose={() => setDialogOpen(false)} open={dialogOpen}>
        <DialogTitle>Add Checklist Collection</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              autoFocus
              fullWidth
              label="Collection Name"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
            <TextField
              fullWidth
              label="Description"
              multiline
              minRows={3}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button onClick={() => void handleCreate()} variant="contained">
            Add
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  )
}
