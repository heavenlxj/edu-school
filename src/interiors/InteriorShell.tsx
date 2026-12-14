import type { ReactNode } from 'react'
import { DoubleSide } from 'three'
import {
  emeraldMaterial,
  emissiveMaterial,
  goldMaterial,
  pearlMaterial,
} from '@/three/materials'

interface InteriorShellProps {
  radius: number
  height: number
  levels: number[]
  accent?: string
  oculus?: number
  children: ReactNode
}

const PLANT_COUNT = 8
const HANGING_LIGHTS = 8

export default function InteriorShell({
  radius,
  height,
  levels,
  accent = '#5eead4',
  oculus = 5,
  children,
}: InteriorShellProps) {
  return (
    <group name="interior-shell">
      <mesh rotation-x={-Math.PI / 2} position-y={-0.3}>
        <torusGeometry args={[radius + 0.2, 0.32, 10, 128]} />
        <meshStandardMaterial color="#b9ae9b" roughness={0.86} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.15} receiveShadow>
        <circleGeometry args={[radius, 96]} />
        <meshStandardMaterial color="#d3c9b6" roughness={0.82} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.04}>
        <ringGeometry args={[radius - 2.4, radius, 96]} />
        <primitive object={pearlMaterial} attach="material" />
      </mesh>

      {levels.map((level, levelIndex) => (
        <group key={`level-${levelIndex}`}>
          <mesh rotation-x={-Math.PI / 2} position-y={level}>
            <ringGeometry args={[radius - 2.7, radius - 0.35, 96]} />
            <meshStandardMaterial color="#e1d8c6" roughness={0.8} side={DoubleSide} />
          </mesh>
          <mesh rotation-x={-Math.PI / 2} position-y={level + 0.035}>
            <ringGeometry args={[radius - 2.66, radius - 2.48, 96]} />
            <primitive object={emissiveMaterial(accent, 0.8)} attach="material" />
          </mesh>
          <mesh rotation-x={-Math.PI / 2} position-y={level + 0.58}>
            <torusGeometry args={[radius - 2.55, 0.035, 6, 96]} />
            <primitive object={goldMaterial} attach="material" />
          </mesh>

          {Array.from({ length: PLANT_COUNT }, (_, plantIndex) => {
            const angle = (plantIndex / PLANT_COUNT) * Math.PI * 2 + levelIndex * 0.3
            return (
              <group
                key={`level-plant-${levelIndex}-${plantIndex}`}
                position={[
                  Math.cos(angle) * (radius - 1.4),
                  level + 0.25,
                  Math.sin(angle) * (radius - 1.4),
                ]}
              >
                <mesh>
                  <cylinderGeometry args={[0.3, 0.24, 0.35, 10]} />
                  <primitive object={pearlMaterial} attach="material" />
                </mesh>
                <mesh position-y={0.4}>
                  <icosahedronGeometry args={[0.38, 1]} />
                  <primitive object={emeraldMaterial} attach="material" />
                </mesh>
              </group>
            )
          })}
        </group>
      ))}

      <mesh rotation-x={-Math.PI / 2} position-y={height}>
        <ringGeometry args={[oculus, radius, 96]} />
        <meshStandardMaterial color="#efe8d8" roughness={0.78} side={DoubleSide} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={height + 0.03}>
        <torusGeometry args={[radius, 0.06, 6, 96]} />
        <primitive object={goldMaterial} attach="material" />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={height + 0.03}>
        <torusGeometry args={[oculus, 0.06, 6, 96]} />
        <primitive object={goldMaterial} attach="material" />
      </mesh>

      {Array.from({ length: 8 }, (_, index) => {
        const angle = (index / 8) * Math.PI * 2
        const length = radius - oculus
        return (
          <mesh
            key={`roof-beam-${index}`}
            position={[
              Math.cos(angle) * (oculus + length / 2),
              height - 0.04,
              Math.sin(angle) * (oculus + length / 2),
            ]}
            rotation-y={-angle}
          >
            <boxGeometry args={[length, 0.07, 0.07]} />
            <primitive object={goldMaterial} attach="material" />
          </mesh>
        )
      })}

      {Array.from({ length: HANGING_LIGHTS }, (_, index) => {
        const angle = (index / HANGING_LIGHTS) * Math.PI * 2 + 0.2
        const x = Math.cos(angle) * 6.4
        const z = Math.sin(angle) * 6.4
        return (
          <mesh key={`hanging-${index}`} position={[x, height - 2.1, z]}>
            <sphereGeometry args={[0.09, 10, 8]} />
            <primitive object={emissiveMaterial(accent, 2.2)} attach="material" />
          </mesh>
        )
      })}

      {children}
    </group>
  )
}
