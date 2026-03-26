import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { TradeJournalEntry } from '../../types'

interface TradesState {
  dialogOpen: boolean
  editingTradeId: string | null
  isLoading: boolean
  items: TradeJournalEntry[]
  page: number
  rowsPerPage: number
  selectedIds: string[]
}

const initialState: TradesState = {
  dialogOpen: false,
  editingTradeId: null,
  isLoading: true,
  items: [],
  page: 0,
  rowsPerPage: 10,
  selectedIds: [],
}

const tradesSlice = createSlice({
  name: 'trades',
  initialState,
  reducers: {
    clearSelectedTrades(state) {
      state.selectedIds = []
    },
    closeTradeDialog(state) {
      state.dialogOpen = false
      state.editingTradeId = null
    },
    openCreateTradeDialog(state) {
      state.dialogOpen = true
      state.editingTradeId = null
    },
    openEditTradeDialog(state, action: PayloadAction<string>) {
      state.dialogOpen = true
      state.editingTradeId = action.payload
    },
    setTradePage(state, action: PayloadAction<number>) {
      state.page = action.payload
    },
    setSelectedTrades(state, action: PayloadAction<string[]>) {
      state.selectedIds = action.payload
    },
    setTradeRowsPerPage(state, action: PayloadAction<number>) {
      state.rowsPerPage = action.payload
      state.page = 0
    },
    setTrades(state, action: PayloadAction<TradeJournalEntry[]>) {
      state.items = action.payload
      state.isLoading = false
      state.selectedIds = state.selectedIds.filter((id) =>
        action.payload.some((item) => item.id === id),
      )
      const maxPage = Math.max(0, Math.ceil(action.payload.length / state.rowsPerPage) - 1)
      state.page = Math.min(state.page, maxPage)
    },
    setTradesLoading(state, action: PayloadAction<boolean>) {
      state.isLoading = action.payload
    },
    toggleTradeSelection(state, action: PayloadAction<string>) {
      const id = action.payload
      state.selectedIds = state.selectedIds.includes(id)
        ? state.selectedIds.filter((selectedId) => selectedId !== id)
        : [...state.selectedIds, id]
    },
    toggleTradeSelectionForPage(state, action: PayloadAction<string[]>) {
      const ids = action.payload
      const allSelected = ids.every((id) => state.selectedIds.includes(id))

      state.selectedIds = allSelected
        ? state.selectedIds.filter((id) => !ids.includes(id))
        : Array.from(new Set([...state.selectedIds, ...ids]))
    },
  },
})

export const {
  clearSelectedTrades,
  closeTradeDialog,
  openCreateTradeDialog,
  openEditTradeDialog,
  setSelectedTrades,
  setTradePage,
  setTradeRowsPerPage,
  setTrades,
  setTradesLoading,
  toggleTradeSelection,
  toggleTradeSelectionForPage,
} = tradesSlice.actions
export default tradesSlice.reducer
