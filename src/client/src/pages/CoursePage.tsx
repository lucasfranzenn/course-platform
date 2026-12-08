import { Box, Button, CircularProgress, Stack, Tab, Tabs, Typography } from '@mui/material'
import { lazy, Suspense, type ReactNode } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { isAdmin } from '../features/account/roles'
import { useCurrentUser } from '../features/account/useAccount'
import CourseStage from '../features/courses/CourseStage'
import { useCourse } from '../features/courses/useCourses'
import { lessonVideoUrl } from '../features/lessons/lessonVideo'
import { useCourseLessons } from '../features/lessons/useLessons'
import CourseContent from '../features/modules/CourseContent'
import { useSubscription } from '../features/payments/useSubscription'
import { useModules } from '../features/modules/useModules'
import { getProblem } from '../lib/problemDetails'
import type { Lesson } from '../types/lesson'

// O player traz o hls.js (~400 KB). Carregado sob demanda: quem só navega pelo site
// (ou não assina) não baixa nada disso.
const LessonPlayer = lazy(() => import('../features/lessons/LessonPlayer'))

// Navbar flutuante (respiro de 12px + 56px da pílula) + folga: onde a coluna lateral "gruda" ao rolar.
const STICKY_TOP = 80

// Página do curso no formato de player (referência: Udemy):
// palco + visão geral à esquerda, conteúdo do curso (módulos) fixo à direita.
export default function CoursePage() {
  const courseId = Number(useParams().courseId)
  const validId = Number.isInteger(courseId) && courseId > 0

  const { data: user, isPending: userPending } = useCurrentUser()
  // Visitante: a query fica desligada (isLoading false) e a assinatura vem undefined.
  const { data: subscription, isLoading: subscriptionLoading } = useSubscription(user?.id ?? '')
  const { data: course, isPending, isError, error } = useCourse(validId ? courseId : 0)
  const { data: modules, isPending: modulesPending } = useModules(validId ? courseId : 0)

  // Qualquer um vê a página e os módulos (a grade do curso ajuda a vender).
  // Assiste quem tem a assinatura com status Active no banco (pausada pela plataforma continua Active
  // até o fim do período pago) e admin. Os outros veem o botão de assinar no palco.
  const canWatch = isAdmin(user) || subscription?.status === 'Active'
  // Antes de qualquer return: hooks sempre na mesma ordem.
  const lessons = useCourseLessons(courseId, modules, validId && canWatch && !userPending && !subscriptionLoading)

  // A aula da URL (?lesson=7) ou, sem ela, a primeira do curso: aula 1 do módulo 1
  // (se o módulo 1 ainda estiver vazio, a primeira aula que existir na ordem do curso).
  const [searchParams, setSearchParams] = useSearchParams()
  const lessonParam = Number(searchParams.get('lesson'))
  const currentLesson = lessons.all.find(lesson => lesson.id === lessonParam) ?? lessons.all[0]
  const lessonsLoading = modulesPending || lessons.isPending

  // replace: trocar de aula não empilha histórico; o "voltar" do navegador sai do curso.
  function selectLesson(lesson: Lesson) {
    setSearchParams({ lesson: String(lesson.id) }, { replace: true })
  }

  // Espera saber quem é e como está a assinatura antes de desenhar:
  // senão o aluno veria o "Assine" piscar por um instante.
  if (userPending || subscriptionLoading) return <PageSpinner />

  // /courses/abc ou um curso que não existe (404 da API).
  if (!validId || (isError && getProblem(error)?.status === 404)) return <CourseMessage text="Curso não encontrado." />
  if (isError) return <CourseMessage text="Não foi possível carregar o curso." />
  if (isPending) return <PageSpinner />

  return (
    <Box>
      {/* Barra do título, como o topo do player da Udemy */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          px: { xs: 2, md: 3 },
          py: 1.5,
          mt: 1.5,
          borderBottom: 1,
          borderColor: 'divider',
        }}
      >
        <Button component={Link} to="/courses" size="small" sx={{ color: 'text.secondary', px: 1, flexShrink: 0 }}>
          ← Catálogo
        </Button>
        <Box sx={{ width: '1px', alignSelf: 'stretch', bgcolor: 'divider' }} />
        <Typography noWrap sx={{ fontWeight: 600 }}>{course.title}</Typography>
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) 360px', xl: 'minmax(0, 1fr) 420px' },
          alignItems: 'start',
        }}
      >
        <Box component="section" aria-label="Aula">
          {canWatch && lessonsLoading ? (
            <StageSpinner />
          ) : canWatch && currentLesson && currentLesson.videoStatus !== 'Ready' ? (
            <StageMessage text={pendingVideoMessages[currentLesson.videoStatus]} />
          ) : canWatch && currentLesson ? (
            <Suspense fallback={<StageSpinner />}>
              {/* key: cada aula ganha um player novo (estado e hls.js começam do zero) */}
              <LessonPlayer key={currentLesson.id} src={lessonVideoUrl(course.id, currentLesson.moduleId, currentLesson.id)} />
            </Suspense>
          ) : (
            <CourseStage course={course} locked={!canWatch} />
          )}

          <Tabs value="overview" sx={{ px: { xs: 1, md: 2 }, borderBottom: 1, borderColor: 'divider' }}>
            <Tab value="overview" label="Visão geral" />
          </Tabs>

          <Stack spacing={2} sx={{ px: { xs: 2, md: 4 }, py: 4, maxWidth: 860 }}>
            {canWatch && currentLesson && (
              <Stack spacing={1} sx={{ pb: 2, mb: 1, borderBottom: 1, borderColor: 'divider' }}>
                <Typography variant="overline" color="text.secondary" sx={{ lineHeight: 1.5 }}>
                  Seção {modules?.find(m => m.id === currentLesson.moduleId)?.order} · Aula {currentLesson.order}
                </Typography>
                <Typography variant="h5" component="h2">{currentLesson.title}</Typography>
                {currentLesson.description && (
                  <Typography color="text.secondary" sx={{ lineHeight: 1.7, whiteSpace: 'pre-line' }}>
                    {currentLesson.description}
                  </Typography>
                )}
              </Stack>
            )}
            <Typography variant="h3" component="h1">{course.title}</Typography>
            {modules && (
              <Typography variant="body2" color="text.secondary">
                {modules.length} {modules.length === 1 ? 'módulo' : 'módulos'}
              </Typography>
            )}
            <Typography color="text.secondary" sx={{ lineHeight: 1.7, whiteSpace: 'pre-line' }}>
              {course.description || 'Sem descrição.'}
            </Typography>
          </Stack>
        </Box>

        {/* No desktop a coluna gruda abaixo da navbar e rola sozinha; no celular vai para baixo do palco */}
        <Box
          sx={{
            bgcolor: '#17181b',
            borderLeft: { md: 1 },
            borderTop: { xs: 1, md: 0 },
            borderColor: 'divider',
            position: { md: 'sticky' },
            top: { md: STICKY_TOP },
            maxHeight: { md: `calc(100vh - ${STICKY_TOP}px)` },
            overflowY: { md: 'auto' },
          }}
        >
          <CourseContent
            courseId={course.id}
            locked={!canWatch}
            lessons={canWatch ? lessons : undefined}
            currentLesson={currentLesson}
            onSelectLesson={selectLesson}
          />
        </Box>
      </Box>
    </Box>
  )
}

