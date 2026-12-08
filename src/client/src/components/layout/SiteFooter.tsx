import { Box, ThemeProvider, Typography } from '@mui/material'
import { Link } from 'react-router'
import { config } from '../../lib/config'
import { cwxVar, fonts, nk, nunakiTheme, sectionPad } from '../../styles/nunaki'

const columns = [
  {
    title: 'Plataforma',
    links: [
      { label: 'Currículo', href: '/#curriculo' },
      { label: 'Plano', href: '/#plano' },
      { label: 'Dúvidas', href: '/#faq' },
    ],
  },
  {
    title: 'Conta',
    links: [
      { label: 'Catálogo de cursos', to: '/courses' },
      { label: 'Entrar', to: '/login' },
      { label: 'Criar conta e assinar', to: '/checkout' },
    ],
  },
]

// Selinhos do rodapé da Nunaki ("Pix 15% OFF", "Cartão em até 6x"): só o que é verdade do checkout.
const tags = ['Cartão via Stripe', 'Sem fidelidade', 'Cancele pelo perfil']

const linkSx = { color: nk.footerText, textDecoration: 'none', fontSize: 14, lineHeight: '21px', transition: 'color .2s', '&:hover': { color: nk.white } }

/**
 * Rodapé do site (todas as páginas fora do /admin) no estilo da Nunaki (.nkf): #121314, padding 56 / --pad / 28,
 * texto 14px a 62%. Os links das seções usam "/#id": funcionam de qualquer página.
 */
export default function SiteFooter() {
  return (
    // Fora das páginas (é o App que renderiza), então aplica o tema aqui também.
    <ThemeProvider theme={nunakiTheme}>
      <Box
        component="footer"
        sx={{
          ...cwxVar,
          bgcolor: nk.ink,
          color: nk.footerText,
          fontFamily: fonts.sans,
          pt: '56px',
          pb: '28px',
          // Mesmo recuo lateral das seções, para o rodapé alinhar com o conteúdo de cima.
          px: sectionPad,
        }}
      >
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.4fr 1fr 1fr' }, gap: 5 }}>
          <Box sx={{ maxWidth: 300 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box component="img" src="/logo.svg" alt="" sx={{ height: 26, width: 26 }} />
              <Typography component="span" sx={{ fontFamily: fonts.sans, fontWeight: 760, fontSize: 16, color: nk.white, textTransform: 'uppercase' }}>
                {config.appName}
              </Typography>
            </Box>
            <Typography sx={{ fontSize: 14, lineHeight: '21px', mt: 2 }}>
              Cursos de Valorant com pros e ex-pros. Uma assinatura, todos os cursos.
            </Typography>
          </Box>

          {columns.map(column => (
            <Box key={column.title}>
              <Typography sx={{ color: nk.white, fontWeight: 600, fontSize: 14, mb: 1.5 }}>{column.title}</Typography>
              <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 1 }}>
                {column.links.map(link => (
                  <li key={link.label}>
                    {'to' in link ? (
                      <Box component={Link} to={link.to} sx={linkSx}>
                        {link.label}
                      </Box>
                    ) : (
                      <Box component="a" href={link.href} sx={linkSx}>
                        {link.label}
                      </Box>
                    )}
                  </li>
                ))}
              </Box>
            </Box>
          ))}
        </Box>

        <Box
          sx={{
            mt: 6,
            pt: 3,
            borderTop: '1px solid #ffffff14',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <Box sx={{ fontSize: 12, lineHeight: 1.6 }}>
            <div>
              © {new Date().getFullYear()} {config.appName}. Todos os direitos reservados.
            </div>
            <div>Não afiliado à Riot Games. Valorant é marca registrada da Riot Games, Inc.</div>
          </Box>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {tags.map(tag => (
              <Box key={tag} component="span" sx={{ fontSize: 11, color: nk.white, border: '1px solid #ffffff2e', borderRadius: '6px', px: 1.25, py: 0.75 }}>
                {tag}
              </Box>
            ))}
          </Box>
        </Box>
      </Box>
    </ThemeProvider>
  )
}
