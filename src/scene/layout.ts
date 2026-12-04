import * as THREE from 'three'

/*
 * One coordinate system for the whole hero. Every element is placed in normalised screen
 * space (nx, ny in -1..1, origin at the centre, +y up) at a reference depth, and the
 * perspective camera does the rest. So the composition holds on any screen: the same
 * normalised layout is used for landscape and portrait, with a different camera distance.
 *
 *   world = normalised × halfExtent × (D − z) / D      (projects back to exactly nx, ny)
 *   a card of width fraction w (of the screen at z = 0) has world width  w × 2 × halfW0
 *   so it gets larger as it comes forward and smaller as it recedes.
 */

export const CAMERA_FOV = 35
export const D_LANDSCAPE = 9.2
export const D_PORTRAIT = 13.5

export type Frame = { portrait: boolean; D: number; halfH0: number; halfW0: number }

/** The layout frame for a canvas aspect ratio (width / height). */
export function frameFor(aspect: number): Frame {
  const portrait = aspect < 0.9
  const D = portrait ? D_PORTRAIT : D_LANDSCAPE
  const halfH0 = D * Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV / 2))
  return { portrait, D, halfH0, halfW0: halfH0 * aspect }
}

/** Normalised (nx, ny) at the reference depth → world position at depth z, written into `out`. */
export function toWorld(f: Frame, nx: number, ny: number, z: number, out: THREE.Vector3): THREE.Vector3 {
  const k = (f.D - z) / f.D
  return out.set(nx * f.halfW0 * k, ny * f.halfH0 * k, z)
}
