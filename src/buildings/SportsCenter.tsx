import { useMemo } from 'react'
import { CatmullRomCurve3, DoubleSide, Vector3 } from 'three'
import { getBuilding } from '@/data/campus'
import {
  domeGlassMaterial,
  emeraldMaterial,
  emissiveMaterial,
  goldMaterial,
  pearlMaterial,
  stoneMaterial,
} from '@/three/materials'
import { BuildingShell } from './BuildingShell'

function SportsCenterGeometry() {
  const domeRibs = useMemo(() => {
    const curves: CatmullRomCurve3[] = []
    for (let index = 0; index < 8; index += 1) {
      const angle = (index / 8) * Math.PI * 2
      const points = Array.from({ length: 9 }, (_, step) => {
        const t = (step / 8) * (Math.PI / 2)
        return new Vector3(
          Math.cos(angle) * Math.cos(t) * 7,
          0.45 + Math.sin(t) * 7 * 0.62,
          Math.sin(angle) * Math.cos(t) * 7,
        )
      })
      curves.push(new CatmullRomCurve3(points))
    }
    return curves
  }, [])

  return (
    <group>
      <mesh position-y={0.22} receiveShadow>
        <cylinderGeometry args={[9.4, 9.8, 0.44, 64]} />
        <primitive object={stoneMaterial} attach="material" />
      </mesh>

      <mesh position-y={0.47} receiveShadow>
        <cylinderGeometry args={[7.2, 7.4, 0.5, 64]} />
        <primitive object={emeraldMaterial} attach="material" />
      </mesh>

      <mesh position-y={0.74} receiveShadow>
        <planeGeometry args={[11.4, 7.2]} />
        <meshStandardMaterial color="#79c79a" roughness={0.86} metalness={0.02} />
      </mesh>

      {[-5.55, 5.55].map((x) => (
        <mesh key={`line-x-${x}`} position={[x, 0.76, 0]}>
          <boxGeometry args={[0.07, 0.02, 6.9]} />
          <meshBasicMaterial color="#eafff4" />
        </mesh>
      ))}
      {[-3.45, 3.45].map((z) => (
        <mesh key={`line-z-${z}`} position={[0, 0.76, z]}>
          <boxGeometry args={[11.1, 0.02, 0.07]} />
          <meshBasicMaterial color="#eafff4" />
        </mesh>
      ))}
      <mesh rotation-x={-Math.PI / 2} position-y={0.77}>
        <torusGeometry args={[1.5, 0.035, 5, 72]} />
        <meshBasicMaterial color="#eafff4" />
      </mesh>
      <mesh position={[0, 0.76, 0]}>
        <boxGeometry args={[11.1, 0.02, 0.07]} />
        <meshBasicMaterial color="#eafff4" />
      </mesh>

      <mesh position-y={0.45} scale={[1, 0.62, 1]}>
        <sphereGeometry args={[7, 48, 28, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <primitive object={domeGlassMaterial} attach="material" />
      </mesh>

      {domeRibs.map((curve, index) => (
        <mesh key={`rib-${index}`}>
          <tubeGeometry args={[curve, 32, 0.045, 5, false]} />
          <primitive object={goldMaterial} attach="material" />
        </mesh>
      ))}

      {[1.1, 2.4, 3.7].map((height, index) => {
        const radius = 7 * Math.cos(Math.asin((height - 0.45) / (7 * 0.62)))
        return (
          <mesh key={`ring-${index}`} rotation-x={-Math.PI / 2} position-y={height}>
            <torusGeometry args={[Math.max(radius, 0.6), 0.035, 5, 72]} />
            <primitive object={goldMaterial} attach="material" />
          </mesh>
        )
      })}

      <mesh rotation={[-Math.PI / 2, 0, 0.16]} position-y={3.6}>
        <torusGeometry args={[9.4, 0.34, 12, 120]} />
        <meshStandardMaterial color="#e9c98b" roughness={0.45} metalness={0.35} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0.16]} position-y={3.78}>
        <torusGeometry args={[9.4, 0.06, 6, 120]} />
        <primitive object={emissiveMaterial('#ffd899', 0.8)} attach="material" />
      </mesh>

      {Array.from({ length: 10 }, (_, index) => {
        const angle = (index / 10) * Math.PI * 2
        return (
          <mesh key={`support-${index}`} position={[Math.cos(angle) * 9.4, 1.8, Math.sin(angle) * 9.4]}>
            <cylinderGeometry args={[0.07, 0.07, 3.6, 6]} />
            <primitive object={pearlMaterial} attach="material" />
          </mesh>
        )
      })}

      {[
        { radius: 7.4, height: 0.9, y: 0.6 },
        { radius: 8.1, height: 0.7, y: 0.75 },
        { radius: 8.8, height: 0.5, y: 0.9 },
      ].map((stand, index) => (
        <mesh key={`stand-${index}`} position-y={stand.y}>
          <cylinderGeometry args={[stand.radius, stand.radius, stand.height, 64, 1, true]} />
          <meshStandardMaterial color="#e8e4d7" roughness={0.82} side={DoubleSide} />
        </mesh>
      ))}

      {Array.from({ length: 4 }, (_, index) => {
        const angle = (index / 4) * Math.PI * 2 + Math.PI / 4
        return (
          <group key={`floodlight-${index}`} position={[Math.cos(angle) * 8.6, 0, Math.sin(angle) * 8.6]}>
            <mesh position-y={2.8}>
              <cylinderGeometry args={[0.06, 0.08, 5.2, 6]} />
              <primitive object={pearlMaterial} attach="material" />
            </mesh>
            <mesh position-y={5.5}>
              <boxGeometry args={[0.9, 0.28, 0.22]} />
              <primitive object={emissiveMaterial('#fff3cf', 1.5)} attach="material" />
            </mesh>
          </group>
        )
      })}

      <mesh rotation-x={-Math.PI / 2} position-y={1.1}>
        <torusGeometry args={[6.02, 0.035, 5, 64]} />
        <primitive object={emissiveMaterial('#5eead4', 1.2)} attach="material" />
      </mesh>
    </group>
  )
}

export function SportsCenter() {
  return (
    <BuildingShell def={getBuilding('sports-center')} labelY={10}>
      <SportsCenterGeometry />
    </BuildingShell>
  )
}
