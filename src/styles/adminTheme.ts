import { createTheme } from '@mui/material/styles';

/*
  Admin theme — same Silber design language as the public site:
  'DM Sans', cyan-teal orb accent, hairline steel borders, sharp radii.
*/
export const adminTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#1786b4', light: '#4fb3da', contrastText: '#ffffff' },
    secondary: { main: '#4fb3da' },
    background: {
      default: '#052737',
      paper: '#062e41',
    },
    text: {
      primary: '#e7f4fa',
      secondary: '#7bc0df',
    },
    error: { main: '#ff5470' },
    success: { main: '#3ddc97' },
    warning: { main: '#ffb454' },
    info: { main: '#4fb3da' },
    divider: 'rgba(224,236,244,.16)',
  },
  typography: {
    fontFamily: '"DM Sans", system-ui, -apple-system, "Segoe UI", sans-serif',
    h1: { fontWeight: 600, letterSpacing: '-.015em' },
    h2: { fontWeight: 600, letterSpacing: '-.01em' },
    h3: { fontWeight: 600 },
    h4: { fontWeight: 600, letterSpacing: '-.01em' },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
    overline: { fontWeight: 700, letterSpacing: '.3em', textTransform: 'none', fontSize: '0.68rem' },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { background: '#052737', fontFamily: '"DM Sans", sans-serif' },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          textTransform: 'none',
          fontWeight: 600,
          letterSpacing: '.01em',
          fontSize: 13,
          padding: '10px 22px',
        },
        contained: {
          background: 'linear-gradient(135deg, #1786b4 0%, #4fb3da 100%)',
          boxShadow: '0 10px 26px rgba(23,134,180, 0.35)',
          '&:hover': {
            background: 'linear-gradient(135deg, #4fb3da 0%, #4fb3da 100%)',
            boxShadow: '0 14px 32px rgba(23,134,180, 0.45)',
            transform: 'translateY(-1px)',
          },
        },
        outlined: {
          borderColor: 'rgba(224,236,244, 0.35)',
          color: '#e7f4fa',
          '&:hover': {
            borderColor: '#4fb3da',
            backgroundColor: 'rgba(23,134,180, 0.1)',
          },
        },
        colorInherit: {
          color: '#7bc0df',
          '&:hover': { bgcolor: 'rgba(231,244,250,0.05)' },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: '#062e41',
          border: '1px solid rgba(224,236,244, 0.14)',
          boxShadow: '0 18px 50px rgba(5,39,55, 0.5)',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundColor: '#062e41',
          border: '1px solid rgba(224,236,244, 0.14)',
          boxShadow: '0 18px 50px rgba(5,39,55, 0.5)',
          backgroundImage: 'none',
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            backgroundColor: 'rgba(5,39,55, 0.5)',
          },
          '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(224,236,244, 0.28)' },
          '& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(224,236,244, 0.5)' },
          '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#4fb3da' },
          '& .MuiInputLabel-root.Mui-focused': { color: '#4fb3da' },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderColor: 'rgba(224,236,244, 0.12)',
          color: '#e7f4fa',
        },
        head: {
          color: '#7bc0df',
          fontWeight: 700,
          letterSpacing: '.01em',
          textTransform: 'none',
          fontSize: 11,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 600,
          borderRadius: 12,
          letterSpacing: '.04em',
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          backgroundColor: '#062e41',
          borderRight: '1px solid rgba(224,236,244, 0.16)',
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          backgroundColor: '#062e41',
          border: '1px solid rgba(224,236,244, 0.16)',
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          '&:hover': { bgcolor: 'rgba(23,134,180, 0.08)' },
          '&.Mui-selected': {
            bgcolor: 'rgba(23,134,180, 0.16)',
            color: '#4fb3da',
            borderLeft: '2px solid #4fb3da',
            '&:hover': { bgcolor: 'rgba(23,134,180, 0.22)' },
          },
        },
      },
    },
    MuiDivider: {
      styleOverrides: {
        root: { borderColor: 'rgba(224,236,244, 0.14)' },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        bar: { backgroundColor: '#4fb3da' },
      },
    },
  },
});
