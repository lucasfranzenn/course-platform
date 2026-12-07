import { Fragment, useRef } from 'react'
import { Box, Container, Typography } from '@mui/material'
import { motion, useScroll, useTransform, type MotionValue } from 'motion/react'

const statement = 'Sua mira não é o problema. Sua rotina é.'
const words = statement.split(' ')
// Quebra a frase nos pontos de leitura ("Sua mira não é / o problema. / Sua rotina é.") em telas largas.
const breakAfter = new Set([3, 5])

function Word({ progress, range, children }: { progress: MotionValue<number>; range: [number, number]; children: string }) {
  const opacity = useTransform(progress, range, [0.16, 1])
  return (
    <motion.span style={{ opacity }}>
      {children}{' '}
    </motion.span>
  )
}

/**
 * A frase da marca, acendendo palavra por palavra conforme a rolagem.
 * Propósito: ritmo de leitura. A frase chega no tempo de quem lê, e o "Sua rotina é." fecha o argumento
 * sem precisar de outra cor. Volta ao apagado se a pessoa rolar para cima: segue o dedo, não um relógio.
 */
export default function StatementSection() {
  const ref = useRef<HTMLHeadingElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] })

  return (
    <Box component="section" sx={{ pt: { xs: 8, md: 12 }, pb: { xs: 6, md: 8 } }}>
      <Container maxWidth="lg">
        <Typography
          ref={ref}
          variant="h2"
          sx={{
            fontSize: { xs: '2.7rem', sm: '3.6rem', md: '5.6rem' },
            lineHeight: 0.98,
            letterSpacing: '-0.045em',
            fontWeight: 700,
          }}
        >
          {words.map((word, i) => (
            <Fragment key={i}>
              {/* Só opacidade: continua valendo com "reduzir movimento", porque nada se desloca. */}
              <Word progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
                {word}
              </Word>
              {breakAfter.has(i) && <Box component="br" sx={{ display: { xs: 'none', md: 'inline' } }} />}
            </Fragment>
          ))}
        </Typography>

        <Box sx={{ mt: { xs: 5, md: 7 }, ml: { md: '38%' }, maxWidth: '46ch' }}>
          <Typography color="text.secondary" sx={{ fontSize: '1.1rem', lineHeight: 1.7 }}>
            Jogar partida atrás de partida no automático não te tira do elo. O que tira é saber o que treinar,
            em que ordem, e repetir. É por isso que a rotina de treino é um curso, não um parágrafo de dica.
          </Typography>
        </Box>
      </Container>
    </Box>
  )
}
