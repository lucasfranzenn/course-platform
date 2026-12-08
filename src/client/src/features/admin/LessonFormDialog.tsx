import { zodResolver } from '@hookform/resolvers/zod'
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  LinearProgress,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { isCancel } from 'axios'
import { useEffect, useState, type ChangeEvent } from 'react'
import { useForm } from 'react-hook-form'
import { muiField } from '../../lib/forms'
import { getProblem, setServerErrors } from '../../lib/problemDetails'
import { lessonSchema, type LessonSchema } from '../../schemas/contentSchemas'
import type { Lesson } from '../../types/lesson'
import type { Module } from '../../types/module'
import { formatBytes } from '../../utils/formatBytes'
import { validateVideoFile } from '../../utils/validateVideoFile'
import { useCreateLesson, useUpdateLesson, useUploadLessonVideo } from '../lessons/useLessons'

type Props = {
  courseId: number
  module: Module
  // Com aula = editar. Sem aula = criar (entra no fim do módulo).
  lesson?: Lesson
  onClose: () => void
}

// Cadastro da aula + envio do .mp4 num passo só: salva os dados, depois manda o vídeo com barra de progresso.
// A conversão (ffmpeg) roda no servidor depois que o arquivo chega; a lista mostra "Processando" até terminar.
export default function LessonFormDialog({ courseId, module, lesson, onClose }: Props) {
  const createLesson = useCreateLesson(courseId, module.id)
  const updateLesson = useUpdateLesson(courseId, module.id)
  const uploadVideo = useUploadLessonVideo(courseId, module.id)

  // A aula como está na API. Numa aula nova, vira preenchida no primeiro "Salvar": se o envio do vídeo
  // falhar depois disso, tentar de novo atualiza ESSA aula em vez de criar uma duplicada.
  const [saved, setSaved] = useState<Lesson | undefined>(lesson)
  const [file, setFile] = useState<File | null>(null)
  const [fileError, setFileError] = useState<string | null>(null)
  const [progress, setProgress] = useState<number | null>(null)
  // Para o botão "Cancelar envio" interromper o upload em andamento.
  const [uploadController, setUploadController] = useState<AbortController | null>(null)

  const saving = createLesson.isPending || updateLesson.isPending
  const uploading = uploadVideo.isPending
  const busy = saving || uploading
  // A API recusa outro vídeo enquanto o anterior converte (ficaria dois na fila para a mesma aula).
  const processing = saved?.videoStatus === 'Processing'

  const { register, handleSubmit, setError, formState: { errors } } = useForm<LessonSchema>({
    resolver: zodResolver(lessonSchema),
    defaultValues: { title: lesson?.title ?? '', description: lesson?.description ?? '' },
  })

  // Fechar ou recarregar a aba no meio do envio perde o upload: o navegador pergunta antes.
  useEffect(() => {
    if (!uploading) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [uploading])

  const handleFile = (event: ChangeEvent<HTMLInputElement>) => {
    const chosen = event.target.files?.[0]
    // Limpa o input: sem isso, escolher o MESMO arquivo de novo não dispara onChange.
    event.target.value = ''
    if (!chosen) return

    const error = validateVideoFile(chosen)
    setFileError(error)
    setFile(error ? null : chosen)
  }

  const onSubmit = async (data: LessonSchema) => {
    setFileError(null)

    // 1. Dados da aula.
    let target: Lesson
    try {
      target = saved
        ? await updateLesson.mutateAsync({ id: saved.id, data })
        : await createLesson.mutateAsync(data)
    } catch (error) {
      setServerErrors(error, setError, ['title', 'description'], 'Não foi possível salvar a aula. Tente novamente.')
      return
    }
    setSaved(target)

    if (!file) {
      onClose()
      return
    }

    // 2. Vídeo.
    const controller = new AbortController()
    setUploadController(controller)
    setProgress(0)
    try {
      await uploadVideo.mutateAsync({ lessonId: target.id, file, onProgress: setProgress, signal: controller.signal })
      onClose()
    } catch (error) {
      setProgress(null)
      setFileError(
        isCancel(error)
          ? 'Envio cancelado. A aula foi salva sem o vídeo novo; clique em Salvar para enviar de novo.'
          : getProblem(error)?.errors?.file?.join(' ') ??
              'Não foi possível enviar o vídeo. A aula foi salva; clique em Salvar para tentar de novo.',
      )
    } finally {
      setUploadController(null)
    }
  }

  const isEdit = !!saved
  const submitLabel = file ? (isEdit ? 'Salvar e enviar vídeo' : 'Criar e enviar vídeo') : isEdit ? 'Salvar' : 'Criar aula'

  return (
    <Dialog open onClose={busy ? undefined : onClose} fullWidth maxWidth="sm">
      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <DialogTitle>
          {isEdit ? 'Editar aula' : 'Nova aula'}
          <Typography variant="body2" color="text.secondary">Seção {module.order}: {module.title}</Typography>
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {errors.root?.server && <Alert severity="error">{errors.root.server.message}</Alert>}
            <TextField
              label="Título"
              autoFocus
              disabled={uploading}
              {...muiField(register('title'))}
              error={!!errors.title}
              helperText={errors.title?.message}
            />
            <TextField
              label="Descrição"
              multiline
              minRows={3}
              disabled={uploading}
              {...muiField(register('description'))}
              error={!!errors.description}
              helperText={errors.description?.message}
            />

            <Box sx={{ border: 1, borderStyle: 'dashed', borderColor: fileError ? 'error.main' : 'divider', borderRadius: 1, p: 2 }}>
              <Typography sx={{ fontWeight: 600, mb: 0.5 }}>Vídeo da aula</Typography>

              {processing ? (
                <Typography variant="body2" color="text.secondary">
                  O vídeo desta aula ainda está sendo convertido. Espere terminar para enviar outro.
                </Typography>
              ) : (
                <>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                    {saved?.videoStatus === 'Ready'
                      ? 'Esta aula já tem vídeo. Enviar outro substitui o atual quando a conversão terminar.'
                      : 'Arquivo .mp4 de até 5 GB. Depois do envio, o servidor converte o vídeo (leva alguns minutos).'}
                  </Typography>

                  {file && (
                    <Typography variant="body2" sx={{ mb: 1, wordBreak: 'break-all' }}>
                      {file.name} <Box component="span" sx={{ color: 'text.secondary' }}>· {formatBytes(file.size)}</Box>
                    </Typography>
                  )}

                  {progress !== null ? (
                    <Stack spacing={0.75}>
                      <LinearProgress variant={progress < 1 ? 'determinate' : 'indeterminate'} value={progress * 100} />
                      <Typography variant="caption" color="text.secondary">
                        {progress < 1 ? `Enviando… ${Math.round(progress * 100)}%` : 'Finalizando o envio…'}
                      </Typography>
                    </Stack>
                  ) : (
                    <Stack direction="row" spacing={1}>
                      {/* component="label": clicar no botão abre o seletor de arquivo do input escondido */}
                      <Button size="small" variant="outlined" component="label" disabled={saving}>
                        {file ? 'Trocar arquivo' : 'Selecionar .mp4'}
                        <input hidden type="file" accept="video/mp4,.mp4" onChange={handleFile} />
                      </Button>
                      {file && (
                        <Button size="small" color="inherit" disabled={saving} onClick={() => setFile(null)}>
                          Remover
                        </Button>
                      )}
                    </Stack>
                  )}
                </>
              )}

              {fileError && (
                <Typography variant="body2" color="error" sx={{ mt: 1 }}>{fileError}</Typography>
              )}
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          {uploading ? (
            <Button color="inherit" onClick={() => uploadController?.abort()}>Cancelar envio</Button>
          ) : (
            <>
              <Button onClick={onClose} disabled={saving} color="inherit">{isEdit && lesson === undefined ? 'Fechar' : 'Cancelar'}</Button>
              <Button type="submit" variant="contained" loading={saving}>{submitLabel}</Button>
            </>
          )}
        </DialogActions>
      </Box>
    </Dialog>
  )
}
