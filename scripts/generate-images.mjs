import { mkdir, stat, unlink, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const API_BASE = 'https://api.wavespeed.ai/api/v3'
const MODEL = 'google/nano-banana-3/text-to-image'
const API_KEY = process.env.WAVESPEED_API_KEY

if (!API_KEY) {
  console.error('WAVESPEED_API_KEY is not set. Source it from kinkora .env.nano at run time.')
  process.exit(1)
}

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const publicDir = join(root, 'public', 'images')
const rawDir = join(publicDir, '_raw')

const STYLE =
  'FUTURE CAMPUS 2040, solarpunk organic futuristic architecture, pearl white shells, transparent glass, emerald vegetation, cyan and golden accent lighting, soft morning light, ultra detailed architectural visualization, cinematic, no text, no people, no watermark'

const IMAGES = [
  {
    id: 'hero',
    file: join(publicDir, 'hero.webp'),
    aspect: '16:9',
    width: 1920,
    prompt: `${STYLE}. Aerial 45-degree axonometric view of the complete campus island: central giant transparent glass dome with a luminous floating tree, four distinct futuristic buildings around it, sky bridges, ring road, water moat, dense emerald forest, floating rocks and a sea of clouds.`,
  },
  {
    id: 'sky-panorama',
    file: join(publicDir, 'sky-panorama.webp'),
    aspect: '21:9',
    width: 2048,
    height: 1024,
    prompt:
      'Seamless 360-degree equirectangular sky panorama, Castle in the Sky inspired, bright saturated blue sky, soft white cumulus clouds, golden sunlight and glow, distant atmospheric haze, no ground, no buildings, no text, no people, no watermark, ultra detailed cinematic matte painting, the left and right edges must match seamlessly.',
  },
  {
    id: 'life-core',
    file: join(publicDir, 'buildings', 'life-core.webp'),
    aspect: '4:3',
    width: 1600,
    prompt: `${STYLE}. The central life core: a giant transparent geodesic dome enclosing a floating luminous tree, a ring-shaped sky garden, glowing pool and waterfall, pearl white base ring, cyan energy veins.`,
  },
  {
    id: 'learning-center',
    file: join(publicDir, 'buildings', 'learning-center.webp'),
    aspect: '4:3',
    width: 1600,
    prompt: `${STYLE}. Smart learning center: five cantilevered stacked floors offset from each other, floor-to-ceiling glass curtain walls, terraces with greenery, a slanted sky bridge, pearl white slabs and golden details.`,
  },
  {
    id: 'innovation-center',
    file: join(publicDir, 'buildings', 'innovation-center.webp'),
    aspect: '4:3',
    width: 1600,
    prompt: `${STYLE}. AI innovation center: an organic torus-shaped building with a transparent laboratory band, holographic rings and a wireframe data globe above it, antennas, robots visible inside, cyan glows, pearl white shell.`,
  },
  {
    id: 'sports-center',
    file: join(publicDir, 'buildings', 'sports-center.webp'),
    aspect: '4:3',
    width: 1600,
    prompt: `${STYLE}. Future sports center: a translucent hemisphere dome over a green multi-purpose field, an elevated tilted circular running track on white supports, stepped stands, golden track rim, cyan court lines.`,
  },
  {
    id: 'library',
    file: join(publicDir, 'buildings', 'library.webp'),
    aspect: '4:3',
    width: 1600,
    prompt: `${STYLE}. Future library: an organic curved pearl white tower with layered floating reading platforms, tall transparent glass bands, golden page-like sunshades, a roof observatory deck and a warm glowing crown.`,
  },
]

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function submit(image) {
  const response = await fetch(`${API_BASE}/${MODEL}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      prompt: image.prompt,
      aspect_ratio: image.aspect,
      resolution: '2k',
      output_format: 'png',
      enable_sync_mode: false,
    }),
  })

  const payload = await response.json().catch(() => ({}))
  if (!response.ok) {
    const reason = payload?.message || payload?.error || response.statusText
    throw new Error(`submit failed ${response.status}: ${reason}`)
  }
  const requestId = payload?.data?.id
  if (!requestId) {
    throw new Error(`no request id in submit response: ${JSON.stringify(payload).slice(0, 300)}`)
  }
  return requestId
}

async function poll(requestId) {
  for (let attempt = 0; attempt < 120; attempt += 1) {
    await sleep(3000)
    const response = await fetch(`${API_BASE}/predictions/${requestId}/result`, {
      headers: { Authorization: `Bearer ${API_KEY}` },
    })
    if (!response.ok) {
      if (response.status === 404) continue
      const text = await response.text()
      throw new Error(`poll failed ${response.status}: ${text.slice(0, 200)}`)
    }

    const payload = await response.json()
    const data = payload?.data ?? {}
    const status = data.status
    if (status === 'completed') {
      const output = Array.isArray(data.outputs) ? data.outputs[0] : null
      if (!output) throw new Error('completed without output url')
      return output
    }
    if (status === 'failed' || status === 'error') {
      throw new Error(`generation failed: ${data.error || status}`)
    }
    if (attempt % 5 === 0) {
      process.stdout.write(`  ${imageLabel(requestId)} ${status ?? 'processing'}...\n`)
    }
  }
  throw new Error('timed out waiting for result')
}

function imageLabel(requestId) {
  return `[${requestId.slice(0, 8)}]`
}

async function downloadAndConvert(image, url) {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`download failed ${response.status}`)
  const buffer = Buffer.from(await response.arrayBuffer())
  if (buffer.length < 10_000) throw new Error(`image too small (${buffer.length} bytes)`)

  await mkdir(rawDir, { recursive: true })
  const rawPath = join(rawDir, `${image.id}.png`)
  await writeFile(rawPath, buffer)

  await mkdir(dirname(image.file), { recursive: true })
  const result = await sharp(rawPath)
    .resize(
      image.height
        ? { width: image.width, height: image.height, fit: 'cover' }
        : { width: image.width, withoutEnlargement: true },
    )
    .webp({ quality: 88 })
    .toFile(image.file)

  await unlink(rawPath)
  return result.size
}

async function exists(file) {
  try {
    const info = await stat(file)
    return info.size > 20_000
  } catch {
    return false
  }
}

async function generate(image) {
  if (!image.force && (await exists(image.file))) {
    console.log(`skip ${image.id} (exists)`)
    return
  }

  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      console.log(`generate ${image.id} (attempt ${attempt})...`)
      const requestId = await submit(image)
      const url = await poll(requestId)
      const size = await downloadAndConvert(image, url)
      console.log(`saved ${image.file} (${(size / 1024).toFixed(0)} KB)`)
      return
    } catch (error) {
      console.error(`failed ${image.id}: ${error.message}`)
      if (attempt === 2) throw error
      await sleep(2000)
    }
  }
}

const onlyArg = process.argv.find((arg) => arg.startsWith('--only='))
const only = onlyArg ? new Set(onlyArg.slice('--only='.length).split(',')) : null
const force = process.argv.includes('--force')

await mkdir(join(publicDir, 'buildings'), { recursive: true })

const queue = IMAGES.map((image) => ({ ...image, force })).filter(
  (image) => !only || only.has(image.id),
)

const failures = []
for (const image of queue) {
  try {
    await generate(image)
  } catch (error) {
    failures.push(`${image.id}: ${error.message}`)
  }
}

if (failures.length > 0) {
  console.error(`\n${failures.length} image(s) failed:\n${failures.join('\n')}`)
  process.exitCode = 1
} else {
  console.log('\nall images ready')
}
