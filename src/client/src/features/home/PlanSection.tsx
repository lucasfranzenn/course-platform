import { Box, Button, Typography } from '@mui/material'
import { motion } from 'motion/react'
import { Link } from 'react-router'
import { config } from '../../lib/config'
import { btn, cwx, dmCardShadow, dmGradient, fonts, hairline, nk, radius, sectionPad, type } from '../../styles/nunaki'
import { plan } from './plan'
import { ranks } from './ranks'

// "R$ 199,00" → "199" grande, com "R$" e ",00" pequenos, como o número de destaque da Nunaki ("5,0").
function splitPrice(value: number) {
  const [whole, cents] = value.toFixed(2).split('.')
  return { whole: Number(whole).toLocaleString('pt-BR'), cents: `,${cents}` }
}

export default function PlanSection() {
  const price = plan.monthlyPrice === null ? null : splitPrice(plan.monthlyPrice)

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
        {/* Card do plano. Base Nunaki (branco, raio 12.96, hairline) + duas peças do Doctor Mouse:
            o selo de canto com o gradiente azul e a sombra de card de produto. */}
        <Box
          component={motion.div}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '0px 0px -15% 0px' }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          sx={{
            position: 'relative',
            bgcolor: nk.white,
            borderRadius: radius.card,
            boxShadow: `${hairline}, ${dmCardShadow}`,
            overflow: 'hidden',
            p: cwx(1.5, 20),
            pt: cwx(1.8, 24),
          }}
        >
          {/* Selo do Doctor Mouse (.label-accent): canto superior direito, raio só embaixo à esquerda. */}
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              right: 0,
              background: dmGradient,
              color: nk.white,
              fontFamily: fonts.mono,
              fontSize: 11,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              px: '20px',
              py: '10px',
              borderRadius: '0 0 0 10px',
            }}
          >
            Plano único
          </Box>

          <Typography sx={{ ...type.eyebrow, color: nk.red }}>{config.appName} · mensal</Typography>

          <Box sx={{ mt: cwx(1.8, 20), mb: cwx(1.2, 16) }}>
            {price === null ? (
              <Typography component="p" sx={{ ...type.h3, fontFamily: fonts.sans }}>
                Em breve
              </Typography>
            ) : (
              <Typography
                component="p"
                sx={{ ...type.number, fontFamily: fonts.sans, color: nk.ink, m: 0, fontVariantNumeric: 'tabular-nums' }}
              >
                <Box component="span" sx={{ fontSize: '0.4em', letterSpacing: '-0.02em', verticalAlign: '0.95em', mr: '0.15em' }}>
                  R$
                </Box>
                {price.whole}
                <Box component="span" sx={{ fontSize: '0.4em', letterSpacing: '-0.02em' }}>
                  {price.cents}
                </Box>
              </Typography>
            )}
            <Typography sx={{ fontSize: cwx(0.9, 13), color: nk.ink60, mt: 1 }}>
              por mês, no cartão · sem fidelidade
            </Typography>
          </Box>

          <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
            {plan.benefits.map(benefit => (
              <Typography
                component="li"
                key={benefit}
                sx={{
                  ...type.cardText,
                  color: nk.ink,
                  py: cwx(0.84, 12),
                  borderTop: `1px solid ${nk.ink8}`,
                  display: 'flex',
                  gap: 1.25,
                }}
              >
                <Box component="span" aria-hidden sx={{ color: nk.red, fontFamily: fonts.mono }}>
                  ✓
                </Box>
                {benefit}
              </Typography>
            ))}
          </Box>

          {/* /checkout: cria a conta ou entra e, na mesma página, paga. */}
          <Button component={Link} to="/checkout" fullWidth sx={{ ...btn.primary, mt: cwx(1.2, 16) }}>
            Criar conta e assinar
          </Button>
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
