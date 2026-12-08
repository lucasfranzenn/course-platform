import type { ReactNode } from 'react'
import { Box, Typography } from '@mui/material'
import HeroBackground from '../home/HeroBackground'
import { plan } from '../home/plan'
import { ranks } from '../home/ranks'
import { cwx, fonts, nk, radius, sectionPad, type } from '../../styles/nunaki'
import { formatCurrency } from '../../utils/formatCurrency'

type AuthLayoutProps = {
  eyebrow: string
  title: string
  subtitle: string
  /** O formulário. */
  children: ReactNode
  /** Linha embaixo do formulário ("Ainda não tem conta? Criar conta"). */
  footer: ReactNode
}

/** Os 9 ícones de elo subindo em degraus: a escada do hero em miniatura. */
function MiniStairs() {
  return (
    <Box aria-hidden sx={{ display: 'flex', alignItems: 'flex-end', gap: cwx(0.5, 4), mt: cwx(2.5, 28) }}>
      {ranks.map((rank, step) => (
        <Box
          key={rank.name}
          component="img"
          src={rank.icon}
          alt=""
          width={256}
          height={256}
          sx={{
            width: cwx(3, 26),
            height: 'auto',
            // Cada elo um degrau acima do anterior.
            mb: `calc(${cwx(1.1, 9)} * ${step})`,
            filter: step === ranks.length - 1 ? 'drop-shadow(0 0 10px rgba(227, 187, 104, 0.7))' : 'none',
          }}
        />
      ))}
    </Box>
  )
}

/**
 * Moldura do /login e do /register: à esquerda, um painel escuro da marca (o fundo vivo do hero, no Radiante)
 * com a escada de elos em miniatura; à direita, o formulário. No celular fica só o formulário.
 * O painel segue o card editorial escuro da Nunaki (#121314, raio 17.28).
 */
export default function AuthLayout({ eyebrow, title, subtitle, children, footer }: AuthLayoutProps) {
  const priceText = plan.monthlyPrice === null ? 'em breve' : `${formatCurrency(plan.monthlyPrice)}/mês`

  return (
    <Box
      sx={{
        px: sectionPad,
        pt: cwx(1.5, 16),
        pb: cwx(4, 48),
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
        gap: cwx(4, 32),
        alignItems: 'stretch',
        // Ocupa a tela abaixo da navbar (68px), sem empurrar o rodapé para longe.
        minHeight: { md: 'calc(100svh - 68px)' },
      }}
    >
      <Box
        sx={{
          display: { xs: 'none', md: 'flex' },
          position: 'relative',
          isolation: 'isolate',
          overflow: 'hidden',
          borderRadius: radius.editorial,
          color: nk.white,
          p: cwx(3.5),
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <HeroBackground active={ranks.length - 1} />
        <Typography sx={{ ...type.eyebrow, color: nk.heroEyebrow, position: 'relative' }}>Cursos de Valorant · por assinatura</Typography>

        <Box sx={{ position: 'relative' }}>
          <Typography component="p" sx={{ ...type.darkH2, fontFamily: fonts.sans, color: nk.white, m: 0, maxWidth: '12ch' }}>
            Suba um degrau por vez.
          </Typography>
          <Typography sx={{ ...type.body, color: nk.onDark72, mt: cwx(1.2, 14), maxWidth: '36ch' }}>
            Fundamentos, mapas, agentes e uma rotina de treino com pros e ex-pros. Do Ferro ao Radiante.
          </Typography>
          <MiniStairs />
        </Box>

        <Typography sx={{ ...type.eyebrow, fontSize: 10, color: nk.heroEyebrow, position: 'relative' }}>
          Plano único · {priceText} · sem fidelidade
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', py: { xs: 4, md: 0 } }}>
        <Box sx={{ width: '100%', maxWidth: 420 }}>
          <Typography sx={{ ...type.eyebrow, color: nk.red, mb: cwx(0.9, 10) }}>{eyebrow}</Typography>
          <Typography component="h1" sx={{ ...type.h3, fontFamily: fonts.sans, color: nk.ink, m: 0 }}>
            {title}
          </Typography>
          <Typography sx={{ ...type.body, color: nk.ink60, mt: 1, mb: cwx(2.2, 28) }}>{subtitle}</Typography>

          {children}

          <Typography sx={{ color: nk.ink60, textAlign: 'center', mt: 3, fontSize: 14.688 }}>{footer}</Typography>
        </Box>
      </Box>
    </Box>
  )
}
