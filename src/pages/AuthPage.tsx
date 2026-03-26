import { useState, type FormEvent } from 'react'
import { FirebaseError } from 'firebase/app'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Divider,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material'
import GoogleIcon from '@mui/icons-material/Google'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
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
      return 'The login credentials were rejected. Check the provider setup and try again.'
    default:
      return error.message || 'Authentication failed.'
  }
}

export function AuthPage() {
  const { user, loginWithEmail, loginWithGoogle, registerWithEmail, resetPassword } =
    useAuth()
  const [tab, setTab] = useState<AuthTab>('login')
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  if (user) {
    return <Navigate replace to="/app" />
  }

  const clearMessages = () => {
    setError(null)
    setInfo(null)
  }

  const handleGoogleLogin = async () => {
    clearMessages()
    setIsSubmitting(true)

    try {
      await loginWithGoogle()
    } catch (authError) {
      setError(getAuthErrorMessage(authError))
    } finally {
      setIsSubmitting(false)
    }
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
        await registerWithEmail(name, email, password)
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

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        background:
          'radial-gradient(circle at top left, rgba(26, 29, 35, 0.08), transparent 28%), linear-gradient(135deg, #f0f2f5 0%, #f7f8fa 100%)',
      }}
    >
      <Container maxWidth="sm">
        <Card>
          <CardContent sx={{ p: { xs: 3, md: 5 } }}>
            <Stack spacing={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Box
                  alt="ALLYouNeedJournal logo"
                  component="img"
                  src={logo}
                  sx={{
                    display: 'block',
                    height: { xs: 72, md: 84 },
                    mb: 2,
                    mx: 'auto',
                    width: 'auto',
                  }}
                />
                <Typography variant="h5">"All You Need this One Journal"</Typography>
              </Box>

              <Tabs
                onChange={(_, value: AuthTab) => {
                  setTab(value)
                  clearMessages()
                }}
                value={tab}
                variant="fullWidth"
              >
                <Tab label="Login" value="login" />
                <Tab label="Register" value="register" />
                <Tab label="Reset Password" value="reset" />
              </Tabs>

              {error ? <Alert severity="error">{error}</Alert> : null}
              {info ? <Alert severity="success">{info}</Alert> : null}

              <Button
                disabled={isSubmitting}
                onClick={() => void handleGoogleLogin()}
                size="large"
                startIcon={<GoogleIcon />}
                variant="outlined"
              >
                Continue with Google
              </Button>

              <Divider>or</Divider>

              <Box component="form" onSubmit={handleSubmit}>
                <Stack spacing={2.5}>
                  {tab === 'register' ? (
                    <TextField
                      fullWidth
                      label="Full Name"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                    />
                  ) : null}
                  <TextField
                    fullWidth
                    label="Email"
                    required
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                  {tab !== 'reset' ? (
                    <TextField
                      fullWidth
                      label="Password"
                      required
                      type="password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                    />
                  ) : null}
                  <Button disabled={isSubmitting} size="large" type="submit" variant="contained">
                    {tab === 'login' ? 'Login' : null}
                    {tab === 'register' ? 'Create Account' : null}
                    {tab === 'reset' ? 'Send Reset Link' : null}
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
