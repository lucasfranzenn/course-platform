import { createTheme, type ThemeOptions } from '@mui/material/styles'
import { ease } from './motion'
import { brushed, grain } from './surfaces'

// Grafite escovado, texto creme, vermelho de alto contraste nos detalhes e cards de vidro fosco.
// O vermelho é raro de propósito: CTA, preço, foco. Se aparecer em tudo, deixa de chamar atenção.
export const colors = {
  background: '#141518',
  glass: 'rgba(26, 27, 31, 0.6)',
  text: '#f4f1ed',
  textSecondary: '#9c9ea3',
  // Texto escuro sobre o vermelho: ~5.7:1 de contraste. Branco ficaria em ~3.3:1 (reprova no AA).
  accent: '#ff4655',
  onAccent: '#16080a',
  amber: '#f4ba87',
  divider: 'rgba(255, 255, 255, 0.07)',
}

// Contraste tipográfico: título condensado e alto (Tungsten), corpo técnico e legível (DIN Next).
// Duas famílias diferentes (não só pesos diferentes) para o título não se confundir com o texto.
// Arquivos em public/fonts (ver styles/fonts.css). Fallbacks: condensadas do sistema para o título,
// para o layout não mudar tanto enquanto a fonte carrega ou se o arquivo faltar.
const displayFont = '"Tungsten", "Arial Narrow", "Roboto Condensed", ui-sans-serif, system-ui, sans-serif'
const textFont = '"DIN Next W1G", "DIN Next", ui-sans-serif, system-ui, sans-serif'

// Compartilhado entre o tema escuro (hero, navbar, footer, outras páginas) e o tema papel (resto da home).
// Raio pequeno e firme. Arredondar tudo é o padrão de todo site; aqui a forma marcante é o chanfro
// (styles/surfaces.ts), usado só no que importa.
const shape = { borderRadius: 6 }
const typography: ThemeOptions['typography'] = {
  fontFamily: textFont,
  // Tungsten já nasce apertada (condensada): tracking negativo faria as letras encostarem.
  h1: { fontFamily: displayFont, fontWeight: 700, letterSpacing: '0.005em' },
  h2: { fontFamily: displayFont, fontWeight: 700, letterSpacing: '0.005em' },
  h3: { fontFamily: displayFont, fontWeight: 700, letterSpacing: '0.01em' },
  h4: { fontFamily: displayFont, fontWeight: 700, letterSpacing: '0.01em' },
  h5: { fontFamily: displayFont, fontWeight: 600, letterSpacing: '0.01em' },
  h6: { fontFamily: displayFont, fontWeight: 600, letterSpacing: '0.01em' },
  button: { fontWeight: 600, textTransform: 'none' },
}

export const theme = createTheme({
  palette: {
    mode: 'dark',
    background: { default: colors.background, paper: colors.glass },
    text: { primary: colors.text, secondary: colors.textSecondary },
    primary: { main: colors.accent, contrastText: colors.onAccent },
    warning: { main: colors.amber },
    divider: colors.divider,
  },
  shape,
  typography,
  components: {
    MuiContainer: {
      styleOverrides: {
        // O "quadro" da página: no desktop, os containers largos ocupam tudo com 15% de margem em cada lado
        // (navbar, footer, seções da home, listagens). Os estreitos (xs/sm/md: login, perfil, FAQ, checkout)
        // continuam estreitos de propósito, centralizados dentro desse quadro.
        // No celular/tablet fica o padding padrão: 15% de 375px seria uma coluna de 260px.
        // Porcentagem (e não vw): é relativa à largura da seção, então a barra de rolagem não entra na conta.
        maxWidthLg: ({ theme }) => ({
          [theme.breakpoints.up('md')]: { maxWidth: 'none', paddingLeft: '15%', paddingRight: '15%' },
        }),
      },
    },
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          minHeight: '100vh',
          backgroundColor: colors.background,
          // Chapa de metal escovado + grão numa camada fixa atrás de tudo.
          // Pseudo-elemento fixo em vez de background-attachment: fixed, que obriga o navegador
          // a repintar o fundo a cada quadro de rolagem.
          '&::before': {
            content: '""',
            position: 'fixed',
            inset: 0,
            zIndex: -1,
            pointerEvents: 'none',
            backgroundImage: `${grain.image}, ${brushed.image}, ${brushed.sheen}`,
            backgroundSize: `${grain.size}, ${brushed.size}, 100% 100%, 100% 100%`,
          },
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
          // Mais opaca que antes: quando o conteúdo rolado por baixo é o papel claro, o texto creme continua legível.
          backgroundColor: 'rgba(20, 21, 24, 0.72)',
          backdropFilter: 'blur(20px) saturate(1.8)',
          boxShadow: 'inset 0 -1px 0 rgba(255, 255, 255, 0.07)',
        },
      },
    },
  },
})

/**
 * Tema "papel": o resto da home depois do hero (fundo off-white #FFF6EA com textura de rascunho).
 * Texto quase preto e quente, vermelho mais fechado que o do hero: o #ff4655 sobre creme fica com
 * contraste baixo; o #e0243a com texto branco passa no AA (~4.7:1).
 */
export const paperColors = {
  background: '#FFF6EA',
  text: '#1b1916',
  textSecondary: '#5f5850',
  accent: '#e0243a',
  divider: 'rgba(27, 25, 22, 0.14)',
}

export const paperTheme = createTheme({
  palette: {
    mode: 'light',
    background: { default: paperColors.background, paper: '#fffaf3' },
    text: { primary: paperColors.text, secondary: paperColors.textSecondary },
    primary: { main: paperColors.accent, contrastText: '#ffffff' },
    divider: paperColors.divider,
  },
  shape,
  typography,
  components: {
    MuiButton: theme.components?.MuiButton,
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
  },
})
