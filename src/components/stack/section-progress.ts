import { useReducedMotion, useTransform, type MotionValue } from 'motion/react'
import { createContext, useContext } from 'react'

export type SectionProgress = {
  /** 0 while the section is below the screen, 1 once its top reaches the top. */
  enter: MotionValue<number>
  /** 0 until the next section starts sliding over it, 1 once fully covered. */
  exit: MotionValue<number>
}

export const SectionProgressContext = createContext<SectionProgress | null>(null)

/** Scroll progress of the StackSection this component sits in. */
export function useSectionProgress(): SectionProgress {
  const progress = useContext(SectionProgressContext)
  if (!progress) throw new Error('useSectionProgress must be used inside a StackSection')
  return progress
}

/**
 * Style for the nth item in a section (0 first): it rises and fades in while
 * the section slides up, a beat after the item before it.
 */
export function useReveal(order: number) {
  const { enter } = useSectionProgress()
  const reduceMotion = useReducedMotion()
  const from = Math.min(0.35 + order * 0.1, 0.8)
  const to = Math.min(from + 0.45, 1)
  return {
    y: useTransform(enter, [from, to], [reduceMotion ? 0 : 70, 0]),
    opacity: useTransform(enter, [from, to], [0, 1]),
  }
}
