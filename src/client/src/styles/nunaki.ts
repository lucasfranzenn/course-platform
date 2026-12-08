import { createTheme } from '@mui/material/styles'

// Tokens da home, tirados do DESIGN.md (C:\dev\DESIGN.md): ~75% Nunaki, ~25% Doctor Mouse.
// Nada aqui foi inventado: cada valor tem a origem no comentário. O resto do site (área do aluno,
// admin, checkout) continua no tema escuro de styles/theme.ts.

// --- Escala fluida (Nunaki 1.1) ---------------------------------------------------------------
// --cwx = min(1vw, 16.8px): vale 14.4px a 1440px e trava em 16.8px a partir de 1680px.
// Quase toda medida da Nunaki é um múltiplo dela; o DESIGN.md traz o multiplicador (coluna "× cwx").
export const cwxVar = { '--cwx': 'min(1vw, 16.8px)' }

/**
 * calc(var(--cwx) * n), com um piso em px. O DESIGN.md só mediu 1440px e avisa que abaixo de ~1000px
 * o layout muda: sem piso, um título de 3.9 cwx viraria 14px no celular. O piso segura a leitura no mobile.
 */
export function cwx(n: number, min?: number) {
  const fluid = `calc(var(--cwx) * ${n})`
  return min === undefined ? fluid : `max(${min}px, ${fluid})`
}

// Padding lateral de seção: 86.4px a 1440 (6 cwx, tabela de espaçamentos). No celular, 16px (o mínimo do --pad).
export const sectionPad = cwx(6, 16)

// Espaçamento padrão das páginas internas (catálogo, checkout, perfil...): mesmo recuo lateral das seções da home.
export const pagePad = { px: sectionPad, pt: cwx(3, 28), pb: cwx(6, 64) }

// --- Cores (Nunaki 1.3) ---------------------------------------------------------------------
export const nk = {
  ink: '#121314', // texto principal, header, footer, seções escuras
  red: '#e5243b', // CTA primário, preços
  redOnDark: '#ff5a6e', // eyebrow mono vermelho sobre fundo escuro
  blue: '#3d5afe', // chip ativo, pill, link "ler mais"
  white: '#ffffff',
  card: '#f4f5f7', // card secundário / área de imagem
  heroTitle: '#e6e8e7', // título do hero sobre escuro
  ice: '#f0f4f7', // fundo do body
  // Alfas recorrentes
  ink60: '#12131499', // texto secundário sobre claro
  ink25: '#12131440', // borda de botão-ícone circular
  ink16: '#12131429', // borda de chip inativo
  ink11: '#1213141c', // hairline de card
  ink8: '#12131414', // divisórias
  footerText: '#ffffff9e',
  navLink: '#ffffffd1',
  onDark72: '#ffffffb8', // texto de apoio em card escuro
  heroEyebrow: '#e6e8e7bf',
  cardOnDark: '#e6e8e70f', // fundo de card sobre escuro (6%)
}

// Doctor Mouse (2.2): o gradiente dos botões primários. Aqui só no selo do plano (a parte "≤25%").
export const dmGradient = 'linear-gradient(to right, #0055ff, #2b00ff)'

// --- Fontes (Nunaki 1.2) --------------------------------------------------------------------
// Archivo variável (pesos 560, 620, 650... existem de verdade) e DM Mono para rótulos, contadores e tags.
// Arquivos vêm do npm (@fontsource-variable/archivo e @fontsource/dm-mono), importados no main.tsx.
export const fonts = {
  sans: '"Archivo Variable", Archivo, "Helvetica Neue", Arial, sans-serif',
  mono: '"DM Mono", ui-monospace, Consolas, monospace',
}

