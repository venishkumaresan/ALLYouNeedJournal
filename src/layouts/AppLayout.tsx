import { useState } from 'react'
import {
  AppBar,
  Avatar,
  Box,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Toolbar,
  Typography,
} from '@mui/material'
import MenuIcon from '@mui/icons-material/Menu'
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded'
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded'
import DashboardCustomizeIcon from '@mui/icons-material/DashboardCustomize'
import EventAvailableIcon from '@mui/icons-material/EventAvailable'
import ChecklistIcon from '@mui/icons-material/Checklist'
import MenuBookIcon from '@mui/icons-material/MenuBook'
import HubOutlinedIcon from '@mui/icons-material/HubOutlined'
import LogoutIcon from '@mui/icons-material/Logout'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import logo from '../assets/logo.svg'

const drawerWidth = 280
const collapsedDrawerWidth = 92

const navItems = [
  { label: 'Overview', path: '/app', icon: <EventAvailableIcon /> },
  { label: 'Journal', path: '/app/journal', icon: <MenuBookIcon /> },
  { label: 'Models', path: '/app/models', icon: <HubOutlinedIcon /> },
  { label: 'Dashboard', path: '/app/dashboard', icon: <DashboardCustomizeIcon /> },
  { label: 'Checklist', path: '/app/checklist', icon: <ChecklistIcon /> },
]

function isNavItemActive(currentPath: string, itemPath: string) {
  if (itemPath === '/app') {
    return currentPath === '/app'
  }

  return currentPath === itemPath || currentPath.startsWith(`${itemPath}/`)
}

export function AppLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [desktopCollapsed, setDesktopCollapsed] = useState(false)

  const activeDrawerWidth = desktopCollapsed ? collapsedDrawerWidth : drawerWidth
  const visibleNavItems =
    user?.accountType === 'guest'
      ? navItems.filter((item) => item.path !== '/app/models')
      : navItems

  const handleLogout = async () => {
    const redirectPath = user?.accountType === 'guest' ? '/plans' : '/login'
    await logout()
    navigate(redirectPath, { replace: true })
  }

  const drawerContent = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Box sx={{ p: desktopCollapsed ? 2 : 3 }}>
        <Stack
          alignItems={desktopCollapsed ? 'center' : 'flex-start'}
          direction={desktopCollapsed ? 'column' : 'row'}
          justifyContent="space-between"
          spacing={desktopCollapsed ? 1 : 2}
        >
          <Box sx={{ textAlign: desktopCollapsed ? 'center' : 'left' }}>
            <Box
              alt="ALLYouNeedJournal logo"
              component="img"
              src={logo}
              sx={{
                display: 'block',
                height: desktopCollapsed ? 48 : 64,
                mx: desktopCollapsed ? 'auto' : 0,
                width: 'auto',
              }}
            />
            {!desktopCollapsed ? (
              <>
                <Typography variant="h5">Trading Workspace</Typography>
                <Typography color="text.secondary" sx={{ mt: 1 }} variant="body2">
                  Keep trades, analytics, and checklist decisions in one place.
                </Typography>
              </>
            ) : null}
          </Box>
          <IconButton
            onClick={() => setDesktopCollapsed((current) => !current)}
            sx={{ display: { xs: 'none', md: 'inline-flex' } }}
          >
            {desktopCollapsed ? <ChevronRightRoundedIcon /> : <ChevronLeftRoundedIcon />}
          </IconButton>
        </Stack>
      </Box>
      <Divider />
      <List sx={{ px: 2, py: 3 }}>
        {visibleNavItems.map((item) => (
          <ListItemButton
            component={NavLink}
            key={item.path}
            onClick={() => setMobileOpen(false)}
            selected={isNavItemActive(location.pathname, item.path)}
            sx={{
              borderRadius: 3,
              mb: 1,
              color: 'text.secondary',
              '& .MuiListItemIcon-root': {
                color: 'inherit',
              },
              '&.Mui-selected': {
                backgroundColor: 'primary.main',
                color: 'primary.contrastText',
              },
              '&.Mui-selected .MuiListItemIcon-root': {
                color: 'primary.contrastText',
              },
              '&.Mui-selected:hover': {
                backgroundColor: 'primary.main',
              },
              '&:hover': {
                backgroundColor: 'rgba(26, 29, 35, 0.04)',
              },
              justifyContent: desktopCollapsed ? 'center' : 'flex-start',
              px: desktopCollapsed ? 1.5 : 2,
            }}
            to={item.path}
          >
            <ListItemIcon
              sx={{
                minWidth: desktopCollapsed ? 0 : 40,
                mr: desktopCollapsed ? 0 : 1,
                justifyContent: 'center',
              }}
            >
              {item.icon}
            </ListItemIcon>
            {!desktopCollapsed ? <ListItemText primary={item.label} /> : null}
          </ListItemButton>
        ))}
      </List>
      <Box sx={{ mt: 'auto', p: desktopCollapsed ? 1.5 : 2 }}>
        <Stack
          alignItems="center"
          direction={desktopCollapsed ? 'column' : 'row'}
          justifyContent={desktopCollapsed ? 'center' : 'flex-start'}
          spacing={desktopCollapsed ? 1 : 2}
        >
          <Avatar src={user?.photoURL ?? undefined}>
            {user?.displayName?.charAt(0) ?? user?.email?.charAt(0)}
          </Avatar>
          {!desktopCollapsed ? (
            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
              <Typography noWrap variant="subtitle2">
                {user?.displayName || 'Trader'}
              </Typography>
              <Typography color="text.secondary" noWrap variant="body2">
                {user?.email}
              </Typography>
            </Box>
          ) : null}
          <IconButton onClick={() => void handleLogout()}>
            <LogoutIcon />
          </IconButton>
        </Stack>
      </Box>
    </Box>
  )

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <AppBar
        color="inherit"
        elevation={0}
        position="fixed"
        sx={{
          backdropFilter: 'blur(8px)',
          borderBottom: '1px solid #E4E7EC',
          display: { md: 'none' },
        }}
      >
        <Toolbar>
          <IconButton edge="start" onClick={() => setMobileOpen(true)}>
            <MenuIcon />
          </IconButton>
          <Box
            alt="ALLYouNeedJournal logo"
            component="img"
            src={logo}
            sx={{ height: 40, ml: 2, width: 'auto' }}
          />
        </Toolbar>
      </AppBar>

      <Drawer
        ModalProps={{ keepMounted: true }}
        onClose={() => setMobileOpen(false)}
        open={mobileOpen}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
        }}
        variant="temporary"
      >
        {drawerContent}
      </Drawer>

      <Drawer
        open
        sx={{
          display: { xs: 'none', md: 'block' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            overflowX: 'hidden',
            transition: 'width 180ms ease',
            width: activeDrawerWidth,
          },
        }}
        variant="permanent"
      >
        {drawerContent}
      </Drawer>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 2, md: 4 },
          ml: { md: `${activeDrawerWidth}px` },
          mt: { xs: 8, md: 0 },
          transition: 'margin-left 180ms ease',
        }}
      >
        <Outlet />
      </Box>
    </Box>
  )
}
