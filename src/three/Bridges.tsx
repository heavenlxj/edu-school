import { CatmullRomCurve3, Vector3 } from 'three'
import { useMemo } from 'react'
import { getBuilding, type BuildingId } from '@/data/campus'
import { emissiveMaterial, glassMaterial, goldMaterial, pearlMaterial } from './materials'

const BRIDGE_IDS: BuildingId[] = ['learning-center', 'innovation-center', 'library']

function buildBridge(id: BuildingId) {
  const building = getBuilding(id)
  const [x, , z] = building.position
  const distance = Math.hypot(x, z)
  const dirX = x / distance
  const dirZ = z / distance

  const start = new Vector3(dirX * 7.6, 6.7, dirZ * 7.6)
  const middle = new Vector3(dirX * distance * 0.52, 9.1, dirZ * distance * 0.52)
  const end = new Vector3(
    x - dirX * building.radius * 0.52,
    7.5,
    z - dirZ * building.radius * 0.52,
  )

  return {
    curve: new CatmullRomCurve3([start, middle, end]),
    railCurve: new CatmullRomCurve3([
      start.clone().add(new Vector3(0, 0.62, 0)),
      middle.clone().add(new Vector3(0, 0.62, 0)),
      end.clone().add(new Vector3(0, 0.62, 0)),
    ]),
    middle,
  }
}

export default function Bridges() {
  const bridges = useMemo(() => BRIDGE_IDS.map(buildBridge), [])

  return (
    <group>
      {bridges.map((bridge, index) => (
        <group key={`bridge-${index}`}>
          <mesh>
            <tubeGeometry args={[bridge.curve, 64, 0.55, 14, false]} />
            <primitive object={glassMaterial} attach="material" />
          </mesh>
          <mesh>
            <tubeGeometry args={[bridge.curve, 64, 0.05, 6, false]} />
            <primitive object={emissiveMaterial('#5eead4', 1.3)} attach="material" />
          </mesh>
          <mesh>
            <tubeGeometry args={[bridge.railCurve, 64, 0.035, 6, false]} />
            <primitive object={goldMaterial} attach="material" />
          </mesh>
          <mesh position={[bridge.middle.x, bridge.middle.y / 2, bridge.middle.z]}>
            <cylinderGeometry args={[0.12, 0.2, bridge.middle.y, 8]} />
            <primitive object={pearlMaterial} attach="material" />
          </mesh>
        </group>
      ))}
    </group>
  )
}
