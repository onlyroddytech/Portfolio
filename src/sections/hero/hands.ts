/**
 * Canvas drawing for the hero scene: the neon ring, and flat line-art hands
 * for browsers that can't show the 3D ones (HandsScene).
 *
 * Hands are defined in "hand units" (1 = wrist to fingertip), with the wrist
 * at the origin and the fingers pointing along +x, y pointing down. A
 * Placement maps them to the screen, mirrored for the hand on the right.
 */

export type Vec = { x: number; y: number }

export type Placement = { x: number; y: number; scale: number; angle: number; flip: 1 | -1 }

/** One finger: knuckle position, direction, and per-segment lengths and bends. */
type Finger = {
  base: Vec
  angle: number
  lengths: number[]
  /** Radius at each joint, knuckle first, tip last (one more than lengths). */
  radii: number[]
  /** Extra rotation at each joint after the first segment. */
  bends: number[]
}

export type HandPose = {
  index: Finger
  /** Middle, ring and little fingers, drawn back to front. */
  back: Finger[]
  thumb: Finger
}

export const NEON = {
  cyan: '#22d3ee',
  ice: '#a5f3fc',
  core: '#ecfeff',
  fill: '#03141b',
  fillBack: '#010a0e',
}

const TAU = Math.PI * 2

// ---------------------------------------------------------------- geometry

function toScreen(p: Vec, pl: Placement): Vec {
  const x = p.x * pl.flip * pl.scale
  const y = p.y * pl.scale
  const c = Math.cos(pl.angle)
  const s = Math.sin(pl.angle)
  return { x: pl.x + x * c - y * s, y: pl.y + x * s + y * c }
}

function jointsOf(f: Finger): Vec[] {
  const points = [f.base]
  let angle = f.angle
  let p = f.base
  f.lengths.forEach((length, i) => {
    if (i > 0) angle += f.bends[i - 1]
    p = { x: p.x + Math.cos(angle) * length, y: p.y + Math.sin(angle) * length }
    points.push(p)
  })
  return points
}

/** Where the index fingertip ends, in hand units. */
export function indexTip(pose: HandPose): Vec {
  const j = jointsOf(pose.index)
  const tip = j[j.length - 1]
  const prev = j[j.length - 2]
  const d = Math.hypot(tip.x - prev.x, tip.y - prev.y)
  const r = pose.index.radii[pose.index.radii.length - 1]
  return { x: tip.x + ((tip.x - prev.x) / d) * r, y: tip.y + ((tip.y - prev.y) / d) * r }
}

/** Positions a hand so its index fingertip lands on `target`. */
export function placeAt(target: Vec, tip: Vec, scale: number, angle: number, flip: 1 | -1): Placement {
  const offset = toScreen(tip, { x: 0, y: 0, scale, angle, flip })
  return { x: target.x - offset.x, y: target.y - offset.y, scale, angle, flip }
}

/** Two circles joined by their outer tangents: one tapered finger segment. Always clockwise. */
function addCapsule(path: Path2D, a: Vec, ra: number, b: Vec, rb: number) {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const d = Math.hypot(dx, dy)
  if (d <= Math.abs(ra - rb) + 1e-6) {
    const [c, r] = ra > rb ? [a, ra] : [b, rb]
    path.moveTo(c.x + r, c.y)
    path.arc(c.x, c.y, r, 0, TAU)
    return
  }
  const angle = Math.atan2(dy, dx)
  const phi = Math.acos((ra - rb) / d)
  path.moveTo(a.x + ra * Math.cos(angle + phi), a.y + ra * Math.sin(angle + phi))
  path.arc(a.x, a.y, ra, angle + phi, angle + TAU - phi)
  path.arc(b.x, b.y, rb, angle - phi, angle + phi)
  path.closePath()
}

/** Clockwise on screen, so overlapping shapes fill as one silhouette. */
function clockwise(points: Vec[]): Vec[] {
  let area = 0
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length]
    area += p.x * q.y - q.x * p.y
  })
  return area < 0 ? [...points].reverse() : points
}

/** Smooth closed outline through the points (corners rounded with curves). */
function addSmoothLoop(path: Path2D, raw: Vec[]) {
  const points = clockwise(raw)
  const n = points.length
  const mid = (a: Vec, b: Vec) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })
  const start = mid(points[n - 1], points[0])
  path.moveTo(start.x, start.y)
  points.forEach((p, i) => {
    const m = mid(p, points[(i + 1) % n])
    path.quadraticCurveTo(p.x, p.y, m.x, m.y)
  })
  path.closePath()
}

