import { useEffect, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { ScreenDraw } from './screens'

/**
 * A live canvas texture redrawn at `fps` by `draw`.
 * Owns its canvas and GPU texture, and disposes both on unmount.
 */
export function useCanvasTexture(draw: ScreenDraw, width: number, height: number, resolution: number, fps: number): THREE.CanvasTexture {
  const [{ texture, ctx }] = useState(() => {
    const c = document.createElement('canvas')
    c.width = resolution
    c.height = Math.round(resolution * (height / width))
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    return { texture: t, ctx: c.getContext('2d')! }
  })
  useEffect(() => () => texture.dispose(), [texture])

  const [acc] = useState(() => ({ t: 0, elapsed: 0 }))
  useFrame((state, dt) => {
    acc.t += dt
    if (acc.t < 1 / fps) return
    acc.t = 0
    draw(ctx, state.clock.elapsedTime)
    texture.needsUpdate = true
  })
  return texture
}
