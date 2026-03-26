import {
  useEffect,
  useState,
  type Dispatch,
  type FormEvent,
  type KeyboardEvent,
  type SetStateAction,
} from 'react'
import {
  Autocomplete,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  MenuItem,
  Rating,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import { useAppFeedback } from '../contexts/AppFeedbackContext'
import type { CustomField, TradeJournalEntry, TradeModel, TradeOutcome } from '../types'

const sessionOptions = ['London', 'New York', 'Asian', 'Sydney', 'Custom']
const directionOptions = ['Long', 'Short']
const outcomeOptions: TradeOutcome[] = ['Win', 'Lose']
const defaultAssetOptions = ['BTC', 'EURUSD', 'XAUUSD', 'NAS100']
const defaultAssetTypeOptions = ['Forex', 'Stock', 'Crypto', 'Commodity']
const defaultEntryModelOptions = [
  'Breakout',
  'Pullback',
  'Reversal',
  'Trend Continuation',
]

interface TradeDialogProps {
  initialValues?: TradeJournalEntry | null
  models?: TradeModel[]
  tagOptions?: string[]
  open: boolean
  onClose: () => void
  onSubmit: (entry: Omit<TradeJournalEntry, 'id'>) => Promise<void>
  submitLabel?: string
  title?: string
}

interface TradeFormState {
  date: string
  initialCapital: string
  currentCapital: string
  asset: string
  assetType: string
  session: string
  direction: string
  outcome: TradeOutcome
  amount: string
  description: string
  tag: string[]
  entryModelId?: string
  entryModel: string
  entryTime: string
  exitTime: string
  rating: number
  customFields: CustomField[]
}

const initialState: TradeFormState = {
  date: '',
  initialCapital: '',
  currentCapital: '',
  asset: '',
  assetType: 'Forex',
  session: 'London',
  direction: 'Long',
  outcome: 'Win',
  amount: '',
  description: '',
  tag: [],
  entryModelId: undefined,
  entryModel: '',
  entryTime: '',
  exitTime: '',
  rating: 3,
  customFields: [],
}

function mapTradeToFormState(entry: TradeJournalEntry): TradeFormState {
  return {
    date: entry.date,
    initialCapital: String(entry.initialCapital ?? ''),
    currentCapital: String(entry.currentCapital ?? ''),
    asset: entry.asset,
    assetType: entry.assetType,
    session: entry.session,
    direction: entry.direction,
    outcome: entry.outcome,
    amount: String(entry.amount),
    description: entry.description,
    tag: entry.tag,
    entryModelId: entry.entryModelId,
    entryModel: entry.entryModel,
    entryTime: entry.entryTime,
    exitTime: entry.exitTime,
    rating: entry.rating,
    customFields: entry.customFields.map((field) => ({ ...field })),
  }
}

function normalizeTags(values: string[]) {
  return Array.from(
    new Set(
      values
        .flatMap((value) => value.split(','))
        .map((value) => value.trim())
        .filter(Boolean),
    ),
  )
}

export function TradeDialog({
  initialValues = null,
  models = [],
  tagOptions = [],
  open,
  onClose,
  onSubmit,
  submitLabel = 'Save Entry',
  title = 'Add Journal Entry',
}: TradeDialogProps) {
  const feedback = useAppFeedback()
  const [state, setState] = useState<TradeFormState>(initialState)
  const [assetOptions, setAssetOptions] = useState(defaultAssetOptions)
  const [entryModelOptions, setEntryModelOptions] = useState(defaultEntryModelOptions)
  const [assetInput, setAssetInput] = useState(initialState.asset)
  const [entryModelInput, setEntryModelInput] = useState(initialState.entryModel)
  const [tagInput, setTagInput] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    const mergedOptions = Array.from(
      new Set([...defaultEntryModelOptions, ...models.map((model) => model.name).filter(Boolean)]),
    )
    setEntryModelOptions(mergedOptions)
  }, [models])

  useEffect(() => {
    if (!open) {
      return
    }

    if (initialValues) {
      const nextState = mapTradeToFormState(initialValues)
      setState(nextState)
      setAssetInput(nextState.asset)
      setEntryModelInput(nextState.entryModel)
      setTagInput('')
      addOptionIfMissing(nextState.asset, setAssetOptions)
      addOptionIfMissing(nextState.entryModel, setEntryModelOptions)
      return
    }

    setState(initialState)
    setAssetInput(initialState.asset)
    setEntryModelInput(initialState.entryModel)
    setTagInput('')
  }, [initialValues, open])

  const addOptionIfMissing = (
    value: string,
    setOptions: Dispatch<SetStateAction<string[]>>,
  ) => {
    const normalizedValue = value.trim()

    if (!normalizedValue) {
      return
    }

    setOptions((current) =>
      current.some((option) => option.toLowerCase() === normalizedValue.toLowerCase())
        ? current
        : [...current, normalizedValue],
    )
  }

  const isBuiltInOption = (
    value: string,
    defaults: string[],
  ) => defaults.some((option) => option.toLowerCase() === value.toLowerCase())

  const removeOption = (
    value: string,
    field: 'asset' | 'entryModel',
    setOptions: Dispatch<SetStateAction<string[]>>,
    setInput: Dispatch<SetStateAction<string>>,
    fallbackValue: string,
  ) => {
    setOptions((current) =>
      current.filter((option) => option.toLowerCase() !== value.toLowerCase()),
    )

    setState((current) => {
      if (current[field].toLowerCase() !== value.toLowerCase()) {
        return current
      }

      return { ...current, [field]: fallbackValue }
    })

    setInput((current) =>
      current.toLowerCase() === value.toLowerCase() ? fallbackValue : current,
    )
  }

  const commitCreatableValue = (
    rawValue: string,
    field: 'asset' | 'entryModel',
    setOptions: Dispatch<SetStateAction<string[]>>,
    setInput: Dispatch<SetStateAction<string>>,
  ) => {
    const nextValue = rawValue.trim()

    if (!nextValue) {
      return
    }

    updateState(field, nextValue)
    addOptionIfMissing(nextValue, setOptions)
    setInput(nextValue)
  }

  const handleCreatableKeyDown = (
    event: KeyboardEvent<HTMLElement>,
    field: 'asset' | 'entryModel',
    setOptions: Dispatch<SetStateAction<string[]>>,
    setInput: Dispatch<SetStateAction<string>>,
  ) => {
    if (event.key !== 'Enter') {
      return
    }

    event.preventDefault()
    const input = event.target as HTMLInputElement
    commitCreatableValue(input.value, field, setOptions, setInput)
  }

  const preventEnterSubmit = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
    }
  }

  const handleClose = () => {
    if (isSubmitting) {
      return
    }

    setState(initialState)
    setAssetInput(initialState.asset)
    setEntryModelInput(initialState.entryModel)
    setTagInput('')
    onClose()
  }

  const updateState = (
    key: keyof TradeFormState,
    value: string | number | string[] | CustomField[] | undefined,
  ) => {
    setState((current) => ({ ...current, [key]: value }))
  }

  const updateTags = (values: string[]) => {
    updateState('tag', normalizeTags(values))
  }

  const commitTagInput = (rawValue: string) => {
    const nextTags = normalizeTags([rawValue])

    if (!nextTags.length) {
      setTagInput('')
      return
    }

    updateTags([...state.tag, ...nextTags])
    setTagInput('')
  }

  const addCustomField = () => {
    setState((current) => ({
      ...current,
      customFields: [
        ...current.customFields,
        {
          id: crypto.randomUUID(),
          label: '',
          value: '',
        },
      ],
    }))
  }

  const updateCustomField = (
    id: string,
    key: keyof Omit<CustomField, 'id'>,
    value: string,
  ) => {
    setState((current) => ({
      ...current,
      customFields: current.customFields.map((field) =>
        field.id === id ? { ...field, [key]: value } : field,
      ),
    }))
  }

  const removeCustomField = (id: string) => {
    setState((current) => ({
      ...current,
      customFields: current.customFields.filter((field) => field.id !== id),
    }))
  }

  const normalizeAmountByOutcome = (rawAmount: string, outcome: TradeOutcome) => {
    const parsedAmount = Number(rawAmount)

    if (!Number.isFinite(parsedAmount)) {
      return 0
    }

    const absoluteAmount = Math.abs(parsedAmount)
    return outcome === 'Lose' ? -absoluteAmount : absoluteAmount
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsSubmitting(true)
    feedback.showLoader('Saving journal entry...')

    try {
      await onSubmit({
        date: state.date,
        initialCapital: Number(state.initialCapital) || 0,
        currentCapital: Number(state.currentCapital) || 0,
        asset: state.asset,
        assetType: state.assetType,
        session: state.session,
        direction: state.direction,
        outcome: state.outcome,
        amount: normalizeAmountByOutcome(state.amount, state.outcome),
        description: state.description,
        tag: state.tag,
        entryModelId: state.entryModelId,
        entryModel: state.entryModel,
        entryTime: state.entryTime,
        exitTime: state.exitTime,
        rating: state.rating,
        customFields: state.customFields.filter(
          (field) => field.label.trim() || field.value.trim(),
        ),
      })
      handleClose()
    } catch (submitError) {
      feedback.showError(submitError, 'Unable to save trade.')
    } finally {
      feedback.hideLoader()
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog fullWidth maxWidth="md" onClose={handleClose} open={open}>
      <DialogTitle>{title}</DialogTitle>
      <Box component="form" onSubmit={handleSubmit}>
        <DialogContent dividers>
          <Stack spacing={3}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <TextField
                  fullWidth
                  label="Date"
                  required
                  type="date"
                  value={state.date}
                  onChange={(event) => updateState('date', event.target.value)}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <TextField
                  fullWidth
                  label="Initial Capital"
                  required
                  type="number"
                  value={state.initialCapital}
                  onChange={(event) => updateState('initialCapital', event.target.value)}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <TextField
                  fullWidth
                  label="Current Capital"
                  required
                  type="number"
                  value={state.currentCapital}
                  onChange={(event) => updateState('currentCapital', event.target.value)}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Autocomplete
                  freeSolo
                  options={assetOptions}
                  selectOnFocus
                  handleHomeEndKeys
                  value={state.asset}
                  inputValue={assetInput}
                  onChange={(_, value) => {
                    const nextValue = typeof value === 'string' ? value : ''
                    commitCreatableValue(
                      nextValue,
                      'asset',
                      setAssetOptions,
                      setAssetInput,
                    )
                  }}
                  onInputChange={(_, value, reason) => {
                    if (reason === 'input') {
                      setAssetInput(value)
                    }
                  }}
                  renderOption={(props, option) => {
                    const { key, ...optionProps } = props
                    const removable = !isBuiltInOption(option, defaultAssetOptions)

                    return (
                      <Box
                        component="li"
                        key={key}
                        {...optionProps}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 1,
                        }}
                      >
                        <span>{option}</span>
                        {removable ? (
                          <IconButton
                            aria-label={`Remove ${option}`}
                            edge="end"
                            size="small"
                            onClick={(event) => {
                              event.preventDefault()
                              event.stopPropagation()
                              removeOption(
                                option,
                                'asset',
                                setAssetOptions,
                                setAssetInput,
                                '',
                              )
                            }}
                          >
                            <DeleteOutlineIcon fontSize="small" />
                          </IconButton>
                        ) : null}
                      </Box>
                    )
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      fullWidth
                      label="Asset"
                      required
                      helperText="Choose an asset, enter a new one, or remove a custom option from the list."
                      onBlur={(event) => {
                        commitCreatableValue(
                          event.target.value,
                          'asset',
                          setAssetOptions,
                          setAssetInput,
                        )
                      }}
                      onKeyDown={(event) =>
                        handleCreatableKeyDown(
                          event,
                          'asset',
                          setAssetOptions,
                          setAssetInput,
                        )
                      }
                    />
                  )}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <TextField
                  fullWidth
                  label="Asset Type"
                  required
                  select
                  value={state.assetType}
                  onChange={(event) => updateState('assetType', event.target.value)}
                >
                  {defaultAssetTypeOptions.map((option) => (
                    <MenuItem key={option} value={option}>
                      {option}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <TextField
                  fullWidth
                  label="Session"
                  select
                  value={state.session}
                  onChange={(event) => updateState('session', event.target.value)}
                >
                  {sessionOptions.map((option) => (
                    <MenuItem key={option} value={option}>
                      {option}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <TextField
                  fullWidth
                  label="Direction"
                  select
                  value={state.direction}
                  onChange={(event) => updateState('direction', event.target.value)}
                >
                  {directionOptions.map((option) => (
                    <MenuItem key={option} value={option}>
                      {option}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <TextField
                  fullWidth
                  label="Result"
                  select
                  value={state.outcome}
                  onChange={(event) => {
                    const nextOutcome = event.target.value as TradeOutcome
                    updateState('outcome', nextOutcome)

                    if (state.amount) {
                      updateState(
                        'amount',
                        String(normalizeAmountByOutcome(state.amount, nextOutcome)),
                      )
                    }
                  }}
                >
                  {outcomeOptions.map((option) => (
                    <MenuItem key={option} value={option}>
                      {option}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <TextField
                  fullWidth
                  label="Amount"
                  required
                  type="number"
                  value={state.amount}
                  helperText={
                    state.outcome === 'Lose'
                      ? 'Losses are saved as negative values automatically.'
                      : 'Wins are saved as positive values automatically.'
                  }
                  onChange={(event) => {
                    const rawValue = event.target.value

                    if (!rawValue) {
                      updateState('amount', rawValue)
                      return
                    }

                    updateState(
                      'amount',
                      String(normalizeAmountByOutcome(rawValue, state.outcome)),
                    )
                  }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Autocomplete
                  freeSolo
                  multiple
                  options={tagOptions}
                  value={state.tag}
                  inputValue={tagInput}
                  onChange={(_, value) => updateTags(value)}
                  onInputChange={(_, value, reason) => {
                    if (reason === 'input') {
                      if (value.includes(',')) {
                        commitTagInput(value)
                        return
                      }

                      setTagInput(value)
                    }

                    if (reason === 'clear') {
                      setTagInput('')
                    }
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      fullWidth
                      label="Tags"
                      helperText="Separate multiple tags with commas."
                      onBlur={() => commitTagInput(tagInput)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ',') {
                          event.preventDefault()
                          commitTagInput(tagInput)
                        }
                      }}
                    />
                  )}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Autocomplete
                  freeSolo
                  options={entryModelOptions}
                  selectOnFocus
                  handleHomeEndKeys
                  value={state.entryModel}
                  inputValue={entryModelInput}
                  onChange={(_, value) => {
                    const nextValue = typeof value === 'string' ? value : ''
                    const matchedModel = models.find((model) => model.name === nextValue)
                    updateState('entryModelId', matchedModel?.id ?? undefined)
                    commitCreatableValue(nextValue, 'entryModel', setEntryModelOptions, setEntryModelInput)
                  }}
                  onInputChange={(_, value, reason) => {
                    if (reason === 'input') {
                      setEntryModelInput(value)
                      const matchedModel = models.find((model) => model.name === value)
                      updateState('entryModelId', matchedModel?.id ?? undefined)
                    }
                  }}
                  renderOption={(props, option) => {
                    const { key, ...optionProps } = props
                    const removable =
                      !isBuiltInOption(option, defaultEntryModelOptions) &&
                      !models.some((model) => model.name === option)

                    return (
                      <Box
                        component="li"
                        key={key}
                        {...optionProps}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 1,
                        }}
                      >
                        <span>{option}</span>
                        {removable ? (
                          <IconButton
                            aria-label={`Remove ${option}`}
                            edge="end"
                            size="small"
                            onClick={(event) => {
                              event.preventDefault()
                              event.stopPropagation()
                              removeOption(
                                option,
                                'entryModel',
                                setEntryModelOptions,
                                setEntryModelInput,
                                '',
                              )
                            }}
                          >
                            <DeleteOutlineIcon fontSize="small" />
                          </IconButton>
                        ) : null}
                      </Box>
                    )
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      fullWidth
                      label="Entry Model"
                      helperText="Choose a model, enter a new one, or remove a custom option from the list."
                      onBlur={(event) => {
                        commitCreatableValue(
                          event.target.value,
                          'entryModel',
                          setEntryModelOptions,
                          setEntryModelInput,
                        )
                      }}
                      onKeyDown={(event) =>
                        handleCreatableKeyDown(
                          event,
                          'entryModel',
                          setEntryModelOptions,
                          setEntryModelInput,
                        )
                      }
                    />
                  )}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <TextField
                  fullWidth
                  label="Entry Time"
                  required
                  type="time"
                  value={state.entryTime}
                  onChange={(event) => updateState('entryTime', event.target.value)}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <TextField
                  fullWidth
                  label="Exit Time"
                  type="time"
                  value={state.exitTime}
                  onChange={(event) => updateState('exitTime', event.target.value)}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <Typography gutterBottom variant="body2">
                  Rating
                </Typography>
                <Rating
                  value={state.rating}
                  onChange={(_, value) => updateState('rating', value ?? 0)}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  multiline
                  minRows={3}
                  label="Description"
                  value={state.description}
                  onChange={(event) => updateState('description', event.target.value)}
                />
              </Grid>
            </Grid>

            <Stack direction="row" justifyContent="space-between">
              <Typography variant="h6">Additional Columns</Typography>
              <Button
                startIcon={<AddCircleOutlineIcon />}
                onClick={addCustomField}
                variant="text"
              >
                Add Column
              </Button>
            </Stack>

            <Stack spacing={2}>
              {state.customFields.map((field) => (
                <Stack
                  direction={{ xs: 'column', md: 'row' }}
                  key={field.id}
                  spacing={2}
                >
                  <TextField
                    fullWidth
                    label="Column Name"
                    value={field.label}
                    onKeyDown={preventEnterSubmit}
                    onChange={(event) =>
                      updateCustomField(field.id, 'label', event.target.value)
                    }
                  />
                  <TextField
                    fullWidth
                    label="Value"
                    value={field.value}
                    onKeyDown={preventEnterSubmit}
                    onChange={(event) =>
                      updateCustomField(field.id, 'value', event.target.value)
                    }
                  />
                  <IconButton
                    aria-label="Remove custom field"
                    color="error"
                    onClick={() => removeCustomField(field.id)}
                  >
                    <DeleteOutlineIcon />
                  </IconButton>
                </Stack>
              ))}
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button disabled={isSubmitting} type="submit" variant="contained">
            {submitLabel}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}
