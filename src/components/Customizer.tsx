import { motion, useReducedMotion, useSpring, useTransform } from 'motion/react'
import { useEffect, useId, type ReactNode } from 'react'
import { formatXaf } from '../lib/price'
import { CheckIcon } from './icons'
import { CtaLink } from './Section'

/** Matches the 1.25rem thumb in .range-input (index.css), so the lit track ends under its centre. */
const THUMB_PX = 20

type RangeControlProps = {
  label: string
  value: number
  min: number
  max: number
  step: number
  onChange: (value: number) => void
  /** How a value reads: 45 → "45 min". */
  format: (value: number) => string
}

/** A slider to drag: label and live value above, min and max below. */
export function RangeControl({ label, value, min, max, step, onChange, format }: RangeControlProps) {
  const id = useId()
  const pct = ((value - min) / (max - min)) * 100

  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-[0.9375rem] text-white/75">
          {label}
        </label>
        <output htmlFor={id} className="font-mono text-sm text-neon">
          {format(value)}
        </output>
      </div>
      <div className="relative mt-1 h-8">
        <div aria-hidden className="absolute inset-x-0 top-1/2 h-px bg-white/15" />
        <div
          aria-hidden
          className="absolute top-1/2 left-0 h-px bg-neon"
          style={{ width: `calc(${pct}% + ${(0.5 - pct / 100) * THUMB_PX}px)` }}
        />
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="range-input absolute inset-0"
        />
      </div>
      <div aria-hidden className="flex justify-between font-mono text-[0.6875rem] text-white/30">
        <span>{format(min)}</span>
        <span>{format(max)}</span>
      </div>
    </div>
  )
}

type SwitchControlProps = {
  label: string
  /** What it includes, under the label. */
  description?: string
  /** A short note under that, e.g. what it adds to the price. */
  hint?: string
  checked: boolean
  onChange: (checked: boolean) => void
}

/** An on/off extra. */
export function SwitchControl({ label, description, hint, checked, onChange }: SwitchControlProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 text-left"
    >
      <span>
        <span className="block text-[0.9375rem] text-white/75">{label}</span>
        {description && <span className="mt-0.5 block text-sm text-white/45">{description}</span>}
        {hint && <span className="mt-0.5 block font-mono text-xs text-white/35">{hint}</span>}
      </span>
      <span
        aria-hidden
        className={`relative h-6 w-11 shrink-0 border transition-colors duration-300 ${checked ? 'border-neon' : 'border-white/25'}`}
      >
        <span
          className={`absolute top-1 left-1 size-3.5 transition-[translate,background-color] duration-300 ease-out-expo ${
            checked ? 'translate-x-5 bg-neon' : 'bg-white/45'
          }`}
        />
      </span>
    </button>
  )
}

type ChipsControlProps = {
  label: string
  options: string[]
  selected: string[]
  onChange: (selected: string[]) => void
}

/** Topics to pick, any number of them. */
export function ChipsControl({ label, options, selected, onChange }: ChipsControlProps) {
  const toggle = (option: string) =>
    onChange(selected.includes(option) ? selected.filter((o) => o !== option) : [...selected, option])

  return (
    <fieldset>
      <legend className="text-[0.9375rem] text-white/75">
        {label} <span className="text-white/35">(pick any)</span>
      </legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((option) => {
          const on = selected.includes(option)
          return (
            <button
              key={option}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(option)}
              className={`border px-3 py-1.5 text-sm transition-colors duration-300 ${
                on ? 'border-neon text-neon' : 'border-white/15 text-white/60 hover:border-white/35 hover:text-white/85'
              }`}
            >
              {option}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}

/** The price counting up or down to its new value as the sliders move. */
function AnimatedPrice({ value, className }: { value: number; className?: string }) {
  const reduceMotion = useReducedMotion()
  const spring = useSpring(value, { stiffness: 140, damping: 24 })
  useEffect(() => {
    if (reduceMotion) spring.jump(value)
    else spring.set(value)
  }, [value, reduceMotion, spring])
  const text = useTransform(spring, (v) => formatXaf(Math.round(v / 100) * 100))

  return (
    <>
      <motion.span aria-hidden className={className}>
        {text}
      </motion.span>
      <span className="sr-only" aria-live="polite">
        {formatXaf(value)}
      </span>
    </>
  )
}

type CustomizerProps = {
  /** The sliders, switches and chips. */
  controls: ReactNode
  price: number
  /** "month" shows "XAF / month". Leave out for a one-time price. */
  period?: string
  /** What the visitor has put together, one line each. */
  summary: string[]
  cta: { label: string; href: string }
}

/** Controls on one side, the live estimate and a request button on the other. */
export function Customizer({ controls, price, period, summary, cta }: CustomizerProps) {
  return (
    <div className="grid h-full border border-white/12 md:grid-cols-[1.25fr_1fr]">
      <div className="space-y-6 p-6 md:p-7 lg:space-y-5 lg:p-6">
        <div>
          <p className="hud-label text-neon">Build your own</p>
          <p className="mt-2 text-[0.9375rem] text-white/55">Drag the sliders. The estimate updates as you go.</p>
        </div>
        {controls}
      </div>

      <div className="flex flex-col border-t border-white/12 p-6 md:border-t-0 md:border-l md:p-7 lg:p-6">
        <p className="hud-label text-white/45">Your estimate</p>
        <p className="mt-4 flex flex-wrap items-baseline gap-x-2">
          <AnimatedPrice
            value={price}
            className="text-[clamp(2.25rem,3.2vw,3rem)] leading-none font-semibold tracking-[-0.03em] tabular-nums"
          />
          <span className="font-mono text-sm text-white/45">
            XAF{period && ` / ${period}`}
          </span>
        </p>
        <ul className="mt-5 space-y-2.5 border-t border-white/10 pt-5">
          {summary.map((line) => (
            <li key={line} className="flex gap-3 text-[0.9375rem] leading-snug text-white/75">
              <CheckIcon className="mt-0.5 size-4 shrink-0 text-neon/80" />
              {line}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-white/40">An estimate. I'll confirm the final price with you on WhatsApp.</p>
        <div className="mt-auto pt-6">
          <CtaLink href={cta.href} label={cta.label} className="px-6 py-3.5 text-base" />
        </div>
      </div>
    </div>
  )
}
