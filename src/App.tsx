import { MotionConfig } from 'motion/react'
import { useEffect, type ReactNode } from 'react'
import { Footer } from './components/Footer'
import { Nav } from './components/Nav'
import { StackSection } from './components/stack/StackSection'
import { useSmoothScroll } from './lib/useSmoothScroll'
import { BetaTesting } from './sections/BetaTesting'
import { Community } from './sections/Community'
import { Consulting } from './sections/Consulting'
import { Mentorship } from './sections/Mentorship'
import { Projects } from './sections/Projects'
import { Hero } from './sections/hero/Hero'
import { Ide } from './sections/ide/Ide'

type Section = { id: string; label: string; content: ReactNode }

/**
 * The page, top to bottom. Each section slides up over the one before it.
 * The id is the anchor its nav link points to (navLinks in content.ts).
 */
const SECTIONS: Section[] = [
  { id: 'home', label: 'Home', content: <Hero /> },
  { id: 'projects', label: 'Projects', content: <Projects /> },
  { id: 'beta-testing', label: 'Beta Testing', content: <BetaTesting /> },
  { id: 'mentorship', label: 'Mentorship', content: <Mentorship /> },
  { id: 'consulting', label: 'Consulting', content: <Consulting /> },
  { id: 'community', label: 'Community', content: <Community /> },
  { id: 'ide', label: 'IDE', content: <Ide /> },
]

/**
 * Arriving from another page with a section in the address (/#projects, from
 * the CodeStore nav): the browser looks for it before the page is built, so
 * jump there once it is, and again once the fonts have settled the layout.
 */
function useJumpToHash() {
  useEffect(() => {
    const jump = () => {
      const target = window.location.hash && document.getElementById(window.location.hash.slice(1))
      if (target) window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY, behavior: 'instant' })
    }
    const frame = requestAnimationFrame(jump)
    void document.fonts.ready.then(jump)
    return () => cancelAnimationFrame(frame)
  }, [])
}

export default function App() {
  useSmoothScroll()
  useJumpToHash()

  return (
    <MotionConfig reducedMotion="user">
      <Nav />
      <main>
        {SECTIONS.map(({ id, label, content }, i) => (
          <StackSection key={id} id={id} label={label} isFirst={i === 0} isLast={i === SECTIONS.length - 1}>
            {content}
          </StackSection>
        ))}
      </main>
      <Footer />
    </MotionConfig>
  )
}
