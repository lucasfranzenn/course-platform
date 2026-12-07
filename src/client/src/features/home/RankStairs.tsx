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

// --- 3D ---
// A escada é um bloco de largura W e altura 0,8 W (aspect-ratio abaixo). As medidas em profundidade (eixo Z)
// não podem ser em %, então usam cqw: 1cqw = 1% da largura do container da escada (container-type no wrapper).
const ASPECT = 0.8
// % da altura da escada → cqw (para medidas verticais que precisam ser iguais em todos os degraus).
const heightCqw = (percent: number) => percent * ASPECT
// Profundidade de cada degrau (o piso, do "focinho" até a parede do fundo).
const DEPTH = 15 // cqw
// Ângulo de câmera de repouso: um pouco de cima (vê o piso) e um pouco da esquerda (vê os espelhos,
// as faces que dão para quem sobe). O mouse soma/subtrai em cima disso.
const BASE_TILT_X = -16 // negativo = o topo da cena vem para a frente = câmera olhando de cima
const BASE_TILT_Y = 24 // positivo = o lado esquerdo vem para a frente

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

// Altura da faixa do ícone na frente do degrau (o "espelho" visto de lado), em cqw.
// O Ferro não tem degrau embaixo, então a faixa dele é o bloco inteiro.
const bandCqw = (step: number) => heightCqw(step === 0 ? stepHeight(0) : RISER)

type Face = 'top' | 'front' | 'left' | 'right'

/**
 * Cor de cada face do degrau, a partir da cor do elo. É isto que faz o bloco "ler" como 3D:
 * faces com a mesma cor se fundem numa mancha só, mesmo com a perspectiva certa.
 *
 * Luz vindo de cima e da esquerda, do mesmo lado da câmera (BASE_TILT_X/Y):
 * - 'top'   → o piso, de frente para a luz: a face mais clara
 * - 'left'  → o espelho, a face que dá para quem sobe: clara, mas menos que o piso
 * - 'front' → a frente (onde fica o ícone): pega a luz de raspão, fica um pouco abaixo da cor do elo
 * - 'right' → só a lateral direita do Radiante aparece; de costas para a luz, a mais escura
 * O ícone fica na frente, então ela não pode escurecer muito, senão o ícone some.
 * O piso não passa de ~40% de branco, senão Ferro e Prata ficam iguais vistos de cima.
 */
function faceColor(hex: string, face: Face): string {
  switch (face) {
    case 'top':
      return `color-mix(in srgb, ${hex} 62%, white)`
    case 'left':
      return `color-mix(in srgb, ${hex} 78%, white)`
    case 'front':
      return `color-mix(in srgb, ${hex} 85%, black)`
    case 'right':
      return `color-mix(in srgb, ${hex} 55%, black)`
  }
}

// Estilo comum de toda face: plana, posicionada no bloco e girada para o lugar.
const faceBase = {
  position: 'absolute',
  // Com "reduzir movimento" o degrau aparece em fade; a opacidade vai em cada face (folha da árvore 3D),
  // porque opacity < 1 no bloco "achataria" o 3D dele.
  opacity: 'var(--reveal, 1)',
} as const

/**
 * Peça central do hero: uma escada 3D em que cada degrau é um elo. Cada degrau é um bloco de CSS 3D
 * (frente, piso, espelho), numa cena com perspectiva vista de cima e da esquerda.
 * Ao abrir o site os degraus crescem do chão um por vez e a Jett vai subindo conforme eles aparecem.
 * Depois disso, a câmera gira de leve seguindo o mouse e a escada afunda devagar ao rolar a página.
 * Decorativa (aria-hidden): o texto do hero já diz tudo para leitores de tela.
 */
