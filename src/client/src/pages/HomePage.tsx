import Marquee from '../components/Marquee'
import CtaSection from '../features/home/CtaSection'
import FaqSection from '../features/home/FaqSection'
import FeedbackSection from '../features/home/FeedbackSection'
import HeroSection from '../features/home/HeroSection'
import LearnSection from '../features/home/LearnSection'
import PlanSection from '../features/home/PlanSection'
import { config } from '../lib/config'

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <Marquee text={config.appName} />
      <LearnSection />
      <FeedbackSection />
      <CtaSection />
      <PlanSection />
      <FaqSection />
    </>
  )
}
