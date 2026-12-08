// Nos primeiros instantes o navegador despeja uma rajada no buffer de rede e a velocidade parece bem maior que a real.
// Só estima depois de um tempo mínimo E de uma parte mínima enviada, para não mostrar "~2 min" e logo depois "~40 min".
const MIN_ELAPSED_SECONDS = 2
const MIN_FRACTION = 0.03

// Quanto tempo falta para o upload terminar, a partir de:
//   fraction       -> quanto já foi enviado, de 0 a 1 (o mesmo valor da barra)
//   elapsedSeconds -> quantos segundos se passaram desde o início do envio
// Retorna null quando ainda não dá para estimar com confiança (a legenda então mostra só a % e os MB).
export function estimateSecondsLeft(fraction: number, elapsedSeconds: number): number | null {
  if (elapsedSeconds < MIN_ELAPSED_SECONDS || fraction < MIN_FRACTION) return null
  if (fraction >= 1) return 0

  // Velocidade média desde o início (fração por segundo): reage devagar a oscilações, mas não fica pulando.
  const speed = fraction / elapsedSeconds
  return (1 - fraction) / speed
}

// 8 -> "menos de 10 s"; 42 -> "~40 s"; 130 -> "~2 min"; 4000 -> "~1 h 7 min".
export function formatSecondsLeft(seconds: number) {
  if (seconds < 10) return 'menos de 10 s'
  if (seconds < 60) return `~${Math.round(seconds / 10) * 10} s`
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return `~${minutes} min`
  return `~${Math.floor(minutes / 60)} h ${minutes % 60} min`
}

// Embrulha o onProgress do upload: marca o início agora e, a cada evento, devolve a fração junto com a estimativa.
// Fica fora do componente para o render continuar puro (a regra react-hooks/purity não aceita performance.now() lá dentro).
export function withTimeLeft(onUpdate: (fraction: number, secondsLeft: number | null) => void) {
  const startedAt = performance.now()
  return (fraction: number) => onUpdate(fraction, estimateSecondsLeft(fraction, (performance.now() - startedAt) / 1000))
}
