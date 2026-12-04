/*
 * Shared, non-reactive state between the DOM and WebGL scenes.
 * Mutated by GSAP, ScrollTrigger and pointer listeners; read every frame
 * in useFrame, so it never triggers React re-renders.
 */
export const pointer = { x: 0, y: 0 }
export const intro = { value: 0 }

/** Scroll progress (0..1) per service scene, scrubbed by ScrollTrigger. */
export const serviceScroll: Record<'web' | 'ads' | 'video', { value: number }> = {
  web: { value: 0 },
  ads: { value: 0 },
  video: { value: 0 },
}

/** Robot interaction state: `clicks` increments on every press in the hero. */
export const robot = { clicks: 0 }
