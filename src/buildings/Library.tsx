import { RoundedBox } from '@react-three/drei'
import { useMemo } from 'react'
import { Color, DoubleSide, MeshPhysicalMaterial, Vector2 } from 'three'
import { getBuilding } from '@/data/campus'
import {
  emeraldMaterial,
  emissiveMaterial,
  glassMaterial,
  goldMaterial,
  pearlMaterial,
  stoneMaterial,
} from '@/three/materials'
import { BuildingShell } from './BuildingShell'

const PROFILE: Array<[number, number]> = [
  [3.6, 0],
  [4.3, 1.2],
  [4.0, 2.6],
  [4.7, 3.8],
  [4.2, 5.2],
  [4.9, 6.4],
  [4.3, 7.8],
  [4.8, 9.0],
  [3.9, 10.4],
  [4.3, 11.6],
  [3.0, 12.6],
  [1.4, 13.0],
]

const GLASS_BANDS = [
  { y: 2.0, radius: 4.15 },
  { y: 4.5, radius: 4.5 },
  { y: 7.1, radius: 4.6 },
  { y: 9.7, radius: 4.35 },
  { y: 11.7, radius: 3.6 },
]

function LibraryGeometry() {
  const bandMaterial = useMemo(
    () =>
      new MeshPhysicalMaterial({
        color: new Color('#9fe9df'),
        roughness: 0.08,
        metalness: 0,
        transparent: true,
        opacity: 0.34,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
        side: DoubleSide,
        depthWrite: false,
      }),
    [],
  )

  const profile = useMemo(
    () => PROFILE.map(([radius, height]) => new Vector2(radius, height)),
    [],
  )

  const platforms = useMemo(
    () => [
      { position: [4.1, 4, 0.5] as [number, number, number], rotation: 0.2 },
      { position: [-3.9, 6.5, 2.6] as [number, number, number], rotation: 0.8 },
      { position: [2.9, 9, -3.8] as [number, number, number], rotation: -0.6 },
      { position: [0.5, 11.5, 4.3] as [number, number, number], rotation: 0.3 },
    ],
    [],
  )

  const fins = useMemo(
    () =>
      Array.from({ length: 10 }, (_, index) => {
        const angle = (index / 10) * Math.PI * 2
        return {
          angle,
          position: [Math.cos(angle) * 5.35, 2.6 + (index % 5) * 2.15, Math.sin(angle) * 5.35] as [
            number,
            number,
            number,
          ],
        }
      }),
    [],
  )

  return (
    <group>
      <mesh position-y={0.3} receiveShadow>
        <cylinderGeometry args={[7.6, 8.1, 0.6, 64]} />
        <primitive object={stoneMaterial} attach="material" />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.62}>
        <torusGeometry args={[7.2, 0.12, 8, 96]} />
        <primitive object={goldMaterial} attach="material" />
      </mesh>

      <mesh castShadow receiveShadow>
        <latheGeometry args={[profile, 72]} />
        <primitive object={pearlMaterial} attach="material" />
      </mesh>

      {GLASS_BANDS.map((band, index) => (
        <group key={`band-${index}`} position-y={band.y}>
          <mesh>
            <cylinderGeometry args={[band.radius, band.radius, 1.45, 64, 1, true]} />
            <primitive object={bandMaterial} attach="material" />
          </mesh>
          {[-0.73, 0.73].map((offset) => (
            <mesh key={offset} rotation-x={-Math.PI / 2} position-y={offset}>
              <torusGeometry args={[band.radius, 0.035, 6, 64]} />
              <primitive object={goldMaterial} attach="material" />
            </mesh>
          ))}
        </group>
      ))}

      {[
        { y: 3.1, radius: 4.9, rotation: 0.2 },
        { y: 6.4, radius: 4.75, rotation: 1.5 },
        { y: 9.6, radius: 4.3, rotation: 2.9 },
      ].map((garden, index) => (
        <mesh
          key={`garden-${index}`}
          rotation-x={-Math.PI / 2}
          rotation-z={garden.rotation}
          position-y={garden.y}
        >
          <torusGeometry args={[garden.radius, 0.16, 8, 64, Math.PI * 1.15]} />
          <primitive object={emeraldMaterial} attach="material" />
        </mesh>
      ))}

      <mesh position={[0, 1.35, 4.55]}>
        <boxGeometry args={[2.6, 2.5, 0.08]} />
        <primitive object={glassMaterial} attach="material" />
      </mesh>

      {platforms.map((platform, index) => (
        <group key={`platform-${index}`} position={platform.position} rotation-y={platform.rotation}>
          <RoundedBox args={[4.4, 0.22, 3.1]} radius={0.12} smoothness={3} castShadow>
            <primitive object={pearlMaterial} attach="material" />
          </RoundedBox>
          <mesh position-y={0.16}>
            <boxGeometry args={[4.0, 0.04, 2.7]} />
            <primitive object={glassMaterial} attach="material" />
          </mesh>
          <mesh position={[0, 0.72, -1.35]}>
            <boxGeometry args={[4.0, 1.2, 0.06]} />
            <primitive object={glassMaterial} attach="material" />
          </mesh>
          {[-1.4, 0, 1.4].map((x) => (
            <mesh key={`rail-${index}-${x}`} position={[x, 0.62, 1.45]}>
              <cylinderGeometry args={[0.03, 0.03, 1.1, 6]} />
              <primitive object={goldMaterial} attach="material" />
            </mesh>
          ))}
          <mesh position={[0, 1.16, 1.45]} rotation-z={Math.PI / 2}>
            <cylinderGeometry args={[0.035, 0.035, 3.0, 6]} />
            <primitive object={goldMaterial} attach="material" />
          </mesh>
        </group>
      ))}

      {fins.map((fin, index) => (
        <mesh
          key={`fin-${index}`}
          position={fin.position}
          rotation-y={-fin.angle}
          rotation-z={0.14}
        >
          <boxGeometry args={[1.5, 2.5, 0.07]} />
          <primitive object={goldMaterial} attach="material" />
        </mesh>
      ))}

      <mesh position-y={13.1}>
        <cylinderGeometry args={[4.4, 4.4, 0.26, 64]} />
        <primitive object={pearlMaterial} attach="material" />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={13.35}>
        <torusGeometry args={[4.4, 0.05, 6, 72]} />
        <primitive object={goldMaterial} attach="material" />
      </mesh>

      <mesh position-y={13.5}>
        <cylinderGeometry args={[0.5, 1.2, 0.5, 24]} />
        <primitive object={emissiveMaterial('#f5c97b', 1.4)} attach="material" />
      </mesh>
    </group>
  )
}

export function Library() {
  return (
    <BuildingShell def={getBuilding('library')} labelY={15}>
      <LibraryGeometry />
    </BuildingShell>
  )
}
