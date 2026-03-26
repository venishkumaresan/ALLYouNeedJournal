import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Checkbox,
  Chip,
  IconButton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded'
import { useNavigate, useParams } from 'react-router-dom'
import type { JournalCollection, TradeJournalEntry, TradeModel } from '../types'
import { useAppFeedback } from '../contexts/AppFeedbackContext'
import { formatCurrency } from '../lib/tradeAnalytics'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import {
  clearSelectedTrades,
  closeTradeDialog,
  openCreateTradeDialog,
  openEditTradeDialog,
  setSelectedTrades,
  setTradePage,
  setTradeRowsPerPage,
  toggleTradeSelection,
  toggleTradeSelectionForPage,
} from '../store/slices/tradesSlice'
import { TradeDialog } from '../components/TradeDialog'

export function JournalPage({
  journals,
  models,
  trades,
  onAddTrade,
  onDeleteTrade,
  onUpdateTrade,
}: {
  journals: JournalCollection[]
  models: TradeModel[]
  trades: TradeJournalEntry[]
  onAddTrade: (entry: Omit<TradeJournalEntry, 'id'>) => Promise<void>
  onDeleteTrade: (id: string) => Promise<void>
  onUpdateTrade: (
    id: string,
    entry: Omit<TradeJournalEntry, 'id'>,
  ) => Promise<void>
}) {
  const navigate = useNavigate()
  const { journalId = '' } = useParams()
  const dispatch = useAppDispatch()
  const feedback = useAppFeedback()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))
  const dialogOpen = useAppSelector((state) => state.trades.dialogOpen)
  const editingTradeId = useAppSelector((state) => state.trades.editingTradeId)
  const selectedIds = useAppSelector((state) => state.trades.selectedIds)
  const page = useAppSelector((state) => state.trades.page)
  const rowsPerPage = useAppSelector((state) => state.trades.rowsPerPage)

  const journal = journals.find((item) => item.id === journalId) ?? null
  const journalTrades = trades.filter((trade) => trade.journalId === journalId)
  const editingTrade = journalTrades.find((trade) => trade.id === editingTradeId) ?? null
  const paginatedTrades = journalTrades.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage,
  )
  const paginatedIds = paginatedTrades.map((trade) => trade.id)
  const selectedOnPageCount = paginatedIds.filter((id) => selectedIds.includes(id)).length
  const allRowsSelected =
    journalTrades.length > 0 && selectedIds.length === journalTrades.length
  const tagOptions = Array.from(
    new Set(
      trades
        .flatMap((trade) => trade.tag)
        .map((tag) => tag.trim())
        .filter(Boolean),
    ),
  ).sort((left, right) => left.localeCompare(right))

  const renderTagChips = (tags: string[]) =>
    tags.length ? (
      <Stack direction="row" flexWrap="wrap" gap={1}>
        {tags.map((tag) => (
          <Chip key={tag} label={tag} size="small" variant="outlined" />
        ))}
      </Stack>
    ) : (
      'N/A'
    )

  const handleDeleteTrade = async (id: string) => {
    feedback.showLoader('Deleting journal entry...')

    try {
      await onDeleteTrade(id)
      feedback.showNotification('Trade entry deleted.')
      dispatch(clearSelectedTrades())
    } catch (error) {
      feedback.showError(error, 'Unable to delete trade.')
    } finally {
      feedback.hideLoader()
    }
  }

  const handleDeleteSelected = async () => {
    if (!selectedIds.length) {
      return
    }

    feedback.showLoader('Deleting selected journal entries...')

    try {
      await Promise.all(selectedIds.map((id) => onDeleteTrade(id)))
      feedback.showNotification('Selected trade entries deleted.')
      dispatch(clearSelectedTrades())
    } catch (error) {
      feedback.showError(error, 'Unable to delete selected trades.')
    } finally {
      feedback.hideLoader()
    }
  }

  const handleDialogSubmit = async (entry: Omit<TradeJournalEntry, 'id'>) => {
    if (editingTrade) {
      await onUpdateTrade(editingTrade.id, entry)
      dispatch(closeTradeDialog())
      return
    }

    await onAddTrade({ ...entry, journalId })
    dispatch(closeTradeDialog())
  }

  if (!journal) {
    return (
      <Stack spacing={3}>
        <Button
          startIcon={<ArrowBackRoundedIcon />}
          sx={{ alignSelf: 'flex-start' }}
          onClick={() => navigate('/app/journal')}
          variant="outlined"
        >
          Back to Journals
        </Button>
        <Card>
          <CardContent>
            <Typography variant="h5">Journal not found</Typography>
          </CardContent>
        </Card>
      </Stack>
    )
  }

  return (
    <Stack spacing={4}>
      <Stack spacing={2}>
        <Button
          startIcon={<ArrowBackRoundedIcon />}
          sx={{ alignSelf: 'flex-start' }}
          onClick={() => navigate('/app/journal')}
          variant="outlined"
        >
          Back to Journals
        </Button>

        <Stack
          alignItems={{ xs: 'flex-start', md: 'center' }}
          direction={{ xs: 'column', md: 'row' }}
          justifyContent="space-between"
          spacing={2}
        >
          <Box>
            <Typography variant="h4">{journal.name}</Typography>
            <Typography color="text.secondary">
              {journal.strategy || 'Track every trade for this journal here.'}
            </Typography>
          </Box>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <Button
              onClick={() =>
                dispatch(
                  allRowsSelected
                    ? clearSelectedTrades()
                    : setSelectedTrades(journalTrades.map((trade) => trade.id)),
                )
              }
              variant="outlined"
            >
              {allRowsSelected ? 'Clear Selection' : 'Select All'}
            </Button>
            <Button
              color="error"
              disabled={!selectedIds.length}
              startIcon={<DeleteOutlineIcon />}
              onClick={() => void handleDeleteSelected()}
              variant="outlined"
            >
              Delete Selected
            </Button>
            <Button
              startIcon={<AddIcon />}
              onClick={() => dispatch(openCreateTradeDialog())}
              variant="contained"
            >
              Add Trade
            </Button>
          </Stack>
        </Stack>
      </Stack>

      <Card>
        <CardHeader
          title="Trade Table"
          subheader={
            selectedIds.length
              ? `${selectedIds.length} row${selectedIds.length > 1 ? 's' : ''} selected`
              : 'Select rows to edit or delete entries in bulk.'
          }
        />
        <CardContent>
          {isMobile ? (
            <Stack spacing={2}>
              <Stack alignItems="center" direction="row" justifyContent="space-between">
                <Typography color="text.secondary" variant="body2">
                  Select visible rows
                </Typography>
                <Checkbox
                  checked={
                    paginatedTrades.length > 0 &&
                    selectedOnPageCount === paginatedTrades.length
                  }
                  indeterminate={
                    selectedOnPageCount > 0 &&
                    selectedOnPageCount < paginatedTrades.length
                  }
                  onChange={() => dispatch(toggleTradeSelectionForPage(paginatedIds))}
                />
              </Stack>

              {paginatedTrades.map((trade) => (
                <Card key={trade.id} variant="outlined">
                  <CardContent>
                    <Stack spacing={2}>
                      <Stack alignItems="center" direction="row" justifyContent="space-between">
                      <Stack spacing={0.5}>
                        <Typography variant="h6">{trade.asset}</Typography>
                        <Typography color="text.secondary" variant="body2">
                            {trade.date}
                        </Typography>
                      </Stack>
                        <Checkbox
                          checked={selectedIds.includes(trade.id)}
                          onChange={() => dispatch(toggleTradeSelection(trade.id))}
                        />
                      </Stack>

                      <Stack direction="row" flexWrap="wrap" gap={1}>
                        <Chip label={trade.assetType || 'N/A'} size="small" variant="outlined" />
                        <Chip label={trade.session} size="small" variant="outlined" />
                        <Chip
                          label={trade.direction}
                          size="small"
                          sx={{
                            backgroundColor:
                              trade.direction === 'Long' ? 'success.light' : 'error.light',
                            color: trade.direction === 'Long' ? 'success.dark' : 'error.dark',
                            fontWeight: 600,
                          }}
                        />
                        <Chip
                          color={trade.outcome === 'Win' ? 'success' : 'error'}
                          label={trade.outcome}
                          size="small"
                          sx={{ fontWeight: 600 }}
                        />
                      </Stack>

                      <Stack spacing={0.5}>
                        <Typography variant="body2">
                          Initial Capital: {formatCurrency(trade.initialCapital ?? 0)}
                        </Typography>
                        <Typography variant="body2">
                          Current Capital: {formatCurrency(trade.currentCapital ?? 0)}
                        </Typography>
                        <Typography variant="body2">Amount: {formatCurrency(trade.amount)}</Typography>
                        <Box>
                          <Typography component="span" variant="body2">
                            Tag:
                          </Typography>{' '}
                          {renderTagChips(trade.tag)}
                        </Box>
                        <Typography variant="body2">
                          Entry Model: {trade.entryModel || 'N/A'}
                        </Typography>
                        <Typography variant="body2">
                          Entry Time: {trade.entryTime || 'N/A'}
                        </Typography>
                        <Typography variant="body2">
                          Exit Time: {trade.exitTime || 'N/A'}
                        </Typography>
                        <Typography variant="body2">Rating: {trade.rating}/5</Typography>
                        <Typography variant="body2">
                          Description: {trade.description || 'N/A'}
                        </Typography>
                      </Stack>

                      <Stack direction="row" flexWrap="wrap" gap={1}>
                        {trade.customFields.length ? (
                          trade.customFields.map((field) => (
                            <Chip
                              key={field.id}
                              label={`${field.label}: ${field.value}`}
                              size="small"
                              variant="outlined"
                            />
                          ))
                        ) : (
                          <Typography color="text.secondary" variant="body2">
                            No extra columns
                          </Typography>
                        )}
                      </Stack>

                      <Stack direction="row" justifyContent="flex-end" spacing={1}>
                        <IconButton
                          aria-label="Edit trade"
                          onClick={() => dispatch(openEditTradeDialog(trade.id))}
                        >
                          <EditOutlinedIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          aria-label="Delete trade"
                          color="error"
                          onClick={() => void handleDeleteTrade(trade.id)}
                        >
                          <DeleteOutlineIcon fontSize="small" />
                        </IconButton>
                      </Stack>
                    </Stack>
                  </CardContent>
                </Card>
              ))}

              {journalTrades.length === 0 ? (
                <Typography align="center" color="text.secondary" sx={{ py: 4 }}>
                  No trades yet. Add your first trade in this journal.
                </Typography>
              ) : null}
            </Stack>
          ) : (
            <TableContainer sx={{ overflowX: 'auto' }}>
              <Table sx={{ minWidth: 1480 }}>
                <TableHead>
                  <TableRow>
                    <TableCell padding="checkbox">
                      <Checkbox
                        checked={
                          paginatedTrades.length > 0 &&
                          selectedOnPageCount === paginatedTrades.length
                        }
                        indeterminate={
                          selectedOnPageCount > 0 &&
                          selectedOnPageCount < paginatedTrades.length
                        }
                        onChange={() =>
                          dispatch(toggleTradeSelectionForPage(paginatedIds))
                        }
                      />
                    </TableCell>
                    <TableCell>Date</TableCell>
                    <TableCell>Initial Capital</TableCell>
                    <TableCell>Current Capital</TableCell>
                    <TableCell>Asset</TableCell>
                    <TableCell>Asset Type</TableCell>
                    <TableCell>Session</TableCell>
                    <TableCell>Direction</TableCell>
                    <TableCell>Result</TableCell>
                    <TableCell>Amount</TableCell>
                    <TableCell>Tag</TableCell>
                    <TableCell>Entry Model</TableCell>
                    <TableCell>Entry Time</TableCell>
                    <TableCell>Exit Time</TableCell>
                    <TableCell>Rating</TableCell>
                    <TableCell>Description</TableCell>
                    <TableCell>Extra Columns</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paginatedTrades.map((trade) => (
                    <TableRow hover key={trade.id} selected={selectedIds.includes(trade.id)}>
                    <TableCell padding="checkbox">
                      <Checkbox
                          checked={selectedIds.includes(trade.id)}
                          onChange={() => dispatch(toggleTradeSelection(trade.id))}
                      />
                    </TableCell>
                      <TableCell>{trade.date}</TableCell>
                      <TableCell>{formatCurrency(trade.initialCapital ?? 0)}</TableCell>
                      <TableCell>{formatCurrency(trade.currentCapital ?? 0)}</TableCell>
                      <TableCell>{trade.asset}</TableCell>
                      <TableCell>{trade.assetType || 'N/A'}</TableCell>
                      <TableCell>{trade.session}</TableCell>
                      <TableCell>
                        <Chip
                          label={trade.direction}
                          size="small"
                          sx={{
                            backgroundColor:
                              trade.direction === 'Long' ? 'success.light' : 'error.light',
                            color:
                              trade.direction === 'Long' ? 'success.dark' : 'error.dark',
                            fontWeight: 600,
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          color={trade.outcome === 'Win' ? 'success' : 'error'}
                          label={trade.outcome}
                          size="small"
                          sx={{ fontWeight: 600 }}
                        />
                      </TableCell>
                      <TableCell>{formatCurrency(trade.amount)}</TableCell>
                      <TableCell>{renderTagChips(trade.tag)}</TableCell>
                      <TableCell>{trade.entryModel}</TableCell>
                      <TableCell>{trade.entryTime}</TableCell>
                      <TableCell>{trade.exitTime || 'N/A'}</TableCell>
                      <TableCell>{trade.rating}/5</TableCell>
                      <TableCell sx={{ maxWidth: 240 }}>
                        <Tooltip title={trade.description || 'N/A'} placement="top" arrow>
                          <Box
                            sx={{
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                              width: '100%',
                            }}
                          >
                            {trade.description || 'N/A'}
                          </Box>
                        </Tooltip>
                      </TableCell>
                      <TableCell>
                        <Stack direction="row" flexWrap="wrap" gap={1}>
                          {trade.customFields.length ? (
                            trade.customFields.map((field) => (
                              <Chip
                                key={field.id}
                                label={`${field.label}: ${field.value}`}
                                size="small"
                                variant="outlined"
                              />
                            ))
                          ) : (
                            <Typography color="text.secondary" variant="body2">
                              None
                            </Typography>
                          )}
                        </Stack>
                      </TableCell>
                      <TableCell align="right">
                        <Stack direction="row" justifyContent="flex-end" spacing={1}>
                          <IconButton
                            aria-label="Edit trade"
                            onClick={() => dispatch(openEditTradeDialog(trade.id))}
                          >
                            <EditOutlinedIcon fontSize="small" />
                          </IconButton>
                          <IconButton
                            aria-label="Delete trade"
                            color="error"
                            onClick={() => void handleDeleteTrade(trade.id)}
                          >
                            <DeleteOutlineIcon fontSize="small" />
                          </IconButton>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
                  {journalTrades.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={18}>
                        <Typography align="center" color="text.secondary" sx={{ py: 4 }}>
                          No trades yet. Add your first trade in this journal.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : null}
                </TableBody>
              </Table>
            </TableContainer>
          )}
          <TablePagination
            component="div"
            count={journalTrades.length}
            onPageChange={(_, nextPage) => dispatch(setTradePage(nextPage))}
            onRowsPerPageChange={(event) =>
              dispatch(setTradeRowsPerPage(Number(event.target.value)))
            }
            page={page}
            rowsPerPage={rowsPerPage}
            rowsPerPageOptions={[10, 25, 50, 100]}
          />
        </CardContent>
      </Card>

      <TradeDialog
        initialValues={editingTrade}
        models={models}
        tagOptions={tagOptions}
        open={dialogOpen}
        onClose={() => dispatch(closeTradeDialog())}
        onSubmit={handleDialogSubmit}
        submitLabel={editingTrade ? 'Update Entry' : 'Save Entry'}
        title={editingTrade ? 'Edit Journal Entry' : 'Add Journal Entry'}
      />
    </Stack>
  )
}
