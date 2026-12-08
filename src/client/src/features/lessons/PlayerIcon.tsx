import { Box } from '@mui/material'

// Ícones do player, inline como o Chevron do CourseContent (o projeto não usa @mui/icons-material).
const paths = {
  play: 'M8 5.5v13l10.5-6.5z',
  pause: 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z',
  volume: 'M4 9.5h3.5L12 5.5v13l-4.5-4H4zM15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12',
  muted: 'M4 9.5h3.5L12 5.5v13l-4.5-4H4zM16 9.5l5 5M21 9.5l-5 5',
  fullscreen: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
  exitFullscreen: 'M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5',
} as const

export type PlayerIconName = keyof typeof paths

// play e pause são preenchidos; o resto é traço.
const filled: PlayerIconName[] = ['play', 'pause']

export default function PlayerIcon({ name, size = 22 }: { name: PlayerIconName; size?: number }) {
  const isFilled = filled.includes(name)
  return (
    <Box
      component="svg"
      viewBox="0 0 24 24"
      aria-hidden
      sx={{
        width: size,
        height: size,
        fill: isFilled ? 'currentColor' : 'none',
        stroke: isFilled ? 'none' : 'currentColor',
        strokeWidth: 2,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      }}
    >
      <path d={paths[name]} />
    </Box>
  )
}
