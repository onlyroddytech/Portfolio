import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import { useEffect, useRef } from 'react'
import { useSectionProgress } from '../../components/stack/section-progress'
import { heroText, profile } from '../../content'
import { ReachingHands } from './ReachingHands'
import { TerminalLine } from './TerminalLine'

const EASE = [0.16, 1, 0.3, 1] as const

/** Keeps hyphenated words like day-to-day on one line (U+2060 is an invisible no-break mark). */
const keepHyphenated = (text: string) => text.replace(/-/g, '-\u2060')

/** First section: a human hand and an AI hand reaching for each other. */
export function Hero() {
  const { exit } = useSectionProgress()
  const reduceMotion = useReducedMotion()
  const ringRef = useRef<HTMLDivElement>(null)

  // Pointer, -1 → 1 on each axis, smoothed: a little parallax on the hands.
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const smoothX = useSpring(pointerX, { stiffness: 50, damping: 18 })
  const smoothY = useSpring(pointerY, { stiffness: 50, damping: 18 })

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return
    const onMove = (event: PointerEvent) => {
      pointerX.set((event.clientX / window.innerWidth) * 2 - 1)
      pointerY.set((event.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [pointerX, pointerY])

  // The text lifts away and fades as the next section covers the hero.
  const textY = useTransform(exit, [0, 1], [0, reduceMotion ? 0 : -60])
  const textOpacity = useTransform(exit, [0, 0.6], [1, 0])

  return (
    // A size container, so the ring can be sized from the hero's width and height.
    <div className="relative h-svh min-h-[600px] w-full overflow-hidden bg-ink [container-type:size]">
      {/* The page heading stays for screen readers and search engines. */}
      <h1 className="sr-only">
        {profile.firstName} {profile.lastName}
      </h1>
      <ReachingHands
        ringRef={ringRef}
        exit={exit}
        pointerX={smoothX}
        pointerY={smoothY}
        className="pointer-events-none absolute inset-0 size-full"
      />

      {/* Ring and text are one block, centred with equal space above and below. */}
      <div className="flex h-full flex-col items-center justify-center px-6 py-20">
        {/* An empty box the size of the ring: the canvas draws the ring where this sits.
            It shrinks on short screens so the text always fits. */}
        <div ref={ringRef} aria-hidden className="min-h-0 w-full basis-[min(72cqw,52cqh)] md:basis-[min(40cqw,50cqh)]" />

        <motion.div
          className="relative mt-8 flex w-full shrink-0 flex-col items-center text-center md:mt-9"
          style={{ y: textY, opacity: textOpacity }}
        >
          <p className="flex flex-wrap justify-center gap-x-[0.25em] text-heading">
            <span className="sr-only">{heroText.headline}</span>
            {heroText.headline.split(' ').map((word, i) => (
              <motion.span
                key={i}
                aria-hidden
                initial={{ opacity: 0, y: 14, filter: 'blur(8px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ duration: 1.1, delay: 2.2 + i * 0.14, ease: EASE }}
              >
                {word}
              </motion.span>
            ))}
          </p>

          <motion.p
            className="mt-4 max-w-5xl text-statement text-balance text-white/60 md:mt-6"
            initial={{ opacity: 0, y: 12, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 1.1, delay: 2.8, ease: EASE }}
          >
            {keepHyphenated(heroText.subline)}
          </motion.p>

          <div className="mt-5 md:mt-8">
            <TerminalLine entries={heroText.terminal} delay={3600} />
          </div>
        </motion.div>
      </div>
    </div>
  )
}
