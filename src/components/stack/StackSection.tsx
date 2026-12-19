import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react'
import { useCallback, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { SectionProgressContext } from './section-progress'

type StackSectionProps = {
  /** Anchor id: links to `#id` scroll here. */
  id: string
  /** Accessible name of the section. */
  label: string
  /** First section: no rounded leading edge. */
  isFirst: boolean
  /** Last section: nothing covers it, so it never recedes. */
  isLast: boolean
  children: ReactNode
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const RADIUS = 32

/**
 * One full-screen panel of the stack. Every panel sticks to the top of the
 * screen, so the panel after it slides up over it. While it is being covered
 * it shrinks, tilts back and dims.
 *
 * Sticky elements report their stuck position, so the scroll range is read
 * from two zero-height markers in normal flow, one before and one after.
 */
export function StackSection({ id, label, isFirst, isLast, children }: StackSectionProps) {
  const startRef = useRef<HTMLDivElement>(null)
  const endRef = useRef<HTMLDivElement>(null)
  const sectionRef = useRef<HTMLElement>(null)
  const metrics = useRef({ start: 0, end: 0, viewport: 1 })

  const enter = useMotionValue(isFirst ? 1 : 0)
  const exit = useMotionValue(0)
  const progress = useMemo(() => ({ enter, exit }), [enter, exit])

  // A panel taller than the screen sticks by its bottom edge instead of its top.
  const [stickTop, setStickTop] = useState(0)

  const { scrollY } = useScroll()
  const reduceMotion = useReducedMotion()

  const update = useCallback(
    (y: number) => {
      const { start, end, viewport } = metrics.current
      enter.set(clamp01((y - (start - viewport)) / viewport))
      exit.set(isLast ? 0 : clamp01((y - (end - viewport)) / viewport))
    },
    [enter, exit, isLast],
  )

  useMotionValueEvent(scrollY, 'change', update)

  useLayoutEffect(() => {
    const measure = () => {
      const start = startRef.current
      const end = endRef.current
      const section = sectionRef.current
      if (!start || !end || !section) return
      const y = window.scrollY
      const viewport = window.innerHeight
      metrics.current = {
        start: start.getBoundingClientRect().top + y,
        end: end.getBoundingClientRect().top + y,
        viewport,
      }
      setStickTop(Math.min(0, viewport - section.offsetHeight))
      update(y)
    }

    measure()
    // Body size changes when any section above this one grows or shrinks.
    const observer = new ResizeObserver(measure)
    observer.observe(document.body)
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [update])

  const recede = !reduceMotion && !isLast
  const scale = useTransform(exit, [0, 1], [1, recede ? 0.88 : 1])
  const rotateX = useTransform(exit, [0, 1], [0, recede ? 7 : 0])
  const shade = useTransform(exit, [0, 1], [0, isLast ? 0 : 0.78])
  // Both values are read before any branch: the function form of useTransform
  // only follows the motion values it actually reads.
  const leadRadius = useTransform(() => {
    const entered = enter.get()
    const covered = exit.get()
    if (reduceMotion) return 0
    return Math.max(isFirst ? 0 : (1 - entered) * RADIUS, recede ? covered * RADIUS : 0)
  })
  const trailRadius = useTransform(() => {
    const covered = exit.get()
    return recede ? covered * RADIUS : 0
  })
  // Fully covered panels stop painting until they are uncovered again.
  const visibility = useTransform(() => (exit.get() >= 1 ? 'hidden' : 'visible'))

  return (
    <>
      <div ref={startRef} id={id} aria-hidden className="h-0" />
      <section
        ref={sectionRef}
        aria-label={label}
        className="sticky min-h-svh"
        style={{ top: stickTop }}
      >
        <motion.div
          className="relative min-h-svh overflow-hidden bg-ink"
          style={{
            scale,
            rotateX,
            transformPerspective: 1400,
            transformOrigin: '50% 40%',
            borderTopLeftRadius: leadRadius,
            borderTopRightRadius: leadRadius,
            borderBottomLeftRadius: trailRadius,
            borderBottomRightRadius: trailRadius,
            visibility,
          }}
        >
          <SectionProgressContext value={progress}>{children}</SectionProgressContext>

          {!isFirst && (
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-white/15"
            />
          )}
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-black"
            style={{ opacity: shade }}
          />
        </motion.div>
      </section>
      <div ref={endRef} aria-hidden className="h-0" />
    </>
  )
}
