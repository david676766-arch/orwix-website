import type { CardSlot } from './CardField'

/*
 * Content of the cinematic hero: the photographs, where each card rests, and the rock
 * formations. Positions are normalised screen coordinates (see layout.ts).
 *
 * The photographs are licensed (Unsplash, and ORWIX's own licensed set; see docs/PHOTO_CREDITS.md).
 * They illustrate the services. They are not client work, and the page says so.
 */

/** File stems in public/images/hero/cards. Each is shipped at 1024 and 640 px wide. */
export const HERO_PHOTOS = [
  'card-01-web-dark-imac',
  'card-02-web-dark-laptop',
  'card-03-web-design-desk',
  'card-04-web-mobile-ui',
  'card-05-web-developer-ui',
  'card-06-ecommerce-product',
  'card-07-ecommerce-analytics',
  'card-08-ads-creative-keyboard',
  'card-09-ads-storyboard-notebook',
  'card-10-video-timeline',
  'card-11-video-clapboard',
  'card-12-ai-generative-art',
  'card-13-ai-creative-station',
  'card-14-branding-logo-sketch',
  'card-15-branding-design-sketches',
  'card-16-branding-swatches',
]

/** Absolute URLs of the photographs at one of the two shipped widths. */
export function cardUrls(width: 640 | 1024): string[] {
  return HERO_PHOTOS.map((id) => `${import.meta.env.BASE_URL}images/hero/cards/${id}-${width}.webp`)
}

/* ---------- where the cards rest ----------
 * nx, ny: centre in normalised screen units. z: depth (positive is nearer the camera).
 * w: width as a fraction of the screen at z = 0. a: width / height. photo: index into HERO_PHOTOS.
 * Each slot appears after `delay` seconds and cycles every `period` seconds. */
function slot(i: number, s: Omit<CardSlot, 'delay' | 'period'>): CardSlot {
  return { ...s, delay: 0.5 + i * 0.42, period: 20 + (i % 4) * 1.5 }
}

/** Landscape: a hero card, a loose cluster around it, and cards bleeding off the edges. */
export const DESKTOP_SLOTS: CardSlot[] = [
  slot(0, { nx: 0.62, ny: 0.05, z: 1.6, w: 0.28, a: 1.6, tilt: -0.03, photo: 0 }),
  slot(1, { nx: 0.92, ny: 0.55, z: -0.5, w: 0.13, a: 0.75, tilt: 0.05, photo: 8 }),
  slot(2, { nx: 0.02, ny: -0.74, z: 0.9, w: 0.22, a: 1.5, tilt: -0.02, photo: 9 }),
  slot(3, { nx: 0.62, ny: -0.48, z: 1.9, w: 0.16, a: 1.0, tilt: 0.04, photo: 5 }),
  slot(4, { nx: 0.1, ny: 0.72, z: -2.2, w: 0.09, a: 1.5, tilt: -0.06, photo: 13 }),
  slot(5, { nx: 0.62, ny: 0.74, z: -5.0, w: 0.08, a: 1.25, tilt: 0.02, photo: 6 }),
  slot(6, { nx: 0.96, ny: -0.12, z: -1.8, w: 0.11, a: 0.8, tilt: 0.08, photo: 3 }),
  slot(7, { nx: -0.36, ny: -0.86, z: -3.5, w: 0.07, a: 1.33, tilt: -0.04, photo: 12 }),
  slot(8, { nx: -0.7, ny: 0.78, z: -6.0, w: 0.08, a: 1.5, tilt: 0.05, photo: 4 }),
  slot(9, { nx: 0.28, ny: -0.52, z: -4.2, w: 0.09, a: 1.25, tilt: -0.03, photo: 14 }),
  slot(10, { nx: 0.9, ny: -0.22, z: 0.4, w: 0.16, a: 0.8, tilt: 0.02, photo: 7 }),
  slot(11, { nx: 0.32, ny: 0.56, z: 0.2, w: 0.11, a: 1.6, tilt: 0.04, photo: 2 }),
  slot(12, { nx: -0.9, ny: -0.97, z: -6.5, w: 0.06, a: 1.0, tilt: -0.05, photo: 15 }),
  slot(13, { nx: 1.02, ny: -0.98, z: 3.0, w: 0.26, a: 1.25, tilt: -0.04, photo: 10 }),
]

