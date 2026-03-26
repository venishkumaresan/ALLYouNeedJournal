import { useMemo, useState, type DragEvent } from 'react'
import {
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import DragIndicatorRoundedIcon from '@mui/icons-material/DragIndicatorRounded'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import AddCircleOutlineRoundedIcon from '@mui/icons-material/AddCircleOutlineRounded'
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded'
import { useNavigate, useParams } from 'react-router-dom'
import type { ChecklistCollection, ChecklistItem } from '../types'

type EditorMode = 'create-section' | 'create-item' | 'edit'

interface EditorState {
  mode: EditorMode
  item: ChecklistItem | null
  title: string
  sectionId: string
}

interface DragState {
  itemId: string
  kind: ChecklistItem['kind']
  sectionId?: string
}

const initialEditorState: EditorState = {
  mode: 'create-item',
  item: null,
  title: '',
  sectionId: '',
}

export function ChecklistPage({
  collections,
  items,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
  onReorderItems,
}: {
  collections: ChecklistCollection[]
  items: ChecklistItem[]
  onAddItem: (
    entry: Omit<ChecklistItem, 'id' | 'createdAt' | 'completed'> & { completed?: boolean },
  ) => Promise<void>
  onUpdateItem: (id: string, value: Partial<ChecklistItem>) => Promise<void>
  onDeleteItem: (item: ChecklistItem) => Promise<void>
  onReorderItems: (
    entries: Array<Pick<ChecklistItem, 'id' | 'order' | 'sectionId'>>,
  ) => Promise<void>
}) {
  const navigate = useNavigate()
  const { checklistCollectionId = '' } = useParams()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editor, setEditor] = useState<EditorState>(initialEditorState)
  const [dragState, setDragState] = useState<DragState | null>(null)

  const collection = collections.find((item) => item.id === checklistCollectionId) ?? null
  const checklistItems = useMemo(
    () =>
      items
        .filter((item) => item.checklistCollectionId === checklistCollectionId)
        .sort((left, right) => left.order - right.order),
    [checklistCollectionId, items],
  )
  const sectionItems = checklistItems.filter((item) => item.kind === 'section')
  const unsectionedItems = checklistItems.filter(
    (item) => item.kind === 'item' && !item.sectionId,
  )

  const nextOrder =
    checklistItems.reduce((highestOrder, item) => Math.max(highestOrder, item.order), -1) + 1

  const openCreateSection = () => {
    setEditor({
      mode: 'create-section',
      item: null,
      title: '',
      sectionId: '',
    })
    setDialogOpen(true)
  }

  const openCreateItem = (sectionId = '') => {
    setEditor({
      mode: 'create-item',
      item: null,
      title: '',
      sectionId,
    })
    setDialogOpen(true)
  }

  const openEdit = (item: ChecklistItem) => {
    setEditor({
      mode: 'edit',
      item,
      title: item.title,
      sectionId: item.sectionId ?? '',
    })
    setDialogOpen(true)
  }

  const closeDialog = () => {
    setDialogOpen(false)
    setEditor(initialEditorState)
  }

  const handleSubmit = async () => {
    const title = editor.title.trim()

    if (!title || !checklistCollectionId) {
      return
    }

    if (editor.mode === 'edit' && editor.item) {
      const nextSectionId =
        editor.item.kind === 'section' ? undefined : editor.sectionId || undefined

      await onUpdateItem(editor.item.id, {
        title,
        sectionId: nextSectionId,
      })
      closeDialog()
      return
    }

    await onAddItem({
      title,
      checklistCollectionId,
      kind: editor.mode === 'create-section' ? 'section' : 'item',
      sectionId: editor.mode === 'create-item' ? editor.sectionId || undefined : undefined,
      order: nextOrder,
    })
    closeDialog()
  }

  const handleToggle = async (item: ChecklistItem) => {
    if (item.kind !== 'item') {
      return
    }

    await onUpdateItem(item.id, { completed: !item.completed })
  }

  const reorderEntries = async (
    sourceId: string,
    targetId: string,
    kind: ChecklistItem['kind'],
    targetSectionId?: string,
  ) => {
    if (sourceId === targetId) {
      return
    }

    const sourceItem = checklistItems.find((item) => item.id === sourceId)
    const targetItem = checklistItems.find((item) => item.id === targetId)

    if (!sourceItem || !targetItem || sourceItem.kind !== kind || targetItem.kind !== kind) {
      return
    }

    if (kind === 'section') {
      const sections = [...sectionItems]
      const sourceIndex = sections.findIndex((item) => item.id === sourceId)
      const targetIndex = sections.findIndex((item) => item.id === targetId)

      if (sourceIndex === -1 || targetIndex === -1) {
        return
      }

      const [moved] = sections.splice(sourceIndex, 1)
      sections.splice(targetIndex, 0, moved)

      await onReorderItems(
        sections.map((item, index) => ({
          id: item.id,
          order: index,
        })),
      )
      return
    }

    const sourceSectionId = sourceItem.sectionId
    const nextSectionId = targetSectionId ?? targetItem.sectionId
    const sourceGroup = checklistItems
      .filter((item) => item.kind === 'item' && item.sectionId === sourceSectionId)
      .sort((left, right) => left.order - right.order)
    const targetGroup =
      sourceSectionId === nextSectionId
        ? sourceGroup
        : checklistItems
            .filter((item) => item.kind === 'item' && item.sectionId === nextSectionId)
            .sort((left, right) => left.order - right.order)

    const sourceIndex = sourceGroup.findIndex((item) => item.id === sourceId)
    const targetIndex = targetGroup.findIndex((item) => item.id === targetId)

    if (sourceIndex === -1 || targetIndex === -1) {
      return
    }

    const updates: Array<Pick<ChecklistItem, 'id' | 'order' | 'sectionId'>> = []

    if (sourceSectionId === nextSectionId) {
      const reordered = [...sourceGroup]
      const [moved] = reordered.splice(sourceIndex, 1)
      reordered.splice(targetIndex, 0, moved)

      reordered.forEach((item, index) => {
        updates.push({
          id: item.id,
          order: index,
          sectionId: item.sectionId,
        })
      })
    } else {
      const nextSourceGroup = [...sourceGroup]
      const [moved] = nextSourceGroup.splice(sourceIndex, 1)
      const nextTargetGroup = [...targetGroup]
      nextTargetGroup.splice(targetIndex, 0, {
        ...moved,
        sectionId: nextSectionId,
      })

      nextSourceGroup.forEach((item, index) => {
        updates.push({
          id: item.id,
          order: index,
          sectionId: item.sectionId,
        })
      })

      nextTargetGroup.forEach((item, index) => {
        updates.push({
          id: item.id,
          order: index,
          sectionId: item.sectionId,
        })
      })
    }

    await onReorderItems(updates)
  }

  const moveItemToSectionEnd = async (sourceId: string, targetSectionId?: string) => {
    const sourceItem = checklistItems.find((item) => item.id === sourceId)

    if (!sourceItem || sourceItem.kind !== 'item') {
      return
    }

    const sourceGroup = checklistItems
      .filter((item) => item.kind === 'item' && item.sectionId === sourceItem.sectionId)
      .sort((left, right) => left.order - right.order)
    const targetGroup = checklistItems
      .filter((item) => item.kind === 'item' && item.sectionId === targetSectionId)
      .sort((left, right) => left.order - right.order)

    const nextSourceGroup = sourceGroup.filter((item) => item.id !== sourceId)
    const nextTargetGroup =
      sourceItem.sectionId === targetSectionId
        ? nextSourceGroup
        : [...targetGroup, { ...sourceItem, sectionId: targetSectionId }]

    const updates: Array<Pick<ChecklistItem, 'id' | 'order' | 'sectionId'>> = []

    nextSourceGroup.forEach((item, index) => {
      updates.push({
        id: item.id,
        order: index,
        sectionId: item.sectionId,
      })
    })

    nextTargetGroup.forEach((item, index) => {
      updates.push({
        id: item.id,
        order: index,
        sectionId: item.sectionId,
      })
    })

    if (sourceItem.sectionId === targetSectionId && sourceGroup.at(-1)?.id === sourceId) {
      return
    }

    await onReorderItems(updates)
  }

  const handleDragStart = (item: ChecklistItem) => (event: DragEvent<HTMLElement>) => {
    setDragState({
      itemId: item.id,
      kind: item.kind,
      sectionId: item.sectionId,
    })
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', item.id)
  }

  const handleDragEnd = () => {
    setDragState(null)
  }

  const handleDropOnItem =
    (target: ChecklistItem) => async (event: DragEvent<HTMLElement>) => {
      event.preventDefault()

      if (!dragState) {
        return
      }

      await reorderEntries(
        dragState.itemId,
        target.id,
        dragState.kind,
        target.kind === 'item' ? target.sectionId : undefined,
      )
      setDragState(null)
    }

  const allowDrop =
    (kind: ChecklistItem['kind']) => (event: DragEvent<HTMLElement>) => {
      if (dragState?.kind !== kind) {
        return
      }

      event.preventDefault()
      event.dataTransfer.dropEffect = 'move'
    }

  const handleDropOnSectionContainer =
    (sectionId?: string) => async (event: DragEvent<HTMLElement>) => {
      event.preventDefault()

      if (!dragState || dragState.kind !== 'item') {
        return
      }

      await moveItemToSectionEnd(dragState.itemId, sectionId)
      setDragState(null)
    }

  const renderItemRow = (item: ChecklistItem) => (
    <Stack
      alignItems="center"
      draggable
      direction="row"
      key={item.id}
      onDragEnd={handleDragEnd}
      onDragOver={allowDrop('item')}
      onDragStart={handleDragStart(item)}
      onDrop={handleDropOnItem(item)}
      spacing={1}
      sx={{
        borderRadius: 1,
        cursor: 'grab',
        minHeight: 40,
        px: 0.5,
        py: 0.5,
        '&:hover': {
          backgroundColor: 'rgba(26, 29, 35, 0.04)',
        },
        opacity: dragState?.itemId === item.id ? 0.5 : 1,
      }}
    >
      <DragIndicatorRoundedIcon color="disabled" fontSize="small" />
      <Checkbox
        checked={item.completed}
        onChange={() => void handleToggle(item)}
        size="small"
      />
      <Typography
        sx={{
          flex: 1,
          textDecoration: item.completed ? 'line-through' : 'none',
        }}
        variant="body2"
      >
        {item.title}
      </Typography>
      <IconButton aria-label="Edit checklist item" onClick={() => openEdit(item)} size="small">
        <EditOutlinedIcon fontSize="small" />
      </IconButton>
      <IconButton
        aria-label="Delete checklist item"
        color="error"
        onClick={() => void onDeleteItem(item)}
        size="small"
      >
        <DeleteOutlineIcon fontSize="small" />
      </IconButton>
    </Stack>
  )

  if (!collection) {
    return (
      <Stack spacing={3}>
        <Button
          startIcon={<ArrowBackRoundedIcon />}
          sx={{ alignSelf: 'flex-start' }}
          onClick={() => navigate('/app/checklist')}
          variant="outlined"
        >
          Back to Checklist Collections
        </Button>
        <Paper sx={{ p: 3 }}>
          <Typography variant="h5">Checklist collection not found</Typography>
        </Paper>
      </Stack>
    )
  }

  return (
    <Stack spacing={3}>
      <Stack spacing={1.5}>
        <Button
          startIcon={<ArrowBackRoundedIcon />}
          sx={{ alignSelf: 'flex-start' }}
          onClick={() => navigate('/app/checklist')}
          variant="outlined"
        >
          Back to Checklist Collections
        </Button>

        <Box>
          <Typography variant="h4">{collection.name}</Typography>
          <Typography color="text.secondary">
            {collection.description || 'Maintain a consistent routine with this checklist.'}
          </Typography>
        </Box>
      </Stack>

      <Paper sx={{ p: { xs: 2, md: 3 } }}>
        <Stack spacing={3}>
          <Stack
            alignItems={{ xs: 'stretch', sm: 'center' }}
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            spacing={2}
          >
            <Typography variant="h6">Checklist</Typography>
            <Stack direction="row" spacing={1}>
              <Button
                onClick={openCreateSection}
                startIcon={<AddCircleOutlineRoundedIcon />}
                variant="outlined"
              >
                Add Header
              </Button>
              <Button
                onClick={() => openCreateItem()}
                startIcon={<AddCircleOutlineRoundedIcon />}
                variant="contained"
              >
                Add Item
              </Button>
            </Stack>
          </Stack>

          {unsectionedItems.length ? (
            <Stack spacing={0.5}>
              {unsectionedItems.map((item) => renderItemRow(item))}
              <Divider sx={{ pt: 1 }} />
            </Stack>
          ) : null}

          {sectionItems.map((section) => {
            const children = checklistItems.filter(
              (item) => item.kind === 'item' && item.sectionId === section.id,
            ).sort((left, right) => left.order - right.order)

            return (
              <Stack key={section.id} spacing={1}>
                <Stack
                  alignItems="center"
                  draggable
                  direction="row"
                  onDragEnd={handleDragEnd}
                  onDragOver={allowDrop('section')}
                  onDragStart={handleDragStart(section)}
                  onDrop={handleDropOnItem(section)}
                  spacing={1}
                  sx={{
                    borderRadius: 1,
                    cursor: 'grab',
                    px: 0.5,
                    py: 0.5,
                    '&:hover': {
                      backgroundColor: 'rgba(26, 29, 35, 0.04)',
                    },
                    opacity: dragState?.itemId === section.id ? 0.5 : 1,
                  }}
                >
                  <DragIndicatorRoundedIcon color="disabled" fontSize="small" />
                  <Typography sx={{ flex: 1, fontWeight: 700 }} variant="h6">
                    {section.title}
                  </Typography>
                  <Button onClick={() => openCreateItem(section.id)} size="small" variant="text">
                    Add Item
                  </Button>
                  <IconButton
                    aria-label="Edit checklist header"
                    onClick={() => openEdit(section)}
                    size="small"
                  >
                    <EditOutlinedIcon fontSize="small" />
                  </IconButton>
                  <IconButton
                    aria-label="Delete checklist header"
                    color="error"
                    onClick={() => void onDeleteItem(section)}
                    size="small"
                  >
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                </Stack>

                <Stack
                  spacing={0.5}
                  sx={{
                    borderRadius: 1,
                    minHeight: 24,
                    pl: { xs: 0, sm: 2 },
                  }}
                  onDragOver={allowDrop('item')}
                  onDrop={handleDropOnSectionContainer(section.id)}
                >
                  {children.length ? (
                    children.map((item) => renderItemRow(item))
                  ) : (
                    <Typography color="text.secondary" variant="body2">
                      No items in this header yet.
                    </Typography>
                  )}
                </Stack>

                <Divider />
              </Stack>
            )
          })}

          {!sectionItems.length && !unsectionedItems.length ? (
            <Typography color="text.secondary" variant="body2">
              No checklist content yet. Add a header or item to start building it.
            </Typography>
          ) : null}

          {unsectionedItems.length || dragState?.kind === 'item' ? (
            <Stack
              onDragOver={allowDrop('item')}
              onDrop={handleDropOnSectionContainer(undefined)}
              spacing={0.5}
              sx={{ borderRadius: 1, minHeight: 24 }}
            />
          ) : null}
        </Stack>
      </Paper>

      <Dialog fullWidth maxWidth="sm" onClose={closeDialog} open={dialogOpen}>
        <DialogTitle>
          {editor.mode === 'create-section' ? 'Add Header' : null}
          {editor.mode === 'create-item' ? 'Add Checklist Item' : null}
          {editor.mode === 'edit' ? 'Edit Checklist Entry' : null}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              autoFocus
              fullWidth
              label={editor.mode === 'create-section' || editor.item?.kind === 'section' ? 'Header' : 'Checklist Item'}
              value={editor.title}
              onChange={(event) => setEditor((current) => ({ ...current, title: event.target.value }))}
            />

            {editor.mode !== 'create-section' && editor.item?.kind !== 'section' ? (
              <TextField
                fullWidth
                label="Header"
                select
                value={editor.sectionId}
                onChange={(event) =>
                  setEditor((current) => ({ ...current, sectionId: event.target.value }))
                }
              >
                <MenuItem value="">No Header</MenuItem>
                {sectionItems
                  .filter((section) => section.id !== editor.item?.id)
                  .map((section) => (
                    <MenuItem key={section.id} value={section.id}>
                      {section.title}
                    </MenuItem>
                  ))}
              </TextField>
            ) : null}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDialog}>Cancel</Button>
          <Button onClick={() => void handleSubmit()} variant="contained">
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  )
}