function addPolygon(path: Path2D, raw: Vec[]) {
  const points = clockwise(raw)
  path.moveTo(points[0].x, points[0].y)
  points.slice(1).forEach((p) => path.lineTo(p.x, p.y))
  path.closePath()
}

// ---------------------------------------------------------------- strokes

/** A bright line with a soft halo built from wider, fainter passes. */
function glowStroke(ctx: CanvasRenderingContext2D, path: Path2D, width: number, alpha: number) {
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  ctx.globalCompositeOperation = 'lighter'
  ctx.strokeStyle = NEON.cyan
  for (const [mult, a] of [
    [7, 0.05],
    [3.5, 0.12],
  ]) {
    ctx.lineWidth = width * mult
    ctx.globalAlpha = a * alpha
    ctx.stroke(path)
  }
  ctx.globalCompositeOperation = 'source-over'
  ctx.strokeStyle = NEON.ice
  ctx.lineWidth = width
  ctx.globalAlpha = alpha
  ctx.stroke(path)
  ctx.globalAlpha = 1
}

/**
 * Glowing rim around the silhouette only: the fill covers the inner half of
 * the stroke. Light along the inside of the edge gives it some volume.
 */
function silhouette(ctx: CanvasRenderingContext2D, path: Path2D, lw: number, alpha: number, fill: string) {
  glowStroke(ctx, path, lw * 2, alpha)
  ctx.fillStyle = fill
  ctx.fill(path)
  ctx.save()
  ctx.clip(path)
  ctx.globalCompositeOperation = 'lighter'
  ctx.strokeStyle = NEON.cyan
  for (const [mult, a] of [
    [22, 0.05],
    [10, 0.08],
    [4, 0.12],
  ]) {
    ctx.lineWidth = lw * mult
    ctx.globalAlpha = a * alpha
    ctx.stroke(path)
  }
  ctx.restore()
  ctx.globalAlpha = 1
}

/** Mechanical part: dark fill, every edge lit (seams stay visible). */
function plate(ctx: CanvasRenderingContext2D, path: Path2D, lw: number, alpha: number, fill: string) {
  ctx.fillStyle = fill
  ctx.fill(path)
  glowStroke(ctx, path, lw, alpha)
}

function thinLine(ctx: CanvasRenderingContext2D, points: Vec[], lw: number, alpha: number) {
  const path = new Path2D()
  path.moveTo(points[0].x, points[0].y)
  points.slice(1).forEach((p) => path.lineTo(p.x, p.y))
  ctx.lineCap = 'round'
  ctx.strokeStyle = NEON.ice
  ctx.lineWidth = lw
  ctx.globalAlpha = alpha
  ctx.stroke(path)
  ctx.globalAlpha = 1
}

// ---------------------------------------------------------------- poses

/** The human hand: index finger reaching, the others relaxed and drooping. */
export function humanPose(reach: number, t: number): HandPose {
  const sway = Math.sin(t * 1.1) * 0.03
  return {
    index: {
      base: { x: 0.46, y: -0.058 },
      angle: -0.03 - reach * 0.05,
      lengths: [0.21, 0.125, 0.1],
      radii: [0.05, 0.043, 0.037, 0.029],
      bends: [0.09 - reach * 0.07, 0.08 - reach * 0.06],
    },
    back: [
      {
        base: { x: 0.37, y: 0.02 },
        angle: 0.38 + sway,
        lengths: [0.16, 0.095, 0.085],
        radii: [0.044, 0.039, 0.034, 0.027],
        bends: [0.45, 0.35],
      },
      {
        base: { x: 0.41, y: -0.005 },
        angle: 0.26 + sway,
        lengths: [0.2, 0.12, 0.095],
        radii: [0.049, 0.044, 0.038, 0.03],
        bends: [0.42, 0.3],
      },
      {
        base: { x: 0.44, y: -0.03 },
        angle: 0.14 + sway * 0.6 - reach * 0.04,
        lengths: [0.22, 0.13, 0.1],
        radii: [0.052, 0.046, 0.04, 0.031],
        bends: [0.36 - reach * 0.08, 0.26],
      },
    ],
    // Starts inside the palm and hangs below the index finger.
    thumb: {
      base: { x: 0.2, y: 0.035 },
      angle: 0.75 - reach * 0.05,
      lengths: [0.14, 0.11, 0.09],
      radii: [0.052, 0.046, 0.039, 0.029],
      bends: [-0.5, -0.25],
    },
  }
}

