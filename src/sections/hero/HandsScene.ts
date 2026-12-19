import {
  ACESFilmicToneMapping,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  Group,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  PerspectiveCamera,
  PMREMGenerator,
  PointLight,
  Quaternion,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  Vector3,
  WebGLRenderer,
  type BufferGeometry,
  type Material,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { loadBakedHands, type LoadedHand } from './bakedHands'

/*
 * The hero's two hands in 3D: real hand geometry, skin and chrome, lit by
 * the neon ring behind them and by the spark between the fingertips.
 *
 * World units are CSS pixels on the z = 0 plane, so the page can place a
 * fingertip on an exact point of the canvas.
 */

/** Where one hand goes: its index fingertip on `tip` (canvas pixels), wrist to fingertip `scale` pixels long. */
export type HandPlacement = { tip: { x: number; y: number }; scale: number; angle: number }

export type HandsFrame = {
  width: number
  height: number
  dpr: number
  human: HandPlacement
  robot: HandPlacement
  /** The neon ring: lights the hands from behind. */
  ring: { x: number; y: number; radius: number; glow: number }
  /** The spark between the fingertips: 0 = none, 1 = full. */
  spark: { x: number; y: number; power: number }
}

/** Skin tones (back of the hand, palm) and nails. Change freely. */
const SKIN = '#7d4b31'
const PALM = '#b9846a'
const NAIL = '#c99a88'
const CYAN = '#22d3ee'

const FOV = 26
/** How far each hand turns the back of its hand towards the viewer, in radians. */
const ROLL = { human: 0.5, robot: 0.38 }
/** Sleeve and forearm length in model units (metres): always past the screen edge. */
const ARM_LENGTH = 3

const X = new Vector3(1, 0, 0)
const Z = new Vector3(0, 0, 1)

/** Model space → screen: fingers (-Y) point at the other hand, palms face down, thumbs towards the viewer. */
const BASE = {
  // Left hand on the left, pointing right.
  human: new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(new Vector3(0, -1, 0), new Vector3(-1, 0, 0), new Vector3(0, 0, -1))),
  // Right hand on the right, pointing left.
  robot: new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(new Vector3(0, 1, 0), new Vector3(1, 0, 0), new Vector3(0, 0, -1))),
}

/** Lets a material read the model-space position and normal in its fragment shader. */
const MODEL_SPACE_VERTEX = (shader: { vertexShader: string }) => {
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vObjPos;\nvarying vec3 vObjNormal;')
    .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvObjNormal = objectNormal;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvObjPos = position;')
}

/** Skin: warm brown with a lighter palm, soft sheen at the edges where light scatters through. */
function skinMaterial(palmDirection: Vector3) {
  const material = new MeshPhysicalMaterial({
    color: SKIN,
    roughness: 0.52,
    sheen: 0.45,
    sheenColor: new Color('#ff9a78'),
    sheenRoughness: 0.55,
    clearcoat: 0.12,
    clearcoatRoughness: 0.5,
    envMapIntensity: 0.55,
  })
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uPalmDir = { value: palmDirection }
    shader.uniforms.uPalmColor = { value: new Color(PALM) }
    MODEL_SPACE_VERTEX(shader)
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vObjPos;\nvarying vec3 vObjNormal;\nuniform vec3 uPalmDir;\nuniform vec3 uPalmColor;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float palm = smoothstep(-0.15, 0.75, dot(normalize(vObjNormal), uPalmDir));
        diffuseColor.rgb = mix(diffuseColor.rgb, uPalmColor, palm * 0.8);`,
      )
  }
  return material
}

/**
 * Chrome with a dark, cyan-lit seam at every finger joint, so the hand reads
 * as built rather than born. The index fingertip glows with the spark.
 */
function robotMaterial(hand: LoadedHand) {
  const seams: { position: Vector3; along: Vector3 }[] = []
  for (const finger of ['index', 'middle', 'ring', 'pinky'] as const) seams.push(...hand.joints[finger].slice(1, 4))
  seams.push(...hand.joints.thumb.slice(1, 3))

  const uniforms = {
    uJointPos: { value: seams.map((j) => j.position) },
    uJointDir: { value: seams.map((j) => j.along) },
    uSeamColor: { value: new Color(CYAN) },
    uSeamGlow: { value: 0.9 },
    uTip: { value: hand.tip },
    uTipGlow: { value: 0 },
  }
  const material = new MeshPhysicalMaterial({
    color: '#c9d2db',
    metalness: 1,
    roughness: 0.2,
    clearcoat: 0.5,
    clearcoatRoughness: 0.15,
  })
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    MODEL_SPACE_VERTEX(shader)
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        #define SEAMS ${seams.length}
        varying vec3 vObjPos;
        varying vec3 vObjNormal;
        uniform vec3 uJointPos[SEAMS];
        uniform vec3 uJointDir[SEAMS];
        uniform vec3 uSeamColor;
        uniform float uSeamGlow;
        uniform vec3 uTip;
        uniform float uTipGlow;`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float seam = 0.0;
        float seamCore = 0.0;
        for (int i = 0; i < SEAMS; i++) {
          vec3 d = vObjPos - uJointPos[i];
          float along = dot(d, uJointDir[i]);
          float radial = length(d - along * uJointDir[i]);
          float near = 1.0 - smoothstep(0.0115, 0.0135, radial);
          seam = max(seam, near * (1.0 - smoothstep(0.0009, 0.0016, abs(along))));
          seamCore = max(seamCore, near * (1.0 - smoothstep(0.0, 0.00045, abs(along))));
        }
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.012), seam);`,
      )
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.75, seam);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, 0.1, seam);')
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        totalEmissiveRadiance += uSeamColor * seamCore * uSeamGlow;
        float tipGlow = 1.0 - smoothstep(0.0, 0.016, distance(vObjPos, uTip));
        totalEmissiveRadiance += mix(uSeamColor, vec3(1.0), 0.4) * tipGlow * uTipGlow;`,
      )
  }
  return { material, uniforms }
}

