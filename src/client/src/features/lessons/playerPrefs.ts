// Velocidade e volume continuam iguais ao trocar de aula ou voltar outro dia, como na Udemy/YouTube.
// O localStorage pode falhar (aba anônima, bloqueado pelo navegador): aí só usa o padrão.

const RATE_KEY = 'player.rate'
const VOLUME_KEY = 'player.volume'

export const PLAYBACK_RATES = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2] as const

function read(key: string, fallback: number, isValid: (value: number) => boolean) {
  try {
    const value = Number(localStorage.getItem(key))
    return localStorage.getItem(key) !== null && isValid(value) ? value : fallback
  } catch {
    return fallback
  }
}

function write(key: string, value: number) {
  try {
    localStorage.setItem(key, String(value))
  } catch {
    // Sem storage: a preferência vale só até recarregar a página.
  }
}

export const playerPrefs = {
  rate: () => read(RATE_KEY, 1, v => (PLAYBACK_RATES as readonly number[]).includes(v)),
  volume: () => read(VOLUME_KEY, 1, v => v >= 0 && v <= 1),
  saveRate: (rate: number) => write(RATE_KEY, rate),
  saveVolume: (volume: number) => write(VOLUME_KEY, volume),
}
