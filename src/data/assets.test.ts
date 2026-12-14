// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { ASSET_BASE_URL, assetUrl } from './assets'
import { BUILDINGS } from './campus'

const remoteFiles = [
  'images/hero.webp',
  'images/sky-panorama.webp',
  'models/shuttle.glb',
  'audio/campus-theme.mp3',
  ...BUILDINGS.flatMap((building) => [
    `images/buildings/${building.id}.webp`,
    `models/${building.id}.glb`,
  ]),
]

describe('assetUrl', () => {
  it('points at the R2 public asset base', () => {
    expect(ASSET_BASE_URL).toBe('https://storage.conut.ai/public_assets/future_campus')
  })

  it('joins paths regardless of a leading slash', () => {
    expect(assetUrl('/images/hero.webp')).toBe(`${ASSET_BASE_URL}/images/hero.webp`)
    expect(assetUrl('images/hero.webp')).toBe(`${ASSET_BASE_URL}/images/hero.webp`)
  })
})

describe('remote assets', () => {
  it('routes every concept image, model and audio track to R2', () => {
    const urls = remoteFiles.map((file) => assetUrl(file))
    expect(new Set(urls).size).toBe(remoteFiles.length)
    for (const url of urls) {
      expect(url.startsWith(`${ASSET_BASE_URL}/`)).toBe(true)
    }
  })

  it('has no remaining local /images, /models or /audio references in building data', () => {
    for (const building of BUILDINGS) {
      expect(building.image).toMatch(/^https:\/\//)
      expect(building.model).toMatch(/^https:\/\//)
    }
  })
})
