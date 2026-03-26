import { Alert, Backdrop, CircularProgress, Snackbar, Stack, Typography } from '@mui/material'
import { useAppFeedback } from '../contexts/AppFeedbackContext'
import { useAppSelector } from '../store/hooks'

export function GlobalFeedback() {
  const feedback = useAppFeedback()
  const loaderMessage = useAppSelector((state) => state.feedback.loaderMessage)
  const notification = useAppSelector((state) => state.feedback.notification)

  return (
    <>
      <Backdrop
        open={Boolean(loaderMessage)}
        sx={{
          color: 'primary.contrastText',
          zIndex: (theme) => theme.zIndex.modal + 1,
        }}
      >
        <Stack alignItems="center" spacing={2}>
          <CircularProgress color="inherit" />
          {loaderMessage ? <Typography variant="body2">{loaderMessage}</Typography> : null}
        </Stack>
      </Backdrop>

      <Snackbar
        autoHideDuration={4000}
        onClose={feedback.hideNotification}
        open={Boolean(notification)}
      >
        <Alert
          onClose={feedback.hideNotification}
          severity={notification?.severity ?? 'success'}
          variant="filled"
        >
          {notification?.message}
        </Alert>
      </Snackbar>
    </>
  )
}
