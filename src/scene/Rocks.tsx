import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { toWorld, type Frame } from './layout'
import { WARM_GLOW, type RockSpec } from './cinematicContent'

/*
 * Procedural rock formations. No model or image is used. Each rock starts as an icosphere,
 * is pulled toward a cube (broad, slightly flat faces, like split stone), then lumped, creased
 * and gritted by 3D noise. Its colour is baked per vertex from the same noise field: dark basalt,
 * lighter grey veins and a few cracks. Baking keeps the GPU cost flat, so the scene stays light.
 */

function hash3(x: number, y: number, z: number): number {
  const h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453
  return h - Math.floor(h)
}

function valueNoise(x: number, y: number, z: number): number {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const zi = Math.floor(z)
  const fx = x - xi
  const fy = y - yi
  const fz = z - zi
  const u = fx * fx * (3 - 2 * fx)
  const v = fy * fy * (3 - 2 * fy)
  const w = fz * fz * (3 - 2 * fz)
  const c = (dx: number, dy: number, dz: number) => hash3(xi + dx, yi + dy, zi + dz)
  const mix = (a: number, b: number, t: number) => a + (b - a) * t
  const near = mix(mix(c(0, 0, 0), c(1, 0, 0), u), mix(c(0, 1, 0), c(1, 1, 0), u), v)
  const far = mix(mix(c(0, 0, 1), c(1, 0, 1), u), mix(c(0, 1, 1), c(1, 1, 1), u), v)
  return mix(near, far, w)
}

/** Fractal noise in 0..1. */
function fbm(x: number, y: number, z: number, octaves: number): number {
  let amp = 0.5
  let sum = 0
  let norm = 0
  let f = 1
  for (let i = 0; i < octaves; i++) {
    sum += amp * valueNoise(x * f, y * f, z * f)
    norm += amp
    amp *= 0.5
    f *= 2.03
  }
  return sum / norm
}

const smooth = (a: number, b: number, x: number) => {
  const q = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return q * q * (3 - 2 * q)
}

function rockGeometry(detail: number, seed: number): THREE.BufferGeometry {
  const base = new THREE.IcosahedronGeometry(1, detail)
  base.deleteAttribute('normal')
  base.deleteAttribute('uv')
  const geo = mergeVertices(base) // shared vertices, so the normals below come out smooth
  const pos = geo.getAttribute('position') as THREE.BufferAttribute
  const color = new Float32Array(pos.count * 3)
  const dir = new THREE.Vector3()
  const cube = new THREE.Vector3()
  const p = new THREE.Vector3()
  for (let i = 0; i < pos.count; i++) {
    dir.fromBufferAttribute(pos, i).normalize()
    cube.copy(dir).multiplyScalar(1 / Math.max(Math.abs(dir.x), Math.abs(dir.y), Math.abs(dir.z)))
    p.copy(dir).lerp(cube, 0.55)
    const lump = fbm(p.x * 1.2 + seed, p.y * 1.2 + seed * 0.7, p.z * 1.2 + seed * 1.9, 5)
    // sharp ridges become cracks and edges; the broader breakup gives the surface its crag
    const ridge = 1 - Math.abs(2 * valueNoise(p.x * 2.6 + seed, p.y * 2.6, p.z * 2.6) - 1)
    const crease = ridge * ridge * ridge
    const broken = valueNoise(p.x * 5.5 + seed, p.y * 5.5, p.z * 5.5) - 0.5
    const grit = valueNoise(p.x * 11 + seed, p.y * 11, p.z * 11) - 0.5
    const r = 1 + (lump - 0.5) * 0.8 - crease * 0.16 + broken * 0.12 + grit * 0.05
    pos.setXYZ(i, p.x * r, p.y * r, p.z * r)

    // colour from the same field: dark basalt, lighter mottling, and dark veins and cracks
    const large = fbm(p.x * 1.4 + seed, p.y * 1.4, p.z * 1.4, 4)
    const mid = fbm(p.x * 4.8 + 7 + seed, p.y * 4.8, p.z * 4.8, 3)
    const seam = Math.abs(valueNoise(p.x * 2.6 + 13 + seed, p.y * 2.6, p.z * 2.6) - 0.5)
    const vein = 1 - smooth(0, 0.035, seam)
    const tone = smooth(0.15, 0.9, Math.min(1, Math.max(0, large * 0.75 + mid * 0.35 - 0.2)))
    const shade = (1 - 0.5 * vein - 0.3 * crease) * (1 + grit * 0.25)
    color[i * 3] = (0.03 + (0.27 - 0.03) * tone) * shade
    color[i * 3 + 1] = (0.03 + (0.262 - 0.03) * tone) * shade
    color[i * 3 + 2] = (0.03 + (0.255 - 0.03) * tone) * shade
  }
  geo.setAttribute('color', new THREE.BufferAttribute(color, 3))
  geo.computeVertexNormals()
  geo.computeBoundingSphere()
  return geo
}

/** A group of rock formations. Each one is placed in normalised screen units (see layout.ts). */
export function RockField({ specs, frame, detail, shadows }: { specs: RockSpec[]; frame: Frame; detail: number; shadows: boolean }) {
  const geometries = useMemo(() => specs.map((s) => rockGeometry(detail, s.seed)), [specs, detail])
  const material = useMemo(() => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0 }), [])
  const placed = useMemo(
    () =>
      specs.map((s) => {
        const r = s.rN * frame.halfW0
        return {
          position: toWorld(frame, s.nx, s.ny, s.z, new THREE.Vector3()),
          rotation: new THREE.Euler(0.25 * s.rot, s.rot, 0.1 * s.rot),
          scale: new THREE.Vector3(r * s.sx, r * s.sy, r * s.sz),
        }
      }),
    [specs, frame],
  )
  useEffect(
    () => () => {
      geometries.forEach((g) => g.dispose())
      material.dispose()
    },
    [geometries, material],
  )
  return (
    <>
      {placed.map((p, i) => (
        <mesh
          key={i}
          geometry={geometries[i]}
          material={material}
          position={p.position}
          rotation={p.rotation}
          scale={p.scale}
          castShadow={shadows}
          receiveShadow={shadows}
        />
      ))}
    </>
  )
}

function glowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128)
    g.addColorStop(0, 'rgba(255, 176, 110, 1)')
    g.addColorStop(0.3, 'rgba(255, 138, 61, 0.42)')
    g.addColorStop(1, 'rgba(255, 138, 61, 0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 256, 256)
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/** The warm light between the formations: a soft additive glow, and the point light behind it. */
export function WarmGlow({ frame }: { frame: Frame }) {
  const map = useMemo(() => glowTexture(), [])
  const position = useMemo(() => toWorld(frame, WARM_GLOW.nx, WARM_GLOW.ny, WARM_GLOW.z, new THREE.Vector3()), [frame])
  const size = WARM_GLOW.size * frame.halfW0
  useEffect(() => () => map.dispose(), [map])
  return (
    <>
      <pointLight position={position} color="#ff8a3d" intensity={160} decay={2} />
      <sprite position={position} scale={[size, size, 1]}>
        <spriteMaterial
          map={map}
          color="#ff9a52"
          transparent
          opacity={0.75}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          fog={false}
        />
      </sprite>
    </>
  )
}
