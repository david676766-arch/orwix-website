/*
 * Shared, non-reactive state for the cinematic hero. GSAP, ScrollTrigger and the pointer
 * handler write it; the 3D scene reads it every frame. Nothing here triggers React renders.
 */
export const cinematic = {
  /** 0 → 1 during the opening sequence: the camera dollies in and the scene settles. */
  intro: 0,
  /** 0 → 1 across the hero as the visitor scrolls: the camera pushes into the composition. */
  scroll: 0,
  /** Damped pointer offset, -1..1 (the camera drifts toward the cursor). */
  px: 0,
  py: 0,
  /** Raw pointer target, -1..1. */
  pxTarget: 0,
  pyTarget: 0,
  /** Visitor asked for reduced motion: the composition is shown still. */
  reduced: false,
}

/**
 * Projected card rectangles in CSS pixels, written every frame. Only read by the browser
 * checks during development (see Hero.tsx); production builds never touch it.
 */
export type CardRect = { id: number; left: number; top: number; right: number; bottom: number; opacity: number }
export const cardRects: CardRect[] = []
