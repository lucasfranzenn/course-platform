import { Box, type SxProps, type Theme } from '@mui/material'
import placeholderCover from '../../assets/course-placeholder.jpg'
import type { Course } from '../../types/course'
import { cloudinaryThumbnail } from '../../utils/cloudinaryThumbnail'

// As capas são enviadas em 370x130. A proporção fixa reserva o espaço antes da imagem
// carregar, então o card não "pula" quando ela chega.
const BANNER_ASPECT_RATIO = '370 / 130'
const THUMB_SIZE = 30

type Props = {
  course: Pick<Course, 'title' | 'photoUrl'>
  // banner: capa inteira no topo do card. thumb: quadrado de 30px no menu da busca.
  variant?: 'banner' | 'thumb'
  // Imagem só decorativa (ex.: ao lado do título na busca): o leitor de tela não repete o nome.
  decorative?: boolean
}

const variantSx: Record<NonNullable<Props['variant']>, SxProps<Theme>> = {
  banner: { width: '100%', aspectRatio: BANNER_ASPECT_RATIO },
  thumb: { width: THUMB_SIZE, height: THUMB_SIZE, borderRadius: 1 },
}

export default function CourseCover({ course, variant = 'banner', decorative = false }: Props) {
  // Curso sem capa usa a imagem padrão do projeto (vem do bundle do Vite, não do Cloudinary).
  const src = !course.photoUrl
    ? placeholderCover
    : variant === 'thumb'
      ? cloudinaryThumbnail(course.photoUrl, THUMB_SIZE)
      : course.photoUrl

  return (
    <Box
      component="img"
      src={src}
      alt={decorative ? '' : `Capa do curso ${course.title}`}
      loading="lazy"
      sx={[{ display: 'block', flexShrink: 0, objectFit: 'cover' }, variantSx[variant]] as SxProps<Theme>}
    />
  )
}
