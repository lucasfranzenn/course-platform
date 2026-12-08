import { useEffect, useRef, useState } from 'react'
import { Box, Button, Typography } from '@mui/material'
import { keyframes } from '@mui/material/styles'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { btn, cwx, fonts, glassNav, nk, radius, sectionPad, type } from '../../styles/nunaki'
import { formatCurrency } from '../../utils/formatCurrency'
import HeroBackground from './HeroBackground'
import { plan } from './plan'
import RankStairs from './RankStairs'
import { CLIMB_DELAY, STEP_INTERVAL, ranks } from './ranks'

const LAST = ranks.length - 1
const iron = ranks[0]
const radiant = ranks[LAST]

// Entrada do texto: uma vez por visita. Easing da Nunaki (--ease).
function rise(delay: number, distance: number) {
  return {
    initial: { opacity: 0, y: distance },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] as const, delay },
  }
}

// "Radiante" brilhando: o halo dourado respira devagar.
const glow = keyframes`
  0%, 100% { text-shadow: 0 0 10px rgba(227, 187, 104, 0.35), 0 0 28px rgba(227, 187, 104, 0.18); }
  50% { text-shadow: 0 0 16px rgba(227, 187, 104, 0.65), 0 0 44px rgba(227, 187, 104, 0.35); }
`
// O degradê RGB do hover anda da esquerda para a direita, em loop (o gradiente repete a cada 200%).
const sweep = keyframes`
  from { background-position: 200% 0; }
  to { background-position: 0% 0; }
`

/** "Ferro" na cor do ícone do Ferro: um cinza metálico (tons do próprio ícone, do mais claro ao da cor do elo). */
function IronWord({ onHover }: { onHover: () => void }) {
  return (
    <Box
      component="span"
      onPointerEnter={onHover}
      sx={{
        backgroundImage: `linear-gradient(180deg, color-mix(in srgb, ${iron.color} 55%, white) 0%, ${iron.color} 70%)`,
        backgroundClip: 'text',
        WebkitBackgroundClip: 'text',
        color: 'transparent',
      }}
    >
      Ferro
    </Box>
  )
}

/**
 * "Radiante" na cor do Radiante, brilhando. No hover, um degradê RGB suave (tons pastel, para não gritar)
 * cobre a palavra e corre da esquerda para a direita. O brilho dourado continua por trás.
 * O degradê é um ::after com o mesmo texto por cima: gradiente não faz transição, então o que anima é a opacidade.
 */
