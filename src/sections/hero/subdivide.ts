import { BufferAttribute, BufferGeometry } from 'three'

/*
 * Loop subdivision, used twice on the hero's hands: by the bake script on
 * the full hand (to place the nails), and in the browser on the small mesh
 * that ships, so visitors download about 20 kB a hand instead of 330 kB.
 */

/**
 * One step of Loop subdivision: every triangle becomes four, and every point
 * moves towards the average of its neighbours, so the low-poly model turns
 * into a smooth surface. Open edges and edges shared by more than two
 * triangles are kept as creases.
 */
export function loopSubdivide(geometry: BufferGeometry): BufferGeometry {
  const source = geometry.getAttribute('position')
  const index = geometry.getIndex()
  if (!index) throw new Error('loopSubdivide needs an indexed geometry')
  const count = source.count
  const P = new Float64Array(count * 3)
  for (let i = 0; i < count; i++) {
    P[i * 3] = source.getX(i)
    P[i * 3 + 1] = source.getY(i)
    P[i * 3 + 2] = source.getZ(i)
  }
  const T = Array.from(index.array as ArrayLike<number>)

  // Each edge: its two ends and the corners opposite it.
  type Edge = { a: number; b: number; opposite: number[]; id: number }
  const edges = new Map<number, Edge>()
  const edgeOf = (a: number, b: number) => edges.get(a < b ? a * count + b : b * count + a)!
  for (let t = 0; t < T.length; t += 3) {
    for (let k = 0; k < 3; k++) {
      const a = T[t + k]
      const b = T[t + ((k + 1) % 3)]
      const c = T[t + ((k + 2) % 3)]
      const key = a < b ? a * count + b : b * count + a
      const edge = edges.get(key)
      if (edge) edge.opposite.push(c)
      else edges.set(key, { a, b, opposite: [c], id: 0 })
    }
  }

  // Neighbours of each point; crease neighbours apart, they alone shape a crease.
  const neighbours: Set<number>[] = Array.from({ length: count }, () => new Set())
  const creases: number[][] = Array.from({ length: count }, () => [])
  for (const { a, b, opposite } of edges.values()) {
    neighbours[a].add(b)
    neighbours[b].add(a)
    if (opposite.length !== 2) {
      creases[a].push(b)
      creases[b].push(a)
    }
  }

  const out = new Float32Array((count + edges.size) * 3)
  // Old points, moved.
  for (let v = 0; v < count; v++) {
    const crease = creases[v]
    let weightSelf: number
    let weightEach: number
    let around: Iterable<number>
    if (crease.length === 2) {
      ;[weightSelf, weightEach, around] = [3 / 4, 1 / 8, crease]
    } else if (crease.length > 2) {
      ;[weightSelf, weightEach, around] = [1, 0, []]
    } else {
      const n = neighbours[v].size
      const beta = n === 3 ? 3 / 16 : 3 / (8 * n)
      ;[weightSelf, weightEach, around] = [1 - n * beta, beta, neighbours[v]]
    }
    for (let k = 0; k < 3; k++) out[v * 3 + k] = P[v * 3 + k] * weightSelf
    for (const u of around) for (let k = 0; k < 3; k++) out[v * 3 + k] += P[u * 3 + k] * weightEach
  }
  // New points, one on each edge.
  let next = count
  for (const edge of edges.values()) {
    edge.id = next++
    const { a, b, opposite } = edge
    for (let k = 0; k < 3; k++) {
      out[edge.id * 3 + k] =
        opposite.length === 2
          ? (3 / 8) * (P[a * 3 + k] + P[b * 3 + k]) + (1 / 8) * (P[opposite[0] * 3 + k] + P[opposite[1] * 3 + k])
          : (P[a * 3 + k] + P[b * 3 + k]) / 2
    }
  }

  const faces: number[] = []
  for (let t = 0; t < T.length; t += 3) {
    const [a, b, c] = [T[t], T[t + 1], T[t + 2]]
    const ab = edgeOf(a, b).id
    const bc = edgeOf(b, c).id
    const ca = edgeOf(c, a).id
    faces.push(a, ab, ca, b, bc, ab, c, ca, bc, ab, bc, ca)
  }

  const result = new BufferGeometry()
  result.setAttribute('position', new BufferAttribute(out, 3))
  result.setIndex(faces)
  return result
}
