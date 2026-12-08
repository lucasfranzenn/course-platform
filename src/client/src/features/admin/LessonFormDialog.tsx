import { zodResolver } from '@hookform/resolvers/zod'
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { useState, type ChangeEvent } from 'react'
import { useForm } from 'react-hook-form'
import { muiField } from '../../lib/forms'
import { setServerErrors } from '../../lib/problemDetails'
import { lessonSchema, type LessonSchema } from '../../schemas/contentSchemas'
import type { Lesson } from '../../types/lesson'
import type { Module } from '../../types/module'
import { formatBytes } from '../../utils/formatBytes'
import { validateVideoFile } from '../../utils/validateVideoFile'
import { useCreateLesson, useUpdateLesson } from '../lessons/useLessons'
import { startVideoUpload } from '../lessons/videoUploads'

type Props = {
  courseId: number
  module: Module
  // Com aula = editar. Sem aula = criar (entra no fim do módulo).
  lesson?: Lesson
  onClose: () => void
}

// Cadastro da aula + escolha do .mp4: salva os dados, começa o envio do vídeo e fecha.
// O progresso do envio aparece na linha da aula, na página de conteúdo (VideoUploadProgress);
// a conversão (ffmpeg) roda no servidor depois que o arquivo chega e a lista mostra "Processando" até terminar.
export default function LessonFormDialog({ courseId, module, lesson, onClose }: Props) {
  const createLesson = useCreateLesson(courseId, module.id)
  const updateLesson = useUpdateLesson(courseId, module.id)

  const [file, setFile] = useState<File | null>(null)
  const [fileError, setFileError] = useState<string | null>(null)

  const saving = createLesson.isPending || updateLesson.isPending
  // A API recusa outro vídeo enquanto o anterior converte (ficaria dois na fila para a mesma aula).
  const processing = lesson?.videoStatus === 'Processing'

  const { register, handleSubmit, setError, formState: { errors } } = useForm<LessonSchema>({
    resolver: zodResolver(lessonSchema),
    defaultValues: { title: lesson?.title ?? '', description: lesson?.description ?? '' },
  })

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
    // 1. Dados da aula.
    let target: Lesson
    try {
      target = lesson
        ? await updateLesson.mutateAsync({ id: lesson.id, data })
        : await createLesson.mutateAsync(data)
    } catch (error) {
      setServerErrors(error, setError, ['title', 'description'], 'Não foi possível salvar a aula. Tente novamente.')
      return
    }

    // 2. Vídeo: o envio segue sozinho depois que o dialog fecha.
    if (file) startVideoUpload({ courseId, moduleId: module.id, lessonId: target.id, file })
    onClose()
  }

  const isEdit = !!lesson
  const submitLabel = file ? (isEdit ? 'Salvar e enviar vídeo' : 'Criar e enviar vídeo') : isEdit ? 'Salvar' : 'Criar aula'

  return (
    <Dialog open onClose={saving ? undefined : onClose} fullWidth maxWidth="sm">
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
              {...muiField(register('title'))}
              error={!!errors.title}
              helperText={errors.title?.message}
            />
            <TextField
              label="Descrição"
              multiline
              minRows={3}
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
                    {lesson?.videoStatus === 'Ready'
                      ? 'Esta aula já tem vídeo. Enviar outro substitui o atual quando a conversão terminar.'
                      : 'Arquivo .mp4 de até 5 GB. O progresso do envio aparece na lista de aulas; depois o servidor converte o vídeo (leva alguns minutos).'}
                  </Typography>

                  {file && (
                    <Typography variant="body2" sx={{ mb: 1, wordBreak: 'break-all' }}>
                      {file.name} <Box component="span" sx={{ color: 'text.secondary' }}>· {formatBytes(file.size)}</Box>
                    </Typography>
                  )}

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
                </>
              )}

              {fileError && (
                <Typography variant="body2" color="error" sx={{ mt: 1 }}>{fileError}</Typography>
              )}
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} disabled={saving} color="inherit">Cancelar</Button>
          <Button type="submit" variant="contained" loading={saving}>{submitLabel}</Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}
