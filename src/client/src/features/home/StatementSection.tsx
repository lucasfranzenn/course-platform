import { Fragment, useEffect, useRef, useState } from 'react'
import { Box, Button, Typography } from '@mui/material'
import { motion, useInView } from 'motion/react'
import { btn, cwx, fonts, nk, sectionPad, type } from '../../styles/nunaki'

// A virada da frase: primeiro a acusação, que é apagada letra por letra, e no lugar dela a resposta.
const accusation = 'Você é o problema!'
// A resposta tem duas linhas fixas: a segunda ("Só faltava…") sempre inteira, numa linha só, em vermelho.
const answerLines = ['Você nunca foi o problema.', 'Só faltava encontrar um caminho.']
const answer = answerLines.join(' ')
const answerTyped = answerLines.join('') // o que é "digitado" (a quebra de linha não conta como letra)
const highlightFrom = answerLines[0].length

// A linha mais longa ("Só faltava encontrar um caminho.") mede 14,6× o tamanho da fonte (medido em Archivo 650).
// O título usa no máximo o tamanho do DESIGN.md e encolhe para essa linha caber na largura do bloco.
const LONGEST_LINE_EM = 14.9 // 14,6 + folga

// Ritmo da digitação (ms). Digitar varia um pouco a cada letra, como uma pessoa; apagar é mais rápido e constante,
// como segurar o backspace. Depois de pontuação a mão "respira".
const TYPE_MIN = 45
const TYPE_JITTER = 35
const PUNCTUATION_PAUSE = 260
const ERASE = 32
// A acusação começa a ser apagada logo que termina: não dá tempo de ela parecer a mensagem.
const HOLD_ACCUSATION = 120
const GAP_AFTER_ERASE = 450 // linha vazia, cursor piscando, antes da resposta

/** Espera antes da próxima letra: um pouco aleatória, e mais longa logo depois de pontuação. */
function typingDelay(previousChar: string | undefined) {
  const base = TYPE_MIN + Math.random() * TYPE_JITTER
  return previousChar && '.,!?'.includes(previousChar) ? base + PUNCTUATION_PAUSE : base
}

type Phase = 'idle' | 'accuse' | 'erase' | 'answer' | 'done'

/** Cursor de texto. Fica sólido enquanto digita ou apaga e só pisca parado, como num editor de verdade. */
function Caret({ blinking }: { blinking: boolean }) {
  return (
    // Largura zero: o cursor não empurra as letras ainda invisíveis, então nada pula de linha durante a digitação.
    <Box component="span" aria-hidden sx={{ position: 'relative', display: 'inline-block', width: 0 }}>
      <Box
        component={motion.span}
        animate={blinking ? { opacity: [1, 1, 0, 0] } : { opacity: 1 }}
        transition={blinking ? { duration: 1.05, repeat: Infinity, times: [0, 0.5, 0.5, 1], ease: 'linear' } : { duration: 0 }}
        sx={{ position: 'absolute', left: '0.04em', bottom: '-0.06em', width: '0.07em', height: '0.82em', bgcolor: nk.red }}
      />
    </Box>
  )
}

type TypedTextProps = {
  /** Cada item é uma linha própria. Uma linha não quebra: ela é inteira ou nada. */
  lines: string[]
  /** Quantas letras estão visíveis (contando todas as linhas em sequência). As outras ficam transparentes. */
  count: number
  /** Se o cursor aparece neste texto (só um dos dois textos tem cursor por vez). */
  caret: boolean
  blinking: boolean
  colorAt: (index: number) => string
}

/**
 * Texto "digitado": todas as letras sempre no layout, mostradas até `count`.
 * Cada linha é um bloco que não quebra, então as letras invisíveis já reservam o lugar exato do texto final.
 */
function TypedText({ lines, count, caret, blinking, colorAt }: TypedTextProps) {
  // Onde cada linha começa na contagem total.
  const lineStarts = lines.map((_, i) => lines.slice(0, i).join('').length)
  return (
    <>
      {lines.map((line, l) => (
        <Box component="span" key={l} sx={{ display: 'block', whiteSpace: 'nowrap' }}>
          {/* Nada digitado ainda (ou tudo apagado): o cursor fica no começo da primeira linha. */}
          {caret && count === 0 && l === 0 && <Caret blinking={blinking} />}
          {[...line].map((char, c) => {
            const pos = lineStarts[l] + c
            return (
              <Fragment key={c}>
                <span style={{ opacity: pos < count ? 1 : 0, color: colorAt(pos) }}>{char}</span>
                {caret && pos === count - 1 && <Caret blinking={blinking} />}
              </Fragment>
            )
          })}
        </Box>
      ))}
    </>
  )
}

/**
 * A frase da marca, digitada quando entra na tela (uma vez só):
 * "Você é o problema!" → apagada com backspace na hora → "Você nunca foi o problema." / "Só faltava encontrar um caminho."
 * A resposta (a mais longa) já ocupa o lugar desde o início, com as letras invisíveis; a acusação é desenhada
 * por cima dela. Assim a altura do bloco nunca muda e nada abaixo pula durante a animação.
 */
