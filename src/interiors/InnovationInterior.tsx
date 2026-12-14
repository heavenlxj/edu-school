import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { DoubleSide, PlaneGeometry, type Mesh } from 'three'
import {
  darkMetalMaterial,
  emissiveMaterial,
  goldMaterial,
  pearlMaterial,
} from '@/three/materials'
import { InteriorPerson } from '@/three/People'
import InteriorShell from './InteriorShell'

function RobotArm({ angle }: { angle: number }) {
  return (
    <group position={[Math.cos(angle) * 4.6, 0, Math.sin(angle) * 4.6]} rotation-y={-angle}>
      <mesh position-y={0.25}>
        <cylinderGeometry args={[0.34, 0.46, 0.5, 12]} />
        <primitive object={darkMetalMaterial} attach="material" />
      </mesh>
      <mesh position={[0, 1.05, 0]} rotation-z={0.45}>
        <cylinderGeometry args={[0.16, 0.2, 1.5, 10]} />
        <primitive object={pearlMaterial} attach="material" />
      </mesh>
      <mesh position={[0.35, 1.75, 0]}>
        <sphereGeometry args={[0.26, 14, 12]} />
        <primitive object={emissiveMaterial('#5eead4', 1.4)} attach="material" />
      </mesh>
      <mesh position={[0.7, 2.3, 0]} rotation-z={-0.7}>
        <cylinderGeometry args={[0.11, 0.15, 1.1, 8]} />
        <primitive object={pearlMaterial} attach="material" />
      </mesh>
      <mesh position={[1.05, 2.8, 0]}>
        <sphereGeometry args={[0.18, 12, 10]} />
        <primitive object={emissiveMaterial('#f5c97b', 1.6)} attach="material" />
      </mesh>
      {[-1, 0, 1].map((offset) => (
        <mesh key={offset} position={[1.12, 2.95, offset * 0.12]} rotation-x={offset * 0.5}>
          <boxGeometry args={[0.08, 0.34, 0.08]} />
          <primitive object={goldMaterial} attach="material" />
        </mesh>
      ))}
    </group>
  )
}

export function InnovationInterior() {
  const ringRef = useRef<Mesh>(null)
  const globeRef = useRef<Mesh>(null)
  const arms = useMemo(() => [0.3, 1.9, 3.5, 5.1], [])

  useFrame(({ clock }) => {
    if (ringRef.current) ringRef.current.rotation.z = clock.elapsedTime * 0.2
    if (globeRef.current) {
      globeRef.current.rotation.y = clock.elapsedTime * 0.3
      globeRef.current.rotation.x = Math.sin(clock.elapsedTime * 0.25) * 0.15
    }
  })

  return (
    <InteriorShell radius={13} height={12} levels={[5, 9]} oculus={10.4} accent="#5eead4">
      <group>
      {[
        { position: [-5.4, 3.2, -6.0] as const, rotation: 0.55 },
        { position: [0, 3.7, -7.5] as const, rotation: 0 },
        { position: [5.4, 3.2, -6.0] as const, rotation: -0.55 },
      ].map((screen, index) => (
        <group key={`screen-${index}`} position={screen.position} rotation-y={screen.rotation}>
          <mesh>
            <planeGeometry args={[2.6, 1.5]} />
            <meshBasicMaterial color="#0e3f44" transparent opacity={0.82} side={DoubleSide} />
          </mesh>
          <lineSegments>
            <edgesGeometry args={[new PlaneGeometry(2.6, 1.5)]} />
            <lineBasicMaterial color="#5eead4" transparent opacity={0.7} />
          </lineSegments>
          {Array.from({ length: 5 }, (_, line) => (
            <mesh key={line} position={[0, 0.55 - line * 0.26, 0.01]}>
              <planeGeometry args={[2.1 - line * 0.18, 0.035]} />
              <meshBasicMaterial color="#7df5ff" transparent opacity={0.65} />
            </mesh>
          ))}
        </group>
      ))}

      <group scale={[1, 0.42, 1]} position-y={1.05}>
        <mesh rotation-x={-Math.PI / 2} castShadow>
          <torusGeometry args={[5.4, 0.6, 12, 72]} />
          <primitive object={darkMetalMaterial} attach="material" />
        </mesh>
      </group>
      <mesh rotation-x={-Math.PI / 2} position-y={1.34}>
        <torusGeometry args={[5.4, 0.05, 6, 96]} />
        <primitive object={emissiveMaterial('#5eead4', 1.5)} attach="material" />
      </mesh>

      {Array.from({ length: 6 }, (_, index) => {
        const angle = (index / 6) * Math.PI * 2
        return (
          <mesh key={`column-${index}`} position={[Math.cos(angle) * 7.2, 2.6, Math.sin(angle) * 7.2]}>
            <cylinderGeometry args={[0.16, 0.22, 5.2, 10]} />
            <primitive object={pearlMaterial} attach="material" />
          </mesh>
        )
      })}

      <group position-y={3.2}>
        <mesh ref={globeRef}>
          <sphereGeometry args={[1.75, 24, 18]} />
          <meshBasicMaterial color="#7df5ff" wireframe transparent opacity={0.6} />
        </mesh>
        <mesh ref={ringRef} rotation-x={Math.PI / 2.3}>
          <torusGeometry args={[2.35, 0.025, 6, 72]} />
          <meshBasicMaterial color="#f5c97b" transparent opacity={0.7} />
        </mesh>
        <mesh rotation-x={Math.PI / 2}>
          <torusGeometry args={[2.7, 0.02, 6, 72]} />
          <meshBasicMaterial color="#5eead4" transparent opacity={0.6} />
        </mesh>
      </group>

      {arms.map((angle) => (
        <RobotArm key={angle} angle={angle} />
      ))}

      <InteriorPerson position={[4.7, 0.05, 1.6]} rotation={-1.2} color="#f4f1e8" />
      <InteriorPerson position={[-4.5, 0.05, 2.0]} rotation={1.2} color="#5eead4" />
      <InteriorPerson position={[1.7, 0.05, -4.6]} rotation={2.9} color="#d9b8ff" />

      <pointLight position={[0, 4, 2]} intensity={10} distance={14} decay={2} color="#6ff3e3" />
      </group>
    </InteriorShell>
  )
}
