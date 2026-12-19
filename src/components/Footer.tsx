import { motion } from 'motion/react'
import { navLinks, profile } from '../content'
import { Logo } from './Logo'
import { linkFrom } from '../lib/links'

const EASE = [0.16, 1, 0.3, 1] as const
const YEAR = new Date().getFullYear()

/**
 * The end of the page: the DO mark in the middle, a copyright line under it.
 * The mark goes back to the top (from another page, to the main page) and
 * spins on hover, like the one in the nav. `here` works as in Nav.
 */
export function Footer({ here = '' }: { here?: string }) {
  return (
    <footer className="border-t border-white/10 bg-ink px-5 py-16 md:px-10 md:py-20">
      <motion.div
        className="flex flex-col items-center gap-6"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 1, ease: EASE }}
      >
        <a
          href={linkFrom(here, navLinks[0].href)}
          aria-label={`${profile.firstName} ${profile.lastName}, ${here ? 'home' : 'back to top'}`}
          className="group"
        >
          <Logo className="h-12 w-auto md:h-16" />
        </a>
        <p className="font-mono text-xs tracking-wide text-white/40 md:text-sm">
          © {YEAR} {profile.firstName} {profile.lastName}
        </p>
      </motion.div>
    </footer>
  )
}
