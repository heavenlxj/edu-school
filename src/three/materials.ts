import { Color, DoubleSide, MeshPhysicalMaterial, MeshStandardMaterial } from 'three'

export const pearlMaterial = new MeshStandardMaterial({
  color: new Color('#f1eee4'),
  roughness: 0.52,
  metalness: 0.08,
})

export const stoneMaterial = new MeshStandardMaterial({
  color: new Color('#d7d2c3'),
  roughness: 0.86,
  metalness: 0.02,
})

export const cliffMaterial = new MeshStandardMaterial({
  color: new Color('#8d9b91'),
  roughness: 0.95,
  metalness: 0.02,
  side: DoubleSide,
})

export const glassMaterial = new MeshPhysicalMaterial({
  color: new Color('#bdf4ec'),
  roughness: 0.08,
  metalness: 0.0,
  transparent: true,
  opacity: 0.24,
  clearcoat: 1,
  clearcoatRoughness: 0.06,
  envMapIntensity: 1.4,
  side: DoubleSide,
  depthWrite: false,
})

export const domeGlassMaterial = new MeshPhysicalMaterial({
  color: new Color('#d5fff8'),
  roughness: 0.04,
  metalness: 0.0,
  transparent: true,
  opacity: 0.15,
  clearcoat: 1,
  clearcoatRoughness: 0.03,
  envMapIntensity: 1.8,
  side: DoubleSide,
  depthWrite: false,
})

export const goldMaterial = new MeshStandardMaterial({
  color: new Color('#d8b26a'),
  roughness: 0.26,
  metalness: 0.86,
})

export const emeraldMaterial = new MeshStandardMaterial({
  color: new Color('#4f8b69'),
  roughness: 0.78,
  metalness: 0.02,
})

export const darkMetalMaterial = new MeshStandardMaterial({
  color: new Color('#173434'),
  roughness: 0.36,
  metalness: 0.72,
})

export function emissiveMaterial(color: string, intensity = 2.2) {
  return new MeshStandardMaterial({
    color: new Color(color),
    emissive: new Color(color),
    emissiveIntensity: intensity,
    roughness: 0.34,
    metalness: 0.1,
  })
}
