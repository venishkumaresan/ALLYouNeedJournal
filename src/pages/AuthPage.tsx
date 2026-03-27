import { useEffect, useState, type FormEvent } from 'react'
import { FirebaseError } from 'firebase/app'
import { loadStripe } from '@stripe/stripe-js'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Divider,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import {
  clearProPaymentReady,
  isProPaymentReady,
  markProPaymentReady,
} from '../lib/userStorageService'
import logo from '../assets/logo.svg'

type AuthTab = 'login' | 'register' | 'reset'

function getAuthErrorMessage(error: unknown) {
  if (!(error instanceof FirebaseError)) {
    return 'Authentication failed.'
  }

  switch (error.code) {
    case 'auth/configuration-not-found':
      return 'Firebase Authentication is not fully configured for this project. In Firebase Console, enable Authentication and turn on the sign-in provider you are using.'
    case 'auth/unauthorized-domain':
      return 'This app domain is not authorized in Firebase Authentication. Add localhost to the authorized domains list in Firebase Console.'
    case 'auth/operation-not-allowed':
      return 'This sign-in method is disabled in Firebase Console. Enable the provider you are trying to use.'
    case 'auth/invalid-credential':
      return 'Incorrect email or password. Please try again.'
    default:
      return error.message || 'Authentication failed.'
  }
}

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || '')