/** A tube up the arm from the wrist, oval like the wrist, widening a little. */
function armTube(hand: LoadedHand, startBelow: number, flare: number, material: Material) {
  const geometry = new CylinderGeometry(flare, 1.12, ARM_LENGTH, 48, 1, true)
  const mesh = new Mesh(geometry, material)
  const { centre, radius } = hand.wrist
  mesh.scale.set(radius.x, 1, radius.z)
  mesh.position.set(centre.x, centre.y - startBelow + ARM_LENGTH / 2, centre.z)
  return mesh
}

/** A ring round the arm, `offset` metres up from the wrist. */
function armRing(hand: LoadedHand, offset: number, size: number, tube: number, material: Material) {
  const mesh = new Mesh(new TorusGeometry(1, tube, 12, 64), material)
  const { centre, radius } = hand.wrist
  mesh.rotation.x = Math.PI / 2
  mesh.scale.set(radius.x * size, radius.z * size, ((radius.x + radius.z) / 2) * size)
  mesh.position.set(centre.x, centre.y + offset, centre.z)
  return mesh
}

/** Glossy nails, each lying on the skin at the back of a fingertip. */
function nails(hand: LoadedHand) {
  const material = new MeshPhysicalMaterial({ color: NAIL, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 0.7 })
  const shape = new SphereGeometry(0.5, 28, 14)
  return hand.nails.map((nail) => {
    const normal = nail.normal.clone().normalize()
    const along = nail.along.clone().addScaledVector(normal, -nail.along.dot(normal)).normalize()
    const side = new Vector3().crossVectors(normal, along)
    const mesh = new Mesh(shape, material)
    mesh.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(side, normal, along))
    const thickness = 0.0024
    mesh.scale.set(nail.width, thickness, nail.length)
    mesh.position.copy(nail.position).addScaledVector(normal, -thickness * 0.2)
    return mesh
  })
}

export class HandsScene {
  private readonly renderer: WebGLRenderer
  private readonly scene = new Scene()
  private readonly camera = new PerspectiveCamera(FOV, 1, 1, 10)
  private readonly human = new Group()
  private readonly robot = new Group()
  private readonly ringLights: PointLight[]
  private readonly sparkLight = new PointLight('#e6fdff', 0, 1, 0)
  private readonly robotUniforms: ReturnType<typeof robotMaterial>['uniforms']
  private readonly hands: { human: LoadedHand; robot: LoadedHand }
  private readonly disposables: { dispose: () => void }[] = []
  private size = { width: 0, height: 0, dpr: 0 }
  private readonly q = new Quaternion()
  private readonly qRoll = new Quaternion()
  private readonly v = new Vector3()

