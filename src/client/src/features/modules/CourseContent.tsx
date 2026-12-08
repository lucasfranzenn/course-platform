import { Accordion, AccordionDetails, AccordionSummary, Alert, Box, Button, ButtonBase, Skeleton, Stack, Typography } from '@mui/material'
import { useState } from 'react'
import { ease } from '../../styles/motion'
import { fonts, nk, type } from '../../styles/nunaki'
import type { Lesson } from '../../types/lesson'
import type { CourseLessons } from '../lessons/useLessons'
import { useModules } from './useModules'

type Props = {
  courseId: number
  // Sem role: a API não lista as aulas (403), então cada módulo mostra o convite para assinar.
  locked: boolean
  // Undefined enquanto não pode ou não terminou de buscar as aulas.
  lessons?: CourseLessons
  currentLesson?: Lesson
  onSelectLesson: (lesson: Lesson) => void
}

// Seta para baixo. Inline porque o projeto não usa @mui/icons-material (um pacote inteiro por um ícone).
function Chevron() {
  return (
    <Box
      component="svg"
      viewBox="0 0 24 24"
      aria-hidden
      sx={{ width: 20, height: 20, fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }}
    >
      <path d="m6 9 6 6 6-6" />
    </Box>
  )
}

// Coluna "Conteúdo do curso": um acordeão por módulo, na ordem do curso.
// Cada módulo abre e fecha sozinho (vários podem ficar abertos), como na Udemy.
export default function CourseContent({ courseId, locked, lessons, currentLesson, onSelectLesson }: Props) {
  const { data: modules = [], isPending, isError, refetch } = useModules(courseId)

  // Só guarda o que o aluno abriu ou fechou na mão. O resto segue o padrão:
  // aberto o primeiro módulo e o módulo da aula que está tocando.
  const [toggled, setToggled] = useState<Record<number, boolean>>({})

  return (
    <Box component="aside" aria-labelledby="course-content-title">
      {/* Cabeçalho com o sublinhado de "aba ativa" */}
      <Box sx={{ px: 2.5, pt: 2.5, borderBottom: `1px solid ${nk.ink8}` }}>
        <Typography
          id="course-content-title"
          component="h2"
          sx={{ ...type.cardTitle, fontFamily: fonts.sans, fontSize: 20, display: 'inline-block', pb: 1.25, borderBottom: 2, borderColor: nk.red, mb: '-1px' }}
        >
          Conteúdo do curso
        </Typography>
      </Box>

      {isPending ? (
        <Stack spacing={0.5} sx={{ p: 2.5 }}>
          {[0, 1, 2].map(i => (
            <Skeleton key={i} variant="rectangular" height={56} />
          ))}
        </Stack>
      ) : isError ? (
        <Box sx={{ p: 2.5 }}>
          <Alert severity="error" action={<Button color="inherit" size="small" onClick={() => refetch()}>Tentar de novo</Button>}>
            Não foi possível carregar os módulos.
          </Alert>
        </Box>
      ) : modules.length === 0 ? (
        <Typography color="text.secondary" sx={{ p: 2.5 }}>
          Este curso ainda não tem módulos.
        </Typography>
      ) : (
        modules.map((module, index) => (
          <Accordion
            key={module.id}
            expanded={toggled[module.id] ?? (index === 0 || module.id === currentLesson?.moduleId)}
            onChange={(_, expanded) => setToggled(prev => ({ ...prev, [module.id]: expanded }))}
            disableGutters
            square
            // O conteúdo fechado não é montado: com muitos módulos (e, depois, muitas aulas) a página abre mais leve.
            slotProps={{ transition: { unmountOnExit: true } }}
            sx={{
              bgcolor: 'transparent',
              backdropFilter: 'none',
              border: 'none',
              borderBottom: 1,
              borderColor: 'divider',
              '&::before': { display: 'none' },
            }}
          >
            <AccordionSummary
              expandIcon={<Chevron />}
              sx={{
                px: 2.5,
                py: 1,
                alignItems: 'flex-start',
                // Faixa cinza (#f4f5f7, a área de imagem dos cards da Nunaki): separa o módulo das aulas embaixo.
                bgcolor: nk.card,
                transition: 'background-color 200ms ease',
                '@media (hover: hover)': { '&:hover': { bgcolor: '#eceef1' } },
                '& .MuiAccordionSummary-content': { my: 1 },
                '& .MuiAccordionSummary-expandIconWrapper': {
                  color: 'text.secondary',
                  mt: 1,
                  transition: `transform 200ms ${ease.out}`,
                },
              }}
            >
              <Box>
                <Typography sx={{ ...type.eyebrow, fontSize: 10, color: nk.ink60 }}>Seção {String(module.order).padStart(2, '0')}</Typography>
                <Typography component="h3" sx={{ fontWeight: 600, lineHeight: 1.35, mt: 0.25 }}>
                  {module.title}
                </Typography>
              </Box>
            </AccordionSummary>
            <AccordionDetails sx={{ p: 0 }}>
              <ModuleLessons
                locked={locked}
                lessons={lessons?.byModule.get(module.id)}
                loading={lessons?.isPending ?? !locked}
                currentLessonId={currentLesson?.id}
                onSelect={onSelectLesson}
              />
            </AccordionDetails>
          </Accordion>
        ))
      )}
    </Box>
  )
}

