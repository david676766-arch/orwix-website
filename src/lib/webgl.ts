let cached: boolean | null = null

/** True when the browser can create a WebGL2 context. Checked once and cached. */
export function hasWebGL2(): boolean {
  if (cached !== null) return cached
  try {
    const canvas = document.createElement('canvas')
    cached = !!canvas.getContext('webgl2')
  } catch {
    cached = false
  }
  return cached
}
