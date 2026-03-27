import {
  AppBar,
  Box,
  Button,
  Container,
  IconButton,
  Stack,
  Toolbar,
  Typography,
} from '@mui/material'
import MenuRoundedIcon from '@mui/icons-material/MenuRounded'
import { useState } from 'react'
import { Link as RouterLink, NavLink, Outlet } from 'react-router-dom'
import logo from '../assets/logo.svg'

const navItems = [
  { label: 'Home', path: '/' },
  { label: 'Demo', path: '/demo' },
  { label: 'Tutorial', path: '/tutorial' },
  { label: 'Contact', path: '/contact' },
]

export function MarketingLayout() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background:
          'radial-gradient(circle at top left, rgba(31, 143, 95, 0.12), transparent 28%), radial-gradient(circle at top right, rgba(122, 166, 194, 0.18), transparent 34%), linear-gradient(180deg, #f7f9fb 0%, #eef2f6 100%)',
      }}
    >
      <AppBar
        color="transparent"
        elevation={0}
        position="sticky"
        sx={{ backdropFilter: 'blur(14px)', borderBottom: '1px solid #E4E7EC' }}
      >
        <Toolbar sx={{ justifyContent: 'space-between', gap: 2 }}>
          <Box
            alt="ALLYouNeedJournal logo"
            component="img"
            src={logo}
            sx={{ height: 42, width: 'auto' }}
          />

          <Stack
            alignItems="center"
            direction="row"
            spacing={1}
            sx={{ display: { xs: 'none', md: 'flex' } }}
          >
            {navItems.map((item) => (
              <Button
                component={NavLink}
                key={item.path}
                sx={{ color: 'text.primary', px: 1.5 }}
                to={item.path}
              >
                {item.label}
              </Button>
            ))}
            <Button component={RouterLink} to="/plans" variant="contained">
              Try Now
            </Button>
          </Stack>

          <IconButton
            onClick={() => setMenuOpen((current) => !current)}
            sx={{ display: { xs: 'inline-flex', md: 'none' } }}
          >
            <MenuRoundedIcon />
          </IconButton>
        </Toolbar>

        {menuOpen ? (
          <Container sx={{ display: { xs: 'block', md: 'none' }, pb: 2 }}>
            <Stack spacing={1.5}>
              {navItems.map((item) => (
                <Button
                  component={NavLink}
                  key={item.path}
                  onClick={() => setMenuOpen(false)}
                  sx={{ justifyContent: 'flex-start' }}
                  to={item.path}
                  variant="text"
                >
                  {item.label}
                </Button>
              ))}
              <Button
                component={RouterLink}
                onClick={() => setMenuOpen(false)}
                to="/plans"
                variant="contained"
              >
                Try Now
              </Button>
            </Stack>
          </Container>
        ) : null}
      </AppBar>

      <Outlet />

      <Box component="footer" sx={{ borderTop: '1px solid #E4E7EC', mt: 6 }}>
        <Container sx={{ py: 4 }}>
          <Typography color="text.secondary" variant="body2">
            Copyright © {new Date().getFullYear()} ALLYouNeedJournal. All rights reserved.
          </Typography>
        </Container>
      </Box>
    </Box>
  )
}