/** Portrait (phones and tall tablets): the cards gather in the upper part; the copy sits below. */
export const PORTRAIT_SLOTS: CardSlot[] = [
  slot(0, { nx: -0.12, ny: 0.58, z: 0.8, w: 0.5, a: 1.2, tilt: -0.03, photo: 0 }),
  slot(1, { nx: 0.6, ny: 0.34, z: -0.4, w: 0.4, a: 0.75, tilt: 0.05, photo: 5 }),
  slot(2, { nx: -0.66, ny: 0.3, z: -1.2, w: 0.24, a: 1.0, tilt: -0.04, photo: 3 }),
  slot(3, { nx: 0.16, ny: 0.88, z: -3.0, w: 0.14, a: 1.5, tilt: 0.02, photo: 13 }),
  slot(4, { nx: -0.52, ny: 0.84, z: -4.0, w: 0.12, a: 0.8, tilt: -0.05, photo: 9 }),
  slot(5, { nx: 0.8, ny: 0.8, z: -4.5, w: 0.12, a: 1.33, tilt: 0.03, photo: 14 }),
  slot(6, { nx: 0.64, ny: -0.02, z: -6.0, w: 0.1, a: 0.8, tilt: 0.06, photo: 2 }),
]

/* ---------- rock formations ----------
 * rN: radius as a multiple of the half-width of the screen at the reference depth, so the rocks
 * keep their size on any screen. sx, sy, sz: proportions. seed: shape. rot: resting rotation. */
export type RockSpec = {
  nx: number
  ny: number
  z: number
  rN: number
  sx: number
  sy: number
  sz: number
  seed: number
  rot: number
}

/** Distant masses: they frame the corners and fill the far centre, behind the cards. */
export const BACK_ROCKS: RockSpec[] = [
  { nx: -0.98, ny: 0.92, z: -12, rN: 2.15, sx: 1.25, sy: 0.92, sz: 1.0, seed: 1.3, rot: 0.4 },
  { nx: 0.98, ny: 1.02, z: -13, rN: 2.3, sx: 1.1, sy: 0.85, sz: 1.05, seed: 4.1, rot: -0.3 },
  { nx: -0.82, ny: -1.12, z: -10, rN: 2.2, sx: 1.2, sy: 0.8, sz: 1.0, seed: 2.2, rot: 0.2 },
  { nx: 0.9, ny: -1.15, z: -11, rN: 2.35, sx: 1.15, sy: 0.82, sz: 1.0, seed: 6.4, rot: -0.5 },
  { nx: 0.1, ny: 0.35, z: -24, rN: 3.2, sx: 1.0, sy: 1.0, sz: 0.9, seed: 9.9, rot: 0.1 },
]

/** Near masses: drawn over the cards on the blurred layer, for depth of field. Kept to the edges. */
export const FRONT_ROCKS: RockSpec[] = [
  { nx: -1.1, ny: -0.35, z: 3.0, rN: 0.3, sx: 1.0, sy: 1.15, sz: 0.9, seed: 3.4, rot: 0.6 },
  { nx: 1.1, ny: 0.7, z: 3.6, rN: 0.26, sx: 1.1, sy: 0.9, sz: 1.0, seed: 6.1, rot: -0.2 },
  { nx: 1.0, ny: -1.1, z: 2.4, rN: 0.32, sx: 1.2, sy: 0.8, sz: 1.0, seed: 8.6, rot: 0.3 },
]

/** The warm light between the formations. size is a multiple of the half-width at the reference depth. */
export const WARM_GLOW = { nx: 0.14, ny: 0.04, z: -16, size: 2.6 }
