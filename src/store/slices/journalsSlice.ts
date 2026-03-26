import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { JournalCollection } from '../../types'

interface JournalsState {
  isLoading: boolean
  items: JournalCollection[]
}

const initialState: JournalsState = {
  isLoading: true,
  items: [],
}

const journalsSlice = createSlice({
  name: 'journals',
  initialState,
  reducers: {
    setJournals(state, action: PayloadAction<JournalCollection[]>) {
      state.items = action.payload
      state.isLoading = false
    },
    setJournalsLoading(state, action: PayloadAction<boolean>) {
      state.isLoading = action.payload
    },
  },
})

export const { setJournals, setJournalsLoading } = journalsSlice.actions
export default journalsSlice.reducer
