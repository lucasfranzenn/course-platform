import { Box, Button, Container, Typography } from '@mui/material'
import { motion, useReducedMotion } from 'motion/react'
import { easeArray } from '../../styles/motion'
import { chamfer, grain, heroMosaic } from '../../styles/surfaces'
import { formatCurrency } from '../../utils/formatCurrency'
import { plan } from './plan'
import RankStairs from './RankStairs'
import { tapeBand } from './tapeBand'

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
    <Box
      component="section"
      id="inicio"
      sx={{
        scrollMarginTop: 72,
        pt: { xs: 5, md: 8 },
        // Espaço de sempre (64/80px) + metade da faixa das fitas, que se sobrepõe ao fim do hero.
        pb: { xs: `${64 + tapeBand.xs / 2}px`, md: `${80 + tapeBand.md / 2}px` },
        // isolation: os fundos com zIndex -1 ficam atrás do conteúdo do hero, mas na frente do metal da página.
        position: 'relative',
        isolation: 'isolate',
        // Mosaico low-poly (escuro → cinza médio) com o grão por cima, só no hero.
        // Sobe por trás da navbar (que é sticky e de vidro) para não deixar uma linha reta embaixo dela,
        // e termina reto embaixo, encostado no divisor de faixas.
        '&::before': {
          content: '""',
          position: 'absolute',
          inset: 0,
          top: { xs: -56, sm: -64 },
          zIndex: -1,
          pointerEvents: 'none',
          backgroundImage: `${grain.image}, ${heroMosaic}`,
          backgroundSize: `${grain.size}, 100% 100%`,
        },
        // Vermelho pontual: um brilho atrás da escada, que o vidro dos degraus refrata.
        '&::after': {
          content: '""',
          position: 'absolute',
          zIndex: -1,
          pointerEvents: 'none',
          top: { xs: '32%', md: '18%' },
          right: { xs: '-20%', md: '4%' },
          width: { xs: '90vw', md: 'min(560px, 45vw)' },
          aspectRatio: '1',
          background: 'radial-gradient(closest-side, rgba(255, 70, 85, 0.2), rgba(255, 70, 85, 0.06) 55%, transparent)',
        },
      }}
    >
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
                // Fonte pesada no 800: tracking menos negativo que o -0.045 antigo para as letras não encostarem.
                letterSpacing: '-0.035em',
                fontWeight: 800,
                textWrap: 'balance',
              }}
            >
              Suba um degrau por vez
              {/* O ponto final em vermelho: o detalhe pontual do título */}
              <Box component="span" sx={{ color: 'primary.main' }}>
                .
              </Box>
            </Typography>
          </Box>

          <Box sx={{ gridArea: 'body', alignSelf: 'start', pb: { md: 2 } }}>

            <Typography
              component={motion.p}
              {...enter(0.1)}
              color="text.secondary"
              // Mais ar entre o título e o apoio (no desktop eles ficam colados na mesma coluna).
              sx={{ fontSize: { xs: '1.05rem', md: '1.2rem' }, lineHeight: 1.7, mt: { xs: 0, md: 7 }, maxWidth: '40ch' }}
            >
              Cursos de Valorant com pros e ex-pros: fundamentos, mapas, agentes e uma rotina de treino que
              cabe no seu dia. Uma assinatura libera tudo.
            </Typography>

            <Box
              component={motion.div}
              {...enter(0.18, 10)}
              sx={{ mt: 5, display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: 3, rowGap: 2 }}
            >
              {/* Leva ao card do plano (preço e o que inclui) antes do checkout: quem clica aqui ainda está conhecendo. */}
              <Button
                href="#plano"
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
