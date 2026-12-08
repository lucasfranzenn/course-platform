import { useState } from 'react'
import { Box, Button } from '@mui/material'
import { Navigate } from 'react-router'
import PageHeader from '../components/layout/PageHeader'
import { EmptyState, ErrorBand, PageSpinner } from '../components/layout/States'
import { isAdmin } from '../features/account/roles'
import { useCurrentUser } from '../features/account/useAccount'
import AdminTabs from '../features/admin/AdminTabs'
import CourseFormDialog from '../features/admin/CourseFormDialog'
import DeleteCourseDialog from '../features/admin/DeleteCourseDialog'
import ManageCourseCard from '../features/admin/ManageCourseCard'
import { CourseCardSkeleton } from '../features/courses/CourseCard'
import { useCourses } from '../features/courses/useCourses'
import { cwx, pagePad } from '../styles/nunaki'
import type { Course } from '../types/course'

// Qual dialog está aberto. null = nenhum.
type DialogState =
  | { kind: 'create' }
  | { kind: 'edit'; course: Course }
  | { kind: 'delete'; course: Course }
  | null

// Mesma grade do catálogo: o admin vê os cursos do jeito que o aluno vê, com as ações embaixo.
const grid = {
  display: 'grid',
  gap: cwx(0.9, 12),
  gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)', xl: 'repeat(4, 1fr)' },
}

export default function ManageCoursesPage() {
  const { data: user, isPending: userPending } = useCurrentUser()
  const { data: courses = [], isPending, isError, refetch } = useCourses()
  const [dialog, setDialog] = useState<DialogState>(null)
  const closeDialog = () => setDialog(null)

  if (userPending) return <PageSpinner />

  if (!user) return <Navigate to="/login" replace />
  // Aluno que digitar a URL na mão volta para o perfil (a API daria 403 em tudo mesmo).
  if (!isAdmin(user)) return <Navigate to="/profile" replace />

  const countText = `${courses.length} ${courses.length === 1 ? 'curso' : 'cursos'}`

  return (
    <Box sx={pagePad}>
      <AdminTabs />
      <PageHeader
        eyebrow={isPending || isError ? 'Admin · cursos' : `Admin · ${countText}`}
        title="Gerenciar cursos."
        subtitle="Crie, edite e exclua cursos. A capa ideal tem 370x130."
        action={
          <Button variant="contained" onClick={() => setDialog({ kind: 'create' })}>
            + Novo curso
          </Button>
        }
      />

      {isPending ? (
        <Box sx={grid} aria-busy="true" aria-label="Carregando cursos">
          {[0, 1, 2].map(i => (
            <CourseCardSkeleton key={i} />
          ))}
        </Box>
      ) : isError ? (
        <ErrorBand message="Não foi possível carregar os cursos." onRetry={() => refetch()} />
      ) : courses.length === 0 ? (
        <EmptyState
          eyebrow="Nenhum curso"
          title="Nenhum curso cadastrado ainda."
          text="Crie o primeiro curso; depois você monta os módulos e as aulas dele."
          action={
            <Button variant="contained" onClick={() => setDialog({ kind: 'create' })}>
              + Novo curso
            </Button>
          }
        />
      ) : (
        <Box sx={grid}>
          {courses.map((course, index) => (
            <ManageCourseCard
              key={course.id}
              course={course}
              position={index + 1}
              onEdit={c => setDialog({ kind: 'edit', course: c })}
              onDelete={c => setDialog({ kind: 'delete', course: c })}
            />
          ))}
        </Box>
      )}

      {dialog?.kind === 'create' && <CourseFormDialog onClose={closeDialog} />}
      {dialog?.kind === 'edit' && <CourseFormDialog course={dialog.course} onClose={closeDialog} />}
      {dialog?.kind === 'delete' && <DeleteCourseDialog course={dialog.course} onClose={closeDialog} />}
    </Box>
  )
}
