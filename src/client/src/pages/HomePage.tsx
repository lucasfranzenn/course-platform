import { Box, ThemeProvider } from '@mui/material'
import { MotionConfig } from 'motion/react'
import FaqSection from '../features/home/FaqSection'
import HeroSection from '../features/home/HeroSection'
import LearnSection from '../features/home/LearnSection'
import PlanSection from '../features/home/PlanSection'
import RankBand from '../features/home/RankBand'
import StatementSection from '../features/home/StatementSection'
import StripeDivider from '../features/home/StripeDivider'
import { tapeBand } from '../features/home/tapeBand'
import { paper } from '../styles/surfaces'
import { paperTheme } from '../styles/theme'

// Ordem = a história da venda: promessa (hero) → o que tem (currículo) → por que funciona (frase) →
// quanto custa (plano) → dúvidas. Sem seção de depoimentos enquanto não houver depoimentos reais.
export default function HomePage() {
  return (
    // reducedMotion="user": com "reduzir movimento" ligado no sistema, o Motion troca deslocamentos por fades.
    <MotionConfig reducedMotion="user">
      <HeroSection />
      {/* Depois do hero, a página vira papel: tema claro só para este trecho.
          Navbar, footer e as outras páginas continuam no tema escuro. */}
      <ThemeProvider theme={paperTheme}>
        {/* As fitas ficam por cima da emenda (metade no hero, metade no papel) */}
        <StripeDivider />
        {/* pt: metade da faixa das fitas, para elas não cobrirem o começo do conteúdo */}
        <Box sx={{ ...paper, color: 'text.primary', pt: { xs: `${tapeBand.xs / 2}px`, md: `${tapeBand.md / 2}px` } }}>
          <RankBand />
          <LearnSection />
          <StatementSection />
          <PlanSection />
          <FaqSection />
        </Box>
      </ThemeProvider>
    </MotionConfig>
  )
}
