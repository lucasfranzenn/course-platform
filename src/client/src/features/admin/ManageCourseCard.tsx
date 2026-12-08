import { useState, type ChangeEvent } from 'react'
import { Box, Button, Typography } from '@mui/material'
import { Link } from 'react-router'
import { getProblem } from '../../lib/problemDetails'
import { cwx, fonts, nk, radius, type } from '../../styles/nunaki'
import type { Course } from '../../types/course'
import { validateCoverFile } from '../../utils/validateCoverFile'
import CourseCover from '../courses/CourseCover'
import { useSetCoursePhoto } from '../courses/useCourses'

type Props = {
  course: Course
  /** Posição na lista (1, 2, 3...): vira o rótulo mono "Curso 01", como no catálogo. */
  position: number
  onEdit: (course: Course) => void
  onDelete: (course: Course) => void
}

// Card do catálogo + ações de admin. Cada card tem o próprio upload, então o "carregando"
// e o erro da capa aparecem só no curso certo.
export default function ManageCourseCard({ course, position, onEdit, onDelete }: Props) {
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
    // Card de produto da Nunaki (#f4f5f7, raio 12.96), igual ao do catálogo, com as ações de admin embaixo.
    <Box
      component="article"
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: cwx(0.42, 6),
        bgcolor: nk.card,
        borderRadius: radius.card,
        overflow: 'hidden',
        p: cwx(1.2, 14),
        pb: cwx(1.3, 16),
      }}
    >
      <Box sx={{ borderRadius: radius.thumb, overflow: 'hidden', mb: cwx(0.8, 8) }}>
        <CourseCover course={course} />
      </Box>
      <Typography sx={{ ...type.eyebrow, fontSize: cwx(0.66, 10), color: nk.ink60 }}>
        Curso {String(position).padStart(2, '0')} · id {course.id}
      </Typography>
      <Typography component="h2" sx={{ ...type.cardTitle, fontFamily: fonts.sans, color: nk.ink, m: 0 }}>
        {course.title}
      </Typography>
      <Typography sx={{ fontSize: cwx(0.96, 14), lineHeight: 1.4, color: nk.ink60, flexGrow: 1 }}>
        {course.description || 'Sem descrição.'}
      </Typography>
      {coverError && (
        <Typography variant="body2" color="error">
          {coverError}
        </Typography>
      )}

      {/* Ações: o principal (montar o conteúdo) em pill preenchida; o resto em contorno; excluir à direita, em texto. */}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 0.75, pt: cwx(1, 12), mt: 0.5, borderTop: `1px solid ${nk.ink8}` }}>
        <Button size="small" variant="contained" color="secondary" component={Link} to={`/admin/courses/${course.id}/content`}>
          Conteúdo
        </Button>
        <Button size="small" variant="outlined" onClick={() => onEdit(course)}>
          Editar
        </Button>
        {/* component="label": clicar no botão abre o seletor de arquivo do input escondido */}
        <Button size="small" variant="outlined" component="label" loading={checking || setPhoto.isPending}>
          Trocar capa
          <input hidden type="file" accept="image/*" onChange={handleFile} />
        </Button>
        <Button size="small" color="error" onClick={() => onDelete(course)} sx={{ ml: 'auto' }}>
          Excluir
        </Button>
      </Box>
    </Box>
  )
}
