import { createTheme } from '@mui/material/styles'
import { ease } from './motion'

// fundo azul-noite, texto creme, acento lavanda, detalhe âmbar e cards de vidro fosco.
export const colors = {
  background: '#0e1017',
  glass: 'rgba(22, 26, 34, 0.58)',
  text: '#f4f1ed',
  textSecondary: '#999fa9',
  accent: '#a0b0f4',
  onAccent: '#0f1223',
  amber: '#f4ba87',
  divider: 'rgba(255, 255, 255, 0.07)',
}

const displayFont ='"Wix Madefor Display", ui-sans-serif, system-ui, sans-serif'
const textFont = '"Wix Madefor Text", ui-sans-serif, system-ui, sans-serif'

export const theme = createTheme({
  palette: {
    mode: 'dark',
    background: { default: colors.background, paper: colors.glass },
    text: { primary: colors.text, secondary: colors.textSecondary },
    primary: { main: colors.accent, contrastText: colors.onAccent },
    warning: { main: colors.amber },
    divider: colors.divider,
  },
  // Raio pequeno e firme. Arredondar tudo é o padrão de todo site; aqui a forma marcante é o chanfro
  // (styles/surfaces.ts), usado só no que importa.
  shape: { borderRadius: 6 },
  typography: {
    fontFamily: textFont,
    h1: { fontFamily: displayFont, fontWeight: 500, letterSpacing: '-0.022em' },
    h2: { fontFamily: displayFont, fontWeight: 500, letterSpacing: '-0.022em' },
    h3: { fontFamily: displayFont, fontWeight: 500, letterSpacing: '-0.02em' },
    h4: { fontFamily: displayFont, fontWeight: 500, letterSpacing: '-0.02em' },
    h5: { fontFamily: displayFont, fontWeight: 500 },
    h6: { fontFamily: displayFont, fontWeight: 500 },
    button: { fontWeight: 600, textTransform: 'none' },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          minHeight: '100vh',
          // "Pôr do sol" atrás de tudo: brilho âmbar no topo sumindo no azul-noite.
          background: `
            radial-gradient(120% 60% at 50% -10%, rgba(244, 186, 135, 0.22), transparent 60%),
            radial-gradient(80% 50% at 85% 0%, rgba(160, 176, 244, 0.14), transparent 70%),
            ${colors.background}`,
          backgroundAttachment: 'fixed',
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          paddingInline: 18,
          // Garante a mão no hover mesmo quando o botão vira <a> (Link do router).
          cursor: 'pointer',
          // Propriedades exatas (nunca "all"); o transform é o feedback de clique.
          transition: `background-color 200ms ease, border-color 200ms ease, color 200ms ease, transform 160ms ${ease.out}`,
          // Escala sutil ao pressionar: confirma que a interface ouviu o clique.
          '&:active': { transform: 'scale(0.97)' },
          // Foco de teclado visível por dentro: o chanfro (clip-path) cortaria um contorno por fora.
          '&.Mui-focusVisible': { outline: '2px solid currentColor', outlineOffset: -4 },
        },
        sizeLarge: { paddingBlock: 12, paddingInline: 26, fontSize: '1rem' },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backdropFilter: 'blur(22px) saturate(1.35)',
          border: `1px solid ${colors.divider}`,
        },
      },
    },
    MuiAppBar: {
      defaultProps: { elevation: 0, color: 'transparent' },
      styleOverrides: {
        root: {
          border: 'none',
          // Navbar de vidro: o conteúdo passa por baixo dela, como as barras do iOS.
          backgroundColor: 'rgba(14, 16, 23, 0.45)',
          backdropFilter: 'blur(20px) saturate(1.8)',
          boxShadow: 'inset 0 -1px 0 rgba(255, 255, 255, 0.07)',
        },
      },
    },
  },
})
