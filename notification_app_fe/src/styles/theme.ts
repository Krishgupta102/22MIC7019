/**
 * styles/theme.ts — Material UI custom theme for the Notification Platform.
 *
 * Design system tokens:
 * - Dark mode first
 * - Deep blue-indigo primary palette
 * - Consistent border radii and spacing
 * - Inter font via @fontsource/inter
 */

import { createTheme } from '@mui/material/styles';

declare module '@mui/material/styles' {
  interface Palette {
    notifType: {
      placement: string;
      result: string;
      event: string;
    };
  }
  interface PaletteOptions {
    notifType?: {
      placement?: string;
      result?: string;
      event?: string;
    };
  }
}

export const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#6C63FF',
      light: '#8F88FF',
      dark: '#4B44CC',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#00D4AA',
      light: '#33DDBB',
      dark: '#009977',
    },
    background: {
      default: '#0D0F1A',
      paper: '#13162B',
    },
    error: { main: '#FF5370' },
    warning: { main: '#FFB74D' },
    success: { main: '#00D4AA' },
    divider: 'rgba(255,255,255,0.08)',
    notifType: {
      placement: '#6C63FF',
      result: '#00D4AA',
      event: '#FFB74D',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", sans-serif',
    h4: { fontWeight: 700, letterSpacing: '-0.5px' },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 600 },
    subtitle1: { fontWeight: 500 },
    subtitle2: { fontWeight: 500, opacity: 0.7 },
    body2: { opacity: 0.8 },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          border: '1px solid rgba(255,255,255,0.06)',
          transition: 'transform 0.18s ease, box-shadow 0.18s ease',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: '0 8px 32px rgba(108,99,255,0.15)',
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          borderRadius: 8,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 600, borderRadius: 6 },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: { fontWeight: 700, opacity: 0.6, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em' },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: { backgroundImage: 'none', borderRight: '1px solid rgba(255,255,255,0.06)' },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: { backgroundImage: 'none', borderBottom: '1px solid rgba(255,255,255,0.06)' },
      },
    },
  },
});
