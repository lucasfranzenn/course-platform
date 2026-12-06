import { useEffect, useRef } from 'react'

/**
 * Faz o brilho do vidro (estilo `specular` em styles/surfaces.ts) seguir o mouse.
 * Escreve direto no style do elemento: nenhum re-render do React a cada movimento.
 */
export function useSpecular<T extends HTMLElement>() {
  const ref = useRef<T>(null)

  useEffect(() => {
    const element = ref.current
    // Só com mouse: no toque não existe "passar por cima".
    if (!element || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return

    const onMove = (event: PointerEvent) => {
      const rect = element.getBoundingClientRect()
      element.style.setProperty('--sx', `${event.clientX - rect.left}px`)
      element.style.setProperty('--sy', `${event.clientY - rect.top}px`)
    }

    element.addEventListener('pointermove', onMove)
    return () => element.removeEventListener('pointermove', onMove)
  }, [])

  return ref
}
