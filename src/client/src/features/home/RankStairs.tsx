import { useEffect, useRef, useState } from 'react'
import { Box } from '@mui/material'
import { keyframes } from '@mui/material/styles'
import {
  type MotionValue,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react'
import jett from '../../assets/jett.webp'
import { usePointer } from '../../hooks/usePointer'
import { easeNk, fonts, radius } from '../../styles/nunaki'
import { ranks } from './ranks'

const COUNT = ranks.length
const LAST = COUNT - 1
const COLUMN = 100 / COUNT // largura de cada degrau, em % da escada

// Altura de cada degrau em % da escada: 14% (Ferro) até 90% (Radiante).
const stepHeight = (step: number) => 14 + step * 9.5

// Onda do mouse: os degraus perto do cursor sobem, com queda suave (cosseno) até WAVE_RADIUS de distância.
const WAVE_RADIUS = 0.2 // fração da largura da escada
const WAVE_LIFT = 14 // px no centro da onda

// Posição da Jett: um pouco à esquerda do centro do degrau, para não cobrir o ícone do degrau seguinte.
const jettLeft = (step: number) => `${(step + 0.42) * COLUMN}%`
const jettBottom = (step: number) => `${stepHeight(step)}%`

/** Mistura a cor do elo com transparente: a base de todas as camadas de cor dos degraus. */
const tint = (hex: string, percent: number) => `color-mix(in srgb, ${hex} ${percent}%, transparent)`

// O Radiante "respira" quando é alcançado: o brilho do ícone pulsa devagar.
const radiantPulse = keyframes`
  0%, 100% { filter: drop-shadow(0 0 6px rgba(227, 187, 104, 0.45)); }
  50% { filter: drop-shadow(0 0 16px rgba(227, 187, 104, 0.95)); }
`

type StepProps = {
  step: number
  active: number
  hoverX: MotionValue<number>
  hoverStrength: MotionValue<number>
  reduce: boolean
  onSelect: (step: number) => void
}

/**
 * Um degrau = um card "coleção sobre escuro" da Nunaki (#e6e8e70f, raio 12.96, hairline),
 * que ganha a cor do elo quando é alcançado e borda de 2px + brilho quando é o elo ativo
 * (estado "selecionado" do card de kit, com o glow do DESIGN.md na cor do elo).
 */
function Step({ step, active, hoverX, hoverStrength, reduce, onSelect }: StepProps) {
  const rank = ranks[step]
  const center = (step + 0.5) / COUNT
  const reached = step <= active
  const isActive = step === active
  const height = `${stepHeight(step)}%`

  // Quanto este degrau sobe com a onda: 0 longe do cursor, WAVE_LIFT bem embaixo dele.
  const lift = useTransform<number, number>([hoverX, hoverStrength], ([x, strength]) => {
    const distance = Math.abs(x - center)
    if (distance >= WAVE_RADIUS) return 0
    return -WAVE_LIFT * strength * ((1 + Math.cos((Math.PI * distance) / WAVE_RADIUS)) / 2)
  })

  return (
    <Box
      component={motion.button}
      type="button"
      aria-label={rank.name}
      aria-pressed={isActive}
      onPointerEnter={() => onSelect(step)}
      onFocus={() => onSelect(step)}
      onClick={() => onSelect(step)}
      // Cresce do chão ao abrir a página, um depois do outro (spring com um quique leve).
      initial={{ height: reduce ? height : '0%' }}
      animate={{ height }}
      transition={reduce ? { duration: 0 } : { type: 'spring', bounce: 0.25, duration: 0.9, delay: 0.15 + step * 0.07 }}
      style={{ y: reduce ? 0 : lift }}
      sx={{
        position: 'absolute',
        bottom: 0,
        left: `${step * COLUMN}%`,
        width: `${COLUMN}%`,
        // O espaço entre os degraus: o botão ocupa a coluna inteira (área de hover sem buracos),
        // o card fica 3px para dentro de cada lado.
        px: '3px',
        m: 0,
        border: 0,
        bgcolor: 'transparent',
        cursor: 'pointer',
        font: 'inherit',
        color: 'inherit',
        '&:focus-visible': { outline: 'none' },
        '&:focus-visible .step-card': { outline: '2px solid #fff', outlineOffset: 2 },
      }}
    >
      <Box
        className="step-card"
        component={motion.div}
        // O elo ativo fica um pouco acima dos outros, além da onda.
        animate={{ y: isActive ? -6 : 0 }}
        transition={{ type: 'spring', bounce: 0.3, duration: 0.6 }}
        sx={{
          position: 'relative',
          height: '100%',
          borderRadius: radius.card,
          overflow: 'hidden',
          bgcolor: '#e6e8e70f',
          boxShadow: isActive ? `0 18px 40px -14px ${tint(rank.color, 90)}` : 'inset 0 0 0 1px #ffffff14',
          transition: 'box-shadow .5s',
        }}
      >
        {/* Camadas de cor: gradiente não anima, então cada estado é uma camada e o que muda é a opacidade. */}
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(180deg, ${tint(rank.color, 45)} 0%, ${tint(rank.color, 8)} 100%)`,
            boxShadow: `inset 0 0 0 1px ${tint(rank.color, 40)}`,
            opacity: reached ? 1 : 0,
            transition: `opacity .5s ${easeNk}`,
          }}
        />
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            inset: 0,
            borderRadius: 'inherit',
            background: `linear-gradient(180deg, ${tint(rank.color, 90)} 0%, ${tint(rank.color, 30)} 100%)`,
            border: `2px solid ${rank.color}`,
            opacity: isActive ? 1 : 0,
            transition: `opacity .4s ${easeNk}`,
          }}
        />

        {/* Ícone do elo no topo do degrau. Apagado até ser alcançado; no ativo, o hover de card da Nunaki
            (scale 1.24 + rotate -1.5°). */}
        <Box
          component="img"
          src={rank.icon}
          alt=""
          width={256}
          height={256}
          sx={{
            position: 'absolute',
            top: 'min(14%, 10px)',
            left: '50%',
            width: '68%',
            maxWidth: 48,
            height: 'auto',
            transform: `translateX(-50%) ${isActive ? 'scale(1.24) rotate(-1.5deg)' : 'scale(1)'}`,
            transformOrigin: '50% 40%',
            filter: reached ? 'none' : 'grayscale(1) brightness(0.7)',
            opacity: reached ? 1 : 0.45,
            transition: `transform .6s ${easeNk}, opacity .5s, filter .5s`,
            animation: step === LAST && reached && !reduce ? `${radiantPulse} 2.4s ease-in-out infinite` : 'none',
          }}
        />

        {/* Número do elo no pé do card, em mono (como os contadores da Nunaki) */}
        <Box
          component="span"
          aria-hidden
          sx={{
            position: 'absolute',
            bottom: 8,
            left: 0,
            right: 0,
            textAlign: 'center',
            fontFamily: fonts.mono,
            fontSize: 10,
            letterSpacing: '0.12em',
            color: isActive ? '#fff' : '#ffffff70',
            transition: 'color .4s',
          }}
        >
          {String(step + 1).padStart(2, '0')}
        </Box>
      </Box>
    </Box>
  )
}

type RankStairsProps = {
  /** Elo em destaque (0 = Ferro, 8 = Radiante). A Jett fica em cima dele. */
  active: number
  /** Chamado quando a pessoa passa o mouse, foca ou clica num degrau. */
  onSelect: (step: number) => void
}

/**
 * Peça central do hero: a escada de elos, plana no estilo do DESIGN.md, numa placa que inclina de leve com o mouse.
 * - Os degraus crescem do chão ao abrir a página; depois o hero sobe o elo ativo sozinho, do Ferro ao Radiante.
 * - Passando o mouse, os degraus fazem uma onda (sobem perto do cursor) e o degrau embaixo do cursor vira o ativo.
 * - A Jett pula até o elo ativo, em arco, quantos degraus forem; vira de lado quando desce.
 * Os degraus são botões: dá para escolher o elo pelo teclado (Tab) também.
 */
export default function RankStairs({ active, onSelect }: RankStairsProps) {
  const reduce = useReducedMotion() ?? false
  const pointer = usePointer()

  // Inclinação da placa seguindo o mouse (pouca: é um detalhe, não um efeito).
  const rotateY = useTransform(pointer.x, [-1, 1], [-6, 6])
  const rotateX = useTransform(pointer.y, [-1, 1], [4, -4])

  // Posição do cursor na escada (0 a 1) e a força da onda (0 fora, 1 dentro), as duas suavizadas.
  // A força separada faz a onda "baixar" no lugar ao sair, em vez de varrer a escada até a borda.
  const rawX = useMotionValue(0.5)
  const rawStrength = useMotionValue(0)
  const hoverX = useSpring(rawX, { stiffness: 260, damping: 30 })
  const hoverStrength = useSpring(rawStrength, { stiffness: 180, damping: 24 })

  const handleMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return
    const rect = event.currentTarget.getBoundingClientRect()
    rawX.set((event.clientX - rect.left) / rect.width)
    rawStrength.set(1)
  }

  // --- Jett ---
  const jettRef = useRef<HTMLDivElement>(null)
  const facingRef = useRef<HTMLDivElement>(null)
  const bodyRef = useRef<HTMLImageElement>(null)
  const previous = useRef(active)
  // Posição inicial só no primeiro render. Se viesse de `active` a cada render, o React moveria a Jett
  // direto para o destino antes do pulo começar; depois disso, quem mexe em left/bottom é o animate().
  const [startStep] = useState(active)

  useEffect(() => {
    const from = previous.current
    previous.current = active
    if (from === active || !jettRef.current || !facingRef.current || !bodyRef.current) return

    const left = jettLeft(active)
    const bottom = jettBottom(active)

    if (reduce) {
      // "Reduzir movimento": desliza em linha reta, sem pulo nem elástico.
      animate(jettRef.current, { left, bottom }, { duration: 0.4, ease: 'easeInOut' })
      return
    }

    const distance = Math.abs(active - from)
    const duration = Math.min(0.42 + distance * 0.06, 0.85)
    // Pico do arco: acima do mais alto dos dois degraus, mais alto quanto mais longe o pulo.
    const peak = `${Math.max(stepHeight(active), stepHeight(from)) + 5 + distance * 1.5}%`

    // Vira para o lado do pulo (a imagem olha para a direita).
    animate(facingRef.current, { scaleX: active > from ? 1 : -1 }, { duration: 0.15 })
    // null = "de onde ela estiver agora": se um pulo for interrompido por outro, ela sai do meio do ar.
    animate(
      jettRef.current,
      { left, bottom: [null, peak, bottom] },
      {
        left: { duration, ease: [0.45, 0, 0.55, 1] },
        bottom: { duration, times: [0, 0.5, 1], ease: ['easeOut', 'easeIn'] },
      },
    )
    // Agacha antes de sair, estica no ar e amortece ao pousar (origem nos pés).
    animate(
      bodyRef.current,
      { scaleY: [1, 0.88, 1.08, 1, 0.92, 1], scaleX: [1, 1.08, 0.95, 1, 1.06, 1] },
      { duration: duration + 0.16, times: [0, 0.12, 0.4, 0.75, 0.88, 1], ease: 'easeInOut' },
    )
  }, [active, reduce])

  return (
    <Box sx={{ perspective: '1200px', width: '100%' }}>
      <Box
        component={motion.div}
        role="group"
        aria-label="Elos, do Ferro ao Radiante"
        onPointerMove={handleMove}
        onPointerLeave={() => rawStrength.set(0)}
        style={reduce ? undefined : { rotateX, rotateY }}
        sx={{
          position: 'relative',
          aspectRatio: '1 / 0.74',
          // Espaço em cima para a Jett e para a onda no Radiante não cortarem.
          mt: '6%',
        }}
      >
        {ranks.map((rank, step) => (
          <Step
            key={rank.name}
            step={step}
            active={active}
            hoverX={hoverX}
            hoverStrength={hoverStrength}
            reduce={reduce}
            onSelect={onSelect}
          />
        ))}

        {/* Chão: uma hairline que some nas pontas */}
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            left: '-4%',
            right: '-4%',
            bottom: -1,
            height: '1px',
            background: 'linear-gradient(90deg, transparent, #ffffff33 20%, #ffffff33 80%, transparent)',
          }}
        />

        {/* Jett: posição (left/bottom em % da escada) → lado para onde olha → corpo (agacha/estica). */}
        <Box
          ref={jettRef}
          component={motion.div}
          aria-hidden
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: reduce ? 0 : 0.9 }}
          style={{ left: jettLeft(startStep), bottom: jettBottom(startStep) }}
          sx={{
            position: 'absolute',
            width: '13%',
            // Centraliza na posição (os pés ficam no ponto left/bottom).
            translate: '-50% 6px',
            pointerEvents: 'none',
            zIndex: 2,
          }}
        >
          <Box ref={facingRef} component={motion.div}>
            <Box
              ref={bodyRef}
              component={motion.img}
              src={jett}
              alt=""
              width={360}
              height={351}
              style={{ originY: 1 }}
              sx={{ display: 'block', width: '100%', height: 'auto', filter: 'drop-shadow(0 8px 10px rgba(0, 0, 0, 0.5))' }}
            />
          </Box>
        </Box>
      </Box>
    </Box>
  )
}
