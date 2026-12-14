import { RoundedBox } from '@react-three/drei'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { DoubleSide, Mesh } from 'three'
import { getBuilding } from '@/data/campus'
import {
  darkMetalMaterial,
  emissiveMaterial,
  glassMaterial,
  goldMaterial,
  pearlMaterial,
} from '@/three/materials'
import { BuildingShell } from './BuildingShell'

const ARC = Math.PI * 1.72

function HoloGlobe() {
  const innerRef = useRef<Mesh>(null)
  const outerRef = useRef<Mesh>(null)

  useFrame(({ clock }) => {
    if (innerRef.current) {
      innerRef.current.rotation.y = clock.elapsedTime * 0.25
      innerRef.current.rotation.x = Math.sin(clock.elapsedTime * 0.2) * 0.12
    }
    if (outerRef.current) {
      outerRef.current.rotation.z = clock.elapsedTime * 0.18
      outerRef.current.rotation.x = Math.PI / 2.4
    }
  })

  return (
    <group position-y={5}>
      <mesh ref={innerRef}>
        <sphereGeometry args={[1.75, 24, 18]} />
        <meshBasicMaterial color="#7df5ff" wireframe transparent opacity={0.55} />
      </mesh>
      <mesh>
        <sphereGeometry args={[1.72, 24, 18]} />
        <meshBasicMaterial color="#4fc7d8" transparent opacity={0.08} />
      </mesh>
      <mesh ref={outerRef}>
        <torusGeometry args={[2.25, 0.025, 6, 80]} />
        <meshBasicMaterial color="#8ff7ff" transparent opacity={0.7} />
      </mesh>
      <mesh rotation-x={Math.PI / 2.2}>
        <torusGeometry args={[2.55, 0.02, 6, 80]} />
        <meshBasicMaterial color="#f5c97b" transparent opacity={0.5} />
      </mesh>
    </group>
  )
}

function InnovationCenterGeometry() {
  const labPods = useMemo(
    () =>
      Array.from({ length: 9 }, (_, index) => {
        const angle = (index / 9) * ARC + 0.12
        return {
          angle,
          position: [Math.cos(angle) * 6, 4.35, Math.sin(angle) * 6] as [number, number, number],
        }
      }),
    [],
  )

  const antennas = useMemo(
    () =>
      [0.4, 2.1, 4.3].map((angle) => ({
        position: [Math.cos(angle) * 5.2, 6.6, Math.sin(angle) * 5.2] as [number, number, number],
      })),
    [],
  )

  return (
    <group>
      <mesh position-y={0.28} receiveShadow>
        <cylinderGeometry args={[9.2, 9.6, 0.6, 64]} />
        <primitive object={pearlMaterial} attach="material" />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.6}>
        <torusGeometry args={[8.1, 0.18, 8, 96]} />
        <primitive object={goldMaterial} attach="material" />
      </mesh>

      <group position-y={2.55}>
        <mesh rotation={[-Math.PI / 2, 0, 0.14]} castShadow receiveShadow>
          <torusGeometry args={[6, 2.15, 28, 96, ARC]} />
          <primitive object={pearlMaterial} attach="material" />
        </mesh>

        <mesh rotation={[-Math.PI / 2, 0, 0.14]} position-y={0.95}>
          <torusGeometry args={[6, 0.95, 20, 96, ARC]} />
          <primitive object={glassMaterial} attach="material" />
        </mesh>

        {[-0.95, 0.95].map((offset) => (
          <mesh key={offset} rotation={[-Math.PI / 2, 0, 0.14]} position-y={0.95 + offset}>
            <torusGeometry args={[6, 0.045, 5, 96, ARC]} />
            <primitive object={goldMaterial} attach="material" />
          </mesh>
        ))}

        <mesh rotation={[-Math.PI / 2, 0, 0.14]} position-y={-1.75}>
          <torusGeometry args={[6, 0.16, 8, 96, ARC]} />
          <primitive object={emissiveMaterial('#5eead4', 1.1)} attach="material" />
        </mesh>
      </group>

      {labPods.map((pod, index) => (
        <group key={`pod-${index}`} position={pod.position} rotation-y={-pod.angle}>
          <RoundedBox args={[1.75, 1.25, 1.55]} radius={0.1} smoothness={3}>
            <primitive object={glassMaterial} attach="material" />
          </RoundedBox>
          <RoundedBox args={[1.85, 0.1, 1.65]} radius={0.04} smoothness={2} position-y={-0.62}>
            <primitive object={goldMaterial} attach="material" />
          </RoundedBox>
          <mesh position-y={0.62}>
            <boxGeometry args={[1.4, 0.02, 1.2]} />
            <primitive object={emissiveMaterial('#bff8ff', 0.8)} attach="material" />
          </mesh>
        </group>
      ))}

      <HoloGlobe />

      {[2.7, -2.7].map((x, index) => (
        <mesh key={`column-${index}`} position={[x, 3, index === 0 ? -2.4 : 2.4]}>
          <cylinderGeometry args={[0.1, 0.1, 4.4, 8]} />
          <primitive object={emissiveMaterial('#5eead4', 1.4)} attach="material" />
        </mesh>
      ))}

      {antennas.map((antenna, index) => (
        <group key={`antenna-${index}`} position={antenna.position}>
          <mesh>
            <cylinderGeometry args={[0.045, 0.045, 3.6, 6]} />
            <primitive object={darkMetalMaterial} attach="material" />
          </mesh>
          <mesh position-y={1.9}>
            <sphereGeometry args={[0.16, 12, 12]} />
            <primitive object={emissiveMaterial(index === 1 ? '#f5c97b' : '#5eead4', 2)} attach="material" />
          </mesh>
        </group>
      ))}

      <group position={[0, 7.7, 0]}>
        <mesh rotation-x={-Math.PI / 2}>
          <torusGeometry args={[2.5, 0.06, 6, 64]} />
          <primitive object={goldMaterial} attach="material" />
        </mesh>
        <mesh rotation-x={-Math.PI / 2} position-y={0.35}>
          <torusGeometry args={[1.9, 0.03, 5, 64]} />
          <primitive object={emissiveMaterial('#5eead4', 1.2)} attach="material" />
        </mesh>
      </group>

      <mesh position={[0, 0.62, 8.9]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[4.2, 5.6]} />
        <meshStandardMaterial color="#d9d5c6" roughness={0.9} side={DoubleSide} />
      </mesh>
    </group>
  )
}

export function InnovationCenter() {
  return (
    <BuildingShell def={getBuilding('innovation-center')} labelY={12}>
      <InnovationCenterGeometry />
    </BuildingShell>
  )
}
