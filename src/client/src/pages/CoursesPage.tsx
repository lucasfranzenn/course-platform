import { Box, Button, Chip, Typography } from '@mui/material'
import { Link, useSearchParams } from 'react-router'
import PageHeader from '../components/layout/PageHeader'
import { isAdmin, isStudent } from '../features/account/roles'
import { useCurrentUser } from '../features/account/useAccount'
import { EmptyState, ErrorBand } from '../components/layout/States'
import CourseCard, { CourseCardSkeleton } from '../features/courses/CourseCard'
import { matchesSearch } from '../features/courses/matchesSearch'
import { useCourses } from '../features/courses/useCourses'
import { plan } from '../features/home/plan'
import { cwx, fonts, nk, pagePad, radius } from '../styles/nunaki'
import { formatCurrency } from '../utils/formatCurrency'

/** Faixa escura arredondada (o "Não achou a marca?" da Nunaki): o convite para assinar, só para quem ainda não assina. */
function SubscribeBand() {
  const priceText = plan.monthlyPrice === null ? '' : ` por ${formatCurrency(plan.monthlyPrice)}/mês`
  return (
    <Box
      sx={{
        mb: cwx(2.4, 28),
        bgcolor: nk.ink,
        borderRadius: radius.card,
        px: cwx(1.8, 20),
        py: cwx(1.3, 16),
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 2,
      }}
    >
      <Typography sx={{ fontFamily: fonts.sans, fontWeight: 650, fontSize: cwx(1.3, 17), letterSpacing: '-0.02em', color: nk.white }}>
        Uma assinatura, todos os cursos.
      </Typography>
      <Typography sx={{ fontSize: cwx(0.95, 13), color: nk.onDark72, flex: 1, minWidth: 200 }}>
        Você pode ver o catálogo e os módulos à vontade. Para assistir, assine{priceText}.
      </Typography>
      <Button component={Link} to="/checkout" variant="contained">
        Assinar →
      </Button>
    </Box>
  )
}

// Grade do catálogo: 1 coluna no celular, até 4 em telas largas.
const grid = {
  display: 'grid',
  gap: cwx(0.9, 12),
  gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)', xl: 'repeat(4, 1fr)' },
}

export default function CoursesPage() {
  const { data: courses = [], isPending, isError, refetch } = useCourses()
  const { data: user } = useCurrentUser()
  // Termo vindo da busca da navbar (/courses?search=...). Vazio = catálogo completo.
  const search = useSearchParams()[0].get('search')?.trim() ?? ''
  const visibleCourses = search ? courses.filter(course => matchesSearch(course.title, search)) : courses
  const canWatch = isAdmin(user) || isStudent(user)

  const countText = `${courses.length} ${courses.length === 1 ? 'curso' : 'cursos'}`

  return (
    <Box sx={pagePad}>
      <PageHeader
        eyebrow={search ? 'Busca' : isPending || isError ? 'Catálogo' : `Catálogo · ${countText}`}
        title={search ? `Resultados para “${search}”.` : 'Escolha por onde subir.'}
        subtitle={search ? undefined : 'Aprenda Valorant com quem já ganhou. Todos os cursos entram na mesma assinatura.'}
        // Busca ativa: chip para limpar, como o chip de filtro ativo da Nunaki (azul).
        action={search ? <Chip component={Link} to="/courses" clickable label="Limpar busca ×" color="secondary" /> : undefined}
      />

      {!canWatch && <SubscribeBand />}

      {/* Estados da lista, na ordem em que podem acontecer */}
      {isPending ? (
        // Carregando: a grade com cards vazios no formato dos reais (3 = uma fileira no desktop).
        <Box sx={grid} aria-busy="true" aria-label="Carregando cursos">
          {[0, 1, 2].map(i => (
            <CourseCardSkeleton key={i} />
          ))}
        </Box>
      ) : isError ? (
        // API fora do ar / 500: explica e deixa tentar de novo sem recarregar a página.
        <ErrorBand message="Não foi possível carregar os cursos agora." onRetry={() => refetch()} />
      ) : courses.length === 0 ? (
        <EmptyState
          eyebrow="Catálogo vazio"
          title="Nenhum curso publicado ainda."
          text="Os primeiros cursos estão sendo gravados. Volte em breve."
        />
      ) : visibleCourses.length === 0 ? (
        // Tem cursos, mas a busca não achou nenhum.
        <EmptyState
          eyebrow="Busca"
          title={`Nenhum curso com “${search}”.`}
          text="Confira a grafia ou veja o catálogo completo."
          action={
            <Button component={Link} to="/courses" variant="outlined">
              Ver todos os cursos
            </Button>
          }
        />
      ) : (
        <Box sx={grid}>
          {visibleCourses.map((course, index) => (
            <CourseCard key={course.id} course={course} position={index + 1} />
          ))}
        </Box>
      )}
    </Box>
  )
}
