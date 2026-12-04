import * as THREE from 'three'
import { palette } from '../design/tokens'

/** Shared PBR materials for every 3D scene, so the whole site reads as one set. */
export const mat = {
  desk: new THREE.MeshStandardMaterial({ color: '#2a2d35', roughness: 0.5, metalness: 0.2 }),
  metal: new THREE.MeshStandardMaterial({ color: '#3b3e46', roughness: 0.28, metalness: 0.9 }),
  key: new THREE.MeshStandardMaterial({ color: '#2d3039', roughness: 0.6, metalness: 0.1 }),
  keyLit: new THREE.MeshStandardMaterial({ color: palette.ion400, emissive: palette.ion400, emissiveIntensity: 0.9 }),
  bezel: new THREE.MeshPhysicalMaterial({ color: '#0c0d10', roughness: 0.32, metalness: 0.5, clearcoat: 0.6, clearcoatRoughness: 0.25 }),
  glass: new THREE.MeshPhysicalMaterial({ color: '#050608', roughness: 0.08, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05 }),
  ion: new THREE.MeshStandardMaterial({ color: palette.ion400, emissive: palette.ion400, emissiveIntensity: 1.4, roughness: 0.2 }),
}