/** The robotic hand: straighter fingers, with a small servo twitch. */
export function robotPose(reach: number, t: number): HandPose {
  const servo = Math.sin(t * 0.8) * 0.025
  return {
    index: {
      base: { x: 0.46, y: -0.058 },
      angle: -0.02 - reach * 0.04,
      lengths: [0.2, 0.125, 0.1],
      radii: [0.044, 0.04, 0.035, 0.028],
      bends: [0.06 - reach * 0.05, 0.05 - reach * 0.04],
    },
    back: [
      {
        base: { x: 0.37, y: 0.02 },
        angle: 0.4 + servo,
        lengths: [0.16, 0.095, 0.085],
        radii: [0.038, 0.034, 0.03, 0.025],
        bends: [0.42, 0.36],
      },
      {
        base: { x: 0.41, y: -0.005 },
        angle: 0.26 + servo,
        lengths: [0.19, 0.115, 0.095],
        radii: [0.041, 0.037, 0.033, 0.027],
        bends: [0.4, 0.34],
      },
      {
        base: { x: 0.44, y: -0.03 },
        angle: 0.12 - servo,
        lengths: [0.21, 0.125, 0.1],
        radii: [0.043, 0.039, 0.034, 0.027],
        bends: [0.36, 0.3],
      },
    ],
    thumb: {
      base: { x: 0.12, y: 0.05 },
      angle: 0.55,
      lengths: [0.18, 0.13, 0.1],
      radii: [0.06, 0.05, 0.043, 0.032],
      bends: [-0.4, -0.18],
    },
  }
}

// ---------------------------------------------------------------- hands

/**
 * The two sides of a finger as point lists, plus round caps at the tip and
 * base. Joined up they give one continuous outline with no seams at the
 * joints. "top" is the side facing up when the finger points right.
 */
function fingerSides(f: Finger) {
  const j = jointsOf(f)
  const dirs = j.slice(1).map((p, i) => {
    const d = Math.hypot(p.x - j[i].x, p.y - j[i].y)
    return { x: (p.x - j[i].x) / d, y: (p.y - j[i].y) / d }
  })
  // Direction at each joint: the average of the segments either side.
  const at = j.map((_, i) => {
    const a = dirs[Math.max(0, i - 1)]
    const b = dirs[Math.min(dirs.length - 1, i)]
    const d = Math.hypot(a.x + b.x, a.y + b.y)
    return { x: (a.x + b.x) / d, y: (a.y + b.y) / d }
  })
  const side = (sign: number) =>
    j.map((p, i) => ({ x: p.x + -at[i].y * f.radii[i] * sign, y: p.y + at[i].x * f.radii[i] * sign }))
  const cap = (centre: Vec, dir: Vec, r: number, from: number, to: number) => {
    const base = Math.atan2(dir.y, dir.x)
    return [0.25, 0.5, 0.75].map((t) => {
      const a = base + from + (to - from) * t
      return { x: centre.x + Math.cos(a) * r, y: centre.y + Math.sin(a) * r }
    })
  }
  const last = j.length - 1
  return {
    top: side(-1),
    bottom: side(1),
    tipCap: cap(j[last], at[last], f.radii[last], -Math.PI / 2, Math.PI / 2),
    baseCap: cap(j[0], at[0], f.radii[0], Math.PI / 2, (3 * Math.PI) / 2),
  }
}

/** A whole finger as one closed outline. */
function fingerLoop(f: Finger): Vec[] {
  const s = fingerSides(f)
  return [...s.top, ...s.tipCap, ...[...s.bottom].reverse(), ...s.baseCap]
}

/**
 * Forearm, palm and index finger traced as a single outline, so the rim
 * light follows only the real edge of the hand. Past 3 hand lengths the
 * forearm runs on straight for as long as armLength asks.
 */
