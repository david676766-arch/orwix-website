import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import { roundedCard } from './cardGeometry'
import { toWorld, type Frame } from './layout'
import { cardRects, cinematic } from './cinematic'

// development only: exposes the projected card rectangles to the browser checks
if (import.meta.env.DEV) (window as unknown as { __orwixCardRects?: unknown }).__orwixCardRects = cardRects

/** One place on screen where a card lives and cycles. Positions are normalised (see layout.ts). */
export type CardSlot = {
  /** centre, normalised screen units at the reference depth */
  nx: number
  ny: number
  /** depth: positive is nearer the camera */
  z: number
  /** width as a fraction of the screen width at z = 0 */
  w: number
  /** width / height */
  a: number
  /** resting roll, radians */
  tilt: number
  /** photograph shown first (index into the pool) */
  photo: number
  /** seconds before the card first appears */
  delay: number
  /** seconds for one full cycle: arrive, hold, leave */
  period: number
}

const ENTER = 0.14 // share of the cycle spent arriving
const LEAVE = 0.8 // share of the cycle at which the card starts to leave
const VANISH_Z = -10 // far point the cards arrive from and return to

const easeOut = (t: number) => 1 - (1 - t) ** 3
const easeIn = (t: number) => t * t * t

/** What a slot owns: its geometry and materials, built once per layout. */
type Visual = { geo: THREE.BufferGeometry; mat: THREE.MeshPhysicalMaterial; plate: THREE.MeshStandardMaterial }

/** What a slot is doing now: changed every frame, never used to build the scene. */
type Runtime = { photo: number; cycle: number; presence: number }

const rest = new THREE.Vector3()
const vanish = new THREE.Vector3()
const corner = new THREE.Vector3()

function imageAspect(tex: THREE.Texture): number {
  const img = tex.image as { width: number; height: number }
  return img.width / img.height
}

/** Cover-crops a photograph to the card's aspect ratio by rewriting the card's UVs. No texture copies. */
function coverUVs(geo: THREE.BufferGeometry, cardAspect: number, photoAspect: number) {
  const pos = geo.getAttribute('position') as THREE.BufferAttribute
  const uv = geo.getAttribute('uv') as THREE.BufferAttribute
  const wider = photoAspect > cardAspect
  const sx = wider ? cardAspect / photoAspect : 1
  const sy = wider ? 1 : photoAspect / cardAspect
  const h = 1 / cardAspect // roundedCard has unit width
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) + 0.5
    const v = (pos.getY(i) + h / 2) / h
    uv.setXY(i, 0.5 + (u - 0.5) * sx, 0.5 + (v - 0.5) * sy)
  }
  uv.needsUpdate = true
}

/** The next photograph that no other visible card is showing. */
function claimPhoto(list: Runtime[], i: number, n: number): number {
  const cur = list[i].photo
  for (let step = 1; step < n; step++) {
    const cand = (cur + step) % n
    if (!list.some((o, j) => j !== i && o.photo === cand && o.presence > 0.02)) return cand
  }
  return cur
}

/** Development only: projects a card's corners to canvas pixels, so the browser checks can measure overlap. */
function recordRect(i: number, g: THREE.Object3D, a: number, camera: THREE.Camera, width: number, height: number, opacity: number) {
  g.updateMatrixWorld()
  let left = Infinity
  let top = Infinity
  let right = -Infinity
  let bottom = -Infinity
  const hw = 0.5
  const hh = 0.5 / a
  const corners: [number, number][] = [
    [-hw, -hh],
    [hw, -hh],
    [hw, hh],
    [-hw, hh],
  ]
  for (const [x, y] of corners) {
    corner.set(x, y, 0).applyMatrix4(g.matrixWorld).project(camera)
    const sx = ((corner.x + 1) / 2) * width
    const sy = ((1 - corner.y) / 2) * height
    left = Math.min(left, sx)
    right = Math.max(right, sx)
    top = Math.min(top, sy)
    bottom = Math.max(bottom, sy)
  }
  cardRects[i] = { id: i, left, top, right, bottom, opacity }
}

/**
 * Floating photographic cards. Each slot arrives from the far vanishing point, holds with a slow
 * drift, and leaves back toward it; then it returns with another photograph. No two visible cards
 * show the same photograph.
 */
