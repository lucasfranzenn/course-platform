import { Box, Button, Typography } from '@mui/material'
import { Link } from 'react-router'
import placeholderCover from '../../assets/course-placeholder.jpg'
import { chamfer } from '../../styles/surfaces'
import type { Course } from '../../types/course'
import CourseCover from './CourseCover'

// Altura ocupada acima do palco (navbar + barra do título). O palco nunca passa da altura da tela.
const CHROME_HEIGHT = 150

type Props = {
  course: Course
  // Sem assinatura (visitante ou usuário sem a role Student): o palco vira o convite para assinar.
  locked: boolean
}

// Área do player (onde o vídeo da aula vai tocar). Enquanto não há aulas, mostra a capa do curso.
export default function CourseStage({ course, locked }: Props) {
  return (
    <Box sx={{ bgcolor: '#0b0c0e', display: 'flex', justifyContent: 'center', overflow: 'hidden' }}>
      <Box
        sx={{
          position: 'relative',
          width: '100%',
          aspectRatio: '16 / 9',
          // Largura máxima calculada a partir da altura da tela: assim o 16:9 se mantém
          // e o palco cabe inteiro sem rolar, em vez de ficar achatado ou cortado.
          maxWidth: `calc((100vh - ${CHROME_HEIGHT}px) * 16 / 9)`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 3,
          px: 3,
        }}
      >
        {/* A própria capa, desfocada e escura, preenche o fundo: o palco fica com a cor do curso */}
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `url(${course.photoUrl ?? placeholderCover})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            filter: 'blur(48px) brightness(0.35) saturate(1.2)',
            transform: 'scale(1.2)', // o blur clareia as bordas; ampliando, elas ficam fora do quadro
          }}
        />

        <Box sx={{ position: 'relative', width: 'min(72%, 560px)', boxShadow: '0 30px 60px -20px rgba(0, 0, 0, 0.8)' }}>
          <CourseCover course={course} />
        </Box>

        {locked ? (
          <Box sx={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
            <Typography sx={{ color: 'text.secondary', textAlign: 'center' }}>
              Uma assinatura libera este e todos os outros cursos.
            </Typography>
            {/* CTA principal da página: leva o chanfro, como os botões de assinar da home.
                O checkout já resolve quem não tem conta (cria ou entra lá mesmo, depois paga). */}
            <Button
              component={Link}
              to="/checkout"
              variant="contained"
              size="large"
              sx={{ ...chamfer(12), px: 3.5, py: 1.75, fontSize: '1.02rem' }}
            >
              Assine para assistir
            </Button>
          </Box>
        ) : (
          <Typography sx={{ position: 'relative', color: 'text.secondary', textAlign: 'center' }}>
            As aulas deste curso ainda não foram publicadas.
          </Typography>
        )}
      </Box>
    </Box>
  )
}
