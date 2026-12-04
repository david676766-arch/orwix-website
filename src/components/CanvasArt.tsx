import { useEffect, useRef } from 'react'
import type { ScreenDraw } from '../scene/screens'

/**
 * A 2D canvas driven by the same screen drawings as the 3D scenes.
 * Animates at ~15fps, or draws one still frame when reduced motion is requested.
 */
export function CanvasArt({ draw, width, height, label }: { draw: ScreenDraw; width: number; height: number; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // drawing functions read canvas dimensions, so the bitmap is the logical size
    canvas.width = width
    canvas.height = height
    const start = performance.now()
    let raf = 0
    let last = 0
    const frame = (now: number) => {
      if (now - last > 1000 / 15) {
        last = now
        draw(ctx, (now - start) / 1000)
      }
      if (!reduce) raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [draw, width, height])

  return <canvas ref={ref} className="canvas-art" role="img" aria-label={label} />
}
