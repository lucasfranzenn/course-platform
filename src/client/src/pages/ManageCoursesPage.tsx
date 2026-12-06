import { useState } from 'react'
import { Alert, Box, Button, CircularProgress, Container, Stack, Typography } from '@mui/material'
import { Navigate } from 'react-router'
import { isAdmin } from '../features/account/roles'
import { useCurrentUser } from '../features/account/useAccount'
import CourseFormDialog from '../features/admin/CourseFormDialog'
import DeleteCourseDialog from '../features/admin/DeleteCourseDialog'
import ManageCourseCard from '../features/admin/ManageCourseCard'
import { useCourses } from '../features/courses/useCourses'
import type { Course } from '../types/course'

// Qual dialog está aberto. null = nenhum.
type DialogState =
  | { kind: 'create' }
  | { kind: 'edit'; course: Course }
  | { kind: 'delete'; course: Course }
  | null

export default function ManageCoursesPage() {
  const { data: user, isPending: userPending } = useCurrentUser()
  const { data: courses = [], isPending, isError, refetch } = useCourses()
  const [dialog, setDialog] = useState<DialogState>(null)
  const closeDialog = () => setDialog(null)

  if (userPending)
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    )

  if (!user) return <Navigate to="/login" replace />
  // Aluno que digitar a URL na mão volta para o perfil (a API daria 403 em tudo mesmo).
  if (!isAdmin(user)) return <Navigate to="/profile" replace />

  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      <Stack spacing={4}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <Box>
            <Typography variant="h3" component="h1">Gerenciar cursos</Typography>
            <Typography color="text.secondary" sx={{ mt: 1 }}>
              Crie, edite e exclua cursos. A capa ideal tem 370x130.
            </Typography>
          </Box>
          <Button variant="contained" onClick={() => setDialog({ kind: 'create' })}>
            Novo curso
          </Button>
        </Box>

        {isPending ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
            <CircularProgress />
          </Box>
        ) : isError ? (
          <Alert severity="error" action={<Button color="inherit" size="small" onClick={() => refetch()}>Tentar de novo</Button>}>
            Não foi possível carregar os cursos.
          </Alert>
        ) : courses.length === 0 ? (
          <Typography color="text.secondary">Nenhum curso cadastrado ainda. Clique em "Novo curso" para começar.</Typography>
        ) : (
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
            {courses.map(course => (
              <ManageCourseCard
                key={course.id}
                course={course}
                onEdit={c => setDialog({ kind: 'edit', course: c })}
                onDelete={c => setDialog({ kind: 'delete', course: c })}
              />
            ))}
          </Box>
        )}
      </Stack>

      {dialog?.kind === 'create' && <CourseFormDialog onClose={closeDialog} />}
      {dialog?.kind === 'edit' && <CourseFormDialog course={dialog.course} onClose={closeDialog} />}
      {dialog?.kind === 'delete' && <DeleteCourseDialog course={dialog.course} onClose={closeDialog} />}
    </Container>
  )
}
