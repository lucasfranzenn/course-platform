// Materiais e formas da home. Cada um tem um motivo escrito; nada aqui é padrão "por padrão".

/**
 * Vidro líquido: translúcido, com a borda de cima pegando luz (como o Liquid Glass do iOS).
 * Usado só onde existe algo atrás para refratar: a escada de elos, o card do plano e a navbar.
 * O resto da página fica sólido, senão nada se destaca.
 */
export const glass = {
  background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.11) 0%, rgba(255, 255, 255, 0.035) 100%)',
  backdropFilter: 'blur(18px) saturate(1.8)',
  WebkitBackdropFilter: 'blur(18px) saturate(1.8)',
  // Borda de luz: forte em cima, quase nada nas laterais, sombra fina embaixo.
  boxShadow:
    'inset 0 1px 0 rgba(255, 255, 255, 0.32), inset 1px 0 0 rgba(255, 255, 255, 0.07), inset -1px 0 0 rgba(255, 255, 255, 0.04), inset 0 -1px 0 rgba(0, 0, 0, 0.25)',
  // Quem pediu menos transparência no sistema recebe uma superfície sólida.
  '@media (prefers-reduced-transparency: reduce)': {
    background: '#1a1e2a',
    backdropFilter: 'none',
    WebkitBackdropFilter: 'none',
  },
}

/**
 * Canto chanfrado (cortado em diagonal), no lugar do arredondamento de sempre.
 * É o motivo de identidade do site: lembra a linguagem angular da interface do Valorant.
 * Fica só no CTA principal e no card do plano, para continuar significando "ação importante".
 */
export function chamfer(size: number) {
  return {
    borderRadius: 0,
    clipPath: `polygon(${size}px 0, 100% 0, 100% calc(100% - ${size}px), calc(100% - ${size}px) 100%, 0 100%, 0 ${size}px)`,
  }
}

/**
 * Reflexo que segue o mouse por cima do vidro. Lê as variáveis --sx/--sy que o
 * useSpecular escreve no próprio elemento (não no pai, para não recalcular a árvore inteira).
 */
export const specular = {
  position: 'relative',
  '&::before': {
    content: '""',
    position: 'absolute',
    inset: 0,
    pointerEvents: 'none',
    opacity: 0,
    transition: 'opacity 300ms ease',
    background: 'radial-gradient(320px circle at var(--sx, 50%) var(--sy, 0%), rgba(255, 255, 255, 0.14), transparent 60%)',
  },
  '@media (hover: hover) and (pointer: fine)': {
    '&:hover::before': { opacity: 1 },
  },
} as const
