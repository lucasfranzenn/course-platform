import { useState } from 'react'
import { AppBar, Box, Button, Container, IconButton, Menu, MenuItem, Toolbar, Typography } from '@mui/material'
import { Link } from 'react-router'
import { useCurrentUser } from '../../features/account/useAccount'
import { config } from '../../lib/config'
import UserMenu from './UserMenu'

// Cada item aponta para o id de uma seção da home.
// "/#id" (e não só "#id") faz o link funcionar também fora da home: volta para "/" e rola até a seção.
const navItems = [
  { label: 'Home', href: '/#inicio' },
  { label: 'O que temos a oferecer', href: '/#o-que-voce-aprende' },
  { label: 'Feedback', href: '/#feedback' },
  { label: 'Planos', href: '/#plano' },
  { label: 'FAQ', href: '/#faq' },
]

export default function Navbar() {
  // Âncora do menu mobile: null = fechado
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null)
  const { data: currentUser, isPending } = useCurrentUser()

  return (
    <AppBar position="sticky">
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ gap: 1 }}>
          <Box
            component={Link}
            to="/"
            sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.primary', textDecoration: 'none', mr: 3 }}
          >
            {/* alt vazio: o nome ao lado já descreve o link, o ícone é decorativo */}
            <Box component="img" src="/logo.svg" alt="" sx={{ height: 40, width: 40 }} />
            <Typography variant="h6" component="span">
              {config.appName}
            </Typography>
          </Box>

          {/* Desktop: links lado a lado */}
          <Box component="nav" sx={{ display: { xs: 'none', md: 'flex' }, gap: 0.5 }}>
            {navItems.map(item => (
              <Button key={item.href} href={item.href} color="inherit">
                {item.label}
              </Button>
            ))}
          </Box>

          {/* Empurra o login para o canto direito */}
          <Box sx={{ flexGrow: 1 }} />

          {/* Enquanto o /me não responde, não mostra nada: evita piscar "Entrar" para quem já está logado */}
          {!isPending && (currentUser ? (
            <UserMenu user={currentUser} />
          ) : (
            <Button component={Link} to="/login" variant="outlined" color="inherit">
              Entrar
            </Button>
          ))}

          {/* Mobile: os links não cabem na barra, vão para um menu */}
          <IconButton
            color="inherit"
            aria-label="Abrir menu"
            onClick={e => setMenuAnchor(e.currentTarget)}
            sx={{ display: { xs: 'inline-flex', md: 'none' } }}
          >
            ☰
          </IconButton>
          <Menu anchorEl={menuAnchor} open={menuAnchor !== null} onClose={() => setMenuAnchor(null)}>
            {navItems.map(item => (
              <MenuItem key={item.href} component="a" href={item.href} onClick={() => setMenuAnchor(null)}>
                {item.label}
              </MenuItem>
            ))}
          </Menu>
        </Toolbar>
      </Container>
    </AppBar>
  )
}
