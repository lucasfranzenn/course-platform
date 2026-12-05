import { Card, CardContent, Typography } from '@mui/material'
import type { Course } from '../../types/course'

type Props = {
  course: Course
}

export default function CourseCard({ course }: Props) {
  return (
    <Card sx={{ height: '100%' }}>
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