function PageSpinner() {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
      <CircularProgress />
    </Box>
  )
}

// Aula sem vídeo pronto: o palco explica em vez de abrir um player que daria erro.
const pendingVideoMessages = {
  None: 'O vídeo desta aula ainda não foi publicado.',
  Processing: 'O vídeo desta aula está sendo preparado. Volte em alguns minutos.',
  Failed: 'O vídeo desta aula está indisponível no momento.',
} as const

// Mesmo formato do palco (16:9, até a altura da tela) para a página não pular quando o player aparecer.
function StageBox({ children }: { children: ReactNode }) {
  return (
    <Box sx={{ bgcolor: '#000', display: 'flex', justifyContent: 'center' }}>
      <Box
        sx={{ width: '100%', aspectRatio: '16 / 9', maxWidth: 'calc((100vh - 150px) * 16 / 9)', display: 'grid', placeItems: 'center', px: 3 }}
      >
        {children}
      </Box>
    </Box>
  )
}

function StageSpinner() {
  return (
    <StageBox>
      <CircularProgress />
    </StageBox>
  )
}

function StageMessage({ text }: { text: string }) {
  return (
    <StageBox>
      <Typography sx={{ color: 'text.secondary', textAlign: 'center' }}>{text}</Typography>
    </StageBox>
  )
}

function CourseMessage({ text }: { text: string }) {
  return (
    <Stack spacing={2} sx={{ alignItems: 'center', py: 12, px: 2, textAlign: 'center' }}>
      <Typography variant="h4" component="h1">{text}</Typography>
      <Button component={Link} to="/courses" variant="outlined">Voltar ao catálogo</Button>
    </Stack>
  )
}
