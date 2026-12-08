import { Chip, CircularProgress } from '@mui/material'
import type { VideoStatus } from '../../types/lesson'

const labels: Record<VideoStatus, string> = {
  None: 'Sem vídeo',
  Processing: 'Processando',
  Ready: 'Vídeo pronto',
  Failed: 'Falhou',
}

const colors = {
  None: 'default',
  Processing: 'warning',
  Ready: 'success',
  Failed: 'error',
} as const

export default function VideoStatusChip({ status }: { status: VideoStatus }) {
  return (
    <Chip
      size="small"
      variant="outlined"
      color={colors[status]}
      label={labels[status]}
      icon={status === 'Processing' ? <CircularProgress size={12} color="inherit" sx={{ ml: '6px !important' }} /> : undefined}
    />
  )
}