function RadiantWord({ onHover }: { onHover: () => void }) {
  return (
    <Box
      component="span"
      data-text="Radiante"
      onPointerEnter={onHover}
      sx={{
        position: 'relative',
        display: 'inline-block',
        color: radiant.color,
        animation: `${glow} 2.8s ease-in-out infinite`,
        '&::after': {
          content: 'attr(data-text)',
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(90deg, #ff9aa8, #ffc58f, #fff0a0, #a8f0c0, #9fd8ff, #c4b0ff, #ff9aa8)',
          backgroundSize: '200% 100%',
          backgroundClip: 'text',
          WebkitBackgroundClip: 'text',
          color: 'transparent',
          textShadow: 'none',
          opacity: 0,
          transition: 'opacity .45s ease',
          animation: `${sweep} 3s linear infinite`,
        },
        '@media (hover: hover)': { '&:hover::after': { opacity: 1 } },
        '@media (prefers-reduced-motion: reduce)': { animation: 'none', '&::after': { animation: 'none' } },
      }}
    >
      Radiante
    </Box>
  )
}

/**
 * Barras de elo no rodapé do hero (os indicadores de slide da Nunaki): enchem na cor de cada elo até o ativo.
 * São botões: clicar numa barra escolhe aquele elo na escada.
 */
function RankProgress({ active, onSelect }: { active: number; onSelect: (step: number) => void }) {
  return (
    <Box sx={{ width: { xs: '100%', md: cwx(30) } }}>
      <Box sx={{ display: 'flex', gap: '6px' }}>
        {ranks.map((rank, step) => (
          <Box
            key={rank.name}
            component="button"
            type="button"
            aria-label={`Ver ${rank.name}`}
            aria-pressed={step === active}
            onClick={() => onSelect(step)}
            // Área de clique de 14px de altura; a barra visível é a linha de 2px no meio.
            sx={{ flex: 1, height: 14, p: 0, border: 0, bgcolor: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
          >
            <Box sx={{ width: '100%', height: step === active ? 3 : 2, bgcolor: '#ffffff2e', overflow: 'hidden', transition: 'height .3s' }}>
              <Box
                sx={{
                  height: '100%',
                  bgcolor: step === active ? nk.white : rank.color,
                  transform: `scaleX(${step <= active ? 1 : 0})`,
                  transformOrigin: 'left',
                  transition: `transform .5s cubic-bezier(.16, 1, .3, 1), background-color .3s`,
                }}
              />
            </Box>
          </Box>
        ))}
      </Box>
      {/* Contador mono do elo ativo (o "03 / 04" da Nunaki) */}
      <Box sx={{ ...type.eyebrow, fontSize: 10, color: nk.heroEyebrow, mt: 1, height: 16, position: 'relative', overflow: 'hidden' }}>
        <AnimatePresence mode="popLayout" initial={false}>
          <Box
            key={active}
            component={motion.span}
            initial={{ y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -12, opacity: 0 }}
            transition={{ duration: 0.3 }}
            sx={{ display: 'block' }}
          >
            Elo {String(active + 1).padStart(2, '0')} / {String(ranks.length).padStart(2, '0')} · {ranks[active].name}
          </Box>
        </AnimatePresence>
      </Box>
    </Box>
  )
}

export default function HeroSection() {
  const reduce = useReducedMotion()
  const enter = (delay: number, distance = 14) => rise(delay, reduce ? 0 : distance)

  // Elo em destaque: a escada, as barras e o brilho do fundo seguem este estado.
  // Com "reduzir movimento" não tem subida animada: a escada já abre no Radiante.
  const [active, setActive] = useState(() => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? LAST : 0))
  // Quando a pessoa mexe na escada, a subida automática para: a partir daí quem manda é ela.
  const tookOver = useRef(false)

  // Subida automática: espera os degraus crescerem e sobe um elo a cada STEP_INTERVAL até o Radiante.
  useEffect(() => {
    if (reduce) return
    let step = 0
    let interval: number | undefined
    const start = window.setTimeout(() => {
      interval = window.setInterval(() => {
        if (tookOver.current || step >= LAST) return window.clearInterval(interval)
        step += 1
        setActive(step)
      }, STEP_INTERVAL * 1000)
    }, CLIMB_DELAY * 1000)
    return () => {
      window.clearTimeout(start)
      window.clearInterval(interval)
    }
  }, [reduce])

  const select = (step: number) => {
    tookOver.current = true
    setActive(step)
  }

  const subscribeLabel = plan.monthlyPrice === null ? 'Assinar' : `Assinar por ${formatCurrency(plan.monthlyPrice)}/mês`

  return (
    <Box
      component="section"
      id="inicio"
      sx={{
        color: nk.white,
        position: 'relative',
        isolation: 'isolate',
        overflow: 'hidden',
        // Ocupa a primeira tela inteira menos a barra promo (25px), como o hero da Nunaki.
        minHeight: { md: 'calc(100svh - 25px)' },
        px: sectionPad,
        // A navbar de vidro flutua por cima do hero: o conteúdo começa abaixo dela.
        pt: { xs: `calc(40px + ${glassNav.offset}px)`, md: `calc(${cwx(4)} + ${glassNav.offset}px)` },
        pb: { xs: 5, md: cwx(3) },
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <HeroBackground active={active} />

      {/* Rótulo mono no canto superior direito (o "ORIGINAL E LACRADO · R$ 0 NA ENTREGA" da Nunaki) */}
      <Typography
        component="p"
        sx={{ ...type.eyebrow, color: nk.heroEyebrow, textAlign: 'right', display: { xs: 'none', md: 'block' }, position: 'relative' }}
      >
        Assinatura única · todos os cursos
      </Typography>

      <Box
        sx={{
          position: 'relative',
          flex: 1,
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1fr 1.08fr' },
          // No celular o texto vem antes: é ele que diz o que a página vende.
          gridTemplateAreas: { xs: '"text" "stairs"', md: '"stairs text"' },
          alignItems: 'center',
          columnGap: cwx(4),
          rowGap: 4,
        }}
      >
        <Box sx={{ gridArea: 'stairs', width: '100%', maxWidth: 680, justifySelf: { md: 'start' } }}>
          <RankStairs active={active} onSelect={select} />
        </Box>

        <Box sx={{ gridArea: 'text' }}>
          <Typography component={motion.p} {...enter(0, 8)} sx={{ ...type.eyebrow, color: nk.heroEyebrow, mb: cwx(1.5, 16) }}>
            Cursos de Valorant · por assinatura
          </Typography>

          <Typography
            variant="h1"
            component={motion.h1}
            {...enter(0.05, 18)}
            // No celular 36px: "Do Ferro ao Radiante" cabe numa linha só em 390px.
            sx={{ ...type.hero, fontSize: { xs: 36, md: type.hero.fontSize }, color: nk.white, fontFamily: fonts.sans, m: 0, textWrap: 'balance' }}
          >
            {/* Primeira linha inteira numa linha só no desktop */}
            <Box component="span" sx={{ whiteSpace: { md: 'nowrap' } }}>
              Suba um degrau por vez
            </Box>
            <br />
            {/* Passar o mouse em "Ferro" ou "Radiante" leva a escada até aquele elo. */}
            Do <IronWord onHover={() => select(0)} /> ao <RadiantWord onHover={() => select(LAST)} />
          </Typography>

          <Typography
            component={motion.p}
            {...enter(0.12)}
            sx={{ ...type.body, color: nk.onDark72, mt: cwx(1.6, 20), maxWidth: '40ch' }}
          >
            Cursos de Valorant com pros e ex-pros: fundamentos, mapas, agentes e uma rotina de treino que cabe no
            seu dia. Uma assinatura libera tudo.
          </Typography>

          <Box component={motion.div} {...enter(0.18, 10)} sx={{ mt: cwx(2, 24), display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
            {/* Leva ao card do plano (preço e o que inclui) antes do checkout: quem clica aqui ainda está conhecendo. */}
            <Button href="#plano" sx={btn.primary}>
              {subscribeLabel}
            </Button>
            <Button href="#curriculo" sx={btn.outlineOnDark}>
              Ver o currículo
            </Button>
          </Box>

          {/* Card sobre escuro (#e6e8e70f, a "citação" da Nunaki). Sem depoimento falso: só o que é verdade do plano. */}
          <Box
            component={motion.div}
            {...enter(0.26, 6)}
            sx={{
              mt: cwx(2.2, 28),
              p: cwx(1.32, 16),
              maxWidth: 380,
              bgcolor: nk.cardOnDark,
              borderRadius: radius.card,
              boxShadow: 'inset 0 0 0 1px #ffffff14',
              backdropFilter: 'blur(6px)',
            }}
          >
            <Typography sx={{ ...type.cardText, color: nk.white }}>
              <Box component="span" sx={{ color: nk.redOnDark }}>“</Box>
              Sem fidelidade. Pause ou cancele pelo seu perfil, quando quiser.
            </Typography>
            <Typography sx={{ ...type.eyebrow, fontSize: 10, color: nk.heroEyebrow, mt: 1 }}>
              Plano único · todos os cursos liberados
            </Typography>
          </Box>
        </Box>
      </Box>

      <Box sx={{ position: 'relative', display: 'flex', justifyContent: { md: 'center' }, mt: { xs: 5, md: 2 } }}>
        <RankProgress active={active} onSelect={select} />
      </Box>
    </Box>
  )
}
