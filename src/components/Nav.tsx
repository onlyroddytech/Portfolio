import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react'
import { useCallback, useEffect, useState } from 'react'
import { navLinks, primaryCta, profile } from '../content'
import { isExternal, linkFrom } from '../lib/links'
import { Logo } from './Logo'

const EASE = [0.16, 1, 0.3, 1] as const

const externalProps = (href: string) =>
  isExternal(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {}

/** Link text, with an arrow and a screen-reader note for links that leave the site. */
function LinkLabel({ label, href }: { label: string; href: string }) {
  return (
    <>
      {label}
      {isExternal(href) && (
        <>
          <span aria-hidden> ↗</span>
          <span className="sr-only"> (opens in a new tab)</span>
        </>
      )}
    </>
  )
}

/**
 * Fixed header: the DO mark on the left, section links in the middle on wide
 * screens, "My Startup" on the right. Below 1024px the links move into a
 * full-screen menu.
 *
 * `here` is the page it sits on: '' for the main page (links scroll to its
 * sections), or a page's folder such as 'codestore/' (links lead back).
 */
export function Nav({ here = '' }: { here?: string }) {
  const { scrollY } = useScroll()
  const onMainPage = here === ''
  // On another page, its own link is lit, or its parent's (CodeStore, on a kit's page).
  const pageLink = navLinks.find(({ href }) => !href.startsWith('#') && !isExternal(href) && here.startsWith(href))
  const [active, setActive] = useState(onMainPage ? navLinks[0].href : (pageLink?.href ?? ''))
  const [open, setOpen] = useState(false)

  // The active link is the last section whose top has passed the middle of the screen.
  const findActive = useCallback(() => {
    if (!onMainPage) return
    const middle = window.innerHeight / 2
    let current = navLinks[0].href
    for (const { href } of navLinks) {
      if (!href.startsWith('#')) continue
      const anchor = document.getElementById(href.slice(1))
      if (anchor && anchor.getBoundingClientRect().top <= middle) current = href
    }
    setActive(current)
  }, [onMainPage])

  useMotionValueEvent(scrollY, 'change', findActive)
  // Also once after the first paint, for a page reloaded part-way down.
  useEffect(() => {
    const frame = requestAnimationFrame(findActive)
    return () => cancelAnimationFrame(frame)
  }, [findActive])

  // While the menu is open: no page scroll behind it, Escape closes it,
  // and it closes itself if the window grows wide enough for the full nav.
  useEffect(() => {
    if (!open) return
    const root = document.documentElement
    const previousOverflow = root.style.overflow
    root.style.overflow = 'hidden'
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    const wide = window.matchMedia('(min-width: 1024px)')
    const onWide = () => {
      if (wide.matches) setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    wide.addEventListener('change', onWide)
    return () => {
      root.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKey)
      wide.removeEventListener('change', onWide)
    }
  }, [open])

  return (
    <>
      <motion.header
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        // On the main page it waits for the hero to come in.
        transition={{ duration: 1, delay: onMainPage ? 1.2 : 0.1, ease: EASE }}
        // See-through over the first section, so the ring isn't cut. Solid black after it, so
        // content scrolling up a tall section passes under the bar, not through the logo.
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
          onMainPage && active === navLinks[0].href ? 'bg-transparent' : 'bg-ink'
        }`}
      >
        {/* Three columns keep the links centred whatever sits either side. */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-6 px-5 py-4 md:px-10 md:py-6">
          <a
            href={linkFrom(here, navLinks[0].href)}
            onClick={() => setOpen(false)}
            aria-label={`${profile.firstName} ${profile.lastName}, ${onMainPage ? 'back to top' : 'home'}`}
            className="group col-start-1 justify-self-start"
          >
            <Logo className="h-6 w-auto md:h-7" />
          </a>

          <nav aria-label="Main" className="col-start-2 hidden lg:block">
            <ul className="flex items-center gap-0.5 border border-white/10 bg-ink/40 p-1 backdrop-blur-xl">
              {navLinks.map(({ label, href }) => (
                <li key={href} className="relative">
                  {active === href && (
                    <motion.span
                      layoutId="nav-active"
                      className="absolute inset-0 bg-white/8"
                      transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                    />
                  )}
                  <a
                    href={linkFrom(here, href)}
                    {...externalProps(href)}
                    aria-current={active === href ? (href.startsWith('#') ? 'location' : href === here ? 'page' : 'true') : undefined}
                    className={[
                      'relative block px-3 py-2 text-sm whitespace-nowrap transition-colors duration-300',
                      active === href ? 'text-white' : 'text-white/50 hover:text-white/90',
                    ].join(' ')}
                  >
                    <LinkLabel label={label} href={href} />
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="col-start-3 flex items-center gap-3 justify-self-end whitespace-nowrap">
            <a
              href={primaryCta.href}
              {...externalProps(primaryCta.href)}
              className="hidden bg-brand px-4 py-2 text-sm font-medium text-white transition-colors duration-300 hover:bg-[#4f8ff7] sm:block"
            >
              <LinkLabel label={primaryCta.label} href={primaryCta.href} />
            </a>
            <button
              type="button"
              aria-expanded={open}
              aria-controls="site-menu"
              onClick={() => setOpen((isOpen) => !isOpen)}
              className="border border-white/15 px-4 py-2 text-sm text-white/85 transition-colors duration-300 hover:border-white/40 hover:text-white lg:hidden"
            >
              {open ? 'Close' : 'Menu'}
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="site-menu"
            data-lenis-prevent
            className="fixed inset-0 z-40 flex flex-col overflow-y-auto overscroll-contain bg-ink px-5 pt-28 pb-10 md:px-10 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <nav aria-label="Menu">
              <ul className="flex flex-col gap-1">
                {navLinks.map(({ label, href }, i) => (
                  <motion.li
                    key={href}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.05 + i * 0.04, ease: EASE }}
                  >
                    <a
                      href={linkFrom(here, href)}
                      {...externalProps(href)}
                      onClick={() => setOpen(false)}
                      aria-current={active === href ? (href.startsWith('#') ? 'location' : href === here ? 'page' : 'true') : undefined}
                      className={[
                        'block py-2 text-4xl font-semibold tracking-[-0.03em] transition-colors duration-300',
                        active === href ? 'text-white' : 'text-white/45 hover:text-white',
                      ].join(' ')}
                    >
                      <LinkLabel label={label} href={href} />
                    </a>
                  </motion.li>
                ))}
              </ul>
            </nav>
            <a
              href={primaryCta.href}
              {...externalProps(primaryCta.href)}
              className="mt-10 self-start bg-brand px-5 py-3 text-base font-medium text-white"
            >
              <LinkLabel label={primaryCta.label} href={primaryCta.href} />
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
