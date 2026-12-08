import type { ReactNode } from 'react'
import { Box, Typography } from '@mui/material'
import { cwx, fonts, nk, type } from '../../styles/nunaki'

type PageHeaderProps = {
  /** Rótulo mono em cima do título (o "AVALIAÇÕES DA LOJA" da Nunaki). */
  eyebrow: string
  title: ReactNode
  subtitle?: ReactNode
  /** Algo à direita do título no desktop (um botão, um chip...). */
  action?: ReactNode
}

/** Cabeçalho das páginas internas: eyebrow mono + título de seção (.sh) + apoio em 60%. */
export default function PageHeader({ eyebrow, title, subtitle, action }: PageHeaderProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        gap: 2,
        mb: cwx(2.4, 28),
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ ...type.eyebrow, color: nk.ink60, mb: cwx(0.9, 10) }}>{eyebrow}</Typography>
        <Typography component="h1" sx={{ ...type.h3, fontFamily: fonts.sans, color: nk.ink, m: 0 }}>
          {title}
        </Typography>
        {subtitle && (
          <Typography component="div" sx={{ ...type.body, color: nk.ink60, mt: cwx(0.9, 10), maxWidth: '60ch' }}>
            {subtitle}
          </Typography>
        )}
      </Box>
      {action}
    </Box>
  )
}
