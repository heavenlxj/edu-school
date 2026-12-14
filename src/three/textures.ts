import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'

function makeTexture(base: string, flecks: string[], count: number, repeat: number) {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext('2d')
  if (!context) return null

  context.fillStyle = base
  context.fillRect(0, 0, size, size)

  let seed = 2040
  const random = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }

  for (let index = 0; index < count; index += 1) {
    context.fillStyle = flecks[index % flecks.length]
    context.globalAlpha = 0.06 + random() * 0.12
    const radius = 0.6 + random() * 2.6
    context.beginPath()
    context.arc(random() * size, random() * size, radius, 0, Math.PI * 2)
    context.fill()
  }
  context.globalAlpha = 1

  const texture = new CanvasTexture(canvas)
  texture.wrapS = RepeatWrapping
  texture.wrapT = RepeatWrapping
  texture.repeat.set(repeat, repeat)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

export function createGrassTexture() {
  return makeTexture(
    '#4a7d61',
    ['#3b6b52', '#6a9b7d', '#5a8f70', '#7fb08e', '#42745a'],
    1500,
    10,
  )
}

export function createStoneTexture() {
  return makeTexture(
    '#d7d2c3',
    ['#c8c2b1', '#e4dfd2', '#bfb8a7', '#d0cbbb'],
    900,
    7,
  )
}

export function createRoadTexture() {
  return makeTexture('#1d3836', ['#24413e', '#162e2c', '#2b4a46'], 800, 14)
}
