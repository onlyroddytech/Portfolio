import { useReducedMotion, type MotionValue } from 'motion/react'
import { useEffect, useRef, type RefObject } from 'react'
import { drawHumanHand, drawRing, drawRobotHand, humanPose, indexTip, NEON, placeAt, robotPose } from './hands'
import type { HandsScene } from './HandsScene'
import { Spark } from './spark'

type ReachingHandsProps = {
  /**
   * An empty box laid out in the page where the ring belongs: the ring is
   * drawn centred on it, as tall as it is. It must share the canvases'
   * positioned parent.
   */
  ringRef: RefObject<HTMLElement | null>
  /** 0 → 1 while the hero is covered: the hands pull apart and the ring fades. */
  exit: MotionValue<number>
  /** Pointer position, -1 → 1 on each axis: a little parallax. */
  pointerX: MotionValue<number>
  pointerY: MotionValue<number>
  className?: string
}

/** Phones: below 768px wide, Tailwind's md breakpoint. */
const SMALL_SCREEN = 768

/** Seconds for one reach: apart → almost touching → apart. */
const CYCLE = 7
const INTRO_DELAY = 0.3
/** If the 3D hands still haven't loaded by now (a stalled connection), draw the flat ones instead. */
const LOAD_TIMEOUT = 15000
/** Wrist to index fingertip of the 3D hands, in the scene's hand sizes. */
const HAND_SIZE = 0.95

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t))
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3)
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)

type Mote = { x: number; y: number; speed: number; phase: number }

/** Whether this browser can draw WebGL 2 at all, tried on a throwaway canvas. */
function canUseWebGL() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return Boolean(gl)
  } catch {
    return false
  }
}

/**
 * A human hand and a robotic hand reaching for each other inside a neon
 * ring. They drift closer, almost touch, a spark jumps across, and they ease
 * apart again.
 *
 * Three layers: the ring and dust, the hands in 3D (WebGL, loaded after the
 * page), and the spark on top. Without WebGL the flat hands are drawn instead.
 */
