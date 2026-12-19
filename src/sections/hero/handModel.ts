import { BufferAttribute, BufferGeometry, Matrix4, Quaternion, Vector3, type Object3D, type SkinnedMesh } from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
// With the extension, so the bake script can load this file in Node.
import { loopSubdivide } from './subdivide.ts'

/*
 * Real hand geometry for the hero: the WebXR "generic hand" models (MIT,
 * scripts/hand-models), posed once in code, then smoothed.
 *
 * The models' joints all hang off the root (no parent chain), so posing is
 * done here as a chain: bending a knuckle carries every joint past it.
 * In the models' rest pose the fingers point down -Y and the arm runs up +Y.
 */

export type FingerName = 'thumb' | 'index' | 'middle' | 'ring' | 'pinky'

const CHAINS: Record<FingerName, string[]> = {
  thumb: ['thumb-metacarpal', 'thumb-phalanx-proximal', 'thumb-phalanx-distal', 'thumb-tip'],
  index: ['index-finger-metacarpal', 'index-finger-phalanx-proximal', 'index-finger-phalanx-intermediate', 'index-finger-phalanx-distal', 'index-finger-tip'],
  middle: ['middle-finger-metacarpal', 'middle-finger-phalanx-proximal', 'middle-finger-phalanx-intermediate', 'middle-finger-phalanx-distal', 'middle-finger-tip'],
  ring: ['ring-finger-metacarpal', 'ring-finger-phalanx-proximal', 'ring-finger-phalanx-intermediate', 'ring-finger-phalanx-distal', 'ring-finger-tip'],
  pinky: ['pinky-finger-metacarpal', 'pinky-finger-phalanx-proximal', 'pinky-finger-phalanx-intermediate', 'pinky-finger-phalanx-distal', 'pinky-finger-tip'],
}

export const FINGERS = Object.keys(CHAINS) as FingerName[]

/**
 * How one finger is bent. `curl` is per joint from the base (radians,
 * positive towards the palm); `spread` turns the finger sideways at its
 * knuckle.
 */
export type FingerPose = { curl: number[]; spread?: number }
export type HandPose = Partial<Record<FingerName, FingerPose>>

/** A joint after posing: where it is, which way the bone runs, which way the back of the hand faces. */
export type Joint = { position: Vector3; along: Vector3; dorsal: Vector3 }

export type BakedHand = {
  /** The smooth hand. */
  geometry: BufferGeometry
  /** The same hand before smoothing: what ships, smoothed again in the browser. */
  coarse: BufferGeometry
  /** Joints of each finger, base first, tip last. */
  joints: Record<FingerName, Joint[]>
  /** Centre and half-widths of the open end at the wrist, where a sleeve or forearm attaches. */
  wrist: { centre: Vector3; radius: { x: number; z: number } }
}

const X = new Vector3(1, 0, 0)
const Y = new Vector3(0, 1, 0)
const Z = new Vector3(0, 0, 1)

function findSkinnedMesh(root: Object3D): SkinnedMesh {
  let found: SkinnedMesh | undefined
  root.traverse((o) => {
    if ((o as SkinnedMesh).isSkinnedMesh) found = o as SkinnedMesh
  })
  if (!found) throw new Error('hand model has no skinned mesh')
  return found
}

