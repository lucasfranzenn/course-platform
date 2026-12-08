import { Box, ThemeProvider } from '@mui/material'
import { Outlet } from 'react-router'
import SiteFooter from '../components/layout/SiteFooter'
import SiteHeader from '../components/layout/SiteHeader'
import { cwxVar, fonts, nk, nunakiTheme } from '../styles/nunaki'

// Layout comum a todas as páginas (site e admin), no visual do DESIGN.md: fundo #f0f4f7,
// navbar de vidro e rodapé escuro, tema claro (styles/nunaki.ts).
// Cada página decide sua própria largura, assim a home pode ter faixas de ponta a ponta.
function App() {
  return (
    <ThemeProvider theme={nunakiTheme}>
      {/* --cwx aqui: toda medida fluida do site é calculada a partir dele. O fundo cobre o metal escovado do body. */}
      <Box sx={{ ...cwxVar, minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: nk.ice, color: nk.ink, fontFamily: fonts.sans }}>
        <SiteHeader />
        <Box component="main" sx={{ flexGrow: 1 }}>
          <Outlet />
        </Box>
        <SiteFooter />
      </Box>
    </ThemeProvider>
  )
}

export default App
