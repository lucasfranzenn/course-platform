import type { ReactNode } from 'react'
import { Box, Typography, type SxProps, type Theme } from '@mui/material'
import { plan } from '../home/plan'
import { config } from '../../lib/config'
import { cwx, dmCardShadow, dmGradient, fonts, hairline, nk, radius, type } from '../../styles/nunaki'

// "R$ 199,00" → "199" grande, com "R$" e ",00" pequenos, como o número de destaque da Nunaki ("5,0").
function splitPrice(value: number) {
  const [whole, cents] = value.toFixed(2).split('.')
  return { whole: Number(whole).toLocaleString('pt-BR'), cents: `,${cents}` }
}

type PlanSummaryProps = {
  /** Embaixo dos benefícios: o botão de assinar na home; nada no checkout (o pagamento já está ao lado). */
  children?: ReactNode
  sx?: SxProps<Theme>
}

/**
 * Card do plano. Base Nunaki (branco, raio 12.96, hairline) + duas peças do Doctor Mouse:
 * o selo de canto com o gradiente azul e a sombra de card de produto.
 * Usado na seção de plano da home e como resumo no checkout.
 */
export default function PlanSummary({ children, sx }: PlanSummaryProps) {
  const price = plan.monthlyPrice === null ? null : splitPrice(plan.monthlyPrice)

  return (
    <Box
      sx={[
        {
          position: 'relative',
          bgcolor: nk.white,
          borderRadius: radius.card,
          boxShadow: `${hairline}, ${dmCardShadow}`,
          overflow: 'hidden',
          p: cwx(1.5, 20),
          pt: cwx(1.8, 24),
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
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

      {children}
    </Box>
  )
}
