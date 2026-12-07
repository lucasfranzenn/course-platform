import { useState } from 'react'
import { AppBar, Box, Button, Container, IconButton, Menu, MenuItem, Toolbar, Typography } from '@mui/material'
import { Link, useLocation } from 'react-router'
import { useCurrentUser } from '../../features/account/useAccount'
import CourseSearch from '../../features/courses/CourseSearch'
import { config } from '../../lib/config'
import { liquidPill } from '../../styles/surfaces'
import LiquidNav from './LiquidNav'
import UserMenu from './UserMenu'

// Cada item aponta para o id de uma seção da home.
// "/#id" (e não só "#id") faz o link funcionar também fora da home: volta para "/" e rola até a seção.
// Só seções que existem na home. O logo já leva ao início, então não precisa de "Home".
const navItems = [
  { label: 'Currículo', href: '/#curriculo' },
  { label: 'Plano', href: '/#plano' },
  { label: 'Dúvidas', href: '/#faq' },
]

export default function Navbar() {
  // Âncora do menu mobile: null = fechado
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null)
  const { data: currentUser, isPending } = useCurrentUser()
  const { pathname } = useLocation()

  // Logado e fora da home: a navbar vira a da área do aluno (busca + catálogo).
  // Na home (ou deslogado) continua a navbar de marketing, com os links para as seções.
  const isAppArea = !!currentUser && pathname !== '/'
  // Para quem está logado, a página principal é o perfil.
  const logoTarget = currentUser ? '/profile' : '/'

  // Já estando na página do logo, o Link não faz nada (a rota não muda): então sobe até o topo.
  // Sem preventDefault: o Link ainda navega para "/" e limpa o "#plano" que tiver ficado na URL.
  // A preferência é lida na hora do clique: é a resposta mais atual do sistema, sem depender de estado do React.
  const handleLogoClick = () => {
    if (pathname !== logoTarget) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
  }

  return (
    // A barra em si fica invisível: só a pílula de vidro aparece, flutuando com um respiro em cima.
    // pointerEvents none na barra: o espaço vazio ao redor da pílula não bloqueia cliques na página.
    <AppBar
      position="sticky"
      sx={{ bgcolor: 'transparent', backdropFilter: 'none', boxShadow: 'none', pt: 1.5, pointerEvents: 'none' }}
    >
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ gap: 1, minHeight: { xs: 56, sm: 56 }, px: { xs: 1.5, md: 2 }, pointerEvents: 'auto', ...liquidPill }}>
          <Box
            component={Link}
            to={logoTarget}
            onClick={handleLogoClick}
            sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.primary', textDecoration: 'none', mr: { xs: 1, md: 3 } }}
          >
            {/* alt vazio: o nome ao lado já descreve o link, o ícone é decorativo */}
            <Box component="img" src="/logo.svg" alt="" sx={{ height: 40, width: 40 }} />
            {/* Na área do aluno a busca precisa do espaço no celular: o nome some e fica só o ícone */}
            <Typography
              variant="h6"
              component="span"
              sx={{
                display: isAppArea ? { xs: 'none', md: 'inline' } : 'inline',
                // Nunca quebra em duas linhas; no celular fica um pouco menor para caber com "Entrar" e o menu.
                whiteSpace: 'nowrap',
                fontSize: { xs: '1.05rem', sm: '1.25rem' },
              }}
            >
              {config.appName}
            </Typography>
          </Box>

          {isAppArea ? (
            <>
              <CourseSearch />
              <Button component={Link} to="/courses" color="inherit" sx={{ whiteSpace: 'nowrap' }}>
                {/* Texto curto no celular, completo no desktop */}
                <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>Ver todos os cursos</Box>
                <Box component="span" sx={{ display: { xs: 'inline', sm: 'none' } }}>Cursos</Box>
              </Button>
            </>
          ) : (
            /* Desktop: links lado a lado, com a gota de vidro */
            <LiquidNav items={navItems} />
          )}

          {/* Empurra o login para o canto direito */}
          <Box sx={{ flexGrow: 1 }} />

          {/* Enquanto o /me não responde, não mostra nada: evita piscar "Entrar" para quem já está logado */}
          {!isPending && (currentUser ? (
            <UserMenu user={currentUser} />
          ) : (
            <Button component={Link} to="/login" variant="outlined" color="inherit" sx={{ borderRadius: 999 }}>
              Entrar
            </Button>
          ))}

          {/* Mobile: os links das seções não cabem na barra, vão para um menu (só na navbar de marketing) */}
          {!isAppArea && (
            <>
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
            </>
          )}
        </Toolbar>
      </Container>
    </AppBar>
  )
}