function humanBodyLoop(index: Finger, armLength: number): Vec[] {
  const s = fingerSides(index)
  const underside = [...s.bottom].reverse().slice(0, -1)
  return [
    { x: -armLength, y: -0.07 },
    { x: -3, y: -0.07 },
    { x: -1.5, y: -0.079 },
    { x: -0.02, y: -0.086 },
    { x: 0.15, y: -0.094 },
    { x: 0.32, y: -0.106 },
    ...s.top,
    ...s.tipCap,
    ...underside,
    { x: 0.53, y: -0.008 },
    { x: 0.5, y: 0.02 },
    { x: 0.46, y: 0.048 },
    { x: 0.38, y: 0.08 },
    { x: 0.26, y: 0.1 },
    { x: 0.12, y: 0.1 },
    { x: -0.02, y: 0.088 },
    { x: -1.5, y: 0.13 },
    { x: -3, y: 0.19 },
    { x: -armLength, y: 0.19 },
  ]
}

/** Default forearm length, in hand lengths. Pass more to reach off a wide screen. */
const ARM = 3

/** Human hand: smooth silhouettes with a glowing rim, a few skin lines. */
export function drawHumanHand(ctx: CanvasRenderingContext2D, pose: HandPose, pl: Placement, lw: number, armLength = ARM) {
  const P = (p: Vec) => toScreen(p, pl)
  const shape = (points: Vec[]) => {
    const path = new Path2D()
    addSmoothLoop(path, points.map(P))
    return path
  }

  // Fingers further back are dimmer.
  pose.back.forEach((f, i) => silhouette(ctx, shape(fingerLoop(f)), lw, 0.45 + i * 0.14, NEON.fillBack))

  silhouette(ctx, shape(humanBodyLoop(pose.index, Math.max(ARM, armLength))), lw, 1, NEON.fill)

  // Tendons on the back of the hand and creases at the index knuckles.
  thinLine(ctx, [P({ x: 0.04, y: -0.052 }), P({ x: 0.24, y: -0.062 }), P({ x: 0.42, y: -0.07 })], lw * 0.7, 0.22)
  thinLine(ctx, [P({ x: 0.06, y: -0.02 }), P({ x: 0.26, y: -0.03 }), P({ x: 0.4, y: -0.035 })], lw * 0.7, 0.12)
  const j = jointsOf(pose.index)
  ;[1, 2].forEach((k) => {
    const a = j[k - 1]
    const b = j[k]
    const d = Math.hypot(b.x - a.x, b.y - a.y)
    const nx = (b.y - a.y) / d
    const ny = -(b.x - a.x) / d
    const r = pose.index.radii[k]
    thinLine(ctx, [P({ x: b.x + nx * r * 0.75, y: b.y + ny * r * 0.75 }), P({ x: b.x + nx * r * 0.1, y: b.y + ny * r * 0.1 })], lw * 0.7, 0.3)
  })

  silhouette(ctx, shape(fingerLoop(pose.thumb)), lw, 0.95, NEON.fill)
}

/** Joint: a lit ring with a bright core. */
function drawJoint(ctx: CanvasRenderingContext2D, c: Vec, r: number, lw: number, alpha: number) {
  const ring = new Path2D()
  ring.arc(c.x, c.y, r, 0, TAU)
  plate(ctx, ring, lw * 0.8, alpha, NEON.fill)
  ctx.fillStyle = NEON.core
  ctx.globalAlpha = alpha
  ctx.beginPath()
  ctx.arc(c.x, c.y, Math.max(1, r * 0.3), 0, TAU)
  ctx.fill()
  ctx.globalAlpha = 1
}

const ROBOT_PALM: Vec[] = [
  { x: 0, y: -0.088 },
  { x: 0.38, y: -0.102 },
  { x: 0.48, y: -0.075 },
  { x: 0.5, y: 0 },
  { x: 0.45, y: 0.075 },
  { x: 0.14, y: 0.1 },
  { x: 0, y: 0.08 },
]

