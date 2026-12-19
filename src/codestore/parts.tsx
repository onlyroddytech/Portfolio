import { motion, useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'
import { CtaLink } from '../components/Section'
import { codeStoreContactHref, teamNumberShown, type CodeKit } from '../content'

const EASE = [0.16, 1, 0.3, 1] as const

/** Rises into place when scrolled into view. */
export function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  const reduceMotion = useReducedMotion()
  return (
    <motion.div
      initial={{ opacity: 0, y: reduceMotion ? 0 : 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.9, delay, ease: EASE }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

type ContactProps = {
  /** The kit the question is about; leave out for the store in general. */
  kit?: CodeKit
  variant?: 'solid' | 'outline'
  className?: string
}

/**
 * "Contact on iMessage": opens Messages to the team's number with a first
 * line typed. The number shows beside it for anyone without iMessage.
 */
export function ContactOnIMessage({ kit, variant = 'outline', className = '' }: ContactProps) {
  return (
    <span className="inline-flex flex-wrap items-center gap-x-4 gap-y-2">
      <CtaLink href={codeStoreContactHref(kit)} label="Contact on iMessage" variant={variant} className={className} />
      <span className="font-mono text-sm text-white/45">{teamNumberShown}</span>
    </span>
  )
}
