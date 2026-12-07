import { useRef } from 'react'
import { Box, alpha } from '@mui/material'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'

const ranks = ['Ferro', 'Bronze', 'Prata', 'Ouro', 'Platina', 'Diamante', 'Ascendente', 'Imortal', 'Radiante']

/**
 * Faixa com os elos em tipo grande que anda conforme a rolagem (não em loop):
 * rolou, os elos passam; parou, a faixa para. É a escada do hero "deitada", ligando o hero ao currículo.
 */
export default function RankBand() {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const x = useTransform(scrollYProgress, [0, 1], reduce ? ['-10%', '-10%'] : ['2%', '-38%'])

  return (
    <Box ref={ref} aria-hidden sx={{ overflow: 'hidden', py: { xs: 3, md: 5 }, borderBlock: 1, borderColor: 'divider' }}>
      <Box component={motion.div} style={{ x }} sx={{ display: 'flex', width: 'max-content', gap: { xs: 4, md: 7 } }}>
        {[...ranks, ...ranks.slice(0, 4)].map((rank, i) => (
          <Box
            component="span"
            key={i}
            sx={{
              fontFamily: theme => theme.typography.h1.fontFamily,
              fontWeight: 700,
              fontSize: { xs: '2.6rem', md: '5.5rem' },
              letterSpacing: '-0.045em',
              lineHeight: 1,
              whiteSpace: 'nowrap',
              // Texto vazado: a faixa tem presença sem disputar com os títulos sólidos.
              // Radiante, o topo, é o único preenchido, no vermelho do tema.
              color: rank === 'Radiante' ? 'primary.main' : 'transparent',
              WebkitTextStroke: theme => (rank === 'Radiante' ? '0' : `1px ${alpha(theme.palette.text.primary, 0.3)}`),
            }}
          >
            {rank}
          </Box>
        ))}
      </Box>
    </Box>
  )
}
