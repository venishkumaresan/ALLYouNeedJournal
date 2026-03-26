import { createTheme } from '@mui/material/styles'

export const appTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1A1D23',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#6B7280',
    },
    background: {
      default: '#F0F2F5',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#1A1D23',
      secondary: '#9BA3AF',
    },
    divider: '#E4E7EC',
    success: {
      main: '#1F8F5F',
      light: '#E9F8F0',
      dark: '#176C47',
      contrastText: '#FFFFFF',
    },
    error: {
      main: '#D64545',
      light: '#FDEEEE',
      dark: '#A63333',
      contrastText: '#FFFFFF',
    },
  },
  shape: {
    borderRadius: 18,
  },
  typography: {
    fontFamily: '"Segoe UI", "Helvetica Neue", sans-serif',
    h4: {
      fontWeight: 700,
    },
    h5: {
      fontWeight: 700,
    },
    h6: {
      fontWeight: 700,
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: '#F0F2F5',
          color: '#1A1D23',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          border: '1px solid #E4E7EC',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: '0 10px 28px rgba(26, 29, 35, 0.05)',
          border: '1px solid #E4E7EC',
          backgroundColor: '#FFFFFF',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          textTransform: 'none',
          boxShadow: 'none',
        },
        containedPrimary: {
          '&:hover': {
            boxShadow: 'none',
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 10,
        },
        outlined: {
          borderColor: '#E4E7EC',
        },
      },
    },
    MuiDivider: {
      styleOverrides: {
        root: {
          borderColor: '#E4E7EC',
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: 'rgba(240, 242, 245, 0.92)',
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          backgroundColor: '#FFFFFF',
          borderRight: '1px solid #E4E7EC',
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottom: '1px solid #E4E7EC',
        },
        head: {
          color: '#9BA3AF',
          fontWeight: 600,
        },
      },
    },
  },
})
