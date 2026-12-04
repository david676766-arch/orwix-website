import * as THREE from 'three'

/**
 * A rounded card of unit width and height 1 / aspect, with UVs spanning 0..1 on both axes.
 * The card is scaled uniformly in the scene, so its corners keep their proportions at any size.
 */
export function roundedCard(aspect: number, radius = 0.05, segments = 14): THREE.ShapeGeometry {
  const w = 1
  const h = 1 / aspect
  const r = Math.min(radius, w / 2, h / 2)
  const x = -w / 2
  const y = -h / 2
  const s = new THREE.Shape()
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y)
  s.quadraticCurveTo(x + w, y, x + w, y + r)
  s.lineTo(x + w, y + h - r)
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  s.lineTo(x + r, y + h)
  s.quadraticCurveTo(x, y + h, x, y + h - r)
  s.lineTo(x, y + r)
  s.quadraticCurveTo(x, y, x + r, y)
  const g = new THREE.ShapeGeometry(s, segments)
  const pos = g.attributes.position as THREE.BufferAttribute
  const uv = g.attributes.uv as THREE.BufferAttribute
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) - x) / w, (pos.getY(i) - y) / h)
  uv.needsUpdate = true
  return g
}
