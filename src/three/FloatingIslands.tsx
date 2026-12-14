import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import { cliffMaterial, emeraldMaterial, pearlMaterial } from './materials'

interface FloatingIslandProps {
  position: [number, number, number]
  scale: number
  phase: number
}

function FloatingIsland({ position, scale, phase }: FloatingIslandProps) {
  const groupRef = useRef<Group>(null)

  useFrame(({ clock }) => {
    if (!groupRef.current) return
    groupRef.current.position.y =
      position[1] + Math.sin(clock.elapsedTime * 0.38 + phase) * 0.55
    groupRef.current.rotation.y = Math.sin(clock.elapsedTime * 0.12 + phase) * 0.08
  })

  return (
    <group ref={groupRef} position={position} scale={scale}>
      <mesh rotation-x={-Math.PI / 2} position-y={0.1} receiveShadow>
        <cylinderGeometry args={[2.5, 2.1, 0.5, 18]} />
        <primitive object={emeraldMaterial} attach="material" />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.36}>
        <ringGeometry args={[1.9, 2.5, 24]} />
        <primitive object={pearlMaterial} attach="material" />
      </mesh>
      <mesh position-y={-2.1} rotation-x={Math.PI} castShadow>
        <coneGeometry args={[2.45, 4.4, 7]} />
        <primitive object={cliffMaterial} attach="material" />
      </mesh>
      <mesh position={[1.3, -0.8, 0.6]} rotation={[0.4, 0.3, 0.2]} scale={0.5} castShadow>
        <icosahedronGeometry args={[1, 0]} />
        <primitive object={cliffMaterial} attach="material" />
      </mesh>
      <mesh position={[-1.1, -1.2, -0.7]} rotation={[0.2, 0.8, 0.4]} scale={0.38} castShadow>
        <icosahedronGeometry args={[1, 0]} />
        <primitive object={cliffMaterial} attach="material" />
      </mesh>

      <mesh position-y={0.85} castShadow>
        <cylinderGeometry args={[0.1, 0.16, 1.6, 5]} />
        <meshStandardMaterial color="#5a4632" roughness={0.9} />
      </mesh>
      <mesh position-y={2.05} scale={0.95} castShadow>
        <icosahedronGeometry args={[1, 1]} />
        <primitive object={emeraldMaterial} attach="material" />
      </mesh>
      <mesh position={[0.7, 1.6, 0.3]} scale={0.55} castShadow>
        <icosahedronGeometry args={[1, 1]} />
        <primitive object={emeraldMaterial} attach="material" />
      </mesh>

      <mesh rotation-x={-Math.PI / 2} position-y={-0.4}>
        <torusGeometry args={[2.1, 0.03, 5, 32]} />
        <meshBasicMaterial color="#5eead4" transparent opacity={0.5} />
      </mesh>
    </group>
  )
}

const ISLANDS: Array<{ position: [number, number, number]; scale: number; phase: number }> = [
  { position: [-80, 30, -55], scale: 0.9, phase: 0.4 },
  { position: [70, 30, -60], scale: 0.8, phase: 1.7 },
  { position: [-62, 40, 12], scale: 0.55, phase: 2.9 },
  { position: [10, 42, -70], scale: 0.6, phase: 3.4 },
]

export default function FloatingIslands() {
  return (
    <group>
      {ISLANDS.map((island, index) => (
        <FloatingIsland key={index} {...island} />
      ))}
    </group>
  )
}
