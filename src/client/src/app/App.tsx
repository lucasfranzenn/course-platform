import { Box } from '@mui/material'
import { Outlet, useLocation } from 'react-router'
import Footer from '../components/layout/Footer'
import HomeFooter from '../components/layout/HomeFooter'
import HomeHeader from '../components/layout/HomeHeader'
import Navbar from '../components/layout/Navbar'

// Layout comum a todas as páginas. Cada página decide sua própria largura (Container),
// assim a home pode ter faixas de ponta a ponta e as outras ficam centralizadas.
// A home tem header e rodapé próprios (estilo do DESIGN.md); o resto do site segue com a navbar de vidro.
function App() {
  const isHome = useLocation().pathname === '/'

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {isHome ? <HomeHeader /> : <Navbar />}
      <Box component="main" sx={{ flexGrow: 1 }}>
        <Outlet />
      </Box>
      {isHome ? <HomeFooter /> : <Footer />}
    </Box>
  )
}

export default App
