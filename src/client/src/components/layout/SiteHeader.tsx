import { useState } from 'react'
import { Box, Button, IconButton, Menu, MenuItem, ThemeProvider, Typography } from '@mui/material'
import { Link, useLocation } from 'react-router'
import { useCurrentUser } from '../../features/account/useAccount'
import CourseSearch from '../../features/courses/CourseSearch'
import { plan } from '../../features/home/plan'
import { config } from '../../lib/config'
import { cwx, cwxVar, fonts, glassNav, nk, nunakiDarkTheme, sectionPad } from '../../styles/nunaki'
import { formatCurrency } from '../../utils/formatCurrency'
import LiquidNav from './LiquidNav'
import UserMenu from './UserMenu'

// Seções da home. "/#id" funciona de qualquer página: volta para a home e rola até a seção.
const navItems = [
  { label: 'Currículo', href: '/#curriculo' },
  { label: 'Plano', href: '/#plano' },
  { label: 'Dúvidas', href: '/#faq' },
]

/** Barra promo do topo (o "OVERTIME · DIA 08/13" da Nunaki). Só na home; rola junto com a página. */
function PromoBar() {
  const priceText = plan.monthlyPrice === null ? 'Em breve' : `${formatCurrency(plan.monthlyPrice)}/mês`
  return (
    <Box
      sx={{
        height: 25,
        bgcolor: nk.ink,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: { xs: 1.25, md: 2 },
        fontFamily: fonts.sans,
        fontSize: 11,
        color: nk.white,
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        px: 2,
      }}
    >
      <Box
        component="span"
        sx={{ bgcolor: nk.red, height: '100%', px: 1.5, display: 'flex', alignItems: 'center', fontWeight: 760, letterSpacing: '0.02em', textTransform: 'uppercase' }}
      >
        Plano único
      </Box>
      <Box component="span" sx={{ fontFamily: fonts.mono, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
        <Box component="span" sx={{ color: nk.red }}>●</Box> {priceText}
      </Box>
      <Box component="span" sx={{ display: { xs: 'none', md: 'inline' }, fontWeight: 560 }}>
        Todos os cursos liberados, sem fidelidade.
      </Box>
      <Box
        component="a"
        href="#plano"
        sx={{ color: nk.white, fontWeight: 600, textDecoration: 'none', borderBottom: `2px solid ${nk.red}`, display: { xs: 'none', sm: 'inline' } }}
      >
        Ver o plano →
      </Box>
    </Box>
  )
}

/**
 * Header do site (todas as páginas fora do /admin): navbar de vidro líquido no estilo do DESIGN.md.
 * - Na home: barra promo + pílula flutuando POR CIMA do hero (o hero soma `glassNav.offset` no padding).
 * - Nas outras páginas: só a pílula, fixa no topo, ocupando o próprio espaço.
 * - Logado e fora da home, o meio vira a área do aluno: busca de cursos + catálogo.
 *   Senão, os links das seções da home com a gota de vidro (LiquidNav).
 */
export default function SiteHeader() {
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null)
  const { data: currentUser, isPending } = useCurrentUser()
  const { pathname } = useLocation()

  const isHome = pathname === '/'
  const isAppArea = !!currentUser && !isHome
  // Para quem está logado, a página principal é o perfil.
  const logoTarget = currentUser ? '/profile' : '/'

  // Já estando na página do logo, o Link não faz nada: então sobe até o topo (respeitando "reduzir movimento").
  const handleLogoClick = () => {
    if (pathname !== logoTarget) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
  }

  return (
    <>
      {isHome && <PromoBar />}

      {/* A faixa em si é invisível e não pega cliques: só a pílula aparece e recebe o mouse.
          Na home, margem negativa = a altura dela, para o hero começar atrás da navbar. */}
      <Box
        component="header"
        sx={{
          ...cwxVar,
          position: 'sticky',
          top: 0,
          zIndex: 'appBar',
          height: glassNav.offset,
          mb: isHome ? `-${glassNav.offset}px` : 0,
          pt: `${glassNav.gap}px`,
          px: sectionPad,
          pointerEvents: 'none',
        }}
      >
        {/* A pílula é escura: busca e menu da conta usam o tema escuro aqui dentro. */}
        <ThemeProvider theme={nunakiDarkTheme}>
          <Box
            sx={{
              ...glassNav.surface,
              pointerEvents: 'auto',
              height: glassNav.height,
              pl: { xs: 2, md: 2.5 },
              pr: 1,
              display: 'grid',
              // Sem a nav do meio (celular), duas colunas: senão o logo fica preso em metade da largura.
              // Na área do aluno o meio é a busca, que precisa do espaço que sobrar.
              gridTemplateColumns: isAppArea
                ? { xs: 'auto minmax(0, 1fr) auto', md: '1fr minmax(0, 520px) 1fr' }
                : { xs: '1fr auto', md: '1fr auto 1fr' },
              columnGap: 1.5,
              alignItems: 'center',
              fontFamily: fonts.sans,
              color: nk.white,
            }}
          >
            <Box
              component={Link}
              to={logoTarget}
              onClick={handleLogoClick}
              sx={{ display: 'flex', alignItems: 'center', gap: 1, color: nk.white, textDecoration: 'none', justifySelf: 'start', minWidth: 0 }}
            >
              {/* alt vazio: o nome ao lado já descreve o link */}
              <Box component="img" src="/logo.svg" alt="" sx={{ height: 28, width: 28 }} />
              {/* Wordmark em caixa alta e peso 760, como "NUNAKI". Na área do aluno, no celular, sai para caber a busca. */}
              <Typography
                component="span"
                sx={{
                  display: isAppArea ? { xs: 'none', md: 'inline' } : 'inline',
                  fontFamily: fonts.sans,
                  fontWeight: 760,
                  fontSize: { xs: 14, sm: 16 },
                  letterSpacing: '0.01em',
                  textTransform: 'uppercase',
                  whiteSpace: 'nowrap',
                }}
              >
                {config.appName}
              </Typography>
            </Box>

            {isAppArea ? (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                <CourseSearch />
                <Button component={Link} to="/courses" color="inherit" sx={{ flexShrink: 0 }}>
                  {/* Texto curto no celular, completo no desktop */}
                  <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>Ver todos os cursos</Box>
                  <Box component="span" sx={{ display: { xs: 'inline', sm: 'none' } }}>Cursos</Box>
                </Button>
              </Box>
            ) : (
              /* Links com a gota de vidro: tipografia da nav da Nunaki (12.24px, branco a 82%) */
              <LiquidNav
                items={navItems}
                rim={glassNav.rim}
                linkSx={{ fontFamily: fonts.sans, fontSize: cwx(0.85, 12), fontWeight: 500, color: nk.white, px: 2.25 }}
              />
            )}

            <Box sx={{ justifySelf: 'end', display: 'flex', alignItems: 'center', gap: 0.5 }}>
              {/* Enquanto o /me não responde, não mostra nada: evita piscar "Entrar" para quem já está logado */}
              {!isPending &&
                (currentUser ? (
                  <UserMenu user={currentUser} />
                ) : (
                  <Button component={Link} to="/login" variant="outlined" color="inherit">
                    Entrar
                  </Button>
                ))}

              {!isAppArea && (
                <>
                  <IconButton
                    aria-label="Abrir menu"
                    onClick={e => setMenuAnchor(e.currentTarget)}
                    sx={{ display: { xs: 'inline-flex', md: 'none' }, color: nk.white, fontSize: 18 }}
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
            </Box>
          </Box>
        </ThemeProvider>
      </Box>
    </>
  )
}
