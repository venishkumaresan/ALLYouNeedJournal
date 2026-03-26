import { configureStore } from '@reduxjs/toolkit'
import authReducer from './slices/authSlice'
import checklistReducer from './slices/checklistSlice'
import feedbackReducer from './slices/feedbackSlice'
import journalsReducer from './slices/journalsSlice'
import modelsReducer from './slices/modelsSlice'
import tradesReducer from './slices/tradesSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    checklist: checklistReducer,
    feedback: feedbackReducer,
    journals: journalsReducer,
    models: modelsReducer,
    trades: tradesReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
