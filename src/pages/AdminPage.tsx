import { useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { doc, getDoc } from 'firebase/firestore'
import { Navigate } from 'react-router-dom'
import { ContactMessagesPage } from './ContactMessagesPage'
import { useAuth } from '../contexts/AuthContext'
import { db } from '../firebase'

type AdminMenuKey = 'messages' | 'users' | 'settings'

async function createSha256(value: string) {
  const encoded = new TextEncoder().encode(value)
  const digest = await crypto.subtle.digest('SHA-256', encoded)
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
}

export function AdminPage() {
  const { user } = useAuth()
  const [isChecking, setIsChecking] = useState(false)
  const [isVerified, setIsVerified] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [menu, setMenu] = useState<AdminMenuKey>('messages')
  const [guestCount, setGuestCount] = useState<number | null>(null)
  const [guestLastAt, setGuestLastAt] = useState<string | null>(null)

  const sessionKey = useMemo(() => `admin_verified`, [])

  useEffect(() => {
    const stored = window.sessionStorage.getItem(sessionKey)
    const verified = stored === 'true'
    console.log('Admin verification check:', { sessionKey, stored, isVerified: verified })
    setIsVerified(verified)
  }, [sessionKey])

  // Debug dialog state
  useEffect(() => {
    console.log('Dialog state:', { isVerified, dialogOpen: !isVerified })
  }, [isVerified])

  useEffect(() => {
    if (!isVerified || menu !== 'users') {
      return
    }

    const loadGuestUsage = async () => {
      try {
        const snapshot = await getDoc(doc(db, 'appStats', 'guestUsage'))
        if (!snapshot.exists()) {
          setGuestCount(0)
          setGuestLastAt(null)
          return
        }

        const data = snapshot.data() ?? {}
        const countValue = typeof data.count === 'number' ? data.count : Number(data.count ?? 0)
        setGuestCount(Number.isFinite(countValue) ? countValue : 0)

        const lastGuestAtField = data.lastGuestAt
        if (lastGuestAtField && typeof lastGuestAtField.toDate === 'function') {
          const date = lastGuestAtField.toDate()
          setGuestLastAt(date ? date.toLocaleString() : null)
        } else if (lastGuestAtField instanceof Date) {
          setGuestLastAt(lastGuestAtField.toLocaleString())
        } else {
          setGuestLastAt(null)
        }
      } catch (fetchError) {
        console.error('Failed to load guest usage stats:', fetchError)
        setGuestCount(null)
        setGuestLastAt(null)
      }
    }

    loadGuestUsage()
  }, [isVerified, menu])

  const handleAdminLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    console.log('Starting admin login...')

    if (!username.trim() || !password.trim()) {
      setError('Enter admin username and password.')
      return
    }

    setIsChecking(true)

    try {
      console.log('Fetching admin credentials from Firestore...')
      const snapshot = await getDoc(doc(db, 'admin', 'credentials'))

      if (!snapshot.exists()) {
        console.error('Admin credentials document does not exist')
        throw new Error('Admin credentials are not configured in Firestore.')
      }

      const credentials = snapshot.data() as {
        username?: string
        password?: string
        passwordHash?: string
        uid?: string
      }

      console.log('Credentials retrieved:', {
        hasUsername: !!credentials.username,
        hasPassword: !!credentials.password,
        hasPasswordHash: !!credentials.passwordHash,
        hasUid: !!credentials.uid
      })

      if (!credentials.username || credentials.username !== username.trim()) {
        console.error('Username mismatch:', { expected: credentials.username, provided: username.trim() })
        throw new Error('Invalid admin username or password.')
      }

      const passwordToMatch = password.trim()
      const passwordMatches = credentials.passwordHash
        ? (await createSha256(passwordToMatch)) === credentials.passwordHash
        : credentials.password === passwordToMatch

      console.log('Password check:', { passwordMatches, hasHash: !!credentials.passwordHash })

      if (!passwordMatches) {
        console.error('Password does not match')
        throw new Error('Invalid admin username or password.')
      }

      console.log('Admin verification successful!')
      setIsVerified(true)
      window.sessionStorage.setItem(sessionKey, 'true')
      console.log('Session storage set:', { key: sessionKey, value: window.sessionStorage.getItem(sessionKey) })
      setPassword('')
    } catch (authError) {
      console.error('Admin login error:', authError)
      setError(authError instanceof Error ? authError.message : 'Unable to verify admin access.')
    } finally {
      setIsChecking(false)
    }
  }

  return (
    <Box sx={{ p: { xs: 2, md: 4 } }}>
      <Stack
        alignItems={{ xs: 'flex-start', md: 'center' }}
        direction={{ xs: 'column', md: 'row' }}
        justifyContent="space-between"
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h4">Admin Console</Typography>
          <Typography color="text.secondary">
            Access operational tools and message inbox from one place.
          </Typography>
        </Box>
        {isVerified ? (
          <Button
            color="inherit"
            onClick={() => {
              window.sessionStorage.removeItem(sessionKey)
              setIsVerified(false)
              setMenu('messages')
            }}
            variant="outlined"
          >
            Lock Admin
          </Button>
        ) : null}
      </Stack>

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
        <Card sx={{ minWidth: { md: 260 }, height: 'fit-content' }}>
          <CardContent>
            <Stack spacing={1.25}>
              <Button
                onClick={() => setMenu('messages')}
                variant={menu === 'messages' ? 'contained' : 'outlined'}
              >
                Messages
              </Button>
              <Button
                onClick={() => setMenu('users')}
                variant={menu === 'users' ? 'contained' : 'outlined'}
              >
                Users (Soon)
              </Button>
              <Button
                onClick={() => setMenu('settings')}
                variant={menu === 'settings' ? 'contained' : 'outlined'}
              >
                Settings (Soon)
              </Button>
            </Stack>
          </CardContent>
        </Card>

        <Box sx={{ flex: 1 }}>
          {!isVerified ? (
            <Card>
              <CardContent>
                <Typography color="text.secondary">
                  Enter admin credentials to unlock admin tools.
                </Typography>
              </CardContent>
            </Card>
          ) : null}

          {isVerified && menu === 'messages' ? <ContactMessagesPage /> : null}

          {isVerified && menu === 'users' ? (
            <Card>
              <CardContent>
                <Typography variant="h6">Users Module</Typography>
                <Typography color="text.secondary" sx={{ mb: 2 }}>
                  Guest activity tracker: real-time guest session metrics from Firestore.
                </Typography>
                <Box sx={{ border: '1px dashed', borderColor: 'divider', p: 2, borderRadius: 1 }}>
                  <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
                    Guest usage snapshot
                  </Typography>
                  <Stack spacing={1}>
                    <Box display="flex" justifyContent="space-between">
                      <Typography>Guest sessions created</Typography>
                      <Typography fontWeight="bold">{guestCount ?? 'Loading...'}</Typography>
                    </Box>
                    <Box display="flex" justifyContent="space-between">
                      <Typography>Most recent guest login</Typography>
                      <Typography fontWeight="bold">{guestLastAt ?? 'N/A'}</Typography>
                    </Box>
                  </Stack>
                </Box>
                <Divider sx={{ my: 2 }} />
                <Typography color="text.secondary">
                  This area will grow into full user management, including guest conversion and
                  de-duplication tools.
                </Typography>
              </CardContent>
            </Card>
          ) : null}

          {isVerified && menu === 'settings' ? (
            <Card>
              <CardContent>
                <Typography variant="h6">Settings Module</Typography>
                <Typography color="text.secondary">
                  Placeholder module. Add admin settings options here later.
                </Typography>
              </CardContent>
            </Card>
          ) : null}
        </Box>
      </Stack>

      {!isVerified && (
        <Dialog
          open={true}
          disableEscapeKeyDown
          fullWidth
          maxWidth="sm"
          sx={{
            '& .MuiDialog-paper': {
              borderRadius: 0,
              boxShadow: 'none',
              border: (theme) => `1px solid ${theme.palette.divider}`,
              minWidth: 360,
            },
          }}
        >
          <Box component="form" onSubmit={handleAdminLogin}>
            <DialogTitle sx={{ textAlign: 'left', typography: 'h6', fontWeight: 600 }}>
              Admin Verification
            </DialogTitle>
            <DialogContent>
              <Stack spacing={2.5} sx={{ mt: 1 }}>
                {error ? <Alert severity="error">{error}</Alert> : null}
                <TextField
                  autoFocus
                  fullWidth
                  label="Admin Username"
                  onChange={(event) => setUsername(event.target.value)}
                  value={username}
                />
                <TextField
                  fullWidth
                  label="Admin Password"
                  onChange={(event) => setPassword(event.target.value)}
                  type="password"
                  value={password}
                />
              </Stack>
            </DialogContent>
            <DialogActions sx={{ justifyContent: 'center', pb: 3 }}>
              <Button
                disabled={isChecking}
                type="submit"
                variant="contained"
                sx={{ minWidth: 180, py: 1.25 }}
              >
                {isChecking ? 'Verifying...' : 'Enter Admin'}
              </Button>
            </DialogActions>
          </Box>
        </Dialog>
      )}
    </Box>
  )
}
