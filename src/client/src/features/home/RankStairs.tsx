import { useEffect } from 'react'
import { Box } from '@mui/material'
import { MotionConfig, motion, useAnimate, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { usePointer } from '../../hooks/usePointer'
import { easeArray } from '../../styles/motion'
import jett from '../../assets/jett.webp'
import ascendant from '../../assets/ranks/ascendant.png'
import bronze from '../../assets/ranks/bronze.png'
import diamond from '../../assets/ranks/diamond.png'
import gold from '../../assets/ranks/gold.png'
import immortal from '../../assets/ranks/immortal.png'
import iron from '../../assets/ranks/iron.png'
import platinum from '../../assets/ranks/platinum.png'
import radiant from '../../assets/ranks/radiant.png'
import silver from '../../assets/ranks/silver.png'

// De baixo para cima, como a subida de elo. Cada elo é um degrau, com o ícone e a cor do elo
// (cores tiradas dos próprios ícones).
const ranks = [
  { name: 'Ferro', icon: iron, color: '#6e767a' },
  { name: 'Bronze', icon: bronze, color: '#9a6c3a' },
  { name: 'Prata', icon: silver, color: '#a3afb0' },
  { name: 'Ouro', icon: gold, color: '#d48e24' },
  { name: 'Platina', icon: platinum, color: '#389bab' },
  { name: 'Diamante', icon: diamond, color: '#c079e9' },
  { name: 'Ascendente', icon: ascendant, color: '#3bad73' },
  { name: 'Imortal', icon: immortal, color: '#b13854' },
  { name: 'Radiante', icon: radiant, color: '#e3bb68' },
]
const COUNT = ranks.length
const LAST = COUNT - 1

// Geometria em % do container, assim a escada escala do celular ao desktop sem medir nada.
const columnWidth = 100 / COUNT
const RISER = 9 // altura de cada degrau (espelho), em % da escada
const stepHeight = (step: number) => 12 + step * RISER // 12% (Ferro) até 84% (Radiante)

// Intervalo entre um degrau e o próximo: o Ferro sobe ao abrir a página e,
// a cada 0,8s, o elo seguinte sobe do mesmo jeito. A escada fica pronta em ~7s.
const STEP_INTERVAL = 0.8
// Mesma spring para todos os degraus (e para a Jett subir junto com o Ferro).
const rise = { type: 'spring', bounce: 0, duration: 0.7 } as const

// A Jett espera o próximo degrau quase terminar de subir e só então pula para ele,
// pousando antes de o seguinte começar. O último pulo (Imortal → Radiante) é mais lento: o topo pesa mais.
const HOP_LEAD = 0.35 // quanto depois do degrau começar a subir ela sai do lugar
const hopDuration = (step: number) => (step === LAST - 1 ? 0.6 : 0.45)

// Posição da Jett em cima do degrau, em % da camada que tem o tamanho da escada inteira.
const jettX = (step: number) => `${step * columnWidth}%`
const jettY = (step: number) => `${-(stepHeight(step) - stepHeight(0))}%`

// Altura da faixa colorida (o espelho do degrau) em % da altura da coluna desse degrau.
const band = (step: number) => (step === 0 ? 100 : (RISER / stepHeight(step)) * 100)

// Cor do elo com transparência, para o vidro de cada degrau.
function tint(hex: string, alpha: number) {
  const value = parseInt(hex.slice(1), 16)
  return `rgba(${(value >> 16) & 255}, ${(value >> 8) & 255}, ${value & 255}, ${alpha})`
}

/**
 * Peça central do hero: uma escada vista de lado (degraus com piso saliente, como uma escada de verdade),
 * em que cada degrau é um elo. Ao abrir o site os degraus sobem do chão um por vez, já coloridos,
 * e a Jett vai subindo degrau por degrau conforme eles aparecem.
 * Depois disso, a escada inclina de leve seguindo o mouse e afunda devagar ao rolar a página.
 * Decorativa (aria-hidden): o texto do hero já diz tudo para leitores de tela.
 */
function Stairs() {
  const reduce = useReducedMotion()
  const [scope, animate] = useAnimate<HTMLDivElement>()
  const pointer = usePointer()
  const { scrollY } = useScroll()

  // Inclinação 3D pelo mouse (já suavizada por spring no usePointer).
  const rotateY = useTransform(pointer.x, [-1, 1], [-9, 9])
  const rotateX = useTransform(pointer.y, [-1, 1], [7, -7])
  // Rolando, a escada fica um pouco para trás do texto: paralaxe leve.
  const sink = useTransform(scrollY, [0, 800], reduce ? [0, 0] : [0, 120])

  // A Jett sobe a escada. Os degraus animam sozinhos (initial/animate com atraso);
  // aqui só a sequência dela, que depende de terminar um pulo para começar o outro.
  useEffect(() => {
    let cancelled = false
    const startedAt = performance.now()
    // Espera até um instante da linha do tempo (em segundos desde a montagem), não um intervalo solto:
    // assim a Jett não se atrasa em relação aos degraus mesmo se um pulo demorar um pouco mais.
    const until = (second: number) =>
      new Promise(resolve => setTimeout(resolve, Math.max(0, second * 1000 - (performance.now() - startedAt))))

    async function climb() {
      // Sobe do chão junto com o Ferro (mesma spring), já em cima dele.
      await animate('[data-jett-layer]', { y: ['32%', jettY(0)] }, rise)

      for (let step = 0; step < LAST; step++) {
        await until((step + 1) * STEP_INTERVAL + HOP_LEAD)
        if (cancelled) return
        const duration = hopDuration(step)
        const apex = `${-(stepHeight(step + 1) - stepHeight(0)) - 7}%`

        // O pulo: x anda constante; y sobe desacelerando, passa do degrau e cai acelerando (um arco).
        // O pico vem um pouco depois da metade, como um pulo para cima de verdade.
        animate(
          '[data-jett-layer]',
          { x: [jettX(step), jettX(step + 1)], y: [jettY(step), apex, jettY(step + 1)] },
          {
            x: { duration, ease: easeArray.inOut },
            y: { duration, ease: ['easeOut', 'easeIn'], times: [0, 0.55, 1] },
          },
        )
        // O corpo acompanha: agacha antes de sair, estica no ar e amortece ao pousar (a partir dos pés).
        await animate(
          '[data-jett]',
          { scaleY: [1, 0.9, 1.06, 1, 0.92, 1], scaleX: [1, 1.06, 0.96, 1, 1.05, 1] },
          { duration: duration + 0.16, times: [0, 0.12, 0.4, 0.75, 0.88, 1], ease: 'easeInOut' },
        )
      }
    }

    async function climbReduced() {
      // "Reduzir movimento": sem pulos nem elástico. A Jett aparece no Ferro e desliza em linha reta,
      // devagar e suave, para cada degrau novo. É um elemento pequeno, longe de mexer a tela inteira.
      animate('[data-jett-layer]', { x: jettX(0), y: jettY(0) }, { duration: 0 })
      await until(0.4)
      await animate('[data-jett]', { opacity: [0, 1] }, { duration: 0.3 })
      for (let step = 0; step < LAST; step++) {
        await until((step + 1) * STEP_INTERVAL + HOP_LEAD)
        if (cancelled) return
        await animate(
          '[data-jett-layer]',
          { x: jettX(step + 1), y: jettY(step + 1) },
          { duration: hopDuration(step), ease: easeArray.inOut },
        )
      }
    }

    if (reduce) climbReduced()
    else climb()
    return () => {
      cancelled = true
    }
  }, [animate, reduce])

  return (
    <Box aria-hidden sx={{ perspective: '1200px', width: '100%', maxWidth: 620, mx: 'auto' }}>
      <motion.div style={{ rotateX, rotateY, y: sink, transformStyle: 'preserve-3d' }}>
        <Box
          ref={scope}
          sx={{
            position: 'relative',
            aspectRatio: '1 / 0.8',
            // O "chão": corta só o que fica abaixo da base (em cima e dos lados sobra espaço
            // para o piso saliente e para a Jett). É daqui que os degraus nascem.
            clipPath: 'inset(-40% -8% 0 -8%)',
            // Linha do chão, para os degraus terem onde "apoiar".
            '&::after': {
              content: '""',
              position: 'absolute',
              left: '-6%',
              right: 0,
              bottom: 0,
              height: '2px',
              background: 'linear-gradient(90deg, transparent, rgba(244, 241, 237, 0.25) 12%)',
            },
          }}
        >
          {ranks.map((rank, step) => (
            <Box
              key={rank.name}
              component={motion.div}
              // Cada degrau nasce debaixo do chão e sobe até o lugar (spring sem quique).
              // 125% (e não 100%) para o piso saliente também começar escondido abaixo do chão.
              // Com "reduzir movimento" ele não se desloca: é revelado de baixo para cima (clip-path), parado no lugar.
              initial={reduce ? { clipPath: 'inset(100% -20% 0% -20%)' } : { y: '125%' }}
              animate={reduce ? { clipPath: 'inset(-30% -20% 0% -20%)' } : { y: '0%' }}
              transition={
                reduce ? { duration: 0.6, ease: easeArray.out, delay: step * STEP_INTERVAL } : { ...rise, delay: step * STEP_INTERVAL }
              }
              sx={{
                position: 'absolute',
                bottom: 0,
                left: `${step * columnWidth}%`,
                width: `calc(${columnWidth}% + 1px)`,
                height: `${stepHeight(step)}%`,
                // O degrau inteiro em vidro tingido com a cor do elo: mais forte em cima, um pouco mais escuro perto do chão.
                background: `linear-gradient(180deg, ${tint(rank.color, 0.7)} 0%, ${tint(rank.color, 0.5)} 45%, ${tint(rank.color, 0.32)} 100%)`,
                backdropFilter: 'blur(14px) saturate(1.6)',
                WebkitBackdropFilter: 'blur(14px) saturate(1.6)',
                // Sombra fina à esquerda: separa um degrau do outro sem precisar de borda.
                boxShadow: 'inset 1px 0 0 rgba(255, 255, 255, 0.12), inset 6px 0 10px -6px rgba(0, 0, 0, 0.35)',
                '@media (prefers-reduced-transparency: reduce)': {
                  background: tint(rank.color, 0.6),
                  backdropFilter: 'none',
                  WebkitBackdropFilter: 'none',
                },
              }}
            >
              {/* Piso do degrau: uma laje mais clara que avança um pouco para a esquerda,
                  como o "focinho" de um degrau de verdade. É o que faz ler "escada" de lado. */}
              <Box
                sx={{
                  position: 'absolute',
                  bottom: '100%',
                  left: '-16%',
                  right: 0,
                  height: { xs: 6, md: 10 },
                  background: `linear-gradient(180deg, color-mix(in srgb, ${rank.color} 45%, white), color-mix(in srgb, ${rank.color} 75%, white))`,
                  boxShadow: '0 2px 6px rgba(0, 0, 0, 0.35)',
                }}
              />

              {/* Ícone do elo, já colorido: sobe junto com o degrau. */}
              <Box
                component="img"
                src={rank.icon}
                alt=""
                width={256}
                height={256}
                sx={{
                  position: 'absolute',
                  // Centralizado na faixa colorida (o espelho do degrau), que tem RISER% da altura da escada.
                  top: `${band(step) / 2}%`,
                  left: '50%',
                  height: step === 0 ? '62%' : `${band(step) * 0.78}%`,
                  maxHeight: 44,
                  width: 'auto',
                  aspectRatio: '1',
                  objectFit: 'contain',
                  transform: 'translate(-50%, -42%)',
                  // O Radiante, onde a subida termina, ganha o único brilho da escada.
                  filter: step === LAST ? 'drop-shadow(0 0 12px rgba(227, 187, 104, 0.6))' : 'none',
                }}
              />
            </Box>
          ))}

          {/* Camada da Jett: tem o tamanho da escada, então mover x/y em % = mover em % da escada. */}
          <Box
            component={motion.div}
            data-jett-layer
            style={reduce ? undefined : { y: '32%' }}
            sx={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
          >
            <Box
              component={motion.img}
              data-jett
              src={jett}
              alt=""
              width={360}
              height={351}
              // x: -50% pelo Motion (e não por CSS) para compor com o scale do pulo; origem nos pés.
              style={{ x: '-50%', originY: 1, ...(reduce ? { opacity: 0 } : {}) }}
              sx={{
                position: 'absolute',
                // Pés em cima do piso do Ferro, um pouco à esquerda do centro do degrau:
                // assim ela não cobre o ícone do degrau seguinte.
                left: `${columnWidth * 0.42}%`,
                bottom: `calc(${stepHeight(0)}% + 4px)`,
                width: '16%',
                height: 'auto',
                filter: 'drop-shadow(0 6px 8px rgba(0, 0, 0, 0.45))',
              }}
            />
          </Box>
        </Box>
      </motion.div>
    </Box>
  )
}

// A escada trata o "reduzir movimento" por conta própria (versões acima), então desliga o corte automático
// do MotionConfig da página, que deixaria instantâneo até o deslize suave da Jett. Fica num componente por fora
// porque o useAnimate lê a configuração de quem está acima dele na árvore.
export default function RankStairs() {
  return (
    <MotionConfig reducedMotion="never">
      <Stairs />
    </MotionConfig>
  )
}
