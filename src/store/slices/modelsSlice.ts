import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { TradeModel } from '../../types'

interface ModelsState {
  isLoading: boolean
  items: TradeModel[]
}

const initialState: ModelsState = {
  isLoading: true,
  items: [],
}

const modelsSlice = createSlice({
  name: 'models',
  initialState,
  reducers: {
    setModels(state, action: PayloadAction<TradeModel[]>) {
      state.items = action.payload
      state.isLoading = false
    },
    setModelsLoading(state, action: PayloadAction<boolean>) {
      state.isLoading = action.payload
    },
  },
})

export const { setModels, setModelsLoading } = modelsSlice.actions
export default modelsSlice.reducer
