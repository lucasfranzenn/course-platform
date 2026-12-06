import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { usePointer } from '../../hooks/usePointer'

/**
 * Fundo vivo da home: o "pôr do sol" da paleta Dusk reage à rolagem e ao mouse.
 * - Rolando para baixo, o sol âmbar afunda e esmaece e o céu lavanda sobe: a página "anoitece" enquanto você desce.
 * - O mouse desloca as luzes de leve, em sentidos opostos, dando profundidade ao vidro na frente.
 * Por que existe: vidro translúcido sem nada atrás para refratar é só um retângulo cinza.
 * Não roda em loop: só se move quando a pessoa rola ou mexe o mouse.
 * Usa só transform e opacity (compositor) e gradientes, sem filter: blur.
 */
export default function DuskBackground() {
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll()
  const pointer = usePointer()

  const sunY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [0, 520])
  const sunOpacity = useTransform(scrollYProgress, [0, 0.55, 1], [1, 0.5, 0.35])
  const skyY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [0, -360])
  const skyOpacity = useTransform(scrollYProgress, [0, 0.5, 1], [0.55, 0.9, 1])

  const sunX = useTransform(pointer.x, [-1, 1], [50, -50])
  const sunPY = useTransform(pointer.y, [-1, 1], [30, -30])
  const skyX = useTransform(pointer.x, [-1, 1], [-70, 70])

  const layer = { position: 'absolute', borderRadius: '50%', willChange: 'transform' } as const

  return (
    <div aria-hidden style={{ position: 'fixed', inset: 0, zIndex: -1, overflow: 'hidden', pointerEvents: 'none' }}>
      {/* Sol: âmbar, alto e à esquerda */}
      <motion.div style={{ ...layer, y: sunY, opacity: sunOpacity, left: '-18vmax', top: '-48vmax', width: '95vmax', height: '95vmax' }}>
        <motion.div
          style={{
            width: '100%',
            height: '100%',
            borderRadius: '50%',
            x: sunX,
            y: sunPY,
            background: 'radial-gradient(closest-side, rgba(244, 186, 135, 0.4), rgba(244, 186, 135, 0.12) 55%, transparent)',
          }}
        />
      </motion.div>

      {/* Céu: lavanda, à direita, sobe enquanto o sol desce */}
      <motion.div style={{ ...layer, y: skyY, x: skyX, opacity: skyOpacity, right: '-30vmax', top: '30vh', width: '90vmax', height: '90vmax' }}>
        <div
          style={{
            width: '100%',
            height: '100%',
            borderRadius: '50%',
            background: 'radial-gradient(closest-side, rgba(160, 176, 244, 0.3), rgba(160, 176, 244, 0.08) 55%, transparent)',
          }}
        />
      </motion.div>
    </div>
  )
}