/** Bends the joints of one finger, base outwards, each turn carrying the joints after it. */
function poseFinger(root: Object3D, chain: string[], pose: FingerPose) {
  const bones = chain.map((name) => {
    const bone = root.getObjectByName(name)
    if (!bone) throw new Error(`hand model has no ${name}`)
    return bone
  })
  const bind = bones.map((bone) => bone.matrixWorld.clone())
  let carried = new Matrix4()
  const pivot = new Vector3()
  const rotation = new Quaternion()
  const scale = new Vector3()

  bones.forEach((bone, i) => {
    const curl = pose.curl[i] ?? 0
    const spread = i === 1 ? (pose.spread ?? 0) : 0
    if (curl !== 0 || spread !== 0) {
      // The joint's axes as they are now, after the joints before it have turned.
      bind[i].decompose(pivot, rotation, scale)
      const now = new Quaternion().setFromRotationMatrix(new Matrix4().extractRotation(carried)).multiply(rotation)
      pivot.applyMatrix4(carried)
      // -Z runs along the bone, +Y out of the back of the hand: turning
      // about X by a negative angle bends towards the palm.
      const turn = new Matrix4().makeRotationAxis(X.clone().applyQuaternion(now), -curl)
      if (spread !== 0) turn.premultiply(new Matrix4().makeRotationAxis(Y.clone().applyQuaternion(now), spread))
      const about = new Matrix4()
        .makeTranslation(pivot.x, pivot.y, pivot.z)
        .multiply(turn)
        .multiply(new Matrix4().makeTranslation(-pivot.x, -pivot.y, -pivot.z))
      carried = about.multiply(carried)
    }
    const world = carried.clone().multiply(bind[i])
    const parentInverse = bone.parent ? bone.parent.matrixWorld.clone().invert() : new Matrix4()
    world.premultiply(parentInverse).decompose(bone.position, bone.quaternion, bone.scale)
  })
}

function jointOf(root: Object3D, name: string): Joint {
  const bone = root.getObjectByName(name)!
  const position = new Vector3()
  const rotation = new Quaternion()
  bone.matrixWorld.decompose(position, rotation, new Vector3())
  return {
    position,
    along: Z.clone().negate().applyQuaternion(rotation),
    dorsal: Y.clone().applyQuaternion(rotation),
  }
}

/**
 * Bends a loaded hand model into `pose` and bakes it into a plain mesh (no
 * skeleton: it holds that pose). Each subdivision makes it four times as
 * fine; 2 gives soft, round fingers at hero size.
 */
export function bakeHand(root: Object3D, pose: HandPose, subdivisions: number): BakedHand {
  root.updateMatrixWorld(true)
  const mesh = findSkinnedMesh(root)

  for (const finger of FINGERS) {
    const fingerPose = pose[finger]
    if (fingerPose) poseFinger(root, CHAINS[finger], fingerPose)
  }
  root.updateMatrixWorld(true)

  // Every vertex where the posed skeleton puts it.
  const source = mesh.geometry
  const positions = source.getAttribute('position')
  const baked = new Float32Array(positions.count * 3)
  const v = new Vector3()
  for (let i = 0; i < positions.count; i++) {
    v.fromBufferAttribute(positions, i)
    mesh.applyBoneTransform(i, v)
    v.applyMatrix4(mesh.matrixWorld)
    baked[i * 3] = v.x
    baked[i * 3 + 1] = v.y
    baked[i * 3 + 2] = v.z
  }
  let geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(baked, 3))
  if (source.index) geometry.setIndex(source.index.clone())
  // Weld the seams, round the surface off, then shade smoothly.
  geometry = mergeVertices(geometry, 1e-5)
  const coarse = geometry
  coarse.computeBoundingBox()
  for (let i = 0; i < subdivisions; i++) geometry = loopSubdivide(geometry)
  geometry.computeVertexNormals()
  geometry.computeBoundingBox()

  // The open end at the wrist: the ring of vertices furthest up the arm.
  const top = geometry.boundingBox!.max.y
  const ring: Vector3[] = []
  const p = geometry.getAttribute('position')
  for (let i = 0; i < p.count; i++) {
    if (p.getY(i) > top - 0.006) ring.push(new Vector3().fromBufferAttribute(p, i))
  }
  const centre = ring.reduce((sum, q) => sum.add(q), new Vector3()).divideScalar(Math.max(1, ring.length))
  // A wrist is oval: thinner from palm to back (x) than from thumb to little finger (z).
  const radius = {
    x: ring.reduce((max, q) => Math.max(max, Math.abs(q.x - centre.x)), 0),
    z: ring.reduce((max, q) => Math.max(max, Math.abs(q.z - centre.z)), 0),
  }

  const joints = Object.fromEntries(FINGERS.map((f) => [f, CHAINS[f].map((name) => jointOf(root, name))])) as Record<FingerName, Joint[]>
  return { geometry, coarse, joints, wrist: { centre, radius } }
}
