import { MotionConfig } from 'motion/react'
import DuskBackground from '../features/home/DuskBackground'
import FaqSection from '../features/home/FaqSection'
import HeroSection from '../features/home/HeroSection'
import LearnSection from '../features/home/LearnSection'
import PlanSection from '../features/home/PlanSection'
import RankBand from '../features/home/RankBand'
import StatementSection from '../features/home/StatementSection'

// Ordem = a história da venda: promessa (hero) → o que tem (currículo) → por que funciona (frase) →
// quanto custa (plano) → dúvidas. Sem seção de depoimentos enquanto não houver depoimentos reais.
export default function HomePage() {
  return (
    // reducedMotion="user": com "reduzir movimento" ligado no sistema, o Motion troca deslocamentos por fades.
    <MotionConfig reducedMotion="user">
      <DuskBackground />
      <HeroSection />
      <RankBand />
      <LearnSection />
      <StatementSection />
      <PlanSection />
      <FaqSection />
    </MotionConfig>
  )
}