export function CardField({ slots, urls, mobile, frame }: { slots: CardSlot[]; urls: string[]; mobile: boolean; frame: Frame }) {
  const photos = useTexture(urls)
  const groups = useRef<(THREE.Group | null)[]>([])
  const meshes = useRef<(THREE.Mesh | null)[]>([])
  const runtime = useRef<{ key: CardSlot[] | null; list: Runtime[] }>({ key: null, list: [] })

  const visuals = useMemo<Visual[]>(() => {
    photos.forEach((t) => {
      t.colorSpace = THREE.SRGBColorSpace
      t.anisotropy = 8
    })
    return slots.map((s) => {
      const geo = roundedCard(s.a)
      const tex = photos[s.photo]
      coverUVs(geo, s.a, imageAspect(tex))
      return {
        geo,
        mat: new THREE.MeshPhysicalMaterial({
          map: tex,
          emissiveMap: tex,
          emissive: '#ffffff',
          emissiveIntensity: 0.3,
          roughness: 0.55,
          metalness: 0,
          clearcoat: 0.4,
          clearcoatRoughness: 0.25,
          transparent: true,
          opacity: 0,
        }),
        plate: new THREE.MeshStandardMaterial({ color: '#0b0b0c', roughness: 1, transparent: true, opacity: 0 }),
      }
    })
  }, [slots, photos])

  useEffect(
    () => () =>
      visuals.forEach((v) => {
        v.geo.dispose()
        v.mat.dispose()
        v.plate.dispose()
      }),
    [visuals],
  )

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const still = cinematic.reduced
    if (runtime.current.key !== slots) {
      runtime.current = { key: slots, list: slots.map((s) => ({ photo: s.photo, cycle: -1, presence: 0 })) }
    }
    const rt = runtime.current.list
    toWorld(frame, 0, 0, VANISH_Z, vanish)

    for (let i = 0; i < slots.length; i++) {
      const s = slots[i]
      const v = visuals[i]
      const r = rt[i]
      const g = groups.current[i]
      const m = meshes.current[i]
      if (!g || !m) continue

      const lt = t - s.delay
      if (!still && lt < 0) {
        g.visible = false
        r.presence = 0
        continue
      }
      const cycle = still ? 0 : Math.floor(lt / s.period)
      const phase = still ? 0.5 : (lt - cycle * s.period) / s.period
      if (cycle !== r.cycle) {
        // a new cycle: the card is off screen now, so it can take another photograph
        if (r.cycle >= 0) {
          const next = claimPhoto(rt, i, photos.length)
          r.photo = next
          v.mat.map = photos[next]
          v.mat.emissiveMap = photos[next]
          coverUVs(v.geo, s.a, imageAspect(photos[next]))
        }
        r.cycle = cycle
      }

      let p = 1
      if (!still) {
        if (phase < ENTER) p = easeOut(phase / ENTER)
        else if (phase > LEAVE) p = 1 - easeIn((phase - LEAVE) / (1 - LEAVE))
      }
      r.presence = p

      const drift = still ? 0 : p
      toWorld(
        frame,
        s.nx + Math.sin(t * 0.21 + i * 1.7) * 0.022 * drift,
        s.ny + Math.cos(t * 0.17 + i * 2.3) * 0.02 * drift,
        s.z,
        rest,
      )
      g.position.lerpVectors(vanish, rest, p)
      g.scale.setScalar(s.w * 2 * frame.halfW0 * (0.72 + 0.28 * p))
      g.rotation.set(
        s.ny * 0.12 + Math.sin(t * 0.13 + i) * 0.025 * drift,
        -s.nx * 0.22 + Math.sin(t * 0.19 + i * 2) * 0.06 * drift,
        s.tilt + Math.sin(t * 0.11 + i * 0.7) * 0.015 * drift,
      )

      const alpha = still ? 1 : Math.min(1, p * 1.7)
      g.visible = alpha > 0.002
      v.mat.opacity = alpha
      v.mat.transparent = alpha < 1
      v.plate.opacity = alpha * 0.92
      m.castShadow = !mobile && alpha > 0.6

      if (import.meta.env.DEV) recordRect(i, g, s.a, state.camera, state.size.width, state.size.height, alpha)
    }
  })

  return (
    <>
      {visuals.map((v, i) => (
        <group
          key={i}
          ref={(el) => {
            groups.current[i] = el
          }}
        >
          <mesh
            ref={(el) => {
              meshes.current[i] = el
            }}
            geometry={v.geo}
            material={v.mat}
            receiveShadow={!mobile}
          />
          {/* a dark plate just behind each photograph: a thin edge that reads as a card */}
          <mesh geometry={v.geo} material={v.plate} position={[0, 0, -0.02]} scale={[1.035, 1.035, 1]} />
        </group>
      ))}
    </>
  )
}
