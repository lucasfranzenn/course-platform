import { Box, useTheme } from '@mui/material'
import { config } from '../../lib/config'
import { tapeBand } from './tapeBand'

type Tape = {
  /** Inclinação no desktop. No celular é multiplicada (tela estreita precisa de mais ângulo para o X aparecer). */
  rotate: number
  /** Deslocamento vertical em relação ao centro do grupo, em px. */
  offset: number
  tone: 'dark' | 'red'
  text: string
  /** Desloca o texto para as palavras não ficarem alinhadas de uma fita para outra. */
  shift: string
}

const tagline = 'Suba um degrau por vez'

// Todas cruzam no mesmo ponto: uma descendo e uma subindo formam o X, e a vermelha passa reta por cima.
// Ordem do array = ordem de empilhamento (a última fica por cima e projeta sombra nas outras).
const tapes: Tape[] = [
  { rotate: 5.2, offset: 0, tone: 'dark', text: config.appName, shift: '-4%' },
  { rotate: -5.2, offset: 0, tone: 'dark', text: config.appName, shift: '-7%' },
  { rotate: 0, offset: 0, tone: 'red', text: tagline, shift: '-9%' },
]

const mobileAngle = 2.6

/**
 * Grupo de fitas de isolamento sobre a emenda entre o hero (metal) e o resto da home (papel).
 * O componente tem altura zero: as fitas são absolutas e ocupam tapeBand px centralizados na emenda.
 * Cada fita tem tracejado de perigo nas bordas, texto repetido e sombra. Tudo em CSS, sem imagem.
 */
export default function StripeDivider() {
  const { palette } = useTheme()
  const graphite = palette.text.primary
  const red = palette.primary.main
  const cream = palette.background.default

  return (
    // zIndex: por cima do fim do hero e do começo do papel.
    <Box aria-hidden sx={{ position: 'relative', height: 0, zIndex: 2, pointerEvents: 'none', userSelect: 'none' }}>
      <Box
        sx={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: { xs: -tapeBand.xs / 2, md: -tapeBand.md / 2 },
          height: { xs: tapeBand.xs, md: tapeBand.md },
          // Corta só as pontas das fitas na lateral (sem barra de rolagem horizontal).
          overflowX: 'clip',
        }}
      >
        {tapes.map((tape, i) => {
          const isRed = tape.tone === 'red'
          const marks = isRed ? graphite : red
          // Tracejado de perigo: listras inclinadas repetidas numa tira fina, colada em cada borda.
          const hazard = {
            content: '""',
            position: 'absolute',
            left: 0,
            right: 0,
            height: { xs: 5, md: 7 },
            backgroundImage: `repeating-linear-gradient(-60deg, ${marks} 0 12px, transparent 12px 26px)`,
          }
          const place = (angle: number) => `translateY(calc(-50% + ${tape.offset}px)) rotate(${angle}deg)`

          return (
            <Box
              key={i}
              sx={{
                position: 'absolute',
                // Mais larga que a tela e girada pelo centro: as pontas nunca aparecem.
                left: '-15%',
                width: '130%',
                top: '50%',
                height: { xs: 34, md: 50 },
                transform: { xs: place(tape.rotate * mobileAngle), md: place(tape.rotate) },
                bgcolor: isRed ? red : graphite,
                // Sombra curta e firme + uma longa e suave: a fita parece colada um pouco acima da superfície.
                boxShadow: '0 2px 3px rgba(0, 0, 0, 0.3), 0 12px 24px -6px rgba(0, 0, 0, 0.4)',
                display: 'flex',
                alignItems: 'center',
                overflow: 'hidden',
                '&::before': { ...hazard, top: { xs: 3, md: 4 } },
                '&::after': { ...hazard, bottom: { xs: 3, md: 4 } },
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  gap: { xs: 4, md: 7 },
                  ml: tape.shift,
                  whiteSpace: 'nowrap',
                  color: isRed ? graphite : cream,
                  fontFamily: theme => theme.typography.h1.fontFamily,
                  fontWeight: 800,
                  fontSize: { xs: '0.78rem', md: '1.1rem' },
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                }}
              >
                {Array.from({ length: 12 }, (_, k) => (
                  <span key={k}>{tape.text}</span>
                ))}
              </Box>
            </Box>
          )
        })}
      </Box>
    </Box>
  )
}
