import { Alert, Box, Button, CircularProgress, Container, Stack, Typography } from '@mui/material'
import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { isAdmin } from '../features/account/roles'
import { useCurrentUser } from '../features/account/useAccount'
import DeleteLessonDialog from '../features/admin/DeleteLessonDialog'
import DeleteModuleDialog from '../features/admin/DeleteModuleDialog'
import LessonFormDialog from '../features/admin/LessonFormDialog'
import ModuleContentCard from '../features/admin/ModuleContentCard'
import ModuleFormDialog from '../features/admin/ModuleFormDialog'
import { useCourse } from '../features/courses/useCourses'
import { useModules } from '../features/modules/useModules'
import { getProblem } from '../lib/problemDetails'
import type { Lesson } from '../types/lesson'
import type { Module } from '../types/module'

// Qual dialog está aberto. null = nenhum.
type DialogState =
  | { kind: 'createModule' }
  | { kind: 'renameModule'; module: Module }
  | { kind: 'deleteModule'; module: Module }
  | { kind: 'createLesson'; module: Module }
  | { kind: 'editLesson'; module: Module; lesson: Lesson }
  | { kind: 'deleteLesson'; module: Module; lesson: Lesson }
  | null

// Página do admin para montar o curso: módulos, aulas e os vídeos delas.
export default function ManageCourseContentPage() {
  const courseId = Number(useParams().courseId)
  const validId = Number.isInteger(courseId) && courseId > 0

  const { data: user, isPending: userPending } = useCurrentUser()
  const { data: course, isPending: coursePending, isError: courseError, error } = useCourse(validId ? courseId : 0)
  const { data: modules = [], isPending: modulesPending, isError: modulesError, refetch } = useModules(validId ? courseId : 0)
  const [dialog, setDialog] = useState<DialogState>(null)
  const closeDialog = () => setDialog(null)

  if (userPending) return <PageSpinner />
  if (!user) return <Navigate to="/login" replace />
  if (!isAdmin(user)) return <Navigate to="/profile" replace />

  if (!validId || (courseError && getProblem(error)?.status === 404)) {
    return (
      <Container maxWidth="md" sx={{ py: 8 }}>
        <Stack spacing={2} sx={{ alignItems: 'flex-start' }}>
          <Typography variant="h4" component="h1">Curso não encontrado.</Typography>
          <Button component={Link} to="/admin/courses" variant="outlined">Voltar para Gerenciar cursos</Button>
        </Stack>
      </Container>
    )
  }
  if (coursePending) return <PageSpinner />

  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      <Stack spacing={4}>
        <Box>
          <Button component={Link} to="/admin/courses" size="small" sx={{ color: 'text.secondary', px: 1, ml: -1, mb: 1 }}>
            ← Gerenciar cursos
          </Button>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'flex-end', justifyContent: 'space-between' }}>
            <Box>
              <Typography variant="h3" component="h1">{course?.title ?? 'Curso'}</Typography>
              <Typography color="text.secondary" sx={{ mt: 1 }}>
                Módulos e aulas, na ordem em que o aluno assiste. Os vídeos são convertidos no servidor depois do envio.
              </Typography>
            </Box>
            <Stack direction="row" spacing={1}>
              <Button component={Link} to={`/courses/${courseId}`} color="inherit">Ver como aluno</Button>
              <Button variant="contained" onClick={() => setDialog({ kind: 'createModule' })}>Novo módulo</Button>
            </Stack>
          </Box>
        </Box>

        {modulesPending ? (
          <PageSpinner />
        ) : modulesError ? (
          <Alert severity="error" action={<Button color="inherit" size="small" onClick={() => refetch()}>Tentar de novo</Button>}>
            Não foi possível carregar os módulos.
          </Alert>
        ) : modules.length === 0 ? (
          <Typography color="text.secondary">
            Este curso ainda não tem módulos. Clique em "Novo módulo" para criar o primeiro.
          </Typography>
        ) : (
          <Stack spacing={2}>
            {modules.map(module => (
              <ModuleContentCard
                key={module.id}
                courseId={courseId}
                module={module}
                onRename={m => setDialog({ kind: 'renameModule', module: m })}
                onDelete={m => setDialog({ kind: 'deleteModule', module: m })}
                onCreateLesson={m => setDialog({ kind: 'createLesson', module: m })}
                onEditLesson={(m, lesson) => setDialog({ kind: 'editLesson', module: m, lesson })}
                onDeleteLesson={(m, lesson) => setDialog({ kind: 'deleteLesson', module: m, lesson })}
              />
            ))}
          </Stack>
        )}
      </Stack>

      {/* Cada dialog só é montado quando está aberto: o formulário começa do zero a cada abertura */}
      {dialog?.kind === 'createModule' && <ModuleFormDialog courseId={courseId} onClose={closeDialog} />}
      {dialog?.kind === 'renameModule' && <ModuleFormDialog courseId={courseId} module={dialog.module} onClose={closeDialog} />}
      {dialog?.kind === 'deleteModule' && <DeleteModuleDialog courseId={courseId} module={dialog.module} onClose={closeDialog} />}
      {dialog?.kind === 'createLesson' && <LessonFormDialog courseId={courseId} module={dialog.module} onClose={closeDialog} />}
      {dialog?.kind === 'editLesson' && (
        <LessonFormDialog courseId={courseId} module={dialog.module} lesson={dialog.lesson} onClose={closeDialog} />
      )}
      {dialog?.kind === 'deleteLesson' && <DeleteLessonDialog courseId={courseId} lesson={dialog.lesson} onClose={closeDialog} />}
    </Container>
  )
}

function PageSpinner() {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
      <CircularProgress />
    </Box>
  )
}
