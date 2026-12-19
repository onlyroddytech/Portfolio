import { motion, useReducedMotion, useTransform } from 'motion/react'
import type { ReactNode } from 'react'
import { useSectionProgress } from './stack/section-progress'

/**
 * The frame every section after the first sits in: a full screen of black,
 * equal padding above and below, the content centred between.
 */
export function SectionPanel({ children }: { children: ReactNode }) {
  return <div className="relative flex min-h-svh flex-col justify-center bg-ink px-5 py-24 md:px-10">{children}</div>
}

type SectionIntroProps = {
  index: number
  label: string
  title: string
  /** An optional shorter line under the heading. */
  lead?: string
  /** Extra classes, e.g. to drop the bottom margin when it sits beside the content. */
  className?: string
  /** Anything to show under the heading, e.g. a view switch. */
  children?: ReactNode
}

/** "03 / Beta Testing" over the section's big heading. Slides up with the section. */
export function SectionIntro({ index, label, title, lead, className = '', children }: SectionIntroProps) {
  const { enter } = useSectionProgress()
  const reduceMotion = useReducedMotion()
  const y = useTransform(enter, [0, 1], [reduceMotion ? 0 : 120, 0])
  const opacity = useTransform(enter, [0.3, 0.9], [0, 1])

  return (
    <motion.div style={{ y, opacity }} className={`mb-10 md:mb-12 ${className}`}>
      <p className="hud-label mb-4 text-neon md:mb-5">
        {String(index).padStart(2, '0')} / {label}
      </p>
      <h2 className="text-heading">{title}</h2>
      {lead && <p className="mt-4 text-statement text-white/60 md:mt-6">{lead}</p>}
      {children}
    </motion.div>
  )
}

const BUTTON = {
  solid: 'bg-brand text-white hover:bg-[#4f8ff7]',
  outline: 'border border-white/25 text-white hover:border-white/60 hover:bg-white/5',
}

type CtaLinkProps = {
  href: string
  label: string
  /** solid: the blue button. outline: a quieter one beside it. */
  variant?: keyof typeof BUTTON
  className?: string
}

/**
 * A button-styled link with an arrow. Web addresses open in a new tab,
 * iMessage links (sms:) open Messages, phone links (tel:) the dialer,
 * links within the site stay in the tab.
 */
export function CtaLink({ href, label, variant = 'solid', className = '' }: CtaLinkProps) {
  const newTab = /^https?:\/\//.test(href)
  const note = href.startsWith('https://wa.me/')
    ? '(opens WhatsApp in a new tab)'
    : href.startsWith('sms:')
      ? '(opens Messages)'
      : href.startsWith('tel:')
        ? '(opens your phone dialer)'
        : newTab
          ? '(opens in a new tab)'
          : ''

  return (
    <a
      href={href}
      {...(newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className={`group inline-flex items-center gap-3 font-medium transition-colors duration-300 ${BUTTON[variant]} ${className}`}
    >
      {label}
      <svg
        aria-hidden
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className="size-4 transition-transform duration-500 ease-out-expo group-hover:translate-x-1 md:size-5"
      >
        <path d="M2 8h11M9 4l4 4-4 4" />
      </svg>
      {note && <span className="sr-only">{note}</span>}
    </a>
  )
}

/** The section's call to action: a big blue button under the content. Fades in last. */
export function SectionCta({ href, label }: { href: string; label: string }) {
  const { enter } = useSectionProgress()
  const opacity = useTransform(enter, [0.7, 1], [0, 1])

  return (
    <motion.div style={{ opacity }} className="mt-10 md:mt-12">
      <CtaLink href={href} label={label} className="px-7 py-4 text-base md:px-9 md:py-5 md:text-lg" />
    </motion.div>
  )
}
