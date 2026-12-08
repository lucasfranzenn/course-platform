import { Box, Typography } from '@mui/material'
import { motion } from 'motion/react'
import { badge, cwx, easeNk, fonts, nk, radius, sectionPad, type } from '../../styles/nunaki'
import { ranks } from './ranks'

// Cada frente leva um elo como "foto do produto": juntos, os quatro cards sobem do Ferro ao Radiante.
const topics = [
  { title: 'Fundamentos', text: 'Movimentação, posicionamento de mira e economia: a base que todo elo alto domina.', rank: ranks[0] },
  { title: 'Mapas', text: 'Rotações, pontos de controle e como jogar cada lado de cada mapa do pool.', rank: ranks[3] },
  { title: 'Agentes', text: 'A função de cada classe, quando usar cada utilitária e como montar uma composição.', rank: ranks[5] },
  { title: 'Rotina de treino', text: 'Um plano de treino que cabe no seu dia, para evoluir sem jogar 10 horas por dia.', rank: ranks[8] },
]

type Topic = (typeof topics)[number]

// Quanto cada card fica abaixo do seguinte: é o "espelho" do degrau. Só no desktop (no celular é uma coluna).
const RISE = 3 // cwx

/**
 * Card de produto da Nunaki (.evc): fundo #f4f5f7, raio 12.96px, sem sombra, imagem em object-fit contain
 * que dá zoom e gira 1.5° no hover. Aqui a "imagem" é o ícone do elo daquela frente.
 * Entra caindo no lugar quando chega na tela (uma vez só), um degrau por vez.
 */
function TopicCard({ topic, index }: { topic: Topic; index: number }) {
  return (
    <Box
      component={motion.li}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -15% 0px' }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: index * 0.12 }}
      sx={{
        listStyle: 'none',
        // A escada: o primeiro card fica mais baixo, o último no topo.
        mt: { md: cwx((topics.length - 1 - index) * RISE) },
        bgcolor: nk.card,
        borderRadius: radius.card,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        gap: cwx(0.42, 6),
        pt: cwx(1.2, 16),
        px: cwx(1.32, 16),
        pb: cwx(1.5, 20),
        '&:hover img': { transform: 'scale(1.24) rotate(-1.5deg)' },
      }}
    >
      <Box sx={{ height: cwx(13, 150), display: 'grid', placeItems: 'center', mb: cwx(0.8, 8) }}>
        <Box
          component="img"
          src={topic.rank.icon}
          alt=""
          width={256}
          height={256}
          sx={{
            // Altura explícita (e não %): dentro do grid, % da altura não resolvia no celular e o ícone vazava.
            height: cwx(8, 92),
            width: 'auto',
            objectFit: 'contain',
            transition: `transform .6s ${easeNk}`,
          }}
        />
      </Box>

      <Typography sx={{ ...type.eyebrow, fontSize: cwx(0.66, 10), color: nk.ink60 }}>
        Frente {String(index + 1).padStart(2, '0')} · {topic.rank.name}
      </Typography>
      <Typography component="h3" sx={{ ...type.cardTitle, fontFamily: fonts.sans, color: nk.ink, m: 0 }}>
        {topic.title}
      </Typography>
      <Typography sx={{ fontSize: cwx(0.96, 14), lineHeight: 1.4, color: nk.ink60, mb: cwx(0.36, 5) }}>
        {topic.text}
      </Typography>
      <Box sx={{ mt: 'auto', pt: 1 }}>
        <Box component="span" sx={badge}>
          Incluso no plano
        </Box>
      </Box>
    </Box>
  )
}

export default function LearnSection() {
  return (
    // scrollMarginTop: o título não fica escondido atrás do header fixo ao clicar em "Ver o currículo"
    <Box component="section" id="curriculo" sx={{ bgcolor: nk.white, px: sectionPad, py: cwx(6, 64), scrollMarginTop: 85 }}>
      {/* Cabeçalho centralizado, como o "Soltou a tecla, o boneco parou." da Nunaki */}
      <Box sx={{ textAlign: 'center', maxWidth: 640, mx: 'auto', mb: cwx(4, 40) }}>
        <Typography sx={{ ...type.eyebrow, color: nk.ink60, mb: cwx(1, 12) }}>Currículo · 4 frentes</Typography>
        <Typography component="h2" sx={{ ...type.h3, fontFamily: fonts.sans, color: nk.ink, m: 0 }}>
          Do fundamento à rotina.
        </Typography>
        <Typography sx={{ ...type.body, color: nk.ink60, mt: cwx(1.2, 14) }}>
          Quatro frentes de conteúdo, uma por degrau, todas liberadas na assinatura. Você começa pela base e
          termina com um plano de treino que dá para repetir.
        </Typography>
        <Box
          component="a"
          href="#plano"
          sx={{
            display: 'inline-block',
            mt: cwx(1.2, 14),
            color: nk.ink,
            fontSize: cwx(1.02, 14),
            fontWeight: 560,
            textDecoration: 'underline',
            textUnderlineOffset: '4px',
          }}
        >
          Quanto custa? Veja o plano →
        </Box>
      </Box>

      <Box
        component="ol"
        sx={{
          m: 0,
          p: 0,
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
          gap: cwx(0.9, 12),
          alignItems: 'start',
        }}
      >
        {topics.map((topic, index) => (
          <TopicCard key={topic.title} topic={topic} index={index} />
        ))}
      </Box>
    </Box>
  )
}