  constructor(canvas: HTMLCanvasElement, hands: { human: LoadedHand; robot: LoadedHand }) {
    this.hands = hands
    this.renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
    this.renderer.setClearColor(0x000000, 0)
    this.renderer.outputColorSpace = SRGBColorSpace
    this.renderer.toneMapping = ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.05

    // A soft studio around the hands, for the chrome to reflect and the skin to pick up.
    const pmrem = new PMREMGenerator(this.renderer)
    const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    pmrem.dispose()
    this.scene.environment = environment
    this.scene.environmentIntensity = 0.5
    this.disposables.push(environment)

    // Warm key light from the upper left, a cool fill from below, cyan from behind for the rims.
    const key = new DirectionalLight('#fff1e0', 2.3)
    key.position.set(-0.5, 0.85, 0.9)
    const fill = new DirectionalLight('#a9c4ff', 0.45)
    fill.position.set(0.7, -0.6, 0.5)
    const rim = new DirectionalLight(CYAN, 2.2)
    rim.position.set(0, 0.2, -1)
    this.scene.add(key, fill, rim)

    // The ring: four cyan lights round it, just behind the hands.
    this.ringLights = Array.from({ length: 4 }, () => new PointLight(CYAN, 0, 1, 0))
    this.scene.add(...this.ringLights, this.sparkLight)

    // Human: skin, nails, a dark sleeve from the wrist.
    const skin = skinMaterial(new Vector3(1, 0, 0))
    const sleeve = new MeshPhysicalMaterial({
      color: '#0b0d11',
      roughness: 0.9,
      sheen: 1,
      sheenColor: new Color('#46566a'),
      sheenRoughness: 0.45,
      side: DoubleSide,
      envMapIntensity: 0.3,
    })
    this.human.add(
      new Mesh(hands.human.geometry, skin),
      ...nails(hands.human),
      armTube(hands.human, 0.012, 1.55, sleeve),
      armRing(hands.human, -0.012, 1.13, 0.07, sleeve),
    )

    // Robot: chrome hand, gunmetal forearm, a collar and cyan rings.
    const { material: chrome, uniforms } = robotMaterial(hands.robot)
    this.robotUniforms = uniforms
    const gunmetal = new MeshPhysicalMaterial({ color: '#3a414b', metalness: 1, roughness: 0.34, clearcoat: 0.4 })
    const collar = new MeshPhysicalMaterial({ color: '#1a1e24', metalness: 0.9, roughness: 0.45 })
    const lit = new MeshBasicMaterial({ color: CYAN, toneMapped: false })
    this.robot.add(
      new Mesh(hands.robot.geometry, chrome),
      armTube(hands.robot, 0.004, 1.3, gunmetal),
      armRing(hands.robot, 0.0, 1.16, 0.12, collar),
      armRing(hands.robot, 0.006, 1.2, 0.025, lit),
      ...[0.05, 0.1, 0.16, 0.24].map((offset) => armRing(hands.robot, offset, 1.17 + offset * 0.6, 0.02, lit)),
    )

    this.scene.add(this.human, this.robot)
    this.disposables.push(skin, sleeve, chrome, gunmetal, collar, lit)
    this.scene.traverse((o) => {
      const geometry = (o as Mesh).geometry as BufferGeometry | undefined
      if (geometry) this.disposables.push(geometry)
    })
  }

  /** Canvas pixels (y down, origin top left) → world (y up, origin centre). */
  private toWorld(x: number, y: number, z = 0) {
    return this.v.set(x - this.size.width / 2, this.size.height / 2 - y, z)
  }

  private place(group: Group, hand: LoadedHand, base: Quaternion, roll: number, at: HandPlacement) {
    const scale = at.scale / hand.length
    // Base pose, then turn the back of the hand to the viewer, then tilt in the screen plane.
    this.qRoll.setFromAxisAngle(X, roll)
    this.q.setFromAxisAngle(Z, -at.angle).multiply(this.qRoll).multiply(base)
    group.quaternion.copy(this.q)
    group.scale.setScalar(scale)
    const tip = hand.tip.clone().multiplyScalar(scale).applyQuaternion(this.q)
    group.position.copy(this.toWorld(at.tip.x, at.tip.y)).sub(tip)
  }

  render(frame: HandsFrame) {
    const { width, height, dpr } = frame
    if (width !== this.size.width || height !== this.size.height || dpr !== this.size.dpr) {
      this.size = { width, height, dpr }
      this.renderer.setPixelRatio(dpr)
      this.renderer.setSize(width, height, false)
      // Distance at which the z = 0 plane shows exactly one world unit per pixel.
      const distance = height / 2 / Math.tan((FOV * Math.PI) / 360)
      this.camera.aspect = width / height
      this.camera.near = distance * 0.05
      this.camera.far = distance * 6
      this.camera.position.set(0, 0, distance)
      this.camera.updateProjectionMatrix()
    }

    this.place(this.human, this.hands.human, BASE.human, ROLL.human, frame.human)
    this.place(this.robot, this.hands.robot, BASE.robot, ROLL.robot, frame.robot)

    const { x, y, radius, glow } = frame.ring
    const around = [
      [0, -1],
      [1, 0],
      [0, 1],
      [-1, 0],
    ]
    this.ringLights.forEach((light, i) => {
      light.position.copy(this.toWorld(x + around[i][0] * radius, y + around[i][1] * radius, -radius * 0.35))
      light.distance = radius * 3.2
      light.intensity = 1.6 * glow
    })

    const { power } = frame.spark
    const reach = (frame.human.scale + frame.robot.scale) / 2
    this.sparkLight.position.copy(this.toWorld(frame.spark.x, frame.spark.y, reach * 0.06))
    this.sparkLight.distance = reach * 0.5
    this.sparkLight.intensity = power * 9
    this.robotUniforms.uTipGlow.value = power * 1.4

    this.renderer.render(this.scene, this.camera)
  }

  clear() {
    this.renderer.clear()
  }

  dispose() {
    this.disposables.forEach((d) => d.dispose())
    this.renderer.dispose()
    // Hand the GPU memory back now rather than whenever the browser gets to it.
    this.renderer.forceContextLoss()
  }
}

let loading: Promise<{ human: LoadedHand; robot: LoadedHand }> | null = null

/** Loads the baked hands once; later calls share the same download. */
export function loadHands() {
  loading ??= loadBakedHands(`${import.meta.env.BASE_URL}models/hands/`).catch((error: unknown) => {
    loading = null
    throw error
  })
  return loading
}
