import { BufferAttribute, BufferGeometry, Vector3 } from 'three'
import type { FingerName } from './handModel'
import { loopSubdivide } from './subdivide'

/*
 * Loads the hands baked by scripts/bake-hands.mts: a small manifest plus one
 * binary mesh per hand (16-bit positions across the bounding box, then
 * 16-bit triangle indices), smoothed here. Model units are metres; the arm
 * runs up +Y.
 */

type V3 = [number, number, number]
type JointData = { position: V3; along: V3; dorsal: V3 }
type NailData = { finger: FingerName; position: V3; along: V3; normal: V3; width: number; length: number }
type HandData = {
  file: string
  /** Smoothing steps to run after loading. */
  subdivisions: number
  vertices: number
  indices: number
  min: V3
  size: V3
  wrist: { centre: V3; radius: [number, number] }
  joints: Record<FingerName, JointData[]>
  nails?: NailData[]
}

export type Joint = { position: Vector3; along: Vector3; dorsal: Vector3 }
export type Nail = { finger: FingerName; position: Vector3; along: Vector3; normal: Vector3; width: number; length: number }

export type LoadedHand = {
  geometry: BufferGeometry
  joints: Record<FingerName, Joint[]>
  /** Centre of the open end at the wrist, and its half-widths across (x) and side to side (z). */
  wrist: { centre: Vector3; radius: { x: number; z: number } }
  /** The index fingertip's surface: where the hand "touches". */
  tip: Vector3
  /** Wrist to fingertip, in model units. */
  length: number
  nails: Nail[]
}

const v3 = (a: V3) => new Vector3(a[0], a[1], a[2])

function unpack(data: HandData, buffer: ArrayBuffer): LoadedHand {
  const quantised = new Int16Array(buffer, 0, data.vertices * 3)
  const positions = new Float32Array(data.vertices * 3)
  for (let i = 0; i < positions.length; i++) {
    const k = i % 3
    positions[i] = data.min[k] + ((quantised[i] / 32767 + 1) / 2) * data.size[k]
  }
  let geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(positions, 3))
  geometry.setIndex(new BufferAttribute(new Uint16Array(buffer, data.vertices * 6, data.indices), 1))
  for (let i = 0; i < data.subdivisions; i++) geometry = loopSubdivide(geometry)
  geometry.computeVertexNormals()

  const joints = Object.fromEntries(
    Object.entries(data.joints).map(([finger, list]) => [
      finger,
      list.map((j) => ({ position: v3(j.position), along: v3(j.along), dorsal: v3(j.dorsal) })),
    ]),
  ) as Record<FingerName, Joint[]>

  // The tip joint sits just inside the fingertip; the skin is a few millimetres on.
  const tipJoint = joints.index[joints.index.length - 1]
  const tip = tipJoint.position.clone().addScaledVector(tipJoint.along, 0.004)
  const centre = v3(data.wrist.centre)

  return {
    geometry,
    joints,
    wrist: { centre, radius: { x: data.wrist.radius[0], z: data.wrist.radius[1] } },
    tip,
    length: tip.distanceTo(centre),
    nails: (data.nails ?? []).map((n) => ({ ...n, position: v3(n.position), along: v3(n.along), normal: v3(n.normal) })),
  }
}

/** Fetches both hands from `base` (the folder holding hands.json). */
export async function loadBakedHands(base: string): Promise<{ human: LoadedHand; robot: LoadedHand }> {
  const response = await fetch(`${base}hands.json`)
  if (!response.ok) throw new Error(`hands.json: ${response.status}`)
  const manifest = (await response.json()) as { human: HandData; robot: HandData }
  const [human, robot] = await Promise.all(
    [manifest.human, manifest.robot].map(async (data) => {
      const bin = await fetch(`${base}${data.file}`)
      if (!bin.ok) throw new Error(`${data.file}: ${bin.status}`)
      return unpack(data, await bin.arrayBuffer())
    }),
  )
  return { human, robot }
}
