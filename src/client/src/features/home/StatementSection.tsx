import { Fragment, useEffect, useRef, useState } from 'react'
import { Box, Container, Typography } from '@mui/material'
import { motion, useInView } from 'motion/react'

const statement = 'Sua mira não é o problema. Sua rotina é.'
const words = statement.split(' ')
// Quebra a frase nos pontos de leitura ("Sua mira não é / o problema. / Sua rotina é.") em telas largas.
const breakAfter = new Set([3, 5])
// Posição de cada palavra na frase inteira, para saber se cada letra já foi "digitada".
const wordStarts = words.map((_, i) => words.slice(0, i).join(' ').length + (i > 0 ? 1 : 0))

// Uma letra a cada 55ms: a frase inteira (40 caracteres) leva uns 2,2s.
const typeInterval = 55

/** Cursor de texto. Fica sólido enquanto digita e só pisca quando termina, como num editor de verdade. */
function Caret({ blinking }: { blinking: boolean }) {
  return (
    // Largura zero: o cursor não empurra as letras ainda invisíveis, então nada pula de linha durante a digitação.
    <Box component="span" aria-hidden sx={{ position: 'relative', display: 'inline-block', width: 0 }}>
      <Box
        component={motion.span}
        animate={blinking ? { opacity: [1, 1, 0, 0] } : { opacity: 1 }}
        transition={blinking ? { duration: 1.05, repeat: Infinity, times: [0, 0.5, 0.5, 1], ease: 'linear' } : { duration: 0 }}
        sx={{ position: 'absolute', left: '0.04em', bottom: '-0.06em', width: '0.07em', height: '0.82em', bgcolor: 'primary.main' }}
      />
    </Box>
  )
}

/**
 * A frase da marca, digitada letra por letra quando entra na tela (uma vez só).
 * Propósito: a frase "é escrita" para quem lê, no tempo de quem lê.
 * Todas as letras já estão no layout desde o início (só invisíveis): o parágrafo de baixo não pula enquanto digita.
 */
export default function StatementSection() {
  const ref = useRef<HTMLHeadingElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  const [count, setCount] = useState(0)
  const done = count >= statement.length

  // Não depende de "reduzir movimento" de propósito: aqui nada se desloca, só letras ficam visíveis,
  // que é o tipo de animação que essa opção não pede para tirar.
  useEffect(() => {
    if (!inView) return
    const id = setInterval(() => {
      setCount(c => {
        if (c + 1 >= statement.length) clearInterval(id)
        return Math.min(c + 1, statement.length)
      })
    }, typeInterval)
    return () => clearInterval(id)
  }, [inView])

  return (
    <Box component="section" sx={{ pt: { xs: 8, md: 12 }, pb: { xs: 6, md: 8 } }}>
      <Container maxWidth="lg">
        <Typography
          ref={ref}
          variant="h2"
          // Leitor de tela lê a frase inteira de uma vez, não letra por letra.
          aria-label={statement}
          sx={{
            fontSize: { xs: '2.7rem', sm: '3.6rem', md: '5.6rem' },
            lineHeight: 0.98,
            letterSpacing: '-0.045em',
            fontWeight: 700,
          }}
        >
          {words.map((word, w) => (
            <Fragment key={w}>
              <Box component="span" aria-hidden>
                {[...word].map((char, c) => {
                  const pos = wordStarts[w] + c
                  return (
                    <Fragment key={c}>
                      <Box component="span" sx={{ opacity: pos < count ? 1 : 0 }}>
                        {char}
                      </Box>
                      {pos === count - 1 && <Caret blinking={done} />}
                    </Fragment>
                  )
                })}
              </Box>{' '}
              {breakAfter.has(w) && <Box component="br" sx={{ display: { xs: 'none', md: 'inline' } }} />}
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
