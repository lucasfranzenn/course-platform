import { Box } from '@mui/material'
import { Outlet } from 'react-router'
import Footer from '../components/layout/Footer'
import Navbar from '../components/layout/Navbar'

// Layout comum a todas as páginas. Cada página decide sua própria largura (Container),
// assim a home pode ter faixas de ponta a ponta e as outras ficam centralizadas.
function App() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <Box component="main" sx={{ flexGrow: 1 }}>
        <Outlet />
      </Box>
      <Footer />
    </Box>
  )
}

export default App