function Stairs() {
  const reduce = useReducedMotion()
  const [scope, animate] = useAnimate<HTMLDivElement>()
  const pointer = usePointer()
  const { scrollY } = useScroll()

  // Giro da câmera pelo mouse (já suavizado por spring no usePointer), em volta do ângulo de repouso.
  const rotateY = useTransform(pointer.x, [-1, 1], [BASE_TILT_Y - 12, BASE_TILT_Y + 10])
  const rotateX = useTransform(pointer.y, [-1, 1], [BASE_TILT_X - 6, BASE_TILT_X + 6])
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
      // Sobe do chão junto com o Ferro (mesma spring), já em cima dele. Começa com os pés no chão,
      // então aparece em fade rápido para não ficar "parada no chão" antes do degrau crescer.
      animate('[data-jett]', { opacity: [0, 1] }, { duration: 0.25 })
      await animate('[data-jett-layer]', { y: [`${stepHeight(0)}%`, jettY(0)] }, rise)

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
    <Box
      ref={scope}
      aria-hidden
      sx={{
        position: 'relative',
        perspective: '1400px',
        // Centro da câmera um pouco acima do meio: a escada é vista de cima.
        perspectiveOrigin: '50% 35%',
        width: '100%',
        maxWidth: 620,
        mx: 'auto',
        // Faz o cqw (das profundidades) ser medido na largura da escada, não da janela.
        containerType: 'inline-size',
      }}
    >
      <motion.div style={{ rotateX, rotateY, y: sink, transformStyle: 'preserve-3d' }}>
        <Box
          sx={{
            position: 'relative',
            aspectRatio: `1 / ${ASPECT}`,
            // preserve-3d em toda a cadeia até as faces. Nada aqui pode ter clip-path, overflow, filter
            // ou opacity: qualquer um deles "achata" os filhos de volta para 2D.
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Chão: um plano deitado na base da escada, só com a sombra de contato. 1px abaixo da base
              para não disputar pixel com o piso dos degraus enquanto eles ainda têm altura ~0. */}
          <Box
            sx={{
              position: 'absolute',
              left: '-10%',
              right: '-6%',
              bottom: 0,
              height: `${DEPTH * 2.2}cqw`,
              transform: 'translateY(calc(50% + 1px)) rotateX(90deg)',
              background:
                'radial-gradient(ellipse 60% 50% at 62% 50%, rgba(0, 0, 0, 0.55), rgba(0, 0, 0, 0.2) 55%, transparent 75%)',
            }}
          />

          {ranks.map((rank, step) => {
            const height = `${stepHeight(step)}%`
            return (
              <Box
                key={rank.name}
                component={motion.div}
                // Cada degrau cresce do chão até a altura dele (spring sem quique): o piso sobe, a base fica.
                // Anima a altura (e não um scaleY) para o ícone não esticar no caminho.
                // Com altura 0 o piso ficaria deitado no chão antes da vez dele: --reveal só o acende quando ele
                // começa a subir. Com "reduzir movimento" ele já nasce na altura certa e só aparece em fade.
                initial={{ height: reduce ? height : '0%', '--reveal': 0 }}
                animate={{ height, '--reveal': 1 }}
                transition={
                  reduce
                    ? { duration: 0.6, ease: easeArray.out, delay: step * STEP_INTERVAL }
                    : { ...rise, delay: step * STEP_INTERVAL, '--reveal': { duration: 0.12, delay: step * STEP_INTERVAL } }
                }
                sx={{
                  position: 'absolute',
                  bottom: 0,
                  left: `${step * columnWidth}%`,
                  width: `${columnWidth}%`,
                  transformStyle: 'preserve-3d',
                }}
              >
                {/* Frente (a escada vista de lado): o ícone do elo fica aqui, preso ao topo, e sobe junto com o piso.
                    overflow: hidden pode aqui porque a face é uma folha, não tem filhos 3D. */}
                <Box
                  sx={{
                    ...faceBase,
                    inset: 0,
                    overflow: 'hidden',
                    transform: `translateZ(${DEPTH / 2}cqw)`,
                    background: `linear-gradient(180deg, ${faceColor(rank.color, 'front')}, color-mix(in srgb, ${faceColor(rank.color, 'front')} 70%, black))`,
                    // Fio de luz na quina com o piso: marca a aresta mesmo de frente.
                    boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.4)',
                  }}
                >
                  <Box
                    component="img"
                    src={rank.icon}
                    alt=""
                    width={256}
                    height={256}
                    sx={{
                      position: 'absolute',
                      top: `${bandCqw(step) / 2}cqw`,
                      left: '50%',
                      height: `min(${bandCqw(step) * 0.75}cqw, 44px)`,
                      width: 'auto',
                      aspectRatio: '1',
                      objectFit: 'contain',
                      transform: 'translate(-50%, -50%)',
                      // O Radiante, onde a subida termina, ganha o único brilho da escada.
                      filter: step === LAST ? 'drop-shadow(0 0 12px rgba(227, 187, 104, 0.6))' : 'none',
                    }}
                  />
                </Box>

                {/* Piso: deitado no topo do bloco, do focinho até o fundo. */}
                <Box
                  sx={{
                    ...faceBase,
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: `${DEPTH}cqw`,
                    transform: 'translateY(-50%) rotateX(90deg)',
                    background: faceColor(rank.color, 'top'),
                    // Quina da frente mais clara: o "focinho" do degrau.
                    boxShadow: 'inset 0 -2px 0 rgba(255, 255, 255, 0.35)',
                  }}
                />

                {/* Espelho (lateral esquerda): a face que encara quem sobe. A parte de baixo fica escondida
                    atrás do degrau anterior; só aparece o pedaço que passa da altura dele. */}
                <Box
                  sx={{
                    ...faceBase,
                    top: 0,
                    left: 0,
                    width: `${DEPTH}cqw`,
                    height: '100%',
                    transform: 'translateX(-50%) rotateY(-90deg)',
                    background: faceColor(rank.color, 'left'),
                  }}
                />

                {/* Lateral direita: só a do Radiante aparece (as outras ficam coladas no degrau seguinte,
                    e duas faces no mesmo plano piscariam disputando o pixel). */}
                {step === LAST && (
                  <Box
                    sx={{
                      ...faceBase,
                      top: 0,
                      right: 0,
                      width: `${DEPTH}cqw`,
                      height: '100%',
                      transform: 'translateX(50%) rotateY(90deg)',
                      background: faceColor(rank.color, 'right'),
                    }}
                  />
                )}
              </Box>
            )
          })}
        </Box>
      </motion.div>

      {/* A Jett fica numa cena 3D própria, com a mesma câmera, por cima da escada. Na mesma cena, o Chrome
          ordena por profundidade cada face e o plano dela (do tamanho da escada inteira, porque o pulo é em %)
          e às vezes a esconde atrás dos espelhos. Como ela está num plano à frente de toda face da escada,
          desenhá-la por último dá o mesmo resultado, sem depender dessa ordenação. */}
      <motion.div
        style={{ rotateX, rotateY, y: sink, transformStyle: 'preserve-3d', position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        {/* Plano da Jett: logo à frente das faces da frente. Os pés ficam na quina do piso (o focinho). */}
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            transform: `translateZ(calc(${DEPTH / 2}cqw + 2px))`,
          }}
        >
          {/* Camada da Jett: tem o tamanho da escada, então mover x/y em % = mover em % da escada. */}
          <Box
            component={motion.div}
            data-jett-layer
            style={reduce ? undefined : { y: `${stepHeight(0)}%` }}
            sx={{ position: 'absolute', inset: 0 }}
          >
            <Box
              component={motion.img}
              data-jett
              src={jett}
              alt=""
              width={360}
              height={351}
              // x: -50% pelo Motion (e não por CSS) para compor com o scale do pulo; origem nos pés.
              style={{ x: '-50%', originY: 1, opacity: 0 }}
              sx={{
                position: 'absolute',
                // Pés em cima do piso do Ferro, um pouco à esquerda do centro do degrau:
                // assim ela não cobre o ícone do degrau seguinte.
                left: `${columnWidth * 0.42}%`,
                bottom: `${stepHeight(0)}%`,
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