/** Robotic hand: separate plates and joints, every seam lit. */
export function drawRobotHand(ctx: CanvasRenderingContext2D, pose: HandPose, pl: Placement, lw: number, armLength = ARM) {
  const S = pl.scale
  const end = -Math.max(ARM, armLength)
  const P = (p: Vec) => toScreen(p, pl)

  const finger = (f: Finger, alpha: number, fill: string) => {
    const j = jointsOf(f).map(P)
    for (let i = 0; i < j.length - 1; i++) {
      const a = j[i]
      const b = j[i + 1]
      const d = Math.hypot(b.x - a.x, b.y - a.y)
      const ux = (b.x - a.x) / d
      const uy = (b.y - a.y) / d
      const inset = f.radii[i] * S * 0.55
      const isTip = i === j.length - 2
      const from = { x: a.x + ux * inset, y: a.y + uy * inset }
      const to = isTip ? b : { x: b.x - ux * inset * 0.8, y: b.y - uy * inset * 0.8 }
      const segment = new Path2D()
      addCapsule(segment, from, f.radii[i] * S * 0.9, to, f.radii[i + 1] * S * 0.86)
      plate(ctx, segment, lw, alpha, fill)
    }
    j.slice(0, -1).forEach((p, i) => drawJoint(ctx, p, f.radii[i] * S * 0.62, lw, alpha))
  }

  pose.back.forEach((f, i) => finger(f, 0.4 + i * 0.13, NEON.fillBack))

  // Forearm: armoured sleeve with seams and a centre rail.
  const forearm = new Path2D()
  addPolygon(forearm, [
    P({ x: end, y: -0.125 }),
    P({ x: -3, y: -0.125 }),
    P({ x: -0.05, y: -0.085 }),
    P({ x: -0.05, y: 0.085 }),
    P({ x: -3, y: 0.125 }),
    P({ x: end, y: 0.125 }),
  ])
  plate(ctx, forearm, lw, 0.9, NEON.fill)
  for (const x of [-0.3, -0.6, -0.9, -1.2, -1.5]) {
    const h = 0.085 + ((-x - 0.05) / 2.95) * 0.04
    thinLine(ctx, [P({ x, y: -h }), P({ x, y: h })], lw * 0.8, 0.45)
  }
  thinLine(ctx, [P({ x: end, y: 0 }), P({ x: -0.16, y: 0 })], lw * 0.7, 0.25)

  // Palm plate with an inner panel and a power core.
  const palm = new Path2D()
  addPolygon(palm, ROBOT_PALM.map(P))
  plate(ctx, palm, lw, 1, NEON.fill)
  const centre = { x: 0.25, y: 0 }
  const panel = new Path2D()
  addPolygon(panel, ROBOT_PALM.map((p) => P({ x: centre.x + (p.x - centre.x) * 0.7, y: centre.y + (p.y - centre.y) * 0.7 })))
  ctx.strokeStyle = NEON.ice
  ctx.lineWidth = lw * 0.7
  ctx.globalAlpha = 0.3
  ctx.stroke(panel)
  ctx.globalAlpha = 1
  drawJoint(ctx, P({ x: 0.24, y: -0.004 }), 0.032 * S, lw, 1)

  drawJoint(ctx, P({ x: -0.02, y: 0 }), 0.07 * S, lw, 0.95)

  finger(pose.index, 1, NEON.fill)
  finger(pose.thumb, 0.9, NEON.fill)
}

// ---------------------------------------------------------------- ring

/** Neon ring. `drawn` 0 → 1 draws it in clockwise from the top. */
export function drawRing(ctx: CanvasRenderingContext2D, c: Vec, R: number, drawn: number, glow: number, t: number) {
  if (drawn <= 0) return
  const start = -Math.PI / 2
  const ring = new Path2D()
  ring.arc(c.x, c.y, R, start, start + TAU * drawn)
  const w = Math.max(2, R * 0.013)

  ctx.lineCap = 'round'
  ctx.globalCompositeOperation = 'lighter'
  ctx.strokeStyle = NEON.cyan
  for (const [mult, a] of [
    [16, 0.02],
    [10, 0.035],
    [6, 0.06],
    [3.5, 0.12],
    [2, 0.22],
  ]) {
    ctx.lineWidth = w * mult
    ctx.globalAlpha = Math.min(1, a * glow)
    ctx.stroke(ring)
  }
  ctx.strokeStyle = NEON.ice
  ctx.lineWidth = w
  ctx.globalAlpha = Math.min(1, 0.9 * glow)
  ctx.stroke(ring)
  ctx.strokeStyle = NEON.core
  ctx.lineWidth = w * 0.4
  ctx.globalAlpha = Math.min(1, glow)
  ctx.stroke(ring)

  // A brighter pulse travelling round the ring.
  if (drawn >= 1) {
    const head = t * 0.7
    const pulse = new Path2D()
    pulse.arc(c.x, c.y, R, head, head + 0.8)
    ctx.strokeStyle = NEON.core
    ctx.lineWidth = w * 1.6
    ctx.globalAlpha = Math.min(1, 0.35 * glow)
    ctx.stroke(pulse)
  }
  ctx.globalCompositeOperation = 'source-over'
  ctx.globalAlpha = 1
}
