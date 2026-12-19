import type { HandPose } from './handModel'

/*
 * The two hands' poses, baked into public/models/hands by
 * scripts/bake-hands.mts (run `npm run bake:hands` after changing them).
 * Each curl list runs from the base of the finger out: [base, knuckle,
 * middle joint, end joint], radians, positive towards the palm. The thumb
 * has one joint fewer.
 */

/** The human hand: index finger reaching, the others relaxed and softly curled. */
export const HUMAN_POSE: HandPose = {
  index: { curl: [0, 0.06, 0.1, 0.06] },
  middle: { curl: [0, 0.5, 0.7, 0.4], spread: 0.02 },
  ring: { curl: [0, 0.68, 0.85, 0.45], spread: 0.04 },
  pinky: { curl: [0, 0.85, 0.9, 0.45], spread: 0.08 },
  thumb: { curl: [0.12, 0.18, 0.12] },
}

/** The robotic hand: index finger dead straight, the rest drawn in tight. */
export const ROBOT_POSE: HandPose = {
  index: { curl: [0, 0.02, 0.03, 0.02] },
  middle: { curl: [0, 1.0, 1.15, 0.7] },
  ring: { curl: [0, 1.12, 1.2, 0.72], spread: 0.02 },
  pinky: { curl: [0, 1.22, 1.2, 0.72], spread: 0.05 },
  thumb: { curl: [0.3, 0.32, 0.22] },
}
