const longDate = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long' })

// "2027-01-06T12:00:00Z" -> "6 de janeiro de 2027" (no fuso do navegador).
export function formatDate(isoDate: string) {
  return longDate.format(new Date(isoDate))
}
