import { Box, Button, Container, Typography } from '@mui/material'
import { motion, useReducedMotion } from 'motion/react'
import { Link } from 'react-router'
import { easeArray } from '../../styles/motion'
import { chamfer } from '../../styles/surfaces'
import { formatCurrency } from '../../utils/formatCurrency'
import { plan } from './plan'
import RankStairs from './RankStairs'

// Entrada do texto: uma vez por visita (orçamento de "encanto" do hero).
// A escada é o protagonista e anima por conta própria; o texto chega antes, rápido, para já poder ser lido.
function rise(delay: number, distance = 14) {
  return {
    initial: { opacity: 0, y: distance },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, ease: easeArray.out, delay },
  }
}

export default function HeroSection() {
  const reduce = useReducedMotion()
  // Com "reduzir movimento": o mesmo ritmo, só que em fade (sem deslocamento).
  const enter = (delay: number, distance?: number) => rise(delay, reduce ? 0 : distance)

  const subscribeLabel = plan.monthlyPrice === null ? 'Assinar' : `Assinar por ${formatCurrency(plan.monthlyPrice)}/mês`

  return (
    <Box component="section" id="inicio" sx={{ scrollMarginTop: 72, pt: { xs: 5, md: 8 }, pb: { xs: 8, md: 10 } }}>
      <Container maxWidth="lg">
        <Box
          sx={{
            display: 'grid',
            gap: { xs: 7, md: 6 },
            gridTemplateColumns: { xs: '1fr', md: '1fr 1.15fr' },
            // No celular a escada vem logo depois do título, para a subida acontecer dentro da tela.
            gridTemplateAreas: { xs: '"title" "stairs" "body"', md: '"title stairs" "body stairs"' },
            alignItems: 'end',
            rowGap: { xs: 5, md: 0 },
          }}
        >
          <Box sx={{ gridArea: 'title' }}>
            <Typography
              variant="h1"
              component={motion.h1}
              {...enter(0, 18)}
              sx={{
                fontSize: { xs: '3.2rem', sm: '4.4rem', md: 'clamp(4.4rem, 7vw, 6.6rem)' },
                lineHeight: 0.92,
                letterSpacing: '-0.045em',
                fontWeight: 600,
                textWrap: 'balance',
              }}
            >
              Suba um degrau por vez.
            </Typography>
          </Box>

          <Box sx={{ gridArea: 'body', alignSelf: 'start', pb: { md: 2 } }}>

            <Typography
              component={motion.p}
              {...enter(0.1)}
              color="text.secondary"
              sx={{ fontSize: { xs: '1.05rem', md: '1.2rem' }, lineHeight: 1.6, mt: { xs: 0, md: 4 }, maxWidth: '38ch' }}
            >
              Cursos de Valorant com pros e ex-pros: fundamentos, mapas, agentes e uma rotina de treino que
              cabe no seu dia. Uma assinatura libera tudo.
            </Typography>

            <Box
              component={motion.div}
              {...enter(0.18, 10)}
              sx={{ mt: 5, display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: 3, rowGap: 2 }}
            >
              <Button
                component={Link}
                to="/checkout"
                variant="contained"
                size="large"
                sx={{ ...chamfer(12), px: 3.5, py: 1.75, fontSize: '1.02rem' }}
              >
                {subscribeLabel}
              </Button>
              <Button
                href="#curriculo"
                color="inherit"
                sx={{
                  px: 0.5,
                  textDecoration: 'underline',
                  textDecorationColor: 'rgba(244, 241, 237, 0.35)',
                  textUnderlineOffset: '6px',
                  '&:hover': { bgcolor: 'transparent', textDecorationColor: 'currentColor' },
                }}
              >
                Ver o currículo
              </Button>
            </Box>

            <Typography component={motion.p} {...enter(0.26, 6)} variant="body2" color="text.secondary" sx={{ mt: 3 }}>
              Sem fidelidade. Pause ou cancele pelo seu perfil.
            </Typography>
          </Box>

          <Box sx={{ gridArea: 'stairs', alignSelf: 'center' }}>
            <RankStairs />
          </Box>
        </Box>
      </Container>
    </Box>
  )
}
