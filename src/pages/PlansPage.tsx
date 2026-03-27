import { useState } from 'react'
import {
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import BoltRoundedIcon from '@mui/icons-material/BoltRounded'
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded'
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded'
import CancelRoundedIcon from '@mui/icons-material/CancelRounded'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { markProPaymentReady } from '../lib/userStorageService'

export function PlansPage() {
  const navigate = useNavigate()
  const { user, startGuestSession } = useAuth()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [guestName, setGuestName] = useState('')

  if (user?.accountType === 'pro') {
    return <Navigate replace to="/app" />
  }

  const handleGuestStart = async () => {
    if (!guestName.trim()) {
      return
    }

    await startGuestSession(guestName.trim())
    navigate('/app', { replace: true })
  }

  const handleProStart = () => {
    markProPaymentReady()
    navigate('/login', { replace: true })
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background:
          'radial-gradient(circle at top right, rgba(31, 143, 95, 0.08), transparent 34%), linear-gradient(135deg, #f0f2f5 0%, #f7f8fa 100%)',
        py: { xs: 8, md: 12 },
      }}
    >
      <Container maxWidth="lg">
        <Stack spacing={4}>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="h3">Choose Your Access</Typography>
            <Typography color="text.secondary" sx={{ mt: 1 }}>
              Start as guest with limits, or continue as pro with full features.
            </Typography>
          </Box>

          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 6 }}>
              <Card sx={{ height: '100%' }}>
                <CardContent sx={{ p: 4 }}>
                  <Stack spacing={2.5}>
                    <Stack alignItems="center" direction="row" spacing={1}>
                      <PersonOutlineRoundedIcon color="action" />
                      <Typography variant="h5">Guest User</Typography>
                    </Stack>
                    <Typography color="text.secondary" component="div">
                      No signup required. Data stays on this browser only. Guest features:
                    </Typography>
                    <Stack spacing={1} sx={{ mt: 1 }}>
                      <Box display="flex" alignItems="center">
                        <CheckCircleRoundedIcon color="success" sx={{ mr: 1, fontSize: '20px' }} />
                        <Typography>Overview dashboard</Typography>
                      </Box>
                      <Box display="flex" alignItems="center">
                        <CheckCircleRoundedIcon color="success" sx={{ mr: 1, fontSize: '20px' }} />
                        <Typography>Journal entries (max 2 journals)</Typography>
                      </Box>
                      <Box display="flex" alignItems="center">
                        <CheckCircleRoundedIcon color="success" sx={{ mr: 1, fontSize: '20px' }} />
                        <Typography>Basic trade performance chart</Typography>
                      </Box>
                      <Box display="flex" alignItems="center">
                        <CheckCircleRoundedIcon color="success" sx={{ mr: 1, fontSize: '20px' }} />
                        <Typography>Checklist tracking</Typography>
                      </Box>
                      <Box display="flex" alignItems="center">
                        <CancelRoundedIcon color="disabled" sx={{ mr: 1, fontSize: '20px' }} />
                        <Typography>Model analytics</Typography>
                      </Box>
                      <Box display="flex" alignItems="center">
                        <CancelRoundedIcon color="disabled" sx={{ mr: 1, fontSize: '20px' }} />
                        <Typography>Cloud sync between devices</Typography>
                      </Box>
                    </Stack>
                    <Button onClick={() => setDialogOpen(true)} variant="outlined">
                      Continue as Guest
                    </Button>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <Card sx={{ height: '100%' }}>
                <CardContent sx={{ p: 4 }}>
                  <Stack spacing={2.5}>
                    <Stack alignItems="center" direction="row" spacing={1}>
                      <BoltRoundedIcon color="success" />
                      <Typography variant="h5">Pro User</Typography>
                    </Stack>
                    <Typography color="text.secondary" component="div">
                      Full access to all features. Pro includes:
                    </Typography>
                    <Stack spacing={1} sx={{ mt: 1 }}>
                      <Box display="flex" alignItems="center">
                        <CheckCircleRoundedIcon color="success" sx={{ mr: 1, fontSize: '20px' }} />
                        <Typography>Unlimited journal entries</Typography>
                      </Box>
                      <Box display="flex" alignItems="center">
                        <CheckCircleRoundedIcon color="success" sx={{ mr: 1, fontSize: '20px' }} />
                        <Typography>Advanced dashboard analytics</Typography>
                      </Box>
                      <Box display="flex" alignItems="center">
                        <CheckCircleRoundedIcon color="success" sx={{ mr: 1, fontSize: '20px' }} />
                        <Typography>Model-based trade performance insights</Typography>
                      </Box>
                      <Box display="flex" alignItems="center">
                        <CheckCircleRoundedIcon color="success" sx={{ mr: 1, fontSize: '20px' }} />
                        <Typography>Checklist and custom workflows</Typography>
                      </Box>
                      <Box display="flex" alignItems="center">
                        <CheckCircleRoundedIcon color="success" sx={{ mr: 1, fontSize: '20px' }} />
                        <Typography>Cloud sync between devices</Typography>
                      </Box>
                      <Box display="flex" alignItems="center">
                        <CheckCircleRoundedIcon color="success" sx={{ mr: 1, fontSize: '20px' }} />
                        <Typography>Export/Import & reporting</Typography>
                      </Box>
                    </Stack>
                    <Button onClick={handleProStart} variant="contained">
                      Continue as Pro - $1
                    </Button>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Stack>
      </Container>

      <Dialog fullWidth maxWidth="sm" onClose={() => setDialogOpen(false)} open={dialogOpen}>
        <DialogTitle>Guest Access</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            label="Your Name"
            sx={{ mt: 1 }}
            value={guestName}
            onChange={(event) => setGuestName(event.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleGuestStart} variant="contained">
            Enter App
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
