/*
 * The spark between the fingertips, drawn like a real electric arc: a
 * jagged discharge that re-forms every few frames, forks, flickers, lights
 * the air around it and throws off sparks that fall away.
 */

type Pt = { x: number; y: number }
type Particle = { x: number; y: number; vx: number; vy: number; life: number; max: number }

const CYAN = '34,211,238'
const ICE = '165,243,252'
const WHITE = '240,254,255'

/** Small seeded random, so the still (reduced-motion) frame is always the same. */
function seeded(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** A jagged line from a to b: split each segment at its middle and push the middle sideways, finer each pass. */
function jagged(a: Pt, b: Pt, roughness: number, passes: number, random: () => number): Pt[] {
  let points = [a, b]
  let offset = Math.hypot(b.x - a.x, b.y - a.y) * roughness
  for (let pass = 0; pass < passes; pass++) {
    const next: Pt[] = [points[0]]
    for (let i = 0; i < points.length - 1; i++) {
      const p = points[i]
      const q = points[i + 1]
      const dx = q.x - p.x
      const dy = q.y - p.y
      const length = Math.hypot(dx, dy) || 1
      const push = (random() * 2 - 1) * offset
      next.push({ x: (p.x + q.x) / 2 - (dy / length) * push, y: (p.y + q.y) / 2 + (dx / length) * push }, q)
    }
    points = next
    offset *= 0.55
  }
  return points
}

export class Spark {
  private main: Pt[] = []
  private branches: Pt[][] = []
  private flicker = 1
  private nextArcAt = 0
  private particles: Particle[] = []
  private random: () => number = Math.random

  /** Re-forms the arc now and then, and moves the sparks. `still` keeps one fixed arc and no sparks. */
  update(time: number, dt: number, a: Pt, b: Pt, power: number, size: number, still: boolean) {
    if (still) {
      this.random = seeded(7)
      this.form(a, b, size)
      this.flicker = 1
      this.particles = []
      return
    }
    this.random = Math.random
    if (power > 0 && time >= this.nextArcAt) {
      this.form(a, b, size)
      this.nextArcAt = time + 0.045 + Math.random() * 0.05
      // Mostly bright, now and then a near drop-out, like a real arc.
      this.flicker = Math.random() < 0.08 ? 0.2 : 0.6 + Math.random() * 0.4
    }

    // Throw sparks from the contact points and along the arc.
    if (power > 0.45) {
      let count = power * dt * 70
      while (count > 0) {
        if (Math.random() < count) this.emit(a, b, size)
        count -= 1
      }
    }
    const gravity = size * 1.3
    this.particles = this.particles.filter((p) => {
      p.life -= dt
      p.vx *= 1 - dt * 1.5
      p.vy = p.vy * (1 - dt * 1.5) + gravity * dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      return p.life > 0
    })
  }

  private form(a: Pt, b: Pt, size: number) {
    const random = this.random
    const gap = Math.hypot(b.x - a.x, b.y - a.y) || 1
    // Bow the arc a little to one side, then roughen it.
    const bow = (random() - 0.5) * gap * 0.5
    const mid = { x: (a.x + b.x) / 2 - ((b.y - a.y) / gap) * bow, y: (a.y + b.y) / 2 + ((b.x - a.x) / gap) * bow }
    this.main = [...jagged(a, mid, 0.35, 4, random), ...jagged(mid, b, 0.35, 4, random).slice(1)]

    // Forks: short jagged tendrils off the main arc, crawling over the fingertips.
    const forks = 1 + Math.floor(random() * 3)
    const direction = Math.atan2(b.y - a.y, b.x - a.x)
    this.branches = Array.from({ length: forks }, () => {
      const from = this.main[Math.floor((0.15 + random() * 0.7) * (this.main.length - 1))]
      const turn = (random() < 0.5 ? -1 : 1) * (0.5 + random() * 1.1)
      const length = Math.max(gap, size * 0.05) * (0.35 + random() * 0.6)
      const to = { x: from.x + Math.cos(direction + turn) * length, y: from.y + Math.sin(direction + turn) * length }
      return jagged(from, to, 0.3, 3, random)
    })
  }

  private emit(a: Pt, b: Pt, size: number) {
    const r = Math.random()
    const from = r < 0.35 ? a : r < 0.7 ? b : this.main[Math.floor(Math.random() * this.main.length)] ?? a
    const angle = Math.random() * Math.PI * 2
    const speed = size * (0.35 + Math.random() * 1.4)
    const max = 0.25 + Math.random() * 0.6
    this.particles.push({ x: from.x, y: from.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - size * 0.3, life: max, max })
  }

  draw(ctx: CanvasRenderingContext2D, a: Pt, b: Pt, power: number, size: number) {
    if (power <= 0 && this.particles.length === 0) return
    const intensity = power * this.flicker
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'

    if (intensity > 0) {
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
      // The air around the arc lights up.
      glow(ctx, mid, size * 0.42, `rgba(${CYAN},${0.2 * intensity})`, `rgba(${CYAN},0)`)
      glow(ctx, mid, size * 0.1, `rgba(${ICE},${0.22 * intensity})`, `rgba(${CYAN},0)`)

      // Forks, then the main arc: wide faint glow down to a white-hot core.
      for (const fork of this.branches) {
        line(ctx, fork, size * 0.018, `rgba(${CYAN},${0.18 * intensity})`)
        line(ctx, fork, Math.max(0.8, size * 0.004), `rgba(${ICE},${0.75 * intensity})`)
      }
      line(ctx, this.main, size * 0.055, `rgba(${CYAN},${0.08 * intensity})`)
      line(ctx, this.main, size * 0.022, `rgba(${CYAN},${0.22 * intensity})`)
      line(ctx, this.main, size * 0.009, `rgba(${ICE},${0.7 * intensity})`)
      line(ctx, this.main, Math.max(1, size * 0.0035), `rgba(${WHITE},${Math.min(1, 1.1 * intensity)})`)

      // Where the arc meets each fingertip: a hot point.
      for (const p of [a, b]) {
        glow(ctx, p, size * 0.035, `rgba(${WHITE},${0.9 * intensity})`, `rgba(${CYAN},0)`)
        glow(ctx, p, size * 0.012, `rgba(${WHITE},${intensity})`, `rgba(${WHITE},0)`)
      }
    }

    // Sparks: short streaks along their path, white when fresh, cyan as they cool.
    for (const p of this.particles) {
      const t = p.life / p.max
      ctx.strokeStyle = `rgba(${t > 0.5 ? WHITE : ICE},${Math.min(1, t * 1.4)})`
      ctx.lineWidth = Math.max(0.8, size * 0.0035)
      ctx.beginPath()
      ctx.moveTo(p.x, p.y)
      ctx.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03)
      ctx.stroke()
    }
    ctx.restore()
  }
}

function line(ctx: CanvasRenderingContext2D, points: Pt[], width: number, color: string) {
  if (points.length < 2) return
  ctx.beginPath()
  ctx.moveTo(points[0].x, points[0].y)
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y)
  ctx.lineWidth = width
  ctx.strokeStyle = color
  ctx.stroke()
}

function glow(ctx: CanvasRenderingContext2D, at: Pt, radius: number, inner: string, outer: string) {
  const fill = ctx.createRadialGradient(at.x, at.y, 0, at.x, at.y, radius)
  fill.addColorStop(0, inner)
  fill.addColorStop(1, outer)
  ctx.fillStyle = fill
  ctx.beginPath()
  ctx.arc(at.x, at.y, radius, 0, Math.PI * 2)
  ctx.fill()
}
