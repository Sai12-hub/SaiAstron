import { createTheme, type ThemeOptions } from '@mui/material/styles';

/*
  AstronUp admin themes — built from the shared design tokens.
  adminTheme      → the working area: white / ice surfaces, navy text, peacock actions.
  adminDarkTheme  → navy surfaces: the sidebar and the sign-in screen.
  Status colours stay semantic; they are tuned for AA contrast on white.
*/
export const TOKENS = {
  navy: '#071D36',
  midnight: '#0B2942',
  peacockDark: '#0A3C55',
  peacock: '#0F5E83',
  active: '#1786B4',
  sky: '#4FB3DA',
  ice: '#98D5EE',
  iceWhite: '#E1F2FA',
  canvas: '#F3F8FB',
  inkMuted: '#3A5A70',
  line: 'rgba(7,29,54,.09)',
  gradButton: 'linear-gradient(110deg, #0F5E83 0%, #1786B4 60%, #4FB3DA 100%)',
  gradPrimary: 'linear-gradient(135deg, #071D36 0%, #0A3C55 55%, #0F5E83 100%)',
};

const font = '"DM Sans", system-ui, -apple-system, "Segoe UI", sans-serif';

const shared: ThemeOptions = {
  typography: {
    fontFamily: font,
    h1: { fontWeight: 700, letterSpacing: '-.02em' },
    h2: { fontWeight: 700, letterSpacing: '-.02em' },
    h3: { fontWeight: 700 },
    h4: { fontWeight: 700, letterSpacing: '-.02em' },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 700 },
    overline: { fontWeight: 700, letterSpacing: '.14em', textTransform: 'none', fontSize: '0.68rem' },
  },
  shape: { borderRadius: 12 },
  transitions: { duration: { shortest: 120, shorter: 160, short: 200, standard: 260, complex: 340 } },
};

const buttonRoot = { borderRadius: 12, textTransform: 'none' as const, fontWeight: 600, letterSpacing: '.01em', fontSize: 13.5, padding: '9px 20px', transition: 'background-position .26s, box-shadow .26s, transform .15s' };
const containedButton = {
  background: TOKENS.gradButton,
  backgroundSize: '170% 100%',
  color: '#fff',
  boxShadow: '0 8px 20px rgba(15,94,131,.25)',
  '&:hover': { backgroundPosition: '60% 0', boxShadow: '0 12px 26px rgba(23,134,180,.32)' },
  '&:active': { transform: 'translateY(1px)' },
};

export const adminTheme = createTheme({
  ...shared,
  palette: {
    mode: 'light',
    primary: { main: TOKENS.peacock, light: TOKENS.active, dark: TOKENS.peacockDark, contrastText: '#ffffff' },
    secondary: { main: TOKENS.active },
    background: { default: TOKENS.canvas, paper: '#ffffff' },
    text: { primary: TOKENS.navy, secondary: TOKENS.inkMuted },
    error: { main: '#C0392B' },
    success: { main: '#0E7A55' },
    warning: { main: '#9A5B00' },
    info: { main: TOKENS.peacock },
    divider: TOKENS.line,
  },
  components: {
    MuiCssBaseline: { styleOverrides: { body: { background: TOKENS.canvas, fontFamily: font } } },
    MuiButton: {
      styleOverrides: {
        root: buttonRoot,
        contained: containedButton,
        outlined: { borderColor: 'rgba(15,94,131,.32)', color: TOKENS.peacock, '&:hover': { borderColor: TOKENS.active, backgroundColor: 'rgba(23,134,180,.06)' } },
        colorInherit: { color: TOKENS.inkMuted, '&:hover': { backgroundColor: 'rgba(7,29,54,.05)' } },
      },
    },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none', border: `1px solid ${TOKENS.line}`, boxShadow: '0 1px 2px rgba(7,29,54,.04), 0 8px 24px rgba(7,29,54,.05)' } } },
    MuiCard: { styleOverrides: { root: { borderRadius: 16, backgroundImage: 'none', border: `1px solid ${TOKENS.line}`, boxShadow: '0 1px 2px rgba(7,29,54,.04), 0 8px 24px rgba(7,29,54,.05)' } } },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': { backgroundColor: '#fff', borderRadius: 12 },
          '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(7,29,54,.16)' },
          '& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(15,94,131,.45)' },
          '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: TOKENS.active, borderWidth: 2 },
          '& .MuiInputLabel-root.Mui-focused': { color: TOKENS.peacock },
        },
      },
    },
    MuiTableCell: { styleOverrides: { root: { borderColor: TOKENS.line }, head: { color: TOKENS.inkMuted, fontWeight: 700, fontSize: 12, backgroundColor: '#F7FBFD' } } },
    MuiChip: { styleOverrides: { root: { fontWeight: 600, borderRadius: 10 } } },
    MuiDialog: { styleOverrides: { paper: { borderRadius: 18, border: 'none', boxShadow: '0 30px 80px rgba(7,29,54,.25)' } } },
    MuiMenu: { styleOverrides: { paper: { borderRadius: 14, marginTop: 6 } } },
    MuiPopover: { styleOverrides: { paper: { borderRadius: 14 } } },
    MuiDivider: { styleOverrides: { root: { borderColor: TOKENS.line } } },
    MuiLinearProgress: { styleOverrides: { root: { backgroundColor: TOKENS.iceWhite }, bar: { backgroundColor: TOKENS.active } } },
    MuiTooltip: { styleOverrides: { tooltip: { backgroundColor: TOKENS.navy, fontSize: 12, borderRadius: 8 } } },
    MuiSkeleton: { styleOverrides: { root: { backgroundColor: 'rgba(15,94,131,.08)' } } },
  },
});

export const adminDarkTheme = createTheme({
  ...shared,
  palette: {
    mode: 'dark',
    primary: { main: TOKENS.active, light: TOKENS.sky, contrastText: '#ffffff' },
    secondary: { main: TOKENS.sky },
    background: { default: TOKENS.navy, paper: TOKENS.midnight },
    text: { primary: TOKENS.iceWhite, secondary: TOKENS.ice },
    error: { main: '#FF8A80' },
    success: { main: '#5EE0A8' },
    warning: { main: '#FFC970' },
    info: { main: TOKENS.sky },
    divider: 'rgba(152,213,238,.14)',
  },
  components: {
    MuiButton: { styleOverrides: { root: buttonRoot, contained: containedButton, outlined: { borderColor: 'rgba(152,213,238,.35)', color: TOKENS.iceWhite } } },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none', backgroundColor: TOKENS.midnight, border: '1px solid rgba(152,213,238,.14)' } } },
    MuiDrawer: { styleOverrides: { paper: { backgroundColor: TOKENS.navy, border: 'none' } } },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': { backgroundColor: 'rgba(7,29,54,.55)', borderRadius: 12 },
          '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(152,213,238,.28)' },
          '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: TOKENS.sky },
          '& .MuiInputLabel-root.Mui-focused': { color: TOKENS.sky },
        },
      },
    },
    MuiListItemButton: { styleOverrides: { root: { borderRadius: 12 } } },
    MuiTooltip: { styleOverrides: { tooltip: { backgroundColor: TOKENS.navy, border: '1px solid rgba(152,213,238,.2)', fontSize: 12 } } },
  },
});
