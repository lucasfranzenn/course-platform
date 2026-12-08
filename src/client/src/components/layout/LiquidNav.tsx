import { useEffect, useRef, useState } from 'react'
import { Box, type SxProps, type Theme } from '@mui/material'
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import { useActiveSection } from '../../hooks/useActiveSection'

export type NavItem = { label: string; href: string }

// As duas bordas da gota andam com molas diferentes: a da frente é firme e chega logo,
// a de trás é mole e vem arrastada. No meio do caminho a gota fica comprida; ao chegar, a de trás
// alcança e ela volta ao tamanho do link. É isso que faz ler como líquido, e não como um bloco deslizando.
const leadSpring = { type: 'spring', stiffness: 520, damping: 38 } as const
const trailSpring = { type: 'spring', stiffness: 170, damping: 22 } as const

// Borda iridescente da gota: o vermelho da marca puxando para violeta, com dois pontos de luz branca.
const defaultRim =
  'conic-gradient(from 210deg, rgba(255, 70, 85, 0.85), rgba(255, 255, 255, 0.75), rgba(170, 130, 255, 0.7), rgba(255, 255, 255, 0.2), rgba(255, 70, 85, 0.85))'

type LiquidNavProps = {
  items: NavItem[]
  /** Borda da gota (um gradiente CSS). A home troca pelas cores do DESIGN.md. */
  rim?: string
  /** Estilo extra dos links (fonte, tamanho, cor), somado ao padrão. */
  linkSx?: SxProps<Theme>
}

/**
 * Links da navbar com uma gota de vidro por trás do link em foco.
 * A gota segue o mouse (e o Tab do teclado); sem nada em foco, descansa na seção que está na tela.
 */
export default function LiquidNav({ items, rim = defaultRim, linkSx }: LiquidNavProps) {
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([])
  const [hovered, setHovered] = useState<number | null>(null)
  const reduce = useReducedMotion()

  const activeId = useActiveSection(items.map(item => item.href.split('#')[1]))
  const activeIndex = items.findIndex(item => item.href.endsWith(`#${activeId}`))
  const current = hovered ?? (activeIndex >= 0 ? activeIndex : null)

  // Posição das duas bordas da gota, em px a partir do começo do <nav>.
  const left = useMotionValue(0)
  const right = useMotionValue(0)
  // Largura do link de destino: a gota "em repouso".
  const rest = useMotionValue(0)
  const width = useTransform(() => right.get() - left.get())
  // Conserva o "volume": quanto mais a gota estica, mais fina ela fica (até 75% da altura).
  const scaleY = useTransform(() => Math.max(0.75, Math.min(1, Math.sqrt(rest.get() / Math.max(width.get(), 1)))))

  // Se a gota está visível na tela. Quando ela some e volta, reaparece direto no link, sem viajar.
  const placed = useRef(false)

  useEffect(() => {
    if (current === null) {
      placed.current = false
      return
    }
    const link = linkRefs.current[current]
    if (!link) return
    const targetLeft = link.offsetLeft
    const targetRight = targetLeft + link.offsetWidth
    rest.set(link.offsetWidth)

    if (!placed.current || reduce) {
      left.jump(targetLeft)
      right.jump(targetRight)
      placed.current = true
      return
    }

    const movingRight = targetLeft > left.get()
    const leftAnim = animate(left, targetLeft, movingRight ? trailSpring : leadSpring)
    const rightAnim = animate(right, targetRight, movingRight ? leadSpring : trailSpring)
    return () => {
      leftAnim.stop()
      rightAnim.stop()
    }
  }, [current, reduce, left, right, rest])

  return (
    <Box
      component="nav"
      onPointerLeave={() => setHovered(null)}
      // Foco saiu da navbar inteira (não só de um link para outro): a gota volta para a seção ativa.
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setHovered(null)
      }}
      sx={{ position: 'relative', display: { xs: 'none', md: 'flex' }, alignItems: 'center' }}
    >
      <Box
        component={motion.span}
        aria-hidden
        style={{ x: left, width, scaleY }}
        animate={{ opacity: current === null ? 0 : 1, scale: current === null ? 0.92 : 1 }}
        transition={{ duration: 0.2 }}
        sx={{
          position: 'absolute',
          left: 0,
          top: '50%',
          height: 36,
          mt: '-18px',
          borderRadius: 999,
          pointerEvents: 'none',
          // Vidro dentro do vidro: um pouco mais claro que a pílula, com a luz batendo em cima.
          background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0.04) 100%)',
          boxShadow: 'inset 0 1px 1px rgba(255, 255, 255, 0.35), inset 0 -2px 4px rgba(0, 0, 0, 0.25), 0 4px 12px rgba(0, 0, 0, 0.25)',
          // Borda iridescente de 1px: o gradiente preenche tudo e a máscara recorta o miolo.
          '&::after': {
            content: '""',
            position: 'absolute',
            inset: 0,
            borderRadius: 'inherit',
            padding: '1px',
            background: rim,
            mask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
            maskComposite: 'exclude',
            opacity: 0.75,
          },
        }}
      />

      {items.map((item, index) => (
        <Box
          key={item.href}
          component="a"
          href={item.href}
          ref={(el: HTMLAnchorElement | null) => {
            linkRefs.current[index] = el
          }}
          onPointerEnter={() => setHovered(index)}
          onFocus={() => setHovered(index)}
          aria-current={activeIndex === index ? 'location' : undefined}
          sx={[
            {
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              height: 36,
              px: 2,
              borderRadius: 999,
              color: 'text.primary',
              textDecoration: 'none',
              fontFamily: theme => theme.typography.button.fontFamily,
              fontWeight: 500,
              fontSize: '0.92rem',
              opacity: current === index ? 1 : 0.72,
              transition: 'opacity 200ms ease',
              outline: 'none',
              '&:focus-visible': { outline: '2px solid currentColor', outlineOffset: 2 },
            },
            // Array do sx: o estilo de quem usa o componente entra por cima do padrão.
            ...(Array.isArray(linkSx) ? linkSx : [linkSx]),
          ]}
        >
          {item.label}
        </Box>
      ))}
    </Box>
  )
}
