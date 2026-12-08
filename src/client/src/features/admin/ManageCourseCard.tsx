import { useState, type ChangeEvent } from 'react'
import { Button, Card, CardActions, CardContent, Typography } from '@mui/material'
import { Link } from 'react-router'
import { getProblem } from '../../lib/problemDetails'
import type { Course } from '../../types/course'
import { validateCoverFile } from '../../utils/validateCoverFile'
import CourseCover from '../courses/CourseCover'
import { useSetCoursePhoto } from '../courses/useCourses'

type Props = {
  course: Course
  onEdit: (course: Course) => void
  onDelete: (course: Course) => void
}

// Card do catálogo + ações de admin. Cada card tem o próprio upload, então o "carregando"
// e o erro da capa aparecem só no curso certo.
export default function ManageCourseCard({ course, onEdit, onDelete }: Props) {
  const setPhoto = useSetCoursePhoto()
  const [fileError, setFileError] = useState<string | null>(null)

  // true enquanto a imagem é decodificada para conferir as dimensões (antes do upload começar).
  const [checking, setChecking] = useState(false)

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    // Limpa o input: sem isso, escolher o MESMO arquivo de novo (ex.: depois de um erro) não dispara onChange.
    e.target.value = ''
    if (!file) return

    // Some com o erro do envio anterior: senão ele continuaria na tela durante a nova tentativa.
    setPhoto.reset()
    setChecking(true)
    const error = await validateCoverFile(file)
    setChecking(false)

    setFileError(error)
    if (error) return

    setPhoto.mutate({ id: course.id, file })
  }

  // Erro da API no campo "file" (validator do back) tem prioridade sobre a mensagem genérica.
  const apiError = setPhoto.isError
    ? getProblem(setPhoto.error)?.errors?.file?.join(' ') ?? 'Não foi possível enviar a capa.'
    : null
  const coverError = fileError ?? apiError

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <CourseCover course={course} />
      <CardContent sx={{ flexGrow: 1 }}>
        <Typography variant="h6" component="h2" gutterBottom>
          {course.title}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {course.description || 'Sem descrição.'}
        </Typography>
        {coverError && (
          <Typography variant="body2" color="error" sx={{ mt: 1 }}>{coverError}</Typography>
        )}
      </CardContent>
      <CardActions sx={{ flexWrap: 'wrap', px: 2, pb: 2 }}>
        <Button size="small" component={Link} to={`/admin/courses/${course.id}/content`}>Conteúdo</Button>
        <Button size="small" onClick={() => onEdit(course)}>Editar</Button>
        {/* component="label": clicar no botão abre o seletor de arquivo do input escondido */}
        <Button size="small" component="label" loading={checking || setPhoto.isPending}>
          Trocar capa
          <input hidden type="file" accept="image/*" onChange={handleFile} />
        </Button>
        <Button size="small" color="error" onClick={() => onDelete(course)} sx={{ ml: 'auto' }}>
          Excluir
        </Button>
      </CardActions>
    </Card>
  )
}
