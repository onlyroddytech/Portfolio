import { motion, useReducedMotion } from 'motion/react'
import type { CodeKit } from '../content'
import { linkFrom } from '../lib/links'

const EASE = [0.16, 1, 0.3, 1] as const

type KitCardProps = {
  kit: CodeKit
  /** Its place in the list: a small delay as the cards come in. */
  index: number
  /** The page the card sits on (as in Nav), so its links stay relative. */
  here: string
}

/**
 * One website or web app: its screenshot, its name, a line about it, and
 * "View more" to its page. The whole card is the link.
 */
export function KitCard({ kit, index, here }: KitCardProps) {
  const reduceMotion = useReducedMotion()

  return (
    <motion.li
      layout="position"
      initial={{ opacity: 0, y: reduceMotion ? 0 : 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
      transition={{ duration: 0.8, delay: 0.1 + (index % 3) * 0.08, ease: EASE }}
      className="group relative flex flex-col border border-white/12 transition-colors duration-500 hover:border-neon/50 has-focus-visible:border-neon/70"
    >
      <div className="aspect-16/10 overflow-hidden border-b border-white/10 bg-white/3">
        <img
          src={linkFrom(here, `kits/${kit.images[0]}`)}
          alt=""
          width={1600}
          height={1000}
          loading="lazy"
          decoding="async"
          className="size-full object-cover object-top transition-transform duration-700 ease-out-expo group-hover:scale-[1.03]"
        />
      </div>

      <div className="flex flex-1 flex-col p-5 md:p-6">
        <h2 className="text-2xl font-semibold tracking-[-0.02em] md:text-3xl">{kit.name}</h2>
        <p className="mt-3 text-base leading-snug text-white/60">{kit.summary}</p>

        <div className="mt-auto pt-7">
          {/* Stretched over the whole card, so anywhere on it opens the page. */}
          <a
            href={linkFrom(here, `codestore/${kit.slug}/`)}
            className="inline-flex items-center gap-3 border border-white/25 px-5 py-3 text-sm font-medium transition-colors duration-300 group-hover:border-neon/60 group-hover:bg-white/5 after:absolute after:inset-0 focus-visible:outline-none"
          >
            View more
            <span className="sr-only">{` about ${kit.name}`}</span>
            <svg aria-hidden viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-4 transition-transform duration-500 ease-out-expo group-hover:translate-x-1">
              <path d="M2 8h11M9 4l4 4-4 4" />
            </svg>
          </a>
        </div>
      </div>
    </motion.li>
  )
}
