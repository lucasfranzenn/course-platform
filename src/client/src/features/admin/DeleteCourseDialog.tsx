import { Alert, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material'
import type { Course } from '../../types/course'
import { useDeleteCourse } from '../courses/useCourses'

type Props = {
  course: Course
  onClose: () => void
}

// Confirmação antes de excluir: a exclusão leva junto os módulos e as aulas (cascata no banco) e não tem volta.
export default function DeleteCourseDialog({ course, onClose }: Props) {
  const deleteCourse = useDeleteCourse()

  return (
    <Dialog open onClose={deleteCourse.isPending ? undefined : onClose} maxWidth="xs" fullWidth>
      <DialogTitle>Excluir curso?</DialogTitle>
      <DialogContent>
        <DialogContentText>
          O curso <strong>{course.title}</strong> será excluído junto com todos os módulos, aulas e a capa.
          Não dá para desfazer.
        </DialogContentText>
        {deleteCourse.isError && (
          <Alert severity="error" sx={{ mt: 2 }}>Não foi possível excluir o curso. Tente novamente.</Alert>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={deleteCourse.isPending} color="inherit">Cancelar</Button>
        <Button
          color="error"
          variant="contained"
          loading={deleteCourse.isPending}
          onClick={() => deleteCourse.mutate(course.id, { onSuccess: onClose })}
        >
          Excluir
        </Button>
      </DialogActions>
    </Dialog>
  )
}