type ModuleLessonsProps = {
  locked: boolean
  lessons: Lesson[] | undefined
  loading: boolean
  currentLessonId: number | undefined
  onSelect: (lesson: Lesson) => void
}

// Aulas de um módulo. A que está tocando fica marcada com a barra vermelha à esquerda.
function ModuleLessons({ locked, lessons, loading, currentLessonId, onSelect }: ModuleLessonsProps) {
  if (locked) return <LessonsNote text="Assine para ver e assistir às aulas deste módulo." />
  if (loading) {
    return (
      <Stack spacing={0.5} sx={{ px: 2.5, py: 1.5 }}>
        <Skeleton height={28} />
        <Skeleton height={28} width="70%" />
      </Stack>
    )
  }
  if (!lessons || lessons.length === 0) return <LessonsNote text="Nenhuma aula neste módulo ainda." />

  return (
    <Box component="ol" sx={{ listStyle: 'none', m: 0, p: 0 }}>
      {lessons.map(lesson => {
        const current = lesson.id === currentLessonId
        return (
          <li key={lesson.id}>
            <ButtonBase
              onClick={() => onSelect(lesson)}
              aria-current={current ? 'true' : undefined}
              sx={{
                width: '100%',
                justifyContent: 'flex-start',
                gap: 1.5,
                px: 2.5,
                py: 1.5,
                textAlign: 'left',
                borderLeft: 3,
                borderColor: current ? 'primary.main' : 'transparent',
                // Vermelho do DESIGN.md (#e5243b) bem diluído na aula atual; tinta a 4% no hover das outras.
                bgcolor: current ? 'rgba(229, 36, 59, 0.06)' : 'transparent',
                transition: 'background-color 200ms ease',
                '@media (hover: hover)': { '&:hover': { bgcolor: current ? 'rgba(229, 36, 59, 0.1)' : 'rgba(18, 19, 20, 0.04)' } },
              }}
            >
              <Typography
                variant="body2"
                sx={{ fontFamily: fonts.mono, color: current ? 'primary.main' : 'text.secondary', fontVariantNumeric: 'tabular-nums', minWidth: 22 }}
              >
                {String(lesson.order).padStart(2, '0')}
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: current ? 600 : 400, lineHeight: 1.4 }}>
                {lesson.title}
              </Typography>
            </ButtonBase>
          </li>
        )
      })}
    </Box>
  )
}

function LessonsNote({ text }: { text: string }) {
  return (
    <Typography variant="body2" color="text.secondary" sx={{ px: 2.5, py: 2 }}>
      {text}
    </Typography>
  )
}