// --- Raios, sombras, easing (Nunaki 1.8 / 1.9) ------------------------------------------------
export const radius = {
  pill: 99,
  card: cwx(0.9, 10), // 12.96px
  thumb: cwx(0.72, 8), // 10.368px
  editorial: cwx(1.2, 12), // 17.28px
}
export const hairline = `inset 0 0 0 1px ${nk.ink11}`
export const headerShadow = 'inset 0 1px 0 0 #ffffff1a, 0 3px 6px -3px #03101a80'
export const easeNk = 'cubic-bezier(.16, 1, .3, 1)'
/**
 * Navbar de vidro da home: pílula flutuante (raio 99) com o vidro escuro da tinta #121314.
 * A sombra é a do header da Nunaki (1.7) + hairline + uma sombra externa para descolar do conteúdo.
 * `offset` é o espaço que ela ocupa no topo: o hero soma isso no padding, porque a pílula fica POR CIMA dele.
 */
export const glassNav = {
  height: 56,
  gap: 12, // respiro acima da pílula
  get offset() {
    return this.height + this.gap
  },
  surface: {
    borderRadius: '99px',
    background: 'linear-gradient(180deg, #121314ad 0%, #121314cc 100%)',
    backdropFilter: 'blur(16px) saturate(1.8)',
    WebkitBackdropFilter: 'blur(16px) saturate(1.8)',
    boxShadow: `${headerShadow}, inset 0 0 0 1px #ffffff14, 0 12px 32px -12px #03101a99`,
    // Quem pediu menos transparência no sistema recebe a tinta sólida.
    '@media (prefers-reduced-transparency: reduce)': {
      background: '#121314',
      backdropFilter: 'none',
      WebkitBackdropFilter: 'none',
    },
  },
  // Borda iridescente da gota: vermelho e azul do DESIGN.md (#e5243b, #3d5afe) com dois pontos de luz.
  rim: 'conic-gradient(from 210deg, rgba(229, 36, 59, 0.85), rgba(255, 255, 255, 0.75), rgba(61, 90, 254, 0.75), rgba(255, 255, 255, 0.2), rgba(229, 36, 59, 0.85))',
} as const

// Doctor Mouse (2.8): a sombra do card de produto. Usada só no card do plano, para ele "descolar" do fundo.
export const dmCardShadow = '2px 2px 6px 0 #00000033'

// --- Tipografia (Nunaki 1.4) ------------------------------------------------------------------
// Regra geral do DESIGN.md: tracking negativo de -0.02em a -0.04em em tudo ≥ 22px, line-height 0.85–1.05.
export const type = {
  // H2 hero (nome do produto): 56.16px, 620, lh 0.95, -0.035em
  hero: { fontSize: cwx(3.9, 40), fontWeight: 620, lineHeight: 0.95, letterSpacing: '-0.035em' },
  // Número de destaque ("5,0"): 103.68px, 650, lh 0.85, -0.04em
  number: { fontSize: cwx(7.2, 64), fontWeight: 650, lineHeight: 0.85, letterSpacing: '-0.04em' },
  // H2 de seção escura: 51.84px, 650, lh 1, -0.03em
  darkH2: { fontSize: cwx(3.6, 34), fontWeight: 650, lineHeight: 1, letterSpacing: '-0.03em' },
  // H3: 36px, 600, lh 1, -0.022em
  h3: { fontSize: cwx(2.5, 28), fontWeight: 600, lineHeight: 1, letterSpacing: '-0.022em' },
  // H2 de seção (.sh): 34.56px, 600, lh 1.05, -0.022em
  sh: { fontSize: cwx(2.4, 28), fontWeight: 600, lineHeight: 1.05, letterSpacing: '-0.022em' },
  // Título de card claro: 24.192px, 600, lh 1.05, -0.02em
  cardTitle: { fontSize: cwx(1.68, 20), fontWeight: 600, lineHeight: 1.05, letterSpacing: '-0.02em' },
  // Corpo base: 17px fixo, lh 1.55
  body: { fontSize: 17, lineHeight: 1.55 },
  // Texto de card: 14.688px, lh 1.5
  cardText: { fontSize: cwx(1.02, 14), lineHeight: 1.5 },
  // Eyebrow mono: ~9.5–11px, uppercase, tracking ≈0.12em
  eyebrow: {
    fontFamily: fonts.mono,
    fontSize: cwx(0.75, 10),
    lineHeight: 1.55,
    letterSpacing: '0.12em',
    textTransform: 'uppercase',
    fontWeight: 400,
  },
} as const

