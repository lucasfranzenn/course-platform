import { Box, Skeleton, Typography } from '@mui/material'
import { Link } from 'react-router'
import { badge, cwx, easeNk, fonts, nk, radius, type } from '../../styles/nunaki'
import type { Course } from '../../types/course'
import CourseCover from './CourseCover'

type Props = {
  course: Course
  /** Posição no catálogo (1, 2, 3...): vira o rótulo mono "Curso 01". */
  position: number
}

/**
 * Card de produto da Nunaki (.evc): fundo #f4f5f7, raio 12.96, sem sombra; a capa dá zoom no hover.
 * O card inteiro é o link para a página do curso.
 */
export default function CourseCard({ course, position }: Props) {
  return (
    <Box
      component={Link}
      to={`/courses/${course.id}`}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: cwx(0.42, 6),
        height: '100%',
        bgcolor: nk.card,
        borderRadius: radius.card,
        overflow: 'hidden',
        p: cwx(1.2, 14),
        pb: cwx(1.5, 18),
        color: 'inherit',
        textDecoration: 'none',
        transition: `transform .3s ${easeNk}`,
        '@media (hover: hover)': {
          '&:hover': { transform: 'translateY(-3px)' },
          '&:hover img': { transform: 'scale(1.05)' },
        },
        '&:focus-visible': { outline: `2px solid ${nk.blue}`, outlineOffset: 2 },
      }}
    >
      {/* Capa com raio de thumbnail (10.368) dentro do card, cortando o zoom */}
      <Box sx={{ borderRadius: radius.thumb, overflow: 'hidden', mb: cwx(0.8, 8), '& img': { transition: `transform .6s ${easeNk}` } }}>
        <CourseCover course={course} />
      </Box>

      <Typography sx={{ ...type.eyebrow, fontSize: cwx(0.66, 10), color: nk.ink60 }}>
        Curso {String(position).padStart(2, '0')}
      </Typography>
      <Typography component="h2" sx={{ ...type.cardTitle, fontFamily: fonts.sans, color: nk.ink, m: 0 }}>
        {course.title}
      </Typography>
      <Typography
        sx={{
          fontSize: cwx(0.96, 14),
          lineHeight: 1.4,
          color: nk.ink60,
          // Até 3 linhas: os cards da mesma fileira ficam com a mesma altura de texto.
          display: '-webkit-box',
          WebkitLineClamp: 3,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}
      >
        {course.description || 'Sem descrição.'}
      </Typography>

      <Box sx={{ mt: 'auto', pt: cwx(1, 12), display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
        <Box component="span" sx={badge}>
          Incluso no plano
        </Box>
        <Typography component="span" sx={{ fontSize: 13, fontWeight: 600, color: nk.ink }}>
          Ver curso →
        </Typography>
      </Box>
    </Box>
  )
}

/**
 * O mesmo card, vazio, enquanto o catálogo carrega: capa 370x130, rótulo, título, texto e o selo.
 * Mesma forma do card real, então a grade não pula quando os cursos chegam.
 */
export function CourseCardSkeleton() {
  return (
    <Box aria-hidden sx={{ bgcolor: nk.card, borderRadius: radius.card, p: cwx(1.2, 14), pb: cwx(1.5, 18) }}>
      <Skeleton variant="rectangular" sx={{ aspectRatio: '370 / 130', height: 'auto', borderRadius: radius.thumb, mb: cwx(0.8, 8) }} />
      <Skeleton width="22%" height={14} />
      <Skeleton width="70%" height={30} />
      <Skeleton width="95%" />
      <Skeleton width="80%" />
      <Skeleton variant="rounded" width={120} height={24} sx={{ mt: cwx(1, 12), borderRadius: '99px' }} />
    </Box>
  )
}
