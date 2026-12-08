import { Box, Button, LinearProgress, Stack, Typography } from '@mui/material'
import { dismissVideoUpload, type VideoUpload } from '../lessons/videoUploads'
import { formatSecondsLeft } from '../../utils/estimateSecondsLeft'
import { formatBytes } from '../../utils/formatBytes'

type Props = { lessonId: number; upload: VideoUpload }

// Barra do envio do vídeo, mostrada na linha da aula na página de conteúdo.
export default function VideoUploadProgress({ lessonId, upload }: Props) {
  if (upload.status === 'failed') {
    return (
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
        <Typography variant="body2" color="error" sx={{ flex: 1 }}>{upload.message}</Typography>
        <Button size="small" color="inherit" onClick={() => dismissVideoUpload(lessonId)}>Ok</Button>
      </Stack>
    )
  }

  const { fraction, fileSize, secondsLeft } = upload
  const caption =
    fraction < 1
      ? [
          `Enviando… ${Math.round(fraction * 100)}%`,
          `${formatBytes(fileSize * fraction)} de ${formatBytes(fileSize)}`,
          secondsLeft !== null && `${formatSecondsLeft(secondsLeft)} restante`,
        ]
          .filter(Boolean)
          .join(' · ')
      : 'Finalizando o envio…'

  return (
    <Stack spacing={0.75}>
      {/* Em 100% os bytes já saíram do navegador, mas a API ainda está gravando: vira indeterminada até responder. */}
      <LinearProgress variant={fraction < 1 ? 'determinate' : 'indeterminate'} value={fraction * 100} aria-label={`Envio do vídeo ${upload.fileName}`} />
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Typography variant="caption" color="text.secondary" sx={{ flex: 1, minWidth: 0 }}>{caption}</Typography>
        {fraction < 1 && (
          <Button size="small" color="inherit" onClick={upload.cancel}>Cancelar envio</Button>
        )}
      </Box>
    </Stack>
  )
}
