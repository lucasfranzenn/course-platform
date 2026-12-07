import { Box, Container, Typography } from '@mui/material'
import { motion } from 'motion/react'

const topics = [
  { title: 'Fundamentos', text: 'Movimentação, posicionamento de mira e economia: a base que todo elo alto domina.' },
  { title: 'Mapas', text: 'Rotações, pontos de controle e como jogar cada lado de cada mapa do pool.' },
  { title: 'Agentes', text: 'A função de cada classe, quando usar cada utilitária e como montar uma composição.' },
  { title: 'Rotina de treino', text: 'Um plano de treino que cabe no seu dia, para evoluir sem jogar 10 horas por dia.' },
]

type Topic = (typeof topics)[number]

// Altura de onde cada degrau cai.
const dropFrom = -140

/**
 * Um degrau que cai no lugar quando chega na tela (uma vez só).
 * A queda acelera (easeIn, como a gravidade), bate no chão e dá um quique curto antes de assentar:
 * é o quique que faz ler como "caiu" e não como "apareceu".
 * Cada tópico tem o próprio gatilho, então conforme a pessoa rola eles caem um por um.
 * Com "reduzir movimento" no sistema, o MotionConfig da HomePage tira o deslocamento e deixa só o fade.
 */
function FallingTopic({ topic, index }: { topic: Topic; index: number }) {
  return (
    <Box
      component={motion.li}
      initial={{ opacity: 0, y: dropFrom }}
      whileInView={{ opacity: 1, y: [dropFrom, 0, -12, 0] }}
      // -20% embaixo: o degrau só cai quando já subiu um pouco na tela, e não colado na borda de baixo.
      viewport={{ once: true, margin: '0px 0px -20% 0px' }}
      transition={{
        // Desce acelerando (55% do tempo), sobe 12px desacelerando, cai de novo e assenta.
        y: { duration: 0.8, times: [0, 0.55, 0.78, 1], ease: ['easeIn', 'easeOut', 'easeIn'] },
        // Fica visível logo no começo da queda, senão o movimento acontece "no escuro".
        opacity: { duration: 0.15 },
      }}
      sx={{
        ml: { xs: `${index * 4}%`, md: `${index * 11}%` },
        position: 'relative',
        // O contorno do degrau, desenhado com pseudo-elementos (border não faz degradê por lado):
        // ::before é o piso, uma linha cheia e grossa em tinta; ::after é o espelho, que desce mais fino
        // e some no fim do tópico, para cada degrau "apoiar" no seguinte em vez de fechar uma caixa.
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: { xs: 3, md: 4 },
          bgcolor: 'text.primary',
        },
        '&::after': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          bottom: 0,
          width: 2,
          background: theme => `linear-gradient(${theme.palette.text.primary} 35%, transparent)`,
        },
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
        sx={{ fontSize: { xs: '1.75rem', md: '2.6rem' }, lineHeight: 1, letterSpacing: '0.01em', fontWeight: 700 }}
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
  )
}

export default function LearnSection() {
  return (
    // scrollMarginTop: o título não fica escondido atrás da navbar fixa ao clicar em "Ver o currículo"
    <Box component="section" id="curriculo" sx={{ pt: { xs: 10, md: 14 }, pb: { xs: 6, md: 8 }, scrollMarginTop: 72 }}>
      <Container maxWidth="lg">
        <Typography
          variant="h2"
          sx={{ fontSize: { xs: '2.6rem', md: '4.2rem' }, lineHeight: 0.95, letterSpacing: '0.005em', fontWeight: 700, maxWidth: '12ch' }}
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
            <FallingTopic key={topic.title} topic={topic} index={index} />
          ))}
        </Box>
      </Container>
    </Box>
  )
}
