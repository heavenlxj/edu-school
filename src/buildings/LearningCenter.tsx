import { RoundedBox } from '@react-three/drei'
import { useMemo } from 'react'
import { BoxGeometry, CatmullRomCurve3, Vector3 } from 'three'
import { getBuilding } from '@/data/campus'
import {
  darkMetalMaterial,
  emeraldMaterial,
  glassMaterial,
  goldMaterial,
  pearlMaterial,
} from '@/three/materials'
import { BuildingShell } from './BuildingShell'

function LearningCenterGeometry() {
  const floors = useMemo(
    () =>
      Array.from({ length: 5 }, (_, index) => ({
        y: 1.2 + index * 2.4,
        x: index % 2 === 0 ? 1.1 : -1.1,
        z: index % 2 === 0 ? -0.7 : 0.7,
        tilt: index % 2 === 0 ? 0.05 : -0.05,
      })),
    [],
  )

  const bridge = useMemo(
    () =>
      new CatmullRomCurve3([
        new Vector3(4.1, 7.6, 3.2),
        new Vector3(6.3, 8.3, 4.6),
        new Vector3(8.6, 9.2, 6.2),
        new Vector3(10.4, 9.8, 7.4),
      ]),
    [],
  )

  return (
    <group>
      <RoundedBox args={[15, 0.7, 11]} radius={0.16} smoothness={4} position-y={0.35} receiveShadow castShadow>
        <primitive object={pearlMaterial} attach="material" />
      </RoundedBox>

      <RoundedBox args={[12.4, 0.5, 8.4]} radius={0.14} smoothness={4} position-y={0.78} receiveShadow>
        <primitive object={emeraldMaterial} attach="material" />
      </RoundedBox>

      {floors.map((floor, index) => (
        <group key={`floor-${index}`} position={[floor.x, floor.y, floor.z]} rotation-y={floor.tilt}>
          <RoundedBox args={[12, 0.5, 8]} radius={0.12} smoothness={4} castShadow receiveShadow>
            <primitive object={pearlMaterial} attach="material" />
          </RoundedBox>

          <RoundedBox args={[11.2, 0.18, 0.7]} radius={0.06} smoothness={3} position={[0, 0.3, 3.55]}>
            <primitive object={emeraldMaterial} attach="material" />
          </RoundedBox>

          {[-3.6, -1.2, 1.2, 3.6].map((x) => (
            <mesh key={`planter-${index}-${x}`} position={[x, 0.55, 3.55]} castShadow>
              <icosahedronGeometry args={[0.32, 1]} />
              <primitive object={emeraldMaterial} attach="material" />
            </mesh>
          ))}
        </group>
      ))}

      {floors.slice(0, 4).map((floor, index) => (
        <group
          key={`glass-${index}`}
          position={[floor.x, floor.y + 1.25, floor.z]}
        >
          <RoundedBox args={[11.3, 2.05, 7.3]} radius={0.06} smoothness={3}>
            <primitive object={glassMaterial} attach="material" />
          </RoundedBox>
          <lineSegments>
            <edgesGeometry args={[new BoxGeometry(11.3, 2.05, 7.3)]} />
            <lineBasicMaterial color="#f5c97b" transparent opacity={0.32} />
          </lineSegments>
        </group>
      ))}

      <RoundedBox args={[2.6, 12, 2.6]} radius={0.18} smoothness={4} position={[-5.2, 6, -3.2]} castShadow>
        <primitive object={pearlMaterial} attach="material" />
      </RoundedBox>

      <mesh position={[-5.2, 6, -3.2]}>
        <boxGeometry args={[2.62, 11.8, 0.12]} />
        <primitive object={goldMaterial} attach="material" />
      </mesh>

      <group position={[0, 12.35, 0]}>
        <RoundedBox args={[6.4, 0.08, 2.4]} radius={0.04} smoothness={2} position={[-2.6, 0, 0]} rotation-z={0.24} castShadow>
          <primitive object={darkMetalMaterial} attach="material" />
        </RoundedBox>
        <RoundedBox args={[6.4, 0.08, 2.4]} radius={0.04} smoothness={2} position={[2.6, 0, 0]} rotation-z={-0.24} castShadow>
          <primitive object={darkMetalMaterial} attach="material" />
        </RoundedBox>
        <mesh rotation-x={-Math.PI / 2} position-y={0.1}>
          <torusGeometry args={[3.9, 0.05, 6, 64]} />
          <primitive object={goldMaterial} attach="material" />
        </mesh>
      </group>

      <mesh>
        <tubeGeometry args={[bridge, 48, 0.55, 12, false]} />
        <primitive object={glassMaterial} attach="material" />
      </mesh>
      <mesh>
        <tubeGeometry args={[bridge, 48, 0.04, 6, false]} />
        <primitive object={goldMaterial} attach="material" />
      </mesh>

      {[
        [-4.8, 0.9, 4.1],
        [4.8, 0.9, 4.1],
        [-4.8, 0.9, -4.1],
        [4.8, 0.9, -4.1],
      ].map((position, index) => (
        <mesh key={`lamp-${index}`} position={position as [number, number, number]}>
          <sphereGeometry args={[0.12, 12, 12]} />
          <meshBasicMaterial color="#ffe0a3" />
        </mesh>
      ))}
    </group>
  )
}

export function LearningCenter() {
  return (
    <BuildingShell def={getBuilding('learning-center')} labelY={14}>
      <LearningCenterGeometry />
    </BuildingShell>
  )
}
