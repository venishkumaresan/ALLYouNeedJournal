import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { ChecklistCollection, ChecklistItem } from '../../types'

interface ChecklistState {
  isLoading: boolean
  collections: ChecklistCollection[]
  items: ChecklistItem[]
}

const initialState: ChecklistState = {
  isLoading: true,
  collections: [],
  items: [],
}

const checklistSlice = createSlice({
  name: 'checklist',
  initialState,
  reducers: {
    setChecklistCollections(state, action: PayloadAction<ChecklistCollection[]>) {
      state.collections = action.payload
      state.isLoading = false
    },
    setChecklistItems(state, action: PayloadAction<ChecklistItem[]>) {
      state.items = action.payload
      state.isLoading = false
    },
    setChecklistLoading(state, action: PayloadAction<boolean>) {
      state.isLoading = action.payload
    },
  },
})

export const {
  setChecklistCollections,
  setChecklistItems,
  setChecklistLoading,
} = checklistSlice.actions
export default checklistSlice.reducer
