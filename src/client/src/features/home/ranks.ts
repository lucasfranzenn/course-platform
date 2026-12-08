import ascendant from '../../assets/ranks/ascendant.png'
import bronze from '../../assets/ranks/bronze.png'
import diamond from '../../assets/ranks/diamond.png'
import gold from '../../assets/ranks/gold.png'
import immortal from '../../assets/ranks/immortal.png'
import iron from '../../assets/ranks/iron.png'
import platinum from '../../assets/ranks/platinum.png'
import radiant from '../../assets/ranks/radiant.png'
import silver from '../../assets/ranks/silver.png'

// De baixo para cima, como a subida de elo. Cada elo é um degrau da escada do hero, com o ícone e a cor
// do elo (cores tiradas dos próprios ícones). Fica fora do RankStairs porque o hero (título, barras, fundo),
// o currículo e o plano também usam os elos.
export const ranks = [
  { name: 'Ferro', icon: iron, color: '#6e767a' },
  { name: 'Bronze', icon: bronze, color: '#9a6c3a' },
  { name: 'Prata', icon: silver, color: '#a3afb0' },
  { name: 'Ouro', icon: gold, color: '#d48e24' },
  { name: 'Platina', icon: platinum, color: '#389bab' },
  { name: 'Diamante', icon: diamond, color: '#c079e9' },
  { name: 'Ascendente', icon: ascendant, color: '#3bad73' },
  { name: 'Imortal', icon: immortal, color: '#b13854' },
  { name: 'Radiante', icon: radiant, color: '#e3bb68' },
]

// Subida automática do hero: espera os degraus terminarem de crescer (CLIMB_DELAY)
// e sobe um elo a cada STEP_INTERVAL até o Radiante. Para assim que a pessoa mexe na escada.
export const CLIMB_DELAY = 1.6
export const STEP_INTERVAL = 0.65
