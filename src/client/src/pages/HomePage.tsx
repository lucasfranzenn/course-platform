import { Box, ThemeProvider } from '@mui/material'
import { MotionConfig } from 'motion/react'
import FaqSection from '../features/home/FaqSection'
import HeroSection from '../features/home/HeroSection'
import LearnSection from '../features/home/LearnSection'
import PlanSection from '../features/home/PlanSection'
import StatementSection from '../features/home/StatementSection'
import { cwxVar, fonts, nk, nunakiTheme } from '../styles/nunaki'

// Ordem = a história da venda: promessa (hero) → o que tem (currículo) → por que funciona (frase) →
// quanto custa (plano) → dúvidas. Sem seção de depoimentos enquanto não houver depoimentos reais.
// Visual: DESIGN.md (Nunaki, com um toque de Doctor Mouse no card do plano). Tokens em styles/nunaki.ts.
export default function HomePage() {
  return (
    // reducedMotion="user": com "reduzir movimento" ligado no sistema, o Motion troca deslocamentos por fades.
    <MotionConfig reducedMotion="user">
      <ThemeProvider theme={nunakiTheme}>
        {/* --cwx definido aqui: toda medida fluida da home é calculada a partir dele. */}
        <Box sx={{ ...cwxVar, bgcolor: nk.ice, color: nk.ink, fontFamily: fonts.sans }}>
          <HeroSection />
          <LearnSection />
          <StatementSection />
          <PlanSection />
          <FaqSection />
        </Box>
      </ThemeProvider>
    </MotionConfig>
  )
}