// --- Botões (Nunaki 1.5) ------------------------------------------------------------------------
// Todos pill. Transição só de background, borda e cor (.2s), como no DESIGN.md.
const buttonBase = {
  borderRadius: `${radius.pill}px`,
  textTransform: 'none',
  fontFamily: fonts.sans,
  boxShadow: 'none',
  whiteSpace: 'nowrap',
  border: '1px solid',
  transition: 'background-color .2s, border-color .2s, color .2s',
  '&:hover': { boxShadow: 'none' },
} as const

export const btn = {
  // Primário do hero: #e5243b, 600 16px, altura 48, padding 0 26px
  primary: {
    ...buttonBase,
    bgcolor: nk.red,
    borderColor: nk.red,
    color: nk.white,
    fontWeight: 600,
    fontSize: 16,
    height: 48,
    px: '26px',
    // Hover não está no DESIGN.md para o vermelho: escurece um pouco, sem mudar de cor.
    '&:hover': { bgcolor: '#c81d31', borderColor: '#c81d31', boxShadow: 'none' },
  },
  // Primário em card: 560 14.688px, altura 36
  primarySmall: {
    ...buttonBase,
    bgcolor: nk.red,
    borderColor: nk.red,
    color: nk.white,
    fontWeight: 560,
    fontSize: cwx(1.02, 14),
    height: 36,
    px: cwx(1.62, 20),
    '&:hover': { bgcolor: '#c81d31', borderColor: '#c81d31', boxShadow: 'none' },
  },
  // Outline: transparente, borda #121314; hover inverte (fundo tinta, texto branco)
  outline: {
    ...buttonBase,
    bgcolor: 'transparent',
    borderColor: nk.ink,
    color: nk.ink,
    fontWeight: 560,
    fontSize: cwx(1.02, 14),
    height: 36,
    px: cwx(1.62, 20),
    '&:hover': { bgcolor: nk.ink, color: nk.white, borderColor: nk.ink, boxShadow: 'none' },
  },
  // Outline sobre escuro (o "Saiba mais" da Nunaki nas seções pretas): mesma ideia, cores invertidas
  outlineOnDark: {
    ...buttonBase,
    bgcolor: 'transparent',
    borderColor: nk.white,
    color: nk.white,
    fontWeight: 560,
    fontSize: 16,
    height: 48,
    px: '26px',
    '&:hover': { bgcolor: nk.white, color: nk.ink, borderColor: nk.white, boxShadow: 'none' },
  },
} as const

/** Pill/badge mono (Nunaki 1.6): DM Mono 10px, uppercase, branco no azul, padding 4.5px 8px. */
export const badge = {
  display: 'inline-block',
  fontFamily: fonts.mono,
  fontSize: 10,
  lineHeight: '15.5px',
  letterSpacing: '1.2px',
  textTransform: 'uppercase',
  color: nk.white,
  bgcolor: nk.blue,
  px: '8px',
  py: '4.5px',
  borderRadius: `${radius.pill}px`,
} as const

// --- Temas do MUI ---------------------------------------------------------------------------
// Os componentes do MUI (inputs, abas, alertas, diálogos...) recebem o visual do DESIGN.md pelo tema,
// assim os formulários e cards das páginas mudam de cara sem mexer na lógica deles.
// Medidas em px fixos aqui: menus e diálogos abrem fora da página (portal) e não enxergam o --cwx.