export function AuthPage() {
  const { user, loginWithEmail, registerWithEmail, resetPassword } =
    useAuth()
  const location = useLocation()
  const [tab, setTab] = useState<AuthTab>('login')
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isPaymentReady, setIsPaymentReady] = useState(isProPaymentReady())
  const [paymentInProgress, setPaymentInProgress] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const submitLabel =
    tab === 'login' ? 'Login to Workspace' : tab === 'register' ? 'Create Pro Account' : 'Send Reset Link'

  useEffect(() => {
    if (location.search.includes('paid=1')) {
      markProPaymentReady()
      setIsPaymentReady(true)
      setInfo('Payment verified! You can now create your Pro account.')
      const updateUrl = new URL(window.location.href)
      updateUrl.searchParams.delete('paid')
      window.history.replaceState({}, '', updateUrl.toString())
    }
  }, [location.search])

  if (user) {
    return <Navigate replace to="/app" />
  }

  const clearMessages = () => {
    setError(null)
    setInfo(null)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    clearMessages()
    setIsSubmitting(true)

    try {
      if (tab === 'login') {
        await loginWithEmail(email, password)
      }

      if (tab === 'register') {
        if (!isPaymentReady) {
          throw new Error('Complete the $1 pro payment before creating your account.')
        }

        await registerWithEmail(name, email, password)
        clearProPaymentReady()
        setIsPaymentReady(false)
      }

      if (tab === 'reset') {
        await resetPassword(email)
        setInfo('Password reset email sent. Check your inbox.')
      }
    } catch (authError) {
      setError(getAuthErrorMessage(authError))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleStartPayment = async () => {
    setError(null)
    setInfo(null)

    if (!import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY) {
      setError('Stripe publishable key not configured. Set VITE_STRIPE_PUBLISHABLE_KEY.')
      return
    }

    try {
      setPaymentInProgress(true)
      const sessionResponse = await fetch('/.netlify/functions/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          successUrl: `${window.location.origin}/login?paid=1`,
          cancelUrl: window.location.href,
          amount: 100,
          currency: 'usd',
          productName: 'Pro subscription',
        }),
      })

      if (!sessionResponse.ok) {
        throw new Error('Failed to create checkout session.')
      }

      const { sessionId } = (await sessionResponse.json()) as { sessionId: string }
      const stripe = await stripePromise
      if (!stripe) {
        throw new Error('Stripe could not be initialized.')
      }

      type StripeRedirectClient = {
        redirectToCheckout: (options: { sessionId: string }) => Promise<{ error?: Error }>
      }
      const stripeClient = stripe as unknown as StripeRedirectClient
      const redirectResult = await stripeClient.redirectToCheckout({ sessionId })
      if (redirectResult?.error) {
        throw redirectResult.error
      }
    } catch (paymentError) {
      setError(
        paymentError instanceof Error
          ? paymentError.message
          : 'Unable to start payment process.',
      )
    } finally {
      setPaymentInProgress(false)
    }
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        px: 2,
        background:
          'radial-gradient(circle at 15% 0%, rgba(31, 143, 95, 0.16), transparent 34%), radial-gradient(circle at 85% 5%, rgba(122, 166, 194, 0.16), transparent 36%), linear-gradient(160deg, #e9eef3 0%, #f1f4f8 100%)',
      }}
    >
      <Container maxWidth="md">
        <Card
          sx={{
            backgroundColor: '#F7F9FC',
            border: '1px solid #DCE3EC',
            borderRadius: 4,
            boxShadow: '0 12px 30px rgba(16, 24, 40, 0.1)',
            maxWidth: 540,
            mx: 'auto',
          }}
        >
          <CardContent sx={{ p: { xs: 2.5, md: 4 } }}>
            <Stack spacing={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Chip
                  label="Secure Access"
                  size="small"
                  sx={{ fontWeight: 600, mb: 1.5 }}
                  variant="outlined"
                />
                <Box
                  alt="ALLYouNeedJournal logo"
                  component="img"
                  src={logo}
                  sx={{
                    display: 'block',
                    height: { xs: 62, md: 72 },
                    mb: 1.5,
                    mx: 'auto',
                    width: 'auto',
                  }}
                />
                <Typography variant="h5">Welcome Back</Typography>
                <Typography color="text.secondary" sx={{ mt: 0.75 }} variant="body2">
                  Access your trading workspace and keep review, process, and performance in sync.
                </Typography>
              </Box>

              <Tabs
                onChange={(_, value: AuthTab) => {
                  setTab(value)
                  clearMessages()
                }}
                sx={{
                  backgroundColor: '#EEF2F7',
                  border: '1px solid #DCE3EC',
                  borderRadius: 3,
                  minHeight: 42,
                  p: 0.5,
                  '& .MuiTabs-indicator': { display: 'none' },
                }}
                value={tab}
                variant="fullWidth"
              >
                <Tab
                  label="Login"
                  sx={{
                    borderRadius: 2,
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    minHeight: 36,
                    '&.Mui-selected': {
                      bgcolor: 'primary.main',
                      color: 'primary.contrastText',
                    },
                  }}
                  value="login"
                />
                <Tab
                  label="Register"
                  sx={{
                    borderRadius: 2,
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    minHeight: 36,
                    '&.Mui-selected': {
                      bgcolor: 'primary.main',
                      color: 'primary.contrastText',
                    },
                  }}
                  value="register"
                />
                <Tab
                  label="Reset Password"
                  sx={{
                    borderRadius: 2,
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    minHeight: 36,
                    '&.Mui-selected': {
                      bgcolor: 'primary.main',
                      color: 'primary.contrastText',
                    },
                  }}
                  value="reset"
                />
              </Tabs>

              {error ? <Alert severity="error">{error}</Alert> : null}
              {info ? <Alert severity="success">{info}</Alert> : null}
              <Divider />

              <Box component="form" onSubmit={handleSubmit}>
                <Stack spacing={2.5}>
                  {tab === 'register' ? (
                    <>
                      <TextField
                        sx={{ '& .MuiInputBase-root': { backgroundColor: '#F3F6FA' } }}
                        fullWidth
                        label="Full Name"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                      />
                      <Button
                        color={isPaymentReady ? 'success' : 'primary'}
                        onClick={handleStartPayment}
                        disabled={paymentInProgress || isPaymentReady}
                        size="small"
                        sx={{
                          alignSelf: 'center',
                          boxShadow: 'none',
                          fontWeight: 500,
                          px: 2.5,
                          py: 0.75,
                          width: 'fit-content',
                          '&:hover': { boxShadow: 'none' },
                        }}
                        variant={isPaymentReady ? 'outlined' : 'contained'}
                      >
                        {isPaymentReady
                          ? 'Payment Completed - $1'
                          : paymentInProgress
                          ? 'Redirecting to Payment...'
                          : 'Pay $1 to Continue'}
                      </Button>
                    </>
                  ) : null}
                  <TextField
                    sx={{ '& .MuiInputBase-root': { backgroundColor: '#F3F6FA' } }}
                    fullWidth
                    label="Email"
                    required
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                  {tab !== 'reset' ? (
                    <TextField
                      sx={{ '& .MuiInputBase-root': { backgroundColor: '#F3F6FA' } }}
                      fullWidth
                      label="Password"
                      required
                      type="password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                    />
                  ) : null}
                  <Button
                    disabled={isSubmitting}
                    size="small"
                    sx={{
                      alignSelf: 'center',
                      boxShadow: 'none',
                      fontWeight: 500,
                      px: 2.75,
                      py: 0.75,
                      width: 'fit-content',
                      '&:hover': { boxShadow: 'none' },
                    }}
                    type="submit"
                    variant="contained"
                  >
                    {submitLabel}
                  </Button>
                </Stack>
              </Box>
            </Stack>
          </CardContent>
        </Card>
      </Container>
    </Box>
  )
}
