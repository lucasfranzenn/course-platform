import { Box, Container, Stack, Typography } from '@mui/material'
import CourseCard from '../features/courses/CourseCard'
import { useCourses } from '../features/courses/useCourses'

export default function CoursesPage() {
  const { data: courses = [] } = useCourses()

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
            Aprenda Valorant com quem já ganhou.
          </Typography>
        </Box>

        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
          {courses.map(course => (
            <CourseCard key={course.id} course={course} />
          ))}
        </Box>
      </Stack>
    </Container>
  )
}
