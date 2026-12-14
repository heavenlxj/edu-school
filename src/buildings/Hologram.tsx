import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  AdditiveBlending,
  DoubleSide,
  PlaneGeometry,
  SRGBColorSpace,
  TextureLoader,
  type Group,
  type Texture,
} from 'three'
import type { BuildingDef } from '@/data/campus'
import { useCampusStore } from '@/store/useCampusStore'

interface HologramProps {
  def: BuildingDef
  positionY: number
}

export function Hologram({ def, positionY }: HologramProps) {
  const selectedId = useCampusStore((state) => state.selectedId)
  const [texture, setTexture] = useState<Texture | null>(null)
  const groupRef = useRef<Group>(null)
  const plane = useMemo(() => new PlaneGeometry(6, 3.375), [])

  useEffect(() => {
    if (selectedId !== def.id) return
    let cancelled = false
    const loader = new TextureLoader()
    loader.load(
      def.image,
      (loaded) => {
        if (cancelled) return
        loaded.colorSpace = SRGBColorSpace
        setTexture(loaded)
      },
      undefined,
      () => {
        if (!cancelled) setTexture(null)
      },
    )
    return () => {
      cancelled = true
    }
  }, [def.image, def.id, selectedId])

  useFrame(({ clock }) => {
    if (!groupRef.current) return
    groupRef.current.position.y = positionY + Math.sin(clock.elapsedTime * 1.1) * 0.18
  })

  if (selectedId !== def.id || !texture) return null

  return (
    <group ref={groupRef} position={[0, positionY, 0]}>
      <mesh geometry={plane}>
        <meshBasicMaterial
          map={texture}
          transparent
          opacity={0.58}
          blending={AdditiveBlending}
          side={DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <lineSegments>
        <edgesGeometry args={[plane]} />
        <lineBasicMaterial color={def.accent} transparent opacity={0.75} />
      </lineSegments>
    </group>
  )
}
