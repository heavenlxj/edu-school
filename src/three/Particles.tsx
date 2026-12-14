import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, type Points } from 'three'
import { useReducedMotion } from '@/hooks/useReducedMotion'

const COUNT = 520

function randomPoints() {
  const positions = new Float32Array(COUNT * 3)
  let seed = 731
  const random = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }

  for (let index = 0; index < COUNT; index += 1) {
    const angle = random() * Math.PI * 2
    const radius = Math.sqrt(random()) * 33
    positions[index * 3] = Math.cos(angle) * radius
    positions[index * 3 + 1] = 1 + random() * 20
    positions[index * 3 + 2] = Math.sin(angle) * radius
  }

  return positions
}

export default function Particles() {
  const pointsRef = useRef<Points>(null)
  const positions = useMemo(randomPoints, [])
  const reducedMotion = useReducedMotion()

  useFrame(({ clock }) => {
    if (!pointsRef.current || reducedMotion) return
    pointsRef.current.rotation.y = clock.elapsedTime * 0.012
    pointsRef.current.position.y = Math.sin(clock.elapsedTime * 0.24) * 0.35
  })

  return (
    <points ref={pointsRef} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.11}
        color="#c9fff6"
        transparent
        opacity={0.55}
        depthWrite={false}
        blending={AdditiveBlending}
        sizeAttenuation
      />
    </points>
  )
}
