import { createTheme } from '@mui/material/styles';

/*
  AstronUp design system — "Silber" premium language.
  Manrope typography, uppercase display headings, letterspaced labels,
  sharp 3px radii, hairline steel borders, generous section rhythm.
*/
export const ink = '#e1f2fa';
export const muted = '#98d5ee';
export const steel = 'rgba(152,213,238,.16)';
export const blue = '#1786b4';
export const blueHover = '#2793bf';
export const navy = '#072f42';
export const navy2 = '#0a3c55';

export const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#1786b4', light: '#4fb3da', contrastText: '#ffffff' },
    secondary: { main: '#4fb3da', contrastText: '#072f42' },
    error: { main: '#ff5470', light: '#ff8ba0', dark: '#c23350', contrastText: '#fff' },
    success: { main: '#3ddc97' },
    warning: { main: '#ffb454' },
    info: { main: '#4fb3da' },
    background: { default: navy, paper: navy2 },
    text: { primary: ink, secondary: muted },
    divider: steel,
  },
  typography: {
    fontFamily: '"DM Sans", system-ui, -apple-system, "Segoe UI", sans-serif',
    h1: { fontWeight: 600, letterSpacing: '-.015em', lineHeight: 1.04 },
    h2: { fontWeight: 600, letterSpacing: '-.01em', lineHeight: 1.08 },
    h3: { fontWeight: 600, lineHeight: 1.12 },
    h4: { fontWeight: 600, lineHeight: 1.18 },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
    subtitle1: { fontWeight: 500 },
    subtitle2: { fontWeight: 600 },
    button: { fontWeight: 600, letterSpacing: '.01em', textTransform: 'none' },
    overline: { fontWeight: 700, letterSpacing: '.3em', textTransform: 'none', fontSize: '0.68rem', lineHeight: 1.6 },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { backgroundColor: navy, color: ink },
        '::selection': { background: 'rgba(23,134,180,.35)', color: '#fff' },
        '*': { scrollbarWidth: 'thin', scrollbarColor: 'rgba(152,213,238,.25) transparent' },
        '*::-webkit-scrollbar': { width: 8, height: 8 },
        '*::-webkit-scrollbar-thumb': { background: 'rgba(152,213,238,.22)', borderRadius: 8 },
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
          padding: '12px 26px',
          /* Silber motion: tracking opens on hover, everything else eases out */
          transition:
            'letter-spacing .6s cubic-bezier(.075,.82,.165,1), transform .4s cubic-bezier(.075,.82,.165,1), background-color .25s, box-shadow .3s, border-color .4s, color .25s',
          '&:hover': { letterSpacing: '.01em' },
        },
        containedPrimary: {
          background: blue,
          boxShadow: '0 8px 24px rgba(23,134,180,.14)',
          '&:hover': { background: blueHover, transform: 'translateY(-2px)', boxShadow: '0 14px 34px rgba(23,134,180,.45)' },
        },
        containedSecondary: {
          background: '#e1f2fa',
          color: '#0a3c55',
          '&:hover': { background: '#ffffff', transform: 'translateY(-2px)' },
        },
        outlined: {
          borderColor: 'rgba(152,213,238,.4)',
          color: ink,
          '&:hover': { borderColor: 'rgba(79,179,218,.66)', color: '#fff', backgroundColor: 'rgba(79,179,218,.1)', transform: 'translateY(-2px)' },
        },
        sizeLarge: { padding: '15px 34px', fontSize: 14 },
        sizeSmall: { padding: '7px 16px', fontSize: 11.5 },
      },
    },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          border: `1px solid ${steel}`,
          backgroundImage: 'linear-gradient(180deg, rgba(152,213,238,.045), rgba(152,213,238,.015))',
          boxShadow: '0 24px 60px rgba(7,47,66,.45)',
          transition: 'transform .5s cubic-bezier(.075,.82,.165,1), border-color .3s, box-shadow .4s',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          fontWeight: 600,
          letterSpacing: '.06em',
          fontSize: 12,
        },
        sizeSmall: { fontSize: 11 },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': { backgroundColor: 'rgba(7,47,66,.5)' },
          '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(152,213,238,.28)' },
          '& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(152,213,238,.5)' },
          '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: blue, borderWidth: 1 },
          '& .MuiInputLabel-root.Mui-focused': { color: '#4fb3da' },
        },
      },
    },
    MuiButtonGroup: { styleOverrides: { root: { borderRadius: 12 } } },
    MuiAccordion: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          border: `1px solid ${steel}`,
          backgroundImage: 'linear-gradient(180deg, rgba(152,213,238,.04), rgba(152,213,238,.01))',
          '&:before': { display: 'none' },
          '&.Mui-expanded': { margin: 0 },
        },
      },
    },
    MuiContainer: {
      defaultProps: { maxWidth: false },
      styleOverrides: {
        root: {
          maxWidth: '100% !important',
          paddingLeft: 'clamp(16px, 4vw, 56px)',
          paddingRight: 'clamp(16px, 4vw, 56px)',
          '@media (min-width: 600px)': { paddingLeft: 'clamp(20px, 4vw, 64px)', paddingRight: 'clamp(20px, 4vw, 64px)' },
        },
      },
    },
    MuiLink: { styleOverrides: { root: { textDecoration: 'none' } } },
  },
});