// Paleta legada declarada no :root da Nunaki (DESIGN.md 1.3): danger, warning, success.
const status = { danger: '#b42318', warning: '#9a5b00', success: '#0f7654' }
const focusRing = { outline: `2px solid ${nk.blue}`, outlineOffset: 2 }
const titleType = { fontFamily: fonts.sans, letterSpacing: '-0.022em', lineHeight: 1.05 }

/** Tema claro: home e páginas do site (catálogo, curso, login, cadastro, checkout, perfil). */
export const nunakiTheme = createTheme({
  palette: {
    mode: 'light',
    background: { default: nk.ice, paper: nk.white },
    text: { primary: nk.ink, secondary: nk.ink60 },
    primary: { main: nk.red, contrastText: nk.white },
    secondary: { main: nk.blue, contrastText: nk.white },
    error: { main: status.danger },
    warning: { main: status.warning },
    success: { main: status.success },
    info: { main: nk.blue },
    divider: nk.ink8,
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: fonts.sans,
    // Pesos e tracking da tabela 1.4 (tracking negativo em tudo ≥ 22px)
    h1: { ...titleType, fontWeight: 620, letterSpacing: '-0.035em' },
    h2: { ...titleType, fontWeight: 650, letterSpacing: '-0.03em' },
    h3: { ...titleType, fontWeight: 600 },
    h4: { ...titleType, fontWeight: 600 },
    h5: { ...titleType, fontWeight: 650, letterSpacing: '-0.02em' },
    h6: { ...titleType, fontWeight: 650, letterSpacing: '-0.02em' },
    overline: { fontFamily: fonts.mono, letterSpacing: '0.12em', fontSize: 11 },
    button: { textTransform: 'none', fontWeight: 560 },
  },
  components: {
    // Botões pill (1.5): contained = vermelho; outlined = borda tinta que inverte no hover; text = tinta.
    MuiButton: {
      defaultProps: { disableElevation: true, disableRipple: true },
      styleOverrides: {
        root: {
          borderRadius: 99,
          height: 40,
          paddingInline: 22,
          fontFamily: fonts.sans,
          fontSize: 14.688,
          whiteSpace: 'nowrap',
          transition: 'background-color .2s, border-color .2s, color .2s',
          '&.Mui-focusVisible': focusRing,
        },
        sizeSmall: { height: 32, paddingInline: 14, fontSize: 13 },
        sizeLarge: { height: 48, paddingInline: 26, fontSize: 16, fontWeight: 600 },
        outlined: { borderColor: 'currentColor' },
      },
      variants: [
        {
          props: { variant: 'outlined', color: 'primary' },
          style: { color: nk.ink, borderColor: nk.ink, '&:hover': { backgroundColor: nk.ink, color: nk.white } },
        },
        { props: { variant: 'text', color: 'primary' }, style: { color: nk.ink, '&:hover': { backgroundColor: nk.ink8 } } },
      ],
    },
    // Campo de texto: branco, raio 10 e padding generoso (busca do Doctor Mouse, 2.6), borda 16% da tinta.
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          backgroundColor: nk.white,
          '& .MuiOutlinedInput-notchedOutline': { borderColor: nk.ink16, transition: 'border-color .2s' },
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: nk.ink25 },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: nk.ink, borderWidth: 1 },
          '&.Mui-error .MuiOutlinedInput-notchedOutline': { borderColor: status.danger },
        },
      },
    },
    MuiInputLabel: { styleOverrides: { root: { color: nk.ink60, '&.Mui-focused': { color: nk.ink } } } },
    MuiCheckbox: { defaultProps: { color: 'secondary', disableRipple: true } },
    // Superfícies: card branco com hairline inset, sem sombra projetada (1.6 / 1.9).
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: 'none' },
        rounded: { borderRadius: 13 },
        outlined: { border: 'none', boxShadow: hairline },
        elevation1: { boxShadow: hairline },
      },
    },
    // Acordeão também é um Paper, mas fica DENTRO de cards (conteúdo do curso, FAQ): sem a hairline própria.
    MuiAccordion: { styleOverrides: { root: { boxShadow: 'none' } } },
    MuiMenu: { styleOverrides: { paper: { borderRadius: 12, boxShadow: `${hairline}, 0 12px 32px -12px #03101a59` } } },
    MuiDialog: { styleOverrides: { paper: { borderRadius: 13, boxShadow: `${hairline}, 0 24px 60px -20px #03101a66` } } },
    MuiDialogTitle: { styleOverrides: { root: { ...titleType, fontWeight: 650, fontSize: 22, letterSpacing: '-0.02em' } } },
    MuiAlert: { styleOverrides: { root: { borderRadius: 10, alignItems: 'center' } } },
    // Abas = chips de filtro da Nunaki: ativo azul, inativos brancos com borda 16%.
    MuiTabs: {
      styleOverrides: {
        root: { minHeight: 0 },
        indicator: { display: 'none' },
        list: { gap: 8 },
      },
    },
    MuiTab: {
      defaultProps: { disableRipple: true },
      styleOverrides: {
        root: {
          minHeight: 35,
          height: 35,
          padding: '9.75px 16.25px',
          borderRadius: 99,
          border: `1px solid ${nk.ink16}`,
          backgroundColor: nk.white,
          color: nk.ink,
          fontSize: 13,
          fontWeight: 560,
          textTransform: 'none',
          transition: 'background-color .2s, border-color .2s, color .2s',
          '&.Mui-selected': { backgroundColor: nk.blue, borderColor: nk.blue, color: nk.white },
          '&.Mui-focusVisible': focusRing,
        },
      },
    },
    // Chip = pill/badge mono (1.6): DM Mono 10px, caixa alta.
    MuiChip: {
      styleOverrides: {
        root: {
          height: 24,
          borderRadius: 99,
          fontFamily: fonts.mono,
          fontSize: 10,
          letterSpacing: '1.2px',
          textTransform: 'uppercase',
        },
        label: { paddingInline: 10 },
      },
    },
    MuiLink: { defaultProps: { underline: 'hover' }, styleOverrides: { root: { color: nk.blue, fontWeight: 600 } } },
    MuiCircularProgress: { styleOverrides: { root: { color: nk.ink } } },
    MuiSkeleton: { styleOverrides: { root: { backgroundColor: nk.ink8 } } },
  },
})

