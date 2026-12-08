import { Alert, Box, Button, Card, Divider, Skeleton, Stack, Typography } from '@mui/material'
import type { Lesson } from '../../types/lesson'
import type { Module } from '../../types/module'
import { useModuleLessons } from '../lessons/useLessons'
import VideoStatusChip from './VideoStatusChip'

type Props = {
  courseId: number
  module: Module
  onRename: (module: Module) => void
  onDelete: (module: Module) => void
  onCreateLesson: (module: Module) => void
  onEditLesson: (module: Module, lesson: Lesson) => void
  onDeleteLesson: (module: Module, lesson: Lesson) => void
}

// Um módulo na página de conteúdo: ações do módulo no topo e a lista de aulas com o status do vídeo.
// Cada card busca as próprias aulas, então o "Processando" de um módulo atualiza sem recarregar os outros.
export default function ModuleContentCard({ courseId, module, onRename, onDelete, onCreateLesson, onEditLesson, onDeleteLesson }: Props) {
  const { data: lessons = [], isPending, isError, refetch } = useModuleLessons(courseId, module.id)

  return (
    <Card component="section" aria-labelledby={`module-${module.id}-title`} sx={{ overflow: 'hidden' }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, px: 2.5, py: 2 }}>
        <Typography id={`module-${module.id}-title`} component="h2" sx={{ fontWeight: 600, flex: '1 1 240px' }}>
          Seção {module.order}: {module.title}
        </Typography>
        <Button size="small" onClick={() => onRename(module)}>Renomear</Button>
        <Button size="small" color="error" onClick={() => onDelete(module)}>Excluir</Button>
        <Button size="small" variant="contained" onClick={() => onCreateLesson(module)}>Nova aula</Button>
      </Box>
      <Divider />

      {isPending ? (
        <Stack spacing={0.5} sx={{ px: 2.5, py: 1.5 }}>
          <Skeleton height={32} />
          <Skeleton height={32} width="60%" />
        </Stack>
      ) : isError ? (
        <Box sx={{ p: 2 }}>
          <Alert severity="error" action={<Button color="inherit" size="small" onClick={() => refetch()}>Tentar de novo</Button>}>
            Não foi possível carregar as aulas.
          </Alert>
        </Box>
      ) : lessons.length === 0 ? (
        <Typography variant="body2" color="text.secondary" sx={{ px: 2.5, py: 2 }}>
          Nenhuma aula neste módulo. Clique em "Nova aula" para começar.
        </Typography>
      ) : (
        <Box component="ol" sx={{ listStyle: 'none', m: 0, p: 0 }}>
          {lessons.map((lesson, index) => (
            <Box
              component="li"
              key={lesson.id}
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: 1.5,
                px: 2.5,
                py: 1.25,
                borderTop: index === 0 ? 0 : 1,
                borderColor: 'divider',
              }}
            >
              <Typography variant="body2" color="text.secondary" sx={{ minWidth: 24, fontVariantNumeric: 'tabular-nums' }}>
                {lesson.order}.
              </Typography>
              <Typography variant="body2" sx={{ flex: '1 1 200px', fontWeight: 500 }}>{lesson.title}</Typography>
              <VideoStatusChip status={lesson.videoStatus} />
              <Box sx={{ display: 'flex', gap: 0.5 }}>
                <Button size="small" onClick={() => onEditLesson(module, lesson)}>
                  {lesson.videoStatus === 'None' || lesson.videoStatus === 'Failed' ? 'Editar / enviar vídeo' : 'Editar'}
                </Button>
                <Button size="small" color="error" onClick={() => onDeleteLesson(module, lesson)}>Excluir</Button>
              </Box>
            </Box>
          ))}
        </Box>
      )}
    </Card>
  )
}
