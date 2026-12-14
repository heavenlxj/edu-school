import { describe, expect, it } from 'vitest'
import { assetUrl } from './assets'
import {
  BUILDINGS,
  DEFAULT_CAMERA,
  INTERIOR_STAGE,
  getBuilding,
  interiorWorldPose,
} from './campus'

describe('BUILDINGS', () => {
  it('defines five unique buildings with complete metadata', () => {
    expect(BUILDINGS).toHaveLength(5)
    expect(new Set(BUILDINGS.map((building) => building.id)).size).toBe(5)

    for (const building of BUILDINGS) {
      expect(building.index).toMatch(/^0[1-5]$/)
      expect(building.nameEn.length).toBeGreaterThan(0)
      expect(building.nameZh.length).toBeGreaterThan(0)
      expect(building.tagline.length).toBeGreaterThan(0)
      expect(building.description.length).toBeGreaterThan(0)
      expect(building.features.length).toBeGreaterThanOrEqual(3)
      expect(building.accent).toMatch(/^#[0-9a-f]{6}$/i)
      expect(building.image).toBe(assetUrl(`/images/buildings/${building.id}.webp`))
      expect(building.model).toBe(assetUrl(`/models/${building.id}.glb`))
      expect(building.interior.presets.length).toBeGreaterThanOrEqual(3)
    }
  })

  it('spaces every building around the central life core', () => {
    for (const building of BUILDINGS) {
      const distance = Math.hypot(building.position[0], building.position[2])
      if (building.id === 'life-core') {
        expect(distance).toBe(0)
      } else {
        expect(distance).toBeGreaterThanOrEqual(14)
        expect(distance).toBeLessThanOrEqual(26)
      }
    }
  })

  it('locks the default camera and interior stage', () => {
    expect(DEFAULT_CAMERA.position).toEqual([52, 46, 62])
    expect(DEFAULT_CAMERA.target).toEqual([0, 3, 0])
    expect(INTERIOR_STAGE).toEqual([0, -320, 0])
  })
})

describe('getBuilding', () => {
  it('returns the matching building', () => {
    expect(getBuilding('library').nameEn).toBe('FUTURE LIBRARY')
  })

  it('throws for an unknown id', () => {
    expect(() => getBuilding('unknown' as never)).toThrow()
  })
})

describe('interiorWorldPose', () => {
  it('offsets the default interior pose by the interior stage', () => {
    const building = getBuilding('life-core')
    const pose = interiorWorldPose(building)

    expect(pose.position).toEqual([
      building.interior.camera.position[0],
      building.interior.camera.position[1] + INTERIOR_STAGE[1],
      building.interior.camera.position[2],
    ])
    expect(pose.target).toEqual([
      building.interior.camera.target[0],
      building.interior.camera.target[1] + INTERIOR_STAGE[1],
      building.interior.camera.target[2],
    ])
  })

  it('uses the requested preset', () => {
    const building = getBuilding('innovation-center')
    const preset = building.interior.presets[1]
    const pose = interiorWorldPose(building, 1)

    expect(pose.position).toEqual([
      preset.position[0],
      preset.position[1] + INTERIOR_STAGE[1],
      preset.position[2],
    ])
  })

  it('falls back to the default camera for an out-of-range preset', () => {
    const building = getBuilding('sports-center')
    const pose = interiorWorldPose(building, 99)

    expect(pose.position[1]).toBe(building.interior.camera.position[1] + INTERIOR_STAGE[1])
  })
})
