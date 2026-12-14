import { RoundedBox } from '@react-three/drei'
import { useMemo } from 'react'
import {
  emeraldMaterial,
  emissiveMaterial,
  glassMaterial,
  goldMaterial,
  pearlMaterial,
} from '@/three/materials'
import { InteriorPerson } from '@/three/People'
import InteriorShell from './InteriorShell'

const TIERS = [
  { radius: 5.4, height: 0.34, y: 0.17 },
  { radius: 4.5, height: 0.34, y: 0.51 },
  { radius: 3.6, height: 0.34, y: 0.85 },
  { radius: 2.7, height: 0.34, y: 1.19 },
]

export function LearningInterior() {
  const pods = useMemo(
    () =>
      TIERS.flatMap((tier, tierIndex) =>
        [0.3, 2.4].map((angle, podIndex) => {
          const finalAngle = angle + tierIndex * 0.55
          const distance = tier.radius - 1.1
          return {
            position: [
              Math.cos(finalAngle) * distance,
              tier.y + 1.0,
              Math.sin(finalAngle) * distance,
            ] as [number, number, number],
            rotation: -finalAngle + Math.PI / 2,
            key: `${tierIndex}-${podIndex}`,
          }
        }),
      ),
    [],
  )

  const desks = useMemo(
    () =>
      Array.from({ length: 5 }, (_, index) => {
        const angle = (index / 5) * Math.PI * 2 + 0.4
        return {
          position: [Math.cos(angle) * 7.4, 0.48, Math.sin(angle) * 7.4] as [number, number, number],
          rotation: -angle + Math.PI / 2,
        }
      }),
    [],
  )

  return (
    <InteriorShell radius={14} height={13} levels={[4, 8]} oculus={11.4} accent="#5eead4">
      <group>
      {TIERS.map((tier, index) => (
        <group key={`tier-${index}`}>
          <mesh position-y={tier.y} receiveShadow>
            <cylinderGeometry args={[tier.radius, tier.radius + 0.08, tier.height, 48]} />
            <meshStandardMaterial
              color={index % 2 === 0 ? '#d8cfc0' : '#c8beac'}
              roughness={0.86}
            />
          </mesh>
          <mesh rotation-x={-Math.PI / 2} position-y={tier.y + tier.height / 2 + 0.01}>
            <ringGeometry args={[tier.radius - 0.55, tier.radius - 0.1, 48]} />
            <primitive object={emissiveMaterial('#5eead4', 0.5)} attach="material" />
          </mesh>
        </group>
      ))}

      {pods.map((pod) => (
        <group key={`pod-${pod.key}`} position={pod.position} rotation-y={pod.rotation}>
          <RoundedBox args={[2.35, 1.75, 1.9]} radius={0.08} smoothness={3}>
            <primitive object={glassMaterial} attach="material" />
          </RoundedBox>
          <RoundedBox args={[2.45, 0.08, 2.0]} radius={0.03} smoothness={2} position-y={-0.86}>
            <primitive object={goldMaterial} attach="material" />
          </RoundedBox>
          <mesh position-y={0.82}>
            <boxGeometry args={[2.0, 0.03, 1.6]} />
            <primitive object={emissiveMaterial('#bff8ff', 0.9)} attach="material" />
          </mesh>
          <mesh position={[0, -0.3, 0.45]}>
            <boxGeometry args={[1.2, 0.06, 0.6]} />
            <meshStandardMaterial color="#8a6a4d" roughness={0.8} />
          </mesh>
        </group>
      ))}

      <group position={[0, 3.3, 0]}>
        <mesh>
          <sphereGeometry args={[1.25, 20, 14]} />
          <meshBasicMaterial color="#f5c97b" wireframe transparent opacity={0.75} />
        </mesh>
        <mesh rotation-x={Math.PI / 2.2}>
          <torusGeometry args={[1.65, 0.025, 6, 64]} />
          <primitive object={emissiveMaterial('#5eead4', 1.1)} attach="material" />
        </mesh>
      </group>

      <mesh position={[4.5, 2.1, -7.55]}>
        <boxGeometry args={[8.5, 3.9, 0.18]} />
        <primitive object={emeraldMaterial} attach="material" />
      </mesh>
      {Array.from({ length: 18 }, (_, index) => (
        <mesh
          key={`plant-${index}`}
          position={[1.2 + (index % 9) * 0.85, 0.9 + Math.floor(index / 9) * 1.1, -7.4]}
        >
          <icosahedronGeometry args={[0.18, 1]} />
          <primitive object={emissiveMaterial(index % 3 === 0 ? '#bffcf2' : '#7fbf9a', 0.6)} attach="material" />
        </mesh>
      ))}

      {desks.map((desk, index) => (
        <group key={`desk-${index}`} position={desk.position} rotation-y={desk.rotation}>
          <RoundedBox args={[1.9, 0.1, 0.85]} radius={0.04} smoothness={2}>
            <meshStandardMaterial color="#8a6a4d" roughness={0.82} />
          </RoundedBox>
          {[-0.75, 0.75].map((x) => (
            <mesh key={`leg-${index}-${x}`} position={[x, -0.35, 0]}>
              <boxGeometry args={[0.06, 0.7, 0.55]} />
              <primitive object={pearlMaterial} attach="material" />
            </mesh>
          ))}
        </group>
      ))}

      <InteriorPerson position={[5.2, 0.52, 4.0]} rotation={-0.9} color="#f4f1e8" />
      <InteriorPerson position={[-4.9, 0.52, 3.4]} rotation={0.9} color="#7dd3fc" />
      <InteriorPerson position={[1.2, 1.2, 1.4]} rotation={2.4} color="#f5c97b" />

      <pointLight position={[0, 4.5, 3]} intensity={8} distance={14} decay={2} color="#9ffff0" />
      </group>
    </InteriorShell>
  )
}
