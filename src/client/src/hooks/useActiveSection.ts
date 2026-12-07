import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'

/**
 * Diz qual seção da home está na tela agora (o "você está aqui" da navbar).
 * Recebe os ids das seções na ordem da página e devolve o id da que está sendo lida, ou null se nenhuma.
 * Quando ninguém passa o mouse na navbar, a gota de vidro descansa no link dessa seção.
 *
 * Regra: a ativa é a última seção cujo topo já passou do meio da tela.
 * - No hero nenhuma passou ainda → null, e a gota some (o hero não tem link na navbar).
 * - Trechos sem link (a frase entre Currículo e Plano) continuam contando como a seção de cima,
 *   então a gota não pisca entre uma seção e outra.
 */
export function useActiveSection(ids: string[]): string | null {
  const [active, setActive] = useState<string | null>(null)
  // A navbar não desmonta ao trocar de página: recalcula quando a rota muda (as seções só existem na home).
  const { pathname } = useLocation()
  // ids é um array novo a cada render; a string serve de dependência estável.
  const key = ids.join(',')

  useEffect(() => {
    const sectionIds = key.split(',')
    let frame = 0

    const update = () => {
      frame = 0
      const middle = window.innerHeight / 2
      let current: string | null = null
      for (const id of sectionIds) {
        // Busca a cada vez (e não uma vez só): na troca de rota as seções podem ainda não existir no DOM.
        const section = document.getElementById(id)
        if (section && section.getBoundingClientRect().top <= middle) current = id
      }
      setActive(current)
    }

    // No máximo um cálculo por quadro, por mais eventos de scroll que cheguem.
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    schedule()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [key, pathname])

  return active
}