export function ReachingHands({ ringRef, exit, pointerX, pointerY, className }: ReachingHandsProps) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const backRef = useRef<HTMLCanvasElement>(null)
  const frontRef = useRef<HTMLCanvasElement>(null)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const wrap = wrapRef.current
    const back = backRef.current
    const front = frontRef.current
    const ctx = back?.getContext('2d')
    const fx = front?.getContext('2d')
    const ringBox = ringRef.current
    if (!wrap || !back || !front || !ctx || !fx || !ringBox) return

    let width = 0
    let height = 0
    let dpr = 1
    let frame = 0
    let cleared = false
    let last = performance.now()
    const startedAt = last

    // Dust drifting up through the scene, positioned in ring radii from the centre.
    const motes: Mote[] = Array.from({ length: 70 }, () => ({
      x: (Math.random() * 2 - 1) * 1.8,
      y: (Math.random() * 2 - 1) * 1.8,
      speed: 0.02 + Math.random() * 0.05,
      phase: Math.random() * Math.PI * 2,
    }))
    const spark = new Spark()
    let centre = { x: 0, y: 0 }
    let R = 1

    // The 3D hands get their own canvas, made here so a remount never reuses a released WebGL context.
    const glCanvas = document.createElement('canvas')
    glCanvas.className = 'absolute inset-0 size-full'
    glCanvas.setAttribute('aria-hidden', 'true')
    wrap.insertBefore(glCanvas, front)

    // 'wait' until the 3D hands are ready (or have failed), then the hands come in.
    let mode: 'wait' | '3d' | 'flat' = 'wait'
    let handsFrom = 0
    let scene: HandsScene | null = null
    let cancelled = false

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = back.clientWidth
      height = back.clientHeight
      for (const [canvas, context] of [
        [back, ctx],
        [front, fx],
      ] as const) {
        canvas.width = Math.round(width * dpr)
        canvas.height = Math.round(height * dpr)
        context.setTransform(dpr, 0, 0, dpr, 0, 0)
      }
      // Layout offsets, so the panel's scale and tilt while it recedes don't skew them.
      R = Math.max(1, ringBox.offsetHeight / 2)
      centre = { x: width / 2, y: ringBox.offsetTop - back.offsetTop + R }
    }

    const draw = (now: number) => {
      const covered = exit.get()
      if (covered >= 1) {
        if (!cleared) {
          ctx.clearRect(0, 0, width, height)
          fx.clearRect(0, 0, width, height)
          scene?.clear()
        }
        cleared = true
        return
      }
      cleared = false

      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const time = reduceMotion ? 0 : (now - startedAt) / 1000
      const ringDrawn = reduceMotion ? 1 : easeOutCubic(clamp01((time - 0.1) / 1.6))
      // The hands' own clock starts once they're ready to show.
      const handsTime = reduceMotion || mode === 'wait' ? 0 : (now - handsFrom) / 1000
      const intro = mode === 'wait' ? 0 : reduceMotion ? 1 : easeOutExpo(clamp01((handsTime - INTRO_DELAY) / 2.6))

      const S = R * (width < SMALL_SCREEN ? 1.35 : 1.6)

      // 0 = furthest apart, 1 = almost touching. Still frame sits near the touch.
      const cycle = reduceMotion ? 0.92 : 0.5 - 0.5 * Math.cos(((handsTime - INTRO_DELAY) / CYCLE) * Math.PI * 2)
      const reach = easeInOut(clamp01(cycle))
      const gap = S * (0.22 - 0.15 * reach)

      // Off-screen during the intro, pulled apart again on exit.
      const spread = (1 - intro) * width * 0.7 + covered * covered * width * 0.5
      const px = pointerX.get()
      const py = pointerY.get()
      const humanTip = {
        x: centre.x - gap / 2 - spread + px * S * 0.025,
        y: centre.y + Math.sin(time * 0.9) * S * 0.012 + py * S * 0.02,
      }
      const robotTip = {
        x: centre.x + gap / 2 + spread - px * S * 0.012,
        y: centre.y + Math.cos(time * 0.75) * S * 0.01 - py * S * 0.01,
      }
      const humanAngle = -0.12 + Math.sin(time * 0.6) * 0.015
      const robotAngle = -0.12 + Math.sin(time * 0.8) * 0.006

      ctx.clearRect(0, 0, width, height)
      const fade = 1 - covered

      // Dust.
      ctx.fillStyle = NEON.ice
      for (const m of motes) {
        if (!reduceMotion) m.y -= m.speed * dt
        if (m.y < -1.8) m.y += 3.6
        ctx.globalAlpha = (0.12 + 0.3 * (0.5 + 0.5 * Math.sin(time * 1.5 + m.phase))) * fade * ringDrawn
        ctx.fillRect(centre.x + m.x * R, centre.y + m.y * R, 1.4, 1.4)
      }
      ctx.globalAlpha = 1

      // Spark strength: the arc jumps across in the last stretch before the fingertips meet.
      const power = mode !== 'wait' && intro > 0.97 ? clamp01((reach - 0.75) / 0.2) * (1 - covered) : 0

      const glow = (0.85 + Math.sin(time * 1.4) * 0.12 + power * 0.5) * fade
      const ringRadius = R * (1 + covered * 0.25)
      drawRing(ctx, centre, ringRadius, ringDrawn, glow, time)

      if (mode === '3d' && scene) {
        scene.render({
          width,
          height,
          dpr,
          human: { tip: humanTip, scale: S * HAND_SIZE, angle: humanAngle },
          robot: { tip: robotTip, scale: S * HAND_SIZE, angle: robotAngle },
          ring: { x: centre.x, y: centre.y, radius: ringRadius, glow: glow * ringDrawn },
          spark: { x: (humanTip.x + robotTip.x) / 2, y: (humanTip.y + robotTip.y) / 2, power },
        })
      } else if (mode === 'flat') {
        const human = humanPose(reach, time)
        const robot = robotPose(reach, time)
        const lw = Math.max(1, R / 200)
        // Long enough that both forearms always run off the screen edge, even when the ring is small.
        const armLength = width / S + 1
        drawHumanHand(ctx, human, placeAt(humanTip, indexTip(human), S, humanAngle, 1), lw, armLength)
        drawRobotHand(ctx, robot, placeAt(robotTip, indexTip(robot), S, -0.12, -1), lw, armLength)
      }

      fx.clearRect(0, 0, width, height)
      spark.update(time, dt, humanTip, robotTip, power, S, Boolean(reduceMotion))
      spark.draw(fx, humanTip, robotTip, power, S)
    }

    let timeout = 0
    const begin = (next: '3d' | 'flat') => {
      if (cancelled || mode !== 'wait') return
      mode = next
      handsFrom = performance.now()
      window.clearTimeout(timeout)
      if (reduceMotion) draw(performance.now())
    }
    timeout = window.setTimeout(() => begin('flat'), LOAD_TIMEOUT)

    if (canUseWebGL()) {
      import('./HandsScene')
        .then(async ({ HandsScene, loadHands }) => {
          const hands = await loadHands()
          if (cancelled || mode !== 'wait') return
          scene = new HandsScene(glCanvas, hands)
          begin('3d')
        })
        .catch(() => begin('flat'))
    } else {
      begin('flat')
    }

    const loop = (now: number) => {
      draw(now)
      frame = requestAnimationFrame(loop)
    }

    resize()
    const observer = new ResizeObserver(() => {
      resize()
      if (reduceMotion) draw(performance.now())
    })
    observer.observe(back)
    // The ring moves whenever anything laid out around it changes size (the text, as fonts load).
    for (const el of ringBox.parentElement?.children ?? [ringBox]) observer.observe(el)

    let unsubscribe = () => {}
    if (reduceMotion) {
      draw(performance.now())
      unsubscribe = exit.on('change', () => draw(performance.now()))
    } else {
      frame = requestAnimationFrame(loop)
    }

    return () => {
      cancelled = true
      window.clearTimeout(timeout)
      cancelAnimationFrame(frame)
      observer.disconnect()
      unsubscribe()
      scene?.dispose()
      glCanvas.remove()
    }
  }, [ringRef, exit, pointerX, pointerY, reduceMotion])

  return (
    // The arms fade into the dark at the left and right edges.
    <div
      ref={wrapRef}
      aria-hidden
      className={`${className ?? ''} [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)] md:[mask-image:linear-gradient(to_right,transparent,black_20%,black_80%,transparent)]`}
    >
      <canvas ref={backRef} className="absolute inset-0 size-full" />
      <canvas ref={frontRef} className="absolute inset-0 size-full" />
    </div>
  )
}
