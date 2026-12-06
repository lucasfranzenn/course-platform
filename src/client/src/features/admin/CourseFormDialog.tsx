import { zodResolver } from '@hookform/resolvers/zod'
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField } from '@mui/material'
import { useForm } from 'react-hook-form'
import { muiField } from '../../lib/forms'
import { setServerErrors } from '../../lib/problemDetails'
import { courseSchema, type CourseSchema } from '../../schemas/courseSchemas'
import type { Course } from '../../types/course'
import { useCreateCourse, useUpdateCourse } from '../courses/useCourses'

type Props = {
  // Com curso = editar. Sem curso = criar.
  course?: Course
  onClose: () => void
}

// O pai só renderiza este dialog quando ele está aberto, então cada abertura monta o form do zero
// com os valores certos (sem precisar de reset() num useEffect).
export default function CourseFormDialog({ course, onClose }: Props) {
  const createCourse = useCreateCourse()
  const updateCourse = useUpdateCourse()
  const isEdit = !!course
  const isPending = createCourse.isPending || updateCourse.isPending

  const { register, handleSubmit, setError, formState: { errors } } = useForm<CourseSchema>({
    resolver: zodResolver(courseSchema),
    defaultValues: { title: course?.title ?? '', description: course?.description ?? '' },
  })

  const onError = (error: unknown) =>
    setServerErrors(error, setError, ['title', 'description'], 'Não foi possível salvar o curso. Tente novamente.')

  const onSubmit = (data: CourseSchema) => {
    if (course) updateCourse.mutate({ id: course.id, data }, { onSuccess: onClose, onError })
    else createCourse.mutate(data, { onSuccess: onClose, onError })
  }

  return (
    // Não deixa fechar clicando fora enquanto salva: o admin não perde o retorno da API.
    <Dialog open onClose={isPending ? undefined : onClose} fullWidth maxWidth="sm">
      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <DialogTitle>{isEdit ? 'Editar curso' : 'Novo curso'}</DialogTitle>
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
              minRows={4}
              {...muiField(register('description'))}
              error={!!errors.description}
              helperText={errors.description?.message}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} disabled={isPending} color="inherit">Cancelar</Button>
          <Button type="submit" variant="contained" loading={isPending}>
            {isEdit ? 'Salvar' : 'Criar curso'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}
