import type { AlertColor } from '@mui/material'
import { useAppDispatch } from '../store/hooks'
import {
  hideLoader,
  hideNotification,
  showLoader,
  showNotification,
} from '../store/slices/feedbackSlice'

export function useAppFeedback() {
  const dispatch = useAppDispatch()

  return {
    hideLoader: () => dispatch(hideLoader()),
    hideNotification: () => dispatch(hideNotification()),
    showError: (error: unknown, fallbackMessage = 'Something went wrong.') => {
      const message =
        error instanceof Error && error.message ? error.message : fallbackMessage

      dispatch(showNotification({ message, severity: 'error' }))
    },
    showLoader: (message?: string) => dispatch(showLoader(message)),
    showNotification: (message: string, severity: AlertColor = 'success') =>
      dispatch(showNotification({ message, severity })),
  }
}
