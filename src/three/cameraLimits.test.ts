import { describe, expect, it } from 'vitest'
import {
  INTERIOR_MAX_DISTANCE,
  INTERIOR_MAX_POLAR_ANGLE,
  cameraMaxPolarAngle,
} from './cameraLimits'

describe('camera limits', () => {
  it('keeps the interior camera above the floor at maximum zoom-out', () => {
    const targetHeight = 2.5
    const cameraHeight =
      targetHeight + INTERIOR_MAX_DISTANCE * Math.cos(INTERIOR_MAX_POLAR_ANGLE)
    expect(cameraHeight).toBeGreaterThan(0)
  })

  it('keeps campus above the horizon and interiors on the horizon', () => {
    expect(cameraMaxPolarAngle('campus')).toBeLessThan(Math.PI / 2)
    expect(cameraMaxPolarAngle('interior')).toBeGreaterThanOrEqual(Math.PI / 2)
    expect(cameraMaxPolarAngle('interior')).toBeLessThan(Math.PI / 2 + 0.1)
  })
})
