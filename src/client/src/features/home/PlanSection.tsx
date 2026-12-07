import { Box, Button, Container, ThemeProvider, Typography } from '@mui/material'
import { motion } from 'motion/react'
import { Link } from 'react-router'
import { useSpecular } from '../../hooks/useSpecular'
import { config } from '../../lib/config'
import { settle } from '../../styles/motion'
import { chamfer, plate, specular } from '../../styles/surfaces'
import { theme } from '../../styles/theme'
import { formatCurrency } from '../../utils/formatCurrency'
import { plan } from './plan'

export default function PlanSection() {
  const cardRef = useSpecular<HTMLDivElement>()

  return (
    <Box component="section" id="plano" sx={{ py: { xs: 8, md: 12 }, scrollMarginTop: 72 }}>
      <Container maxWidth="lg">
        <Box
          sx={{
            display: 'grid',
            gap: { xs: 6, md: 10 },
            // Aqui o card vem primeiro (à esquerda): o ritmo muda em relação às seções de texto à esquerda.
            gridTemplateColumns: { xs: '1fr', md: '1.05fr 1fr' },
            alignItems: 'center',
          }}
        >
          {/* O card é uma placa do metal do hero sobre o papel: volta ao tema escuro só aqui dentro. */}
          <ThemeProvider theme={theme}>
            <Box
              ref={cardRef}
              component={motion.div}
              initial={{ opacity: 0, y: 32, scale: 0.98 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: '0px 0px -15% 0px' }}
              transition={settle}
              sx={{
                ...plate,
                ...specular,
                ...chamfer(22),
                color: 'text.primary',
                order: { xs: 2, md: 1 },
                p: { xs: 4, md: 6 },
              }}
            >
              <Typography color="text.secondary" sx={{ fontWeight: 500 }}>
                {config.appName}, assinatura mensal
              </Typography>

              <Box sx={{ mt: 3, mb: 4 }}>
                {plan.monthlyPrice === null ? (
                  <Typography variant="h3" component="p">Em breve</Typography>
                ) : (
                  <Typography
                    component="p"
                    sx={{
                      fontFamily: theme => theme.typography.h1.fontFamily,
                      fontWeight: 700,
                      fontSize: { xs: '3.6rem', md: '5rem' },
                      lineHeight: 0.9,
                      letterSpacing: '-0.05em',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {formatCurrency(plan.monthlyPrice)}
                    <Typography
                      component="span"
                      color="text.secondary"
                      // No celular vai para a linha de baixo: o preço grande fica inteiro numa linha.
                      sx={{ display: { xs: 'block', sm: 'inline' }, ml: { xs: 0, sm: 1.5 }, mt: { xs: 1, sm: 0 }, fontSize: '1.05rem', letterSpacing: 0, fontWeight: 400 }}
                    >
                      por mês
                    </Typography>
                  </Typography>
                )}
              </Box>

              <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
                {plan.benefits.map(benefit => (
                  <Typography
                    component="li"
                    key={benefit}
                    sx={{ py: 1.75, borderTop: '1px solid rgba(255, 255, 255, 0.09)', lineHeight: 1.5 }}
                  >
                    {benefit}
                  </Typography>
                ))}
              </Box>

              {/* /checkout: cria a conta ou entra e, na mesma página, paga. */}
              <Button
                component={Link}
                to="/checkout"
                variant="contained"
                size="large"
                fullWidth
                sx={{ ...chamfer(12), mt: 4, py: 1.75, fontSize: '1.02rem' }}
              >
                Criar conta e assinar
              </Button>
            </Box>
          </ThemeProvider>

          <Box sx={{ order: { xs: 1, md: 2 } }}>
            <Typography
              variant="h2"
              sx={{ fontSize: { xs: '2.6rem', md: '4.2rem' }, lineHeight: 0.95, letterSpacing: '-0.04em', fontWeight: 700, maxWidth: '11ch' }}
            >
              Uma assinatura. Todos os cursos.
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 3, fontSize: '1.1rem', lineHeight: 1.65, maxWidth: '38ch' }}>
              Não existe curso avulso nem plano com menos coisa. Assinou, liberou tudo, inclusive o que for
              lançado depois.
            </Typography>
          </Box>
        </Box>
      </Container>
    </Box>
  )
}
