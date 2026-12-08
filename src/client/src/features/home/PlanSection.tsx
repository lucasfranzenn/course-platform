import { Box, Button, Typography } from '@mui/material'
import { motion } from 'motion/react'
import { Link } from 'react-router'
import { btn, cwx, fonts, hairline, nk, radius, sectionPad, type } from '../../styles/nunaki'
import PlanSummary from '../payments/PlanSummary'
import { ranks } from './ranks'

export default function PlanSection() {
  return (
    <Box component="section" id="plano" sx={{ bgcolor: nk.ice, px: sectionPad, py: cwx(6, 64), scrollMarginTop: 85 }}>
      <Box
        sx={{
          display: 'grid',
          gap: cwx(2.6, 32),
          // Mesma proporção do bloco de avaliações da Nunaki: card estreito à esquerda, conteúdo à direita.
          gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 0.8fr) minmax(0, 1.6fr)' },
          alignItems: 'center',
        }}
      >
        {/* O card do plano (compartilhado com o checkout) entra subindo quando chega na tela. */}
        <Box
          component={motion.div}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '0px 0px -15% 0px' }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <PlanSummary>
            {/* /checkout: cria a conta ou entra e, na mesma página, paga. */}
            <Button component={Link} to="/checkout" fullWidth sx={{ ...btn.primary, mt: cwx(1.2, 16) }}>
              Criar conta e assinar
            </Button>
          </PlanSummary>
        </Box>

        <Box>
          {/* Título com o começo em vermelho, como o "+20 pedidos entregues." da Nunaki */}
          <Typography component="h2" sx={{ ...type.sh, fontFamily: fonts.sans, color: nk.ink, m: 0 }}>
            <Box component="span" sx={{ color: nk.red }}>
              Uma assinatura.
            </Box>{' '}
            Todos os cursos.
          </Typography>
          <Typography sx={{ ...type.body, color: nk.ink60, mt: cwx(1, 12), maxWidth: '52ch' }}>
            Não existe curso avulso nem plano com menos coisa. Assinou, liberou tudo, inclusive o que for lançado
            depois. Do Ferro ao Radiante, o preço é o mesmo.
          </Typography>

          {/* Os elos como a fileira de cards "quem recebe, posta" da Nunaki: miniaturas brancas com hairline.
              Mostra que todo elo, do Ferro ao Radiante, entra no mesmo plano. */}
          <Box
            aria-hidden
            sx={{
              mt: cwx(2.2, 24),
              display: 'grid',
              gridTemplateColumns: { xs: 'repeat(3, 1fr)', sm: 'repeat(5, 1fr)', md: 'repeat(9, 1fr)' },
              gap: cwx(0.6, 8),
            }}
          >
            {ranks.map((rank, i) => (
              <Box
                key={rank.name}
                sx={{
                  bgcolor: nk.white,
                  boxShadow: hairline,
                  borderRadius: radius.thumb,
                  aspectRatio: { xs: '1', md: '9 / 16' },
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  p: cwx(0.6, 8),
                }}
              >
                <Typography sx={{ ...type.eyebrow, fontSize: 9, color: nk.ink60, alignSelf: 'flex-start' }}>
                  {String(i + 1).padStart(2, '0')}
                </Typography>
                <Box component="img" src={rank.icon} alt="" width={256} height={256} sx={{ width: '78%', height: 'auto' }} />
                <Typography sx={{ fontSize: cwx(0.72, 10), fontWeight: 600, color: nk.ink }}>{rank.name}</Typography>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>
    </Box>
  )
}
