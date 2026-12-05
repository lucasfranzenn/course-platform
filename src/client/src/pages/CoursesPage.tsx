import { Box, Button, Container, Stack, Typography } from '@mui/material'
import { Link, useSearchParams } from 'react-router'
import CourseCard from '../features/courses/CourseCard'
import { matchesSearch } from '../features/courses/matchesSearch'
import { useCourses } from '../features/courses/useCourses'

export default function CoursesPage() {
  const { data: courses = [] } = useCourses()
  // Termo vindo da busca da navbar (/courses?search=...). Vazio = catálogo completo.
  const search = useSearchParams()[0].get('search')?.trim() ?? ''
  const visibleCourses = search ? courses.filter(course => matchesSearch(course.title, search)) : courses

  // TODO : tratar os estados da query antes de mostrar a lista.
  // O useCourses() também devolve isPending e isError.
  //  - carregando: o que aparece enquanto a API não responde? (CircularProgress? Skeleton?)
  //  - erro: API fora do ar / 500. Mensagem? Botão de tentar de novo (refetch)?
  //  - lista vazia: nenhum curso cadastrado ainda.

  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      <Stack spacing={4}>
        <Box>
          <Typography variant="h3" component="h1">Catálogo de cursos</Typography>
          <Typography color="text.secondary" sx={{ mt: 1 }}>
            {search ? `Resultados para "${search}"` : 'Aprenda Valorant com quem já ganhou.'}
          </Typography>
          {search && (
            <Button component={Link} to="/courses" size="small" sx={{ mt: 1, px: 0 }}>
              Limpar busca
            </Button>
          )}
        </Box>

        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
          {visibleCourses.map(course => (
            <CourseCard key={course.id} course={course} />
          ))}
        </Box>
      </Stack>
    </Container>
  )
}
