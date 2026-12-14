import { describe, expect, it } from 'vitest'
import { BUILDINGS } from '@/data/campus'
import { buildingHitRadius } from './hitRadius'

describe('buildingHitRadius', () => {
  it('keeps the life core hit area from swallowing its neighbors', () => {
    const lifeCore = BUILDINGS.find((building) => building.id === 'life-core')
    expect(lifeCore).toBeDefined()
    expect(buildingHitRadius(lifeCore!)).toBeLessThanOrEqual(12.4)
  })

  it('never lets two hit cylinders overlap', () => {
    for (let first = 0; first < BUILDINGS.length; first += 1) {
      for (let second = first + 1; second < BUILDINGS.length; second += 1) {
        const a = BUILDINGS[first]
        const b = BUILDINGS[second]
        const distance = Math.hypot(
          a.position[0] - b.position[0],
          a.position[2] - b.position[2],
        )
        expect(
          buildingHitRadius(a) + buildingHitRadius(b),
          `${a.id} + ${b.id}`,
        ).toBeLessThanOrEqual(distance)
      }
    }
  })
})
