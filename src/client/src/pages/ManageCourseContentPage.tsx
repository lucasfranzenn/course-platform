import { Box, Button, Skeleton, Stack } from '@mui/material'
import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import PageHeader from '../components/layout/PageHeader'
import { EmptyState, ErrorBand, PageSpinner } from '../components/layout/States'
import { isAdmin } from '../features/account/roles'
import { useCurrentUser } from '../features/account/useAccount'
import AdminTabs from '../features/admin/AdminTabs'
import DeleteLessonDialog from '../features/admin/DeleteLessonDialog'
import DeleteModuleDialog from '../features/admin/DeleteModuleDialog'
import LessonFormDialog from '../features/admin/LessonFormDialog'
import ModuleContentCard from '../features/admin/ModuleContentCard'
import ModuleFormDialog from '../features/admin/ModuleFormDialog'
import { useCourse } from '../features/courses/useCourses'
import { useModules } from '../features/modules/useModules'
import { getProblem } from '../lib/problemDetails'
import { cwx, pagePad } from '../styles/nunaki'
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
      <Box sx={pagePad}>
        <AdminTabs />
        <EmptyState
          eyebrow="Admin · conteúdo"
          title="Curso não encontrado."
          text="Ele pode ter sido excluído. Volte para a lista de cursos."
          action={
            <Button component={Link} to="/admin/courses" variant="outlined">
              Voltar para Gerenciar cursos
            </Button>
          }
        />
      </Box>
    )
  }
  if (coursePending) return <PageSpinner />

  const countText = `${modules.length} ${modules.length === 1 ? 'módulo' : 'módulos'}`

  return (
    <Box sx={pagePad}>
      <AdminTabs />
      <Button component={Link} to="/admin/courses" size="small" sx={{ px: 1.5, ml: -1.5, mb: 1 }}>
        ← Gerenciar cursos
      </Button>
      <PageHeader
        eyebrow={modulesPending || modulesError ? 'Admin · conteúdo' : `Admin · conteúdo · ${countText}`}
        title={course?.title ?? 'Curso'}
        subtitle="Módulos e aulas, na ordem em que o aluno assiste. Os vídeos são convertidos no servidor depois do envio."
        action={
          <Stack direction="row" spacing={1}>
            <Button component={Link} to={`/courses/${courseId}`} variant="outlined">
              Ver como aluno
            </Button>
            <Button variant="contained" onClick={() => setDialog({ kind: 'createModule' })}>
              + Novo módulo
            </Button>
          </Stack>
        }
      />

      {modulesPending ? (
        <Stack spacing={cwx(0.9, 12)} aria-busy="true" aria-label="Carregando módulos">
          {[0, 1].map(i => (
            <Skeleton key={i} variant="rounded" height={140} sx={{ borderRadius: '13px' }} />
          ))}
        </Stack>
      ) : modulesError ? (
        <ErrorBand message="Não foi possível carregar os módulos." onRetry={() => refetch()} />
      ) : modules.length === 0 ? (
        <EmptyState
          eyebrow="Nenhum módulo"
          title="Este curso ainda não tem módulos."
          text="Crie o primeiro módulo; dentro dele você adiciona as aulas e envia os vídeos."
          action={
            <Button variant="contained" onClick={() => setDialog({ kind: 'createModule' })}>
              + Novo módulo
            </Button>
          }
        />
      ) : (
        <Stack spacing={cwx(0.9, 12)}>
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

      {/* Cada dialog só é montado quando está aberto: o formulário começa do zero a cada abertura */}
      {dialog?.kind === 'createModule' && <ModuleFormDialog courseId={courseId} onClose={closeDialog} />}
      {dialog?.kind === 'renameModule' && <ModuleFormDialog courseId={courseId} module={dialog.module} onClose={closeDialog} />}
      {dialog?.kind === 'deleteModule' && <DeleteModuleDialog courseId={courseId} module={dialog.module} onClose={closeDialog} />}
      {dialog?.kind === 'createLesson' && <LessonFormDialog courseId={courseId} module={dialog.module} onClose={closeDialog} />}
      {dialog?.kind === 'editLesson' && (
        <LessonFormDialog courseId={courseId} module={dialog.module} lesson={dialog.lesson} onClose={closeDialog} />
      )}
      {dialog?.kind === 'deleteLesson' && <DeleteLessonDialog courseId={courseId} lesson={dialog.lesson} onClose={closeDialog} />}
    </Box>
  )
}
