import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { AlertColor } from '@mui/material'

interface NotificationState {
  message: string
  severity: AlertColor
}

interface FeedbackState {
  loaderMessage: string | null
  notification: NotificationState | null
}

const initialState: FeedbackState = {
  loaderMessage: null,
  notification: null,
}

const feedbackSlice = createSlice({
  name: 'feedback',
  initialState,
  reducers: {
    hideLoader(state) {
      state.loaderMessage = null
    },
    hideNotification(state) {
      state.notification = null
    },
    showLoader(state, action: PayloadAction<string | undefined>) {
      state.loaderMessage = action.payload ?? 'Please wait...'
    },
    showNotification(state, action: PayloadAction<NotificationState>) {
      state.notification = action.payload
    },
  },
})

export const { hideLoader, hideNotification, showLoader, showNotification } =
  feedbackSlice.actions
export default feedbackSlice.reducer
