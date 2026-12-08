import type { ReactNode } from 'react'
import { Box, Button, CircularProgress, Typography } from '@mui/material'
import { cwx, fonts, nk, radius, type } from '../../styles/nunaki'

/** Spinner centralizado: a página ainda não sabe o que mostrar (ex.: esperando o /me). */
export function PageSpinner() {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
      <CircularProgress />
    </Box>
  )
}

type EmptyStateProps = {
  eyebrow: string
  title: string
  text?: ReactNode
  action?: ReactNode
}

/** Nada para mostrar (lista vazia, busca sem resultado): o card cinza #f4f5f7 dos produtos da Nunaki, centralizado. */
export function EmptyState({ eyebrow, title, text, action }: EmptyStateProps) {
  return (
    <Box
      sx={{
        bgcolor: nk.card,
        borderRadius: radius.card,
        px: cwx(2, 20),
        py: cwx(3.5, 40),
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 1,
      }}
    >
      <Typography sx={{ ...type.eyebrow, color: nk.ink60 }}>{eyebrow}</Typography>
      <Typography component="p" sx={{ ...type.cardTitle, fontFamily: fonts.sans, color: nk.ink, m: 0 }}>
        {title}
      </Typography>
      {text && <Typography sx={{ ...type.cardText, color: nk.ink60, maxWidth: '48ch' }}>{text}</Typography>}
      {action && <Box sx={{ mt: 1.5 }}>{action}</Box>}
    </Box>
  )
}

type ErrorBandProps = {
  message: string
  onRetry: () => void
}

/** Falha ao carregar: a faixa escura arredondada da Nunaki, com a mensagem e o botão de tentar de novo. */
export function ErrorBand({ message, onRetry }: ErrorBandProps) {
  return (
    <Box
      role="alert"
      sx={{
        bgcolor: nk.ink,
        borderRadius: radius.card,
        px: cwx(1.8, 20),
        py: cwx(1.3, 16),
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 2,
      }}
    >
      <Typography sx={{ ...type.eyebrow, color: nk.redOnDark }}>Erro</Typography>
      <Typography sx={{ fontSize: cwx(1, 14), color: nk.white, flex: 1, minWidth: 200 }}>{message}</Typography>
      <Button variant="contained" onClick={onRetry}>
        Tentar de novo
      </Button>
    </Box>
  )
}
