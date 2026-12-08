import { useState } from 'react'
import { Box, Button, IconButton, Menu, MenuItem, Typography } from '@mui/material'
import { Link } from 'react-router'
import { useCurrentUser } from '../../features/account/useAccount'
import { plan } from '../../features/home/plan'
import { config } from '../../lib/config'
import { cwx, cwxVar, fonts, glassNav, nk, sectionPad } from '../../styles/nunaki'
import { formatCurrency } from '../../utils/formatCurrency'
import LiquidNav from './LiquidNav'
import UserMenu from './UserMenu'

const navItems = [
  { label: 'Currículo', href: '#curriculo' },
  { label: 'Plano', href: '#plano' },
  { label: 'Dúvidas', href: '#faq' },
]

/** Barra promo do topo (o "OVERTIME · DIA 08/13" da Nunaki). Rola junto com a página; só a pílula fica fixa. */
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
 * Header da home: barra promo + navbar de vidro líquido no estilo do DESIGN.md.
 * A pílula flutua fixa no topo, por cima do conteúdo (o hero começa atrás dela e soma `glassNav.offset`
 * no padding). Dentro dela, o LiquidNav: a gota de vidro que segue o mouse e descansa na seção da tela.
 * As outras páginas continuam com a Navbar padrão.
 */
export default function HomeHeader() {
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null)
  const { data: currentUser, isPending } = useCurrentUser()

  // Já está na home: o logo só sobe até o topo (respeitando "reduzir movimento").
  const handleLogoClick = (e: React.MouseEvent) => {
    if (currentUser) return // logado, o logo leva ao perfil
    e.preventDefault()
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
  }

  return (
    <>
      <PromoBar />

      {/* A faixa em si é invisível e não pega cliques: só a pílula aparece e recebe o mouse.
          Margem negativa = a altura dela, para a página não abrir um buraco embaixo da navbar. */}
      <Box
        component="header"
        sx={{
          ...cwxVar,
          position: 'sticky',
          top: 0,
          zIndex: 'appBar',
          height: glassNav.offset,
          mb: `-${glassNav.offset}px`,
          pt: `${glassNav.gap}px`,
          px: sectionPad,
          pointerEvents: 'none',
        }}
      >
        <Box
          sx={{
            ...glassNav.surface,
            pointerEvents: 'auto',
            height: glassNav.height,
            pl: { xs: 2, md: 2.5 },
            pr: 1,
            display: 'grid',
            // Sem a nav do meio (celular), duas colunas: senão o logo fica preso em metade da largura.
            gridTemplateColumns: { xs: '1fr auto', md: '1fr auto 1fr' },
            alignItems: 'center',
            fontFamily: fonts.sans,
            color: nk.white,
          }}
        >
          <Box
            component={Link}
            to={currentUser ? '/profile' : '/'}
            onClick={handleLogoClick}
            sx={{ display: 'flex', alignItems: 'center', gap: 1, color: nk.white, textDecoration: 'none', justifySelf: 'start', minWidth: 0 }}
          >
            {/* alt vazio: o nome ao lado já descreve o link */}
            <Box component="img" src="/logo.svg" alt="" sx={{ height: 28, width: 28 }} />
            {/* Wordmark em caixa alta e peso 760, como "NUNAKI" */}
            <Typography
              component="span"
              sx={{ fontFamily: fonts.sans, fontWeight: 760, fontSize: { xs: 14, sm: 16 }, letterSpacing: '0.01em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}
            >
              {config.appName}
            </Typography>
          </Box>

          {/* Links com a gota de vidro: tipografia da nav da Nunaki (12.24px, branco a 82%) */}
          <LiquidNav
            items={navItems}
            rim={glassNav.rim}
            linkSx={{ fontFamily: fonts.sans, fontSize: cwx(0.85, 12), fontWeight: 500, color: nk.white, px: 2.25 }}
          />

          <Box sx={{ justifySelf: 'end', display: 'flex', alignItems: 'center', gap: 0.5 }}>
            {/* Enquanto o /me não responde, não mostra nada: evita piscar "Entrar" para quem já está logado */}
            {!isPending &&
              (currentUser ? (
                <UserMenu user={currentUser} />
              ) : (
                <Button
                  component={Link}
                  to="/login"
                  sx={{
                    color: nk.white,
                    border: '1px solid #ffffff40',
                    borderRadius: '99px',
                    height: 40,
                    px: 2.25,
                    fontSize: 13,
                    fontWeight: 560,
                    fontFamily: fonts.sans,
                    textTransform: 'none',
                    transition: 'background-color .2s, border-color .2s, color .2s',
                    '&:hover': { bgcolor: nk.white, color: nk.ink, borderColor: nk.white },
                  }}
                >
                  Entrar
                </Button>
              ))}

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
          </Box>
        </Box>
      </Box>
    </>
  )
}
