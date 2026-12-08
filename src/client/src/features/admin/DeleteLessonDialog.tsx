import { Alert, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material'
import type { Lesson } from '../../types/lesson'
import { useDeleteLesson } from '../lessons/useLessons'

type Props = {
  courseId: number
  lesson: Lesson
  onClose: () => void
}

export default function DeleteLessonDialog({ courseId, lesson, onClose }: Props) {
  const deleteLesson = useDeleteLesson(courseId, lesson.moduleId)

  return (
    <Dialog open onClose={deleteLesson.isPending ? undefined : onClose} maxWidth="xs" fullWidth>
      <DialogTitle>Excluir aula?</DialogTitle>
      <DialogContent>
        <DialogContentText>
          A aula <strong>{lesson.order}. {lesson.title}</strong> será excluída junto com o vídeo.
          As aulas seguintes do módulo sobem uma posição. Não dá para desfazer.
        </DialogContentText>
        {deleteLesson.isError && (
          <Alert severity="error" sx={{ mt: 2 }}>Não foi possível excluir a aula. Tente novamente.</Alert>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={deleteLesson.isPending} color="inherit">Cancelar</Button>
        <Button
          color="error"
          variant="contained"
          loading={deleteLesson.isPending}
          onClick={() => deleteLesson.mutate(lesson.id, { onSuccess: onClose })}
        >
          Excluir
        </Button>
      </DialogActions>
    </Dialog>
  )
}
