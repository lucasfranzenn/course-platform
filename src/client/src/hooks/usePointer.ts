import { useEffect } from 'react'
import { useMotionValue, useReducedMotion, useSpring } from 'motion/react'
import { follow } from '../styles/motion'

/**
 * Posição do mouse na janela, normalizada de -1 a 1 e suavizada por spring
 * (ligar o visual direto no mouse parece artificial; a spring dá inércia).
 * Fica parado em 0 no toque e com "reduzir movimento" ligado.
 */
export function usePointer() {
  const reduce = useReducedMotion()
  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const x = useSpring(rawX, follow)
  const y = useSpring(rawY, follow)

  useEffect(() => {
    if (reduce || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return

    const onMove = (event: PointerEvent) => {
      rawX.set((event.clientX / window.innerWidth) * 2 - 1)
      rawY.set((event.clientY / window.innerHeight) * 2 - 1)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [reduce, rawX, rawY])

  return { x, y }
}
