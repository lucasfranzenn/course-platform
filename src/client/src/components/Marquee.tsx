import { Box, Typography } from '@mui/material'
import { keyframes } from '@emotion/react'

const scroll = keyframes`
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
`

type Props = {
  text: string
  repeat?: number
}

// Faixa com o texto rolando sem parar. A lista é duplicada e anda 50%:
// quando a primeira metade sai da tela, a segunda está exatamente no lugar dela.
export default function Marquee({ text, repeat = 8 }: Props) {
  const items = Array.from({ length: repeat * 2 }, (_, i) => i)

  return (
    <Box
      aria-hidden
      sx={{ overflow: 'hidden', borderBlock: 1, borderColor: 'divider', py: 2, bgcolor: 'rgba(255,255,255,0.02)' }}
    >
      <Box
        sx={{
          display: 'flex',
          width: 'max-content',
          gap: 6,
          animation: `${scroll} 40s linear infinite`,
          '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
        }}
      >
        {items.map(i => (
          <Typography
            key={i}
            variant="h6"
            component="span"
            sx={{ color: i % 2 ? 'warning.main' : 'text.secondary', whiteSpace: 'nowrap', textTransform: 'uppercase' }}
          >
            {text}
          </Typography>
        ))}
      </Box>
    </Box>
  )
}
