import { motion } from 'motion/react'
import { useState, type ReactNode } from 'react'
import type { Offer } from '../content'
import { CheckIcon, ServerIcon, SlidersIcon } from './icons'
import { CtaLink, SectionIntro, SectionPanel } from './Section'
import { useReveal } from './stack/section-progress'

/** One offer: name, price, a line about it, an optional perk, what's included, and its button. */
function OfferCard({ offer, index, perk }: { offer: Offer; index: number; perk?: string }) {
  const reveal = useReveal(index)

  return (
    <motion.article
      style={reveal}
      className={`flex flex-col border p-6 transition-colors duration-500 md:p-7 lg:p-6 ${
        offer.featured ? 'border-neon/45 hover:border-neon/80' : 'border-white/12 hover:border-white/30'
      }`}
    >
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="text-2xl font-semibold tracking-[-0.02em] md:text-3xl">{offer.name}</h3>
        <span className="font-mono text-xs text-white/35">{String(index + 1).padStart(2, '0')}</span>
      </div>

      <p className="mt-4 flex flex-wrap items-baseline gap-x-2">
        <span className="text-[clamp(2.25rem,3.2vw,3rem)] leading-none font-semibold tracking-[-0.03em]">
          {offer.price}
        </span>
        <span className="font-mono text-sm text-white/45">
          {offer.currency}
          {offer.period && ` / ${offer.period}`}
        </span>
      </p>
      <p className="mt-3 text-base text-white/60">{offer.description}</p>

      {perk && (
        <p className="mt-5 flex items-center gap-2.5 self-start border border-neon/30 px-3 py-2 text-sm text-neon">
          <ServerIcon className="size-4 shrink-0" />
          {perk}
        </p>
      )}

      <ul className="mt-5 space-y-2.5 border-t border-white/10 pt-5">
        {offer.features.map((feature) => (
          <li key={feature} className="flex gap-3 text-[0.9375rem] leading-snug text-white/75">
            <CheckIcon className="mt-0.5 size-4 shrink-0 text-neon/80" />
            {feature}
          </li>
        ))}
      </ul>

      {/* Pushed to the bottom so both cards' buttons line up. */}
      <div className="mt-auto pt-7">
        <CtaLink
          href={offer.cta.href}
          label={offer.cta.label}
          variant={offer.featured ? 'solid' : 'outline'}
          className="px-6 py-3.5 text-base"
        />
      </div>
    </motion.article>
  )
}

type View = 'offers' | 'custom'

/** Two buttons under the heading: the ready-made offers, or build your own. */
function ViewSwitch({ id, view, onChange, labels }: { id: string; view: View; onChange: (view: View) => void; labels: Record<View, string> }) {
  return (
    <div role="group" aria-label="Choose a view" className="mt-8 inline-flex border border-white/15 p-1 md:mt-10">
      {(['offers', 'custom'] as const).map((v) => (
        <button
          key={v}
          type="button"
          aria-pressed={view === v}
          onClick={() => onChange(v)}
          className={`relative px-4 py-2 text-sm transition-colors duration-300 ${
            view === v ? 'text-white' : 'text-white/55 hover:text-white/85'
          }`}
        >
          {view === v && (
            <motion.span
              layoutId={`${id}-view`}
              className="absolute inset-0 bg-white/10"
              transition={{ type: 'spring', stiffness: 420, damping: 36 }}
            />
          )}
          <span className="relative flex items-center gap-2">
            {v === 'custom' && <SlidersIcon className="size-4 text-neon" />}
            {labels[v]}
          </span>
        </button>
      ))}
    </div>
  )
}

/**
 * The offers and the builder share one spot. Side by side (tablet and up) both
 * stay laid out, one hidden, so the section keeps its height and nothing jumps
 * when switching. Stacked on phones, the hidden one is taken out entirely.
 */
const layer = (active: boolean) =>
  `col-start-1 row-start-1 transition-[opacity,translate,visibility] duration-500 ease-out-expo motion-reduce:transition-none ${
    active ? 'visible translate-y-0 opacity-100 starting:opacity-0' : 'pointer-events-none invisible translate-y-4 opacity-0 max-md:hidden'
  }`

type OffersSectionProps = {
  index: number
  label: string
  title: string
  lead?: string
  offers: Offer[]
  /** Shown on every card, e.g. a free extra that comes with each plan. */
  perk?: string
  /** A build-your-own view, reached from a switch under the heading. */
  custom?: { content: ReactNode; labels: Record<View, string> }
}

/** A section of offers: the heading, then the cards, or the builder in their place. */
export function OffersSection({ index, label, title, lead, offers, perk, custom }: OffersSectionProps) {
  const [view, setView] = useState<View>('offers')
  const cards = offers.map((offer, i) => <OfferCard key={offer.name} offer={offer} index={i} perk={perk} />)

  return (
    <SectionPanel>
      {/* Wide screens: heading on the left, cards beside it, so it all fits one screen. */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr]">
        <SectionIntro
          index={index}
          label={label}
          title={title}
          lead={lead}
          className="md:col-span-2 lg:col-span-1 lg:mb-0"
        >
          {custom && <ViewSwitch id={label} view={view} onChange={setView} labels={custom.labels} />}
        </SectionIntro>

        {custom ? (
          <div className="grid md:col-span-2">
            <div className={layer(view === 'offers')} inert={view !== 'offers'}>
              <div className="grid gap-6 md:grid-cols-2">{cards}</div>
            </div>
            <div className={layer(view === 'custom')} inert={view !== 'custom'}>
              {custom.content}
            </div>
          </div>
        ) : (
          cards
        )}
      </div>
    </SectionPanel>
  )
}
