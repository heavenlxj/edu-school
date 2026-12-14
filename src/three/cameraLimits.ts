import type { Mode } from '@/store/useCampusStore'

export const CAMPUS_MAX_POLAR_ANGLE = Math.PI / 2 - 0.04
export const INTERIOR_MAX_POLAR_ANGLE = Math.PI / 2
export const INTERIOR_MIN_DISTANCE = 6
export const INTERIOR_MAX_DISTANCE = 48

export function cameraMaxPolarAngle(mode: Mode): number {
  return mode === 'interior' ? INTERIOR_MAX_POLAR_ANGLE : CAMPUS_MAX_POLAR_ANGLE
}
