import { motion } from 'motion/react'
import { SectionCta, SectionIntro, SectionPanel } from '../components/Section'
import { useReveal } from '../components/stack/section-progress'
import { betaTesting } from '../content'

type Point = (typeof betaTesting.points)[number]

/** One reason to join: a numbered tag over a short statement. */
function PointItem({ point, index }: { point: Point; index: number }) {
  const reveal = useReveal(index)

  return (
    <motion.li style={reveal} className="border-t border-white/10 pt-5 md:pt-7">
      <p className="hud-label text-white/45">
        <span className="text-neon">{String(index + 1).padStart(2, '0')}</span> / {point.tag}
      </p>
      <p className="mt-4 max-w-[22ch] text-statement text-white md:mt-6">
        {point.text}
      </p>
    </motion.li>
  )
}

/** Third section: an invitation to test apps before they launch. */
export function BetaTesting() {
  return (
    <SectionPanel>
      <SectionIntro index={3} label="Beta Testing" title={betaTesting.title} />
      <ul className="grid gap-8 md:grid-cols-2 md:gap-10">
        {betaTesting.points.map((point, i) => (
          <PointItem key={point.tag} point={point} index={i} />
        ))}
      </ul>
      <SectionCta href={betaTesting.cta.href} label={betaTesting.cta.label} />
    </SectionPanel>
  )
}
