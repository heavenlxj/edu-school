import { useLayoutEffect, useMemo, useRef } from 'react'
import { Color, Object3D, type InstancedMesh } from 'three'
import { BUILDINGS } from '@/data/campus'
import { pearlMaterial } from './materials'

const LIGHTS = 22
const BENCHES = 6
const FLOWERS = 90

const FLOWER_COLORS = ['#f7b7c8', '#f5c97b', '#c9fff6', '#d9b8ff', '#ffffff']

function mulberry32(seed: number) {
  let value = seed
  return () => {
    value += 0x6d2b79f5
    let result = value
    result = Math.imul(result ^ (result >>> 15), result | 1)
    result ^= result + Math.imul(result ^ (result >>> 7), result | 61)
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296
  }
}

function angleDistance(a: number, b: number) {
  const diff = Math.abs(a - b) % (Math.PI * 2)
  return Math.min(diff, Math.PI * 2 - diff)
}

const buildingAngles = BUILDINGS.filter((building) => building.id !== 'life-core').map(
  (building) => Math.atan2(building.position[2], building.position[0]),
)

function clearOfBuildings(angle: number, margin = 0.24) {
  return buildingAngles.every((buildingAngle) => angleDistance(angle, buildingAngle) > margin)
}

export default function StreetFurniture() {
  const postRef = useRef<InstancedMesh>(null)
  const orbRef = useRef<InstancedMesh>(null)
  const benchRef = useRef<InstancedMesh>(null)
  const benchLegRef = useRef<InstancedMesh>(null)
  const flowerRef = useRef<InstancedMesh>(null)
  const dummy = useMemo(() => new Object3D(), [])

  const lights = useMemo(
    () =>
      Array.from({ length: LIGHTS }, (_, index) => ({
        angle: (index / LIGHTS) * Math.PI * 2 + 0.08,
        radius: 26.4 + (index % 3) * 0.35,
      })).filter((light) => clearOfBuildings(light.angle, 0.16)),
    [],
  )

  const benches = useMemo(
    () =>
      Array.from({ length: BENCHES }, (_, index) => ({
        angle: (index / BENCHES) * Math.PI * 2 + 0.5,
        radius: 14.35,
      })).filter((bench) => clearOfBuildings(bench.angle, 0.2)),
    [],
  )

  const flowers = useMemo(() => {
    const random = mulberry32(771)
    return Array.from({ length: FLOWERS }, () => {
      const angle = random() * Math.PI * 2
      const inner = random() > 0.55
      return {
        angle,
        radius: inner ? 13.9 + random() * 0.9 : 25.2 + random() * 2.1,
        scale: 0.4 + random() * 0.8,
        color: new Color(FLOWER_COLORS[Math.floor(random() * FLOWER_COLORS.length)]),
      }
    })
  }, [])

  useLayoutEffect(() => {
    lights.forEach((light, index) => {
      const x = Math.cos(light.angle) * light.radius
      const z = Math.sin(light.angle) * light.radius
      dummy.position.set(x, 0.6, z)
      dummy.rotation.set(0, 0, 0)
      dummy.scale.setScalar(1)
      dummy.updateMatrix()
      postRef.current?.setMatrixAt(index, dummy.matrix)
      dummy.position.set(x, 1.22, z)
      dummy.updateMatrix()
      orbRef.current?.setMatrixAt(index, dummy.matrix)
    })
    if (postRef.current) postRef.current.instanceMatrix.needsUpdate = true
    if (orbRef.current) orbRef.current.instanceMatrix.needsUpdate = true

    benches.forEach((bench, index) => {
      const x = Math.cos(bench.angle) * bench.radius
      const z = Math.sin(bench.angle) * bench.radius
      const yaw = -bench.angle + Math.PI / 2
      dummy.position.set(x, 0.36, z)
      dummy.rotation.set(0, yaw, 0)
      dummy.scale.setScalar(1)
      dummy.updateMatrix()
      benchRef.current?.setMatrixAt(index, dummy.matrix)

      const offsetX = Math.cos(bench.angle) * 0.42
      const offsetZ = Math.sin(bench.angle) * 0.42
      dummy.position.set(x + offsetX, 0.18, z + offsetZ)
      dummy.updateMatrix()
      benchLegRef.current?.setMatrixAt(index * 2, dummy.matrix)
      dummy.position.set(x - offsetX, 0.18, z - offsetZ)
      dummy.updateMatrix()
      benchLegRef.current?.setMatrixAt(index * 2 + 1, dummy.matrix)
    })
    if (benchRef.current) benchRef.current.instanceMatrix.needsUpdate = true
    if (benchLegRef.current) benchLegRef.current.instanceMatrix.needsUpdate = true

    flowers.forEach((flower, index) => {
      const x = Math.cos(flower.angle) * flower.radius
      const z = Math.sin(flower.angle) * flower.radius
      dummy.position.set(x, 0.18, z)
      dummy.rotation.set(0, flower.angle, 0)
      dummy.scale.setScalar(flower.scale)
      dummy.updateMatrix()
      flowerRef.current?.setMatrixAt(index, dummy.matrix)
      flowerRef.current?.setColorAt(index, flower.color)
    })
    if (flowerRef.current) flowerRef.current.instanceMatrix.needsUpdate = true
    if (flowerRef.current?.instanceColor) flowerRef.current.instanceColor.needsUpdate = true
  }, [lights, benches, flowers, dummy])

  return (
    <group>
      <instancedMesh ref={postRef} args={[undefined, undefined, lights.length]} frustumCulled={false}>
        <cylinderGeometry args={[0.035, 0.05, 1.2, 6]} />
        <meshStandardMaterial color="#d9d5c6" roughness={0.7} metalness={0.2} />
      </instancedMesh>
      <instancedMesh ref={orbRef} args={[undefined, undefined, lights.length]} frustumCulled={false}>
        <sphereGeometry args={[0.11, 10, 8]} />
        <meshBasicMaterial color="#ffe6b0" />
      </instancedMesh>

      <instancedMesh ref={benchRef} args={[undefined, undefined, benches.length]} frustumCulled={false}>
        <boxGeometry args={[1.5, 0.12, 0.55]} />
        <meshStandardMaterial color="#8a6a4d" roughness={0.82} />
      </instancedMesh>
      <instancedMesh
        ref={benchLegRef}
        args={[undefined, undefined, benches.length * 2]}
        frustumCulled={false}
      >
        <boxGeometry args={[0.12, 0.36, 0.5]} />
        <primitive object={pearlMaterial} attach="material" />
      </instancedMesh>

      <instancedMesh ref={flowerRef} args={[undefined, undefined, flowers.length]} frustumCulled={false}>
        <icosahedronGeometry args={[0.16, 0]} />
        <meshStandardMaterial color="#ffffff" roughness={0.7} flatShading />
      </instancedMesh>
    </group>
  )
}
