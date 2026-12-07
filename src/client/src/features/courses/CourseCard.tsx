import { Card, CardActionArea, CardContent, Typography } from '@mui/material'
import { Link } from 'react-router'
import type { Course } from '../../types/course'
import CourseCover from './CourseCover'

type Props = {
  course: Course
}

export default function CourseCard({ course }: Props) {
  return (
    // overflow hidden: a capa respeita os cantos arredondados do card.
    <Card sx={{ height: '100%', overflow: 'hidden' }}>
      {/* O card inteiro é o link: clicar em qualquer parte abre a página do curso */}
      <CardActionArea
        component={Link}
        to={`/courses/${course.id}`}
        sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch', justifyContent: 'flex-start' }}
      >
        <CourseCover course={course} />
        <CardContent>
          <Typography variant="h6" component="h2" gutterBottom>
            {course.title}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {course.description || 'Sem descrição.'}
          </Typography>
        </CardContent>
      </CardActionArea>
    </Card>
  )
}
