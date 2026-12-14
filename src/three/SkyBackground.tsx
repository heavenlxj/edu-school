import { useEffect, useState } from 'react'
import { useThree } from '@react-three/fiber'
import {
  EquirectangularReflectionMapping,
  SRGBColorSpace,
  TextureLoader,
  type Texture,
} from 'three'
import { assetUrl } from '@/data/assets'
import Sky from './Sky'

const URL = assetUrl('/images/sky-panorama.webp')

export default function SkyBackground() {
  const scene = useThree((state) => state.scene)
  const [texture, setTexture] = useState<Texture | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    const loader = new TextureLoader()
    loader.load(
      URL,
      (loaded) => {
        if (cancelled) return
        loaded.mapping = EquirectangularReflectionMapping
        loaded.colorSpace = SRGBColorSpace
        setTexture(loaded)
      },
      undefined,
      () => {
        if (!cancelled) setFailed(true)
      },
    )
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!texture) return
    scene.background = texture
    scene.backgroundIntensity = 0.95
    return () => {
      scene.background = null
      scene.backgroundIntensity = 1
    }
  }, [scene, texture])

  if (failed) return <Sky />
  return null
}
