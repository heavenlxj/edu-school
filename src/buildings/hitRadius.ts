import type { BuildingDef } from '@/data/campus'

export const MAX_BUILDING_HIT_RADIUS = 12.4

export function buildingHitRadius(building: BuildingDef): number {
  return Math.min(building.radius * 1.25, MAX_BUILDING_HIT_RADIUS)
}
