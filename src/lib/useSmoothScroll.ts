import Lenis from 'lenis'
import { useReducedMotion } from 'motion/react'
import { useEffect } from 'react'

/**
 * Inertia scrolling for wheel and trackpad. Touch keeps the native scroll.
 * Anchor links (href="#id") glide to their target. Off when the visitor
 * asks for reduced motion.
 */
export function useSmoothScroll() {
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    if (reduceMotion) return
    const lenis = new Lenis({ autoRaf: true, lerp: 0.085, anchors: true })
    return () => lenis.destroy()
  }, [reduceMotion])
}
