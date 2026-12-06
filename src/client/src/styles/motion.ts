// Curvas e springs do site num lugar só. Os easings nativos do CSS são fracos demais:
// estes vêm do guia de design engineering do Emil Kowalski.
export const ease = {
  // Entradas e saídas: começa rápido, a interface parece responder na hora.
  out: 'cubic-bezier(0.23, 1, 0.32, 1)',
  // Algo que se move/transforma já na tela.
  inOut: 'cubic-bezier(0.77, 0, 0.175, 1)',
}

// Mesmas curvas no formato que o Motion aceita.
export const easeArray = {
  out: [0.23, 1, 0.32, 1] as const,
  inOut: [0.77, 0, 0.175, 1] as const,
}

// Spring criticamente amortecida (sem quicar): o padrão da Apple para UI que não veio de um gesto.
export const settle = { type: 'spring', bounce: 0, duration: 0.7 } as const

// Spring para valores que seguem o ponteiro: tem inércia, mas não fica balançando.
export const follow = { stiffness: 90, damping: 22, mass: 0.6 }
