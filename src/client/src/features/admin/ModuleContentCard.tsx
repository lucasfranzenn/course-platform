import { Alert, Box, Button, LinearProgress, Paper, Skeleton, Stack, Typography } from '@mui/material'
import { cwx, fonts, nk, type } from '../../styles/nunaki'
import type { Lesson } from '../../types/lesson'
import type { Module } from '../../types/module'
import { useModuleLessons } from '../lessons/useLessons'
import { useVideoUpload } from '../lessons/videoUploads'
import VideoStatusChip from './VideoStatusChip'
import VideoUploadProgress from './VideoUploadProgress'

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
    // Card branco com hairline (tema). Cabeçalho na faixa cinza #f4f5f7, como a área de imagem dos cards da Nunaki.
    <Paper component="section" aria-labelledby={`module-${module.id}-title`} sx={{ overflow: 'hidden' }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, px: cwx(1.5, 18), py: cwx(1.1, 14), bgcolor: nk.card }}>
        <Box sx={{ flex: '1 1 240px', minWidth: 0 }}>
          <Typography sx={{ ...type.eyebrow, fontSize: 10, color: nk.ink60 }}>Seção {String(module.order).padStart(2, '0')}</Typography>
          <Typography id={`module-${module.id}-title`} component="h2" sx={{ fontFamily: fonts.sans, fontWeight: 600, fontSize: 18, letterSpacing: '-0.01em', mt: 0.25 }}>
            {module.title}
          </Typography>
        </Box>
        <Button size="small" variant="outlined" onClick={() => onRename(module)}>
          Renomear
        </Button>
        <Button size="small" color="error" onClick={() => onDelete(module)}>
          Excluir
        </Button>
        <Button size="small" variant="contained" color="secondary" onClick={() => onCreateLesson(module)}>
          + Nova aula
        </Button>
      </Box>

      {isPending ? (
        <Stack spacing={0.5} sx={{ px: cwx(1.5, 18), py: 1.5 }}>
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
        <Typography variant="body2" color="text.secondary" sx={{ px: cwx(1.5, 18), py: 2 }}>
          Nenhuma aula neste módulo. Clique em "Nova aula" para começar.
        </Typography>
      ) : (
        <Box component="ol" sx={{ listStyle: 'none', m: 0, p: 0 }}>
          {lessons.map((lesson, index) => (
            <LessonRow
              key={lesson.id}
              lesson={lesson}
              first={index === 0}
              onEdit={() => onEditLesson(module, lesson)}
              onDelete={() => onDeleteLesson(module, lesson)}
            />
          ))}
        </Box>
      )}
    </Paper>
  )
}

type LessonRowProps = {
  lesson: Lesson
  first: boolean
  onEdit: () => void
  onDelete: () => void
}

// Uma aula na lista. Componente próprio porque cada linha acompanha o envio do próprio vídeo (useVideoUpload).
function LessonRow({ lesson, first, onEdit, onDelete }: LessonRowProps) {
  const upload = useVideoUpload(lesson.id)
  // Durante o envio não dá para editar (trocaria o vídeo no meio) nem excluir (o envio iria para uma aula que não existe).
  const uploading = upload?.status === 'uploading'

  return (
    <Box
      component="li"
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 1.5,
        px: cwx(1.5, 18),
        py: 1.25,
        borderTop: first ? 0 : `1px solid ${nk.ink8}`,
        transition: 'background-color .2s',
        '@media (hover: hover)': { '&:hover': { bgcolor: 'rgba(18, 19, 20, 0.025)' } },
      }}
    >
      <Typography variant="body2" sx={{ fontFamily: fonts.mono, color: nk.ink60, minWidth: 24, fontVariantNumeric: 'tabular-nums' }}>
        {String(lesson.order).padStart(2, '0')}
      </Typography>
      <Typography variant="body2" sx={{ flex: '1 1 200px', fontWeight: 500 }}>{lesson.title}</Typography>
      {!uploading && <VideoStatusChip status={lesson.videoStatus} />}
      <Box sx={{ display: 'flex', gap: 0.5 }}>
        <Button size="small" variant="outlined" disabled={uploading} onClick={onEdit}>
          {lesson.videoStatus === 'None' || lesson.videoStatus === 'Failed' ? 'Editar / enviar vídeo' : 'Editar'}
        </Button>
        <Button size="small" color="error" disabled={uploading} onClick={onDelete}>Excluir</Button>
      </Box>
      {/* flexBasis 100%: a barra quebra para uma linha só dela, embaixo do título */}
      {upload ? (
        <Box sx={{ flexBasis: '100%' }}>
          <VideoUploadProgress lessonId={lesson.id} upload={upload} />
        </Box>
      ) : (
        lesson.videoStatus === 'Processing' && (
          // O polling do useModuleLessons traz a porcentagem nova e tira a barra quando o status vira Ready ou Failed.
          <Box sx={{ flexBasis: '100%' }}>
            <ConversionProgress lessonTitle={lesson.title} progress={lesson.videoProgress} />
          </Box>
        )
      )}
    </Box>
  )
}

type ConversionProgressProps = { lessonTitle: string; progress: number | null }

// Barra da conversão (ffmpeg no servidor). Sem progresso = ainda na fila: indeterminada.
function ConversionProgress({ lessonTitle, progress }: ConversionProgressProps) {
  const caption =
    progress === null
      ? 'Na fila: a conversão começa quando o vídeo anterior terminar.'
      : progress < 100
        ? `Convertendo o vídeo no servidor… ${progress}%`
        : 'Finalizando a conversão…'

  return (
    <Stack spacing={0.75}>
      <LinearProgress
        color="warning"
        variant={progress === null || progress >= 100 ? 'indeterminate' : 'determinate'}
        value={progress ?? 0}
        aria-label={`Conversão do vídeo da aula ${lessonTitle}`}
      />
      <Typography variant="caption" color="text.secondary">{caption}</Typography>
    </Stack>
  )
}