/**
 * Tema escuro para o que fica sobre a tinta: a pílula de vidro da navbar (busca de cursos, menu da conta).
 * Mesma tipografia; superfícies #1b1c1f com hairline branca.
 */
export const nunakiDarkTheme = createTheme({
  palette: {
    mode: 'dark',
    background: { default: nk.ink, paper: '#1b1c1f' },
    text: { primary: nk.white, secondary: nk.onDark72 },
    primary: { main: nk.red, contrastText: nk.white },
    secondary: { main: nk.blue, contrastText: nk.white },
    divider: '#ffffff14',
  },
  shape: { borderRadius: 10 },
  typography: { fontFamily: fonts.sans, button: { textTransform: 'none', fontWeight: 560 } },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true, disableRipple: true },
      styleOverrides: {
        root: { borderRadius: 99, height: 40, paddingInline: 18, fontSize: 13, transition: 'background-color .2s, border-color .2s, color .2s' },
        outlined: { borderColor: '#ffffff40', '&:hover': { backgroundColor: nk.white, color: nk.ink, borderColor: nk.white } },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 99,
          backgroundColor: '#ffffff0f',
          '& .MuiOutlinedInput-notchedOutline': { borderColor: '#ffffff1f' },
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#ffffff40' },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: nk.white, borderWidth: 1 },
        },
      },
    },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none', boxShadow: 'inset 0 0 0 1px #ffffff14, 0 16px 40px -16px #000000b3' } } },
    MuiMenu: { styleOverrides: { paper: { borderRadius: 12 } } },
  },
})
