import { Macbook } from 'rigged-macbook-3d'
// self-hosted copy of the rigged model: bundled with the app, never fetched from a CDN
import macbookModel from '../../node_modules/rigged-macbook-3d/assets/macbook-rigged.glb?url'
import type { ScreenDraw } from './screens'
import { useCanvasTexture } from './useCanvasTexture'

/**
 * Realistic MacBook Pro (CC-BY 4.0, see Footer credits) with a live canvas on its screen.
 * `open` is the lid amount, 0 closed to 1 fully open.
 */
export function Laptop({ draw, open = 1, fps = 24, resolution = 1024, ...group }: { draw: ScreenDraw; open?: number; fps?: number; resolution?: number } & { position?: [number, number, number]; rotation?: [number, number, number]; scale?: number }) {
  // the package's screen is 16:10
  const texture = useCanvasTexture(draw, 16, 10, resolution, fps)
  return <Macbook open={open} screen={texture} modelSrc={macbookModel} {...group} />
}
