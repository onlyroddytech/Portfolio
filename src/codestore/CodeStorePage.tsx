import { AnimatePresence, motion, MotionConfig } from 'motion/react'
import { useState } from 'react'
import { Footer } from '../components/Footer'
import { Nav } from '../components/Nav'
import { codeStore } from '../content'
import { useSmoothScroll } from '../lib/useSmoothScroll'
import { KitCard } from './KitCard'
import { ContactOnIMessage, Reveal } from './parts'

/** This page's folder from the site's root: the nav and footer link back from here. */
const HERE = 'codestore/'
const ALL = 'All'
const EASE = [0.16, 1, 0.3, 1] as const

/** Categories in the order their first kit appears, "All" first. */
const CATEGORIES = [ALL, ...new Set(codeStore.kits.map((kit) => kit.category))]

/** Category buttons over the catalog, each with how many kits it holds. */
function CategoryFilter({ value, onChange }: { value: string; onChange: (category: string) => void }) {
  return (
    <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
      {CATEGORIES.map((category) => {
        const count = category === ALL ? codeStore.kits.length : codeStore.kits.filter((kit) => kit.category === category).length
        const active = category === value
        return (
          <button
            key={category}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(category)}
            className={`relative flex items-center gap-2 border px-3.5 py-2 text-sm transition-colors duration-300 ${
              active ? 'border-neon/60 text-white' : 'border-white/15 text-white/55 hover:border-white/35 hover:text-white/85'
            }`}
          >
            {active && (
              <motion.span
                layoutId="category-active"
                className="absolute inset-0 bg-white/6"
                transition={{ type: 'spring', stiffness: 420, damping: 36 }}
              />
            )}
            <span className="relative">{category}</span>
            <span className={`relative font-mono text-[11px] ${active ? 'text-neon' : 'text-white/35'}`}>{count}</span>
          </button>
        )
      })}
    </div>
  )
}

/**
 * The CodeStore page: websites and web apps whose code is for sale. A
 * catalog you can filter (each card leads to the kit's own page), how buying
 * works, and a way to ask for something that isn't here.
 */
export function CodeStorePage() {
  useSmoothScroll()
  const [category, setCategory] = useState(ALL)
  const kits = category === ALL ? codeStore.kits : codeStore.kits.filter((kit) => kit.category === category)

  return (
    <MotionConfig reducedMotion="user">
      <Nav here={HERE} />
      <main>
        {/* The fixed nav covers the top, so the space above is the nav plus the same gap as below. */}
        <section aria-labelledby="store-title" className="px-5 pt-40 pb-24 md:px-10 md:pt-52 md:pb-32">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.15, ease: EASE }}
            className="mb-12 md:mb-16"
          >
            <p className="hud-label mb-4 text-neon md:mb-5">{codeStore.label}</p>
            <h1 id="store-title" className="text-heading">
              {codeStore.title}
            </h1>
            <p className="mt-4 max-w-4xl text-statement text-white/60 md:mt-6">{codeStore.lead}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="mb-6 md:mb-8"
          >
            <CategoryFilter value={category} onChange={setCategory} />
          </motion.div>

          <ul aria-label="Websites and web apps" className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout" initial={false}>
              {kits.map((kit, i) => (
                <KitCard key={kit.slug} kit={kit} index={i} here={HERE} />
              ))}
            </AnimatePresence>
          </ul>
        </section>

        <section aria-labelledby="steps-title" className="border-t border-white/10 px-5 py-24 md:px-10 md:py-32">
          <Reveal>
            <h2 id="steps-title" className="hud-label mb-8 text-neon md:mb-10">
              How buying works
            </h2>
          </Reveal>
          <ol className="grid gap-px border border-white/10 bg-white/10 md:grid-cols-2 lg:grid-cols-4">
            {codeStore.steps.map((step, i) => (
              <li key={step.title} className="bg-ink">
                <Reveal delay={i * 0.08} className="h-full p-6 md:p-8">
                  <span className="font-mono text-xs text-neon">{String(i + 1).padStart(2, '0')}</span>
                  <h3 className="mt-4 text-2xl font-semibold tracking-[-0.02em] md:text-3xl">{step.title}</h3>
                  <p className="mt-3 text-base leading-snug text-white/60">{step.text}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="custom-title" className="border-t border-white/10 px-5 py-24 md:px-10 md:py-32">
          <Reveal>
            <h2 id="custom-title" className="text-heading">
              {codeStore.custom.title}
            </h2>
            <p className="mt-4 text-statement text-white/60 md:mt-6">{codeStore.custom.lead}</p>
            <div className="mt-10 md:mt-12">
              <ContactOnIMessage variant="solid" className="px-7 py-4 text-base md:px-9 md:py-5 md:text-lg" />
            </div>
          </Reveal>
        </section>
      </main>
      <Footer here={HERE} />
    </MotionConfig>
  )
}
