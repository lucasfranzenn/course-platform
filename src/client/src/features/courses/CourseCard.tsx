import { Card, CardContent, Typography } from '@mui/material'
import type { Course } from '../../types/course'
import CourseCover from './CourseCover'

type Props = {
  course: Course
}

export default function CourseCard({ course }: Props) {
  return (
    // overflow hidden: a capa respeita os cantos arredondados do card.
    <Card sx={{ height: '100%', overflow: 'hidden' }}>
      <CourseCover course={course} />
      <CardContent>
        <Typography variant="h6" component="h2" gutterBottom>
          {course.title}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {course.description || 'Sem descrição.'}
        </Typography>
      </CardContent>
    </Card>
  )
}