export default function StatementSection() {
  const ref = useRef<HTMLHeadingElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  const [phase, setPhase] = useState<Phase>('idle')
  // Letras visíveis da frase da fase atual (a acusação em accuse/erase, a resposta em answer/done).
  const [count, setCount] = useState(0)

  // Uma letra por vez: cada mudança de fase ou de contagem agenda o próximo passo.
  // Não depende de "reduzir movimento" de propósito: nada se desloca, só letras aparecem e somem.
  useEffect(() => {
    if (!inView) return
    let wait = 0
    let next: () => void

    if (phase === 'idle') {
      wait = 250
      next = () => setPhase('accuse')
    } else if (phase === 'accuse') {
      if (count < accusation.length) {
        wait = typingDelay(accusation[count - 1])
        next = () => setCount(c => c + 1)
      } else {
        wait = HOLD_ACCUSATION
        next = () => setPhase('erase')
      }
    } else if (phase === 'erase') {
      if (count > 0) {
        wait = ERASE
        next = () => setCount(c => c - 1)
      } else {
        wait = GAP_AFTER_ERASE
        next = () => setPhase('answer')
      }
    } else if (phase === 'answer') {
      if (count < answerTyped.length) {
        wait = typingDelay(answerTyped[count - 1])
        next = () => setCount(c => c + 1)
      } else {
        next = () => setPhase('done')
      }
    } else {
      return
    }

    const id = window.setTimeout(next, wait)
    return () => window.clearTimeout(id)
  }, [inView, phase, count])

  const showingAnswer = phase === 'answer' || phase === 'done'
  // Pisca só quando está parado: acusação completa esperando, linha vazia depois de apagar, e no fim.
  const blinking =
    (phase === 'accuse' && count === accusation.length) || (phase === 'erase' && count === 0) || phase === 'done'

  return (
    // Bloco dividido da Nunaki (ATK Phantom × Feets): metade preta com a frase, metade branca com a explicação.
    <Box
      component="section"
      sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, minHeight: { md: cwx(36) } }}
    >
      <Box
        sx={{
          bgcolor: nk.ink,
          color: nk.white,
          // No desktop, respiro lateral menor que o das outras seções: sobra mais largura para a frase longa.
          // No celular fica o padrão, alinhado com o resto da página.
          px: { xs: sectionPad, md: cwx(4) },
          // O título mede a largura deste bloco (unidade cqi) para a linha longa caber inteira.
          containerType: 'inline-size',
          py: cwx(5, 56),
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          // As duas metades centralizadas, como o par ATK Phantom × Feets da Nunaki.
          alignItems: { md: 'center' },
          textAlign: { md: 'center' },
        }}
      >
        <Typography sx={{ ...type.eyebrow, color: nk.redOnDark, mb: cwx(1.2, 14) }}>Por que funciona</Typography>
        <Typography
          ref={ref}
          component="h2"
          // Leitor de tela lê só a frase final, de uma vez (e não a acusação nem letra por letra).
          aria-label={answer}
          sx={{
            ...type.darkH2,
            fontSize: `min(${type.darkH2.fontSize}, calc(100cqi / ${LONGEST_LINE_EM}))`,
            lineHeight: 1.08,
            fontFamily: fonts.sans,
            color: nk.white,
            m: 0,
            position: 'relative',
          }}
        >
          <Box component="span" aria-hidden>
            <TypedText
              lines={answerLines}
              count={showingAnswer ? count : 0}
              caret={showingAnswer}
              blinking={blinking}
              colorAt={i => (i >= highlightFrom ? nk.redOnDark : 'inherit')}
            />
          </Box>
          {/* A acusação, por cima do começo da resposta (que ainda está invisível) */}
          {!showingAnswer && (
            <Box component="span" aria-hidden sx={{ position: 'absolute', inset: 0 }}>
              <TypedText lines={[accusation]} count={count} caret={phase !== 'idle'} blinking={blinking} colorAt={() => nk.redOnDark} />
            </Box>
          )}
        </Typography>
      </Box>

      <Box
        sx={{
          bgcolor: nk.white,
          px: sectionPad,
          py: cwx(5, 56),
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: { md: 'center' },
          textAlign: { md: 'center' },
        }}
      >
        <Typography sx={{ ...type.eyebrow, color: nk.red, mb: cwx(1.2, 14) }}>Rotina · um curso, não uma dica</Typography>
        <Typography component="p" sx={{ ...type.h3, fontFamily: fonts.sans, color: nk.ink, m: 0, maxWidth: '16ch' }}>
          Saber o que treinar, em que ordem.
        </Typography>
        <Typography sx={{ ...type.body, color: nk.ink60, mt: cwx(1.2, 14), maxWidth: '42ch' }}>
          Jogar partida atrás de partida no automático não te tira do elo. O que tira é saber o que treinar, em
          que ordem, e repetir. É por isso que a rotina de treino é um curso, não um parágrafo de dica.
        </Typography>
        <Box sx={{ mt: cwx(1.8, 22) }}>
          <Button href="#plano" sx={btn.outline}>
            Ver o plano
          </Button>
        </Box>
      </Box>
    </Box>
  )
}
