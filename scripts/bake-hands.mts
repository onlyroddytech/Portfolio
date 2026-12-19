/**
 * Bakes the hero's two hands: poses the WebXR hand models
 * (scripts/hand-models/left.glb and right.glb, MIT) and writes compact meshes
 * the page loads directly:
 *
 *   public/models/hands/human.bin, robot.bin   positions (int16) then indices (uint16)
 *   public/models/hands/hands.json             how to read them, plus joints, wrists and nails
 *
 * The meshes ship unsmoothed (about 20 kB each); the page smooths them with
 * the same subdivision this script uses to place the nails.
 *
 * Run with `npm run bake:hands` after changing src/sections/hero/handPoses.ts.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { bakeHand, FINGERS, type BakedHand, type HandPose } from '../src/sections/hero/handModel.ts'
import { HUMAN_POSE, ROBOT_POSE } from '../src/sections/hero/handPoses.ts'

const here = path.dirname(fileURLToPath(import.meta.url))
/** The original models (and their licence) live beside this script; only the baked meshes ship. */
const sourceDir = path.join(here, 'hand-models')
const dir = path.join(here, '../public/models/hands')
const SUBDIVISIONS = 2

async function load(file: string) {
  const buf = fs.readFileSync(path.join(sourceDir, file))
  const data = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)
  const gltf = await new Promise<{ scene: import('three').Object3D }>((resolve, reject) => new GLTFLoader().parse(data, '', resolve, reject))
  return gltf.scene
}

const round = (n: number) => Math.round(n * 1e5) / 1e5
const vec = (v: { x: number; y: number; z: number }) => [round(v.x), round(v.y), round(v.z)]

function write(name: string, hand: BakedHand) {
  const position = hand.coarse.getAttribute('position')
  const index = hand.coarse.index!
  const box = hand.coarse.boundingBox!
  if (position.count > 65535) throw new Error(`${name}: too many vertices for 16-bit indices`)

  // Positions as 16-bit steps across the bounding box.
  const min = [box.min.x, box.min.y, box.min.z]
  const size = [box.max.x - box.min.x, box.max.y - box.min.y, box.max.z - box.min.z]
  const quantised = new Int16Array(position.count * 3)
  for (let i = 0; i < position.count; i++) {
    for (let k = 0; k < 3; k++) {
      const t = ((position.getComponent(i, k) - min[k]) / size[k]) * 2 - 1
      quantised[i * 3 + k] = Math.round(t * 32767)
    }
  }
  const indices = Uint16Array.from(index.array as ArrayLike<number>)
  fs.writeFileSync(path.join(dir, `${name}.bin`), Buffer.concat([Buffer.from(quantised.buffer), Buffer.from(indices.buffer)]))

  return {
    file: `${name}.bin`,
    subdivisions: SUBDIVISIONS,
    vertices: position.count,
    indices: indices.length,
    min: min.map(round),
    size: size.map(round),
    wrist: { centre: vec(hand.wrist.centre), radius: [round(hand.wrist.radius.x), round(hand.wrist.radius.z)] },
    joints: Object.fromEntries(
      FINGERS.map((f) => [f, hand.joints[f].map((j) => ({ position: vec(j.position), along: vec(j.along), dorsal: vec(j.dorsal) }))]),
    ),
  }
}

/**
 * Where each fingernail sits on the human hand: rays find the skin on the
 * back of the last finger bone, and the finger's width there.
 */
function nails(hand: BakedHand) {
  const mesh = new Mesh(hand.geometry, new MeshBasicMaterial({ side: DoubleSide }))
  const ray = new Raycaster()
  const hit = (from: Vector3, dir: Vector3) => {
    ray.set(from, dir)
    return ray.intersectObject(mesh)[0]
  }
  return FINGERS.map((finger) => {
    const chain = hand.joints[finger]
    const tip = chain[chain.length - 1]
    const last = chain[chain.length - 2]
    const along = tip.position.clone().sub(last.position)
    const length = along.length()
    along.normalize()
    const dorsal = last.dorsal.clone().sub(along.clone().multiplyScalar(last.dorsal.dot(along))).normalize()
    const side = new Vector3().crossVectors(along, dorsal).normalize()
    const centre = last.position.clone().lerp(tip.position, 0.58)
    const top = hit(centre.clone().addScaledVector(dorsal, 0.05), dorsal.clone().negate())
    const a = hit(centre.clone().addScaledVector(side, 0.05), side.clone().negate())
    const b = hit(centre.clone().addScaledVector(side, -0.05), side)
    if (!top || !a || !b) throw new Error(`no skin found for the ${finger} nail`)
    const normal = top.face!.normal.clone().transformDirection(mesh.matrixWorld).normalize()
    return {
      finger,
      position: vec(top.point),
      along: vec(along),
      normal: vec(normal),
      width: round(a.point.distanceTo(b.point) * 0.62),
      length: round(length * (finger === 'thumb' ? 0.62 : 0.55)),
    }
  })
}

const hands: [string, string, HandPose][] = [
  ['human', 'left.glb', HUMAN_POSE],
  ['robot', 'right.glb', ROBOT_POSE],
]
const manifest: Record<string, unknown> = {}
for (const [name, file, pose] of hands) {
  const started = performance.now()
  const hand = bakeHand(await load(file), pose, SUBDIVISIONS)
  manifest[name] = { ...write(name, hand), ...(name === 'human' ? { nails: nails(hand) } : {}) }
  const bytes = fs.statSync(path.join(dir, `${name}.bin`)).size
  console.log(
    `${name}: ${hand.coarse.index!.count / 3} triangles shipped (${(bytes / 1024).toFixed(0)} KB), ${hand.geometry.index!.count / 3} after smoothing, ${(performance.now() - started).toFixed(0)} ms`,
  )
}
fs.writeFileSync(path.join(dir, 'hands.json'), JSON.stringify(manifest))
console.log('wrote', path.join(dir, 'hands.json'))
