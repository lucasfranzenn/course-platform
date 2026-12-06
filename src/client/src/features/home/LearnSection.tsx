import { Box, Container, Typography } from '@mui/material'
import { motion } from 'motion/react'
import { settle } from '../../styles/motion'

const topics = [
  { title: 'Fundamentos', text: 'Movimentação, posicionamento de mira e economia: a base que todo elo alto domina.' },
  { title: 'Mapas', text: 'Rotações, pontos de controle e como jogar cada lado de cada mapa do pool.' },
  { title: 'Agentes', text: 'A função de cada classe, quando usar cada utilitária e como montar uma composição.' },
  { title: 'Rotina de treino', text: 'Um plano de treino que cabe no seu dia, para evoluir sem jogar 10 horas por dia.' },
]

const stepLine = 'rgba(244, 241, 237, 0.16)'

export default function LearnSection() {
  return (
    // scrollMarginTop: o título não fica escondido atrás da navbar fixa ao clicar em "Ver o currículo"
    <Box component="section" id="curriculo" sx={{ pt: { xs: 10, md: 14 }, pb: { xs: 6, md: 8 }, scrollMarginTop: 72 }}>
      <Container maxWidth="lg">
        <Typography
          variant="h2"
          sx={{ fontSize: { xs: '2.6rem', md: '4.2rem' }, lineHeight: 0.95, letterSpacing: '-0.04em', fontWeight: 600, maxWidth: '12ch' }}
        >
          Do fundamento à rotina.
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 2.5, mb: { xs: 6, md: 9 }, fontSize: '1.1rem', maxWidth: '40ch' }}>
          Quatro frentes de conteúdo, todas liberadas na assinatura.
        </Typography>

        {/* Os tópicos também formam uma escada: cada linha começa mais à direita que a anterior,
            e as bordas de cima + esquerda desenham o degrau. Mesmo motivo do hero, outra escala. */}
        <Box component="ol" sx={{ listStyle: 'none', m: 0, p: 0 }}>
          {topics.map((topic, index) => (
            <Box
              component={motion.li}
              key={topic.title}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              // Cada degrau entra quando chega na tela, uma vez só. Spring sem quique: é conteúdo, não brinquedo.
              viewport={{ once: true, margin: '0px 0px -12% 0px' }}
              transition={settle}
              sx={{
                ml: { xs: `${index * 4}%`, md: `${index * 11}%` },
                borderTop: `1px solid ${stepLine}`,
                borderLeft: `1px solid ${stepLine}`,
                pl: { xs: 2.5, md: 4 },
                pt: { xs: 3, md: 4 },
                pb: { xs: 4, md: 5 },
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 0.9fr) minmax(0, 1fr)' },
                columnGap: 5,
                rowGap: 1.5,
                alignItems: 'baseline',
              }}
            >
              <Typography
                variant="h3"
                component="h3"
                sx={{ fontSize: { xs: '1.75rem', md: '2.6rem' }, lineHeight: 1, letterSpacing: '-0.035em', fontWeight: 600 }}
              >
                <Box component="span" sx={{ color: 'text.secondary', fontWeight: 400, mr: 1.5, fontSize: '0.55em', verticalAlign: '0.35em' }}>
                  {index + 1}
                </Box>
                {topic.title}
              </Typography>
              <Typography color="text.secondary" sx={{ lineHeight: 1.65, maxWidth: '44ch' }}>
                {topic.text}
              </Typography>
            </Box>
          ))}
        </Box>
      </Container>
    </Box>
  )
}
