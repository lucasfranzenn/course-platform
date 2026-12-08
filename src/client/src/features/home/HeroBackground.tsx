import { Box } from '@mui/material'
import { keyframes } from '@mui/material/styles'
import { motion, useMotionTemplate, useTransform } from 'motion/react'
import { usePointer } from '../../hooks/usePointer'
import { ranks } from './ranks'

// Cores do DESIGN.md (paleta legada da Nunaki, declarada no :root): ink → carbon → deep, navy e cyan.
const base = 'linear-gradient(160deg, #121314 0%, #0e161c 55%, #071e2e 100%)'

// Aurora: duas manchas grandes e suaves que derivam devagar (26s / 32s, vai e volta).
const driftA = keyframes`
  0% { transform: translate(0, 0) scale(1); }
  100% { transform: translate(18%, 12%) scale(1.25); }
`
const driftB = keyframes`
  0% { transform: translate(0, 0) scale(1.1); }
  100% { transform: translate(-16%, -10%) scale(0.9); }
`

const blob = {
  position: 'absolute',
  borderRadius: '50%',
  pointerEvents: 'none',
  willChange: 'transform',
  animationTimingFunction: 'ease-in-out',
  animationIterationCount: 'infinite',
  animationDirection: 'alternate',
  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
} as const

/**
 * Fundo do hero: deixa de ser um preto chapado sem sair da paleta do DESIGN.md.
 * Quatro camadas, de trás para frente:
 * 1. gradiente ink → carbon → deep;
 * 2. aurora navy/cyan derivando devagar;
 * 3. brilho atrás da escada na cor do elo ativo (troca de cor quando o elo muda);
 * 4. luz fraca que segue o mouse.
 */
export default function HeroBackground({ active }: { active: number }) {
  const pointer = usePointer()
  const spotX = useTransform(pointer.x, [-1, 1], ['0%', '100%'])
  const spotY = useTransform(pointer.y, [-1, 1], ['0%', '100%'])
  const spotlight = useMotionTemplate`radial-gradient(520px circle at ${spotX} ${spotY}, rgba(255, 255, 255, 0.05), transparent 65%)`

  return (
    <Box aria-hidden sx={{ position: 'absolute', inset: 0, zIndex: 0, overflow: 'hidden', background: base, pointerEvents: 'none' }}>
      <Box
        sx={{
          ...blob,
          top: '-30%',
          left: '-15%',
          width: '75%',
          aspectRatio: '1',
          background: 'radial-gradient(closest-side, rgba(11, 46, 68, 0.9), transparent)', // --navy
          animationName: `${driftA}`,
          animationDuration: '26s',
        }}
      />
      <Box
        sx={{
          ...blob,
          bottom: '-45%',
          right: '-20%',
          width: '80%',
          aspectRatio: '1',
          background: 'radial-gradient(closest-side, rgba(47, 195, 232, 0.10), transparent)', // --cyan
          animationName: `${driftB}`,
          animationDuration: '32s',
        }}
      />

      {/* Brilho do elo ativo: gradiente não anima, então é uma camada por elo e só a ativa fica visível. */}
      {ranks.map((rank, step) => (
        <Box
          key={rank.name}
          sx={{
            position: 'absolute',
            // Atrás da escada (coluna da esquerda no desktop, embaixo no celular).
            left: { xs: '-20%', md: '-6%' },
            top: { xs: '40%', md: '8%' },
            width: { xs: '140%', md: '62%' },
            aspectRatio: '1',
            background: `radial-gradient(closest-side, color-mix(in srgb, ${rank.color} 26%, transparent), transparent)`,
            opacity: step === active ? 1 : 0,
            transition: 'opacity 1s ease',
          }}
        />
      ))}

      <Box component={motion.div} style={{ background: spotlight }} sx={{ position: 'absolute', inset: 0 }} />
    </Box>
  )
}
