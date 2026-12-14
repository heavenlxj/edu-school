import { useLayoutEffect, useMemo, useRef } from 'react'
import {
  Color,
  InstancedMesh,
  Object3D,
} from 'three'
import { BUILDINGS } from '@/data/campus'
import { emeraldMaterial } from '@/three/materials'

const HEDGES = 54
const FLOWERS = 150
const GRASS = 520
const VINES = 24

const PADS: Array<[number, number]> = [
  [0, 21.5],
  [10, 24.5],
]

const FLOWER_COLORS = ['#f7b7c8', '#f5c97b', '#c9fff6', '#d9b8ff', '#ff9f8a', '#ffffff']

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

function clearOfBuildings(x: number, z: number, margin: number) {
  return BUILDINGS.every(
    (building) =>
      Math.hypot(x - building.position[0], z - building.position[2]) >
      building.radius + margin,
  )
}

function clearOfPads(x: number, z: number, margin: number) {
  return PADS.every(([padX, padZ]) => Math.hypot(x - padX, z - padZ) > margin)
}

function clearOfWater(radius: number) {
  return radius < 15.1 || radius > 19.7
}

export default function Greenery() {
  const hedgeRef = useRef<InstancedMesh>(null)
  const hedgeLeafRef = useRef<InstancedMesh>(null)
  const stemRef = useRef<InstancedMesh>(null)
  const flowerRef = useRef<InstancedMesh>(null)
  const grassRef = useRef<InstancedMesh>(null)
  const vineRef = useRef<InstancedMesh>(null)
  const vineLeafRef = useRef<InstancedMesh>(null)
  const dummy = useMemo(() => new Object3D(), [])

  const hedges = useMemo(
    () =>
      Array.from({ length: HEDGES }, (_, index) => {
        const angle = (index / HEDGES) * Math.PI * 2
        return {
          angle,
          x: Math.cos(angle) * 30.2,
          z: Math.sin(angle) * 30.2,
          scale: 0.85 + (index % 4) * 0.08,
        }
      }).filter(
        (hedge) =>
          clearOfBuildings(hedge.x, hedge.z, 1.5) && clearOfPads(hedge.x, hedge.z, 4),
      ),
    [],
  )

  const flowers = useMemo(() => {
    const random = mulberry32(5150)
    const list: Array<{ x: number; z: number; scale: number; color: Color }> = []
    for (let index = 0; index < FLOWERS; index += 1) {
      const angle = random() * Math.PI * 2
      const band = random() > 0.55
      const radius = band ? 31.9 + random() * 1.1 : 29.1 + random() * 0.9
      const x = Math.cos(angle) * radius
      const z = Math.sin(angle) * radius
      if (!clearOfBuildings(x, z, 0.8) || !clearOfPads(x, z, 4)) continue
      list.push({
        x,
        z,
        scale: 0.7 + random() * 0.7,
        color: new Color(FLOWER_COLORS[Math.floor(random() * FLOWER_COLORS.length)]),
      })
    }
    return list
  }, [])

  const grass = useMemo(() => {
    const random = mulberry32(8210)
    const list: Array<{ x: number; z: number; scale: number; rotation: number }> = []
    let guard = 0
    while (list.length < GRASS && guard < GRASS * 50) {
      guard += 1
      const angle = random() * Math.PI * 2
      const radius = Math.sqrt(random() * (33.2 ** 2 - 13.2 ** 2) + 13.2 ** 2)
      if (!clearOfWater(radius)) continue
      const x = Math.cos(angle) * radius
      const z = Math.sin(angle) * radius
      if (!clearOfBuildings(x, z, 1) || !clearOfPads(x, z, 3.2)) continue
      list.push({
        x,
        z,
        scale: 0.5 + random() * 1.1,
        rotation: random() * Math.PI * 2,
      })
    }
    return list
  }, [])

  const vines = useMemo(
    () =>
      Array.from({ length: VINES }, (_, index) => {
        const angle = (index / VINES) * Math.PI * 2 + 0.1
        return {
          angle,
          x: Math.cos(angle) * 33,
          z: Math.sin(angle) * 33,
          length: 1.6 + (index % 5) * 0.45,
        }
      }),
    [],
  )

  useLayoutEffect(() => {
    hedges.forEach((hedge, index) => {
      const yaw = -hedge.angle + Math.PI / 2
      dummy.position.set(hedge.x, 0.42, hedge.z)
      dummy.rotation.set(0, yaw, 0)
      dummy.scale.set(hedge.scale, hedge.scale, hedge.scale)
      dummy.updateMatrix()
      hedgeRef.current?.setMatrixAt(index, dummy.matrix)

      for (let leaf = 0; leaf < 2; leaf += 1) {
        const offset = (leaf === 0 ? -0.42 : 0.42) * hedge.scale
        dummy.position.set(
          hedge.x + Math.cos(hedge.angle) * offset,
          0.92,
          hedge.z + Math.sin(hedge.angle) * offset,
        )
        dummy.rotation.set(0, hedge.angle + leaf, 0)
        dummy.scale.set(0.42, 0.34, 0.42)
        dummy.updateMatrix()
        hedgeLeafRef.current?.setMatrixAt(index * 2 + leaf, dummy.matrix)
        hedgeLeafRef.current?.setColorAt(
          index * 2 + leaf,
          leaf === 0 ? new Color('#3f8f63') : new Color('#5fae7c'),
        )
      }
    })
    if (hedgeRef.current) hedgeRef.current.instanceMatrix.needsUpdate = true
    if (hedgeLeafRef.current) {
      hedgeLeafRef.current.instanceMatrix.needsUpdate = true
      if (hedgeLeafRef.current.instanceColor) {
        hedgeLeafRef.current.instanceColor.needsUpdate = true
      }
    }

    flowers.forEach((flower, index) => {
      dummy.position.set(flower.x, 0.2, flower.z)
      dummy.rotation.set(0, flower.color.r * 20, 0)
      dummy.scale.setScalar(flower.scale)
      dummy.updateMatrix()
      stemRef.current?.setMatrixAt(index, dummy.matrix)

      dummy.position.set(flower.x, 0.2 + 0.28 * flower.scale, flower.z)
      dummy.scale.setScalar(flower.scale * 0.75)
      dummy.updateMatrix()
      flowerRef.current?.setMatrixAt(index, dummy.matrix)
      flowerRef.current?.setColorAt(index, flower.color)
    })
    if (stemRef.current) stemRef.current.instanceMatrix.needsUpdate = true
    if (flowerRef.current) {
      flowerRef.current.instanceMatrix.needsUpdate = true
      if (flowerRef.current.instanceColor) flowerRef.current.instanceColor.needsUpdate = true
    }

    grass.forEach((tuft, index) => {
      dummy.position.set(tuft.x, 0.18, tuft.z)
      dummy.rotation.set(0, tuft.rotation, 0)
      dummy.scale.set(tuft.scale * 0.5, tuft.scale, tuft.scale * 0.5)
      dummy.updateMatrix()
      grassRef.current?.setMatrixAt(index, dummy.matrix)
    })
    if (grassRef.current) grassRef.current.instanceMatrix.needsUpdate = true

    vines.forEach((vine, index) => {
      dummy.position.set(vine.x, 7 - vine.length / 2, vine.z)
      dummy.rotation.set(0, 0, 0)
      dummy.scale.set(1, vine.length, 1)
      dummy.updateMatrix()
      vineRef.current?.setMatrixAt(index, dummy.matrix)
      for (let leaf = 0; leaf < 3; leaf += 1) {
        dummy.position.set(
          vine.x + Math.sin(vine.angle + leaf) * 0.25,
          7 - vine.length * (0.35 + leaf * 0.22),
          vine.z + Math.cos(vine.angle + leaf) * 0.25,
        )
        dummy.rotation.set(0, vine.angle + leaf, 0)
        dummy.scale.set(0.22, 0.3, 0.22)
        dummy.updateMatrix()
        vineLeafRef.current?.setMatrixAt(index * 3 + leaf, dummy.matrix)
        vineLeafRef.current?.setColorAt(
          index * 3 + leaf,
          leaf % 2 === 0 ? new Color('#4fbf86') : new Color('#2f7d52'),
        )
      }
    })
    if (vineRef.current) vineRef.current.instanceMatrix.needsUpdate = true
    if (vineLeafRef.current) {
      vineLeafRef.current.instanceMatrix.needsUpdate = true
      if (vineLeafRef.current.instanceColor) {
        vineLeafRef.current.instanceColor.needsUpdate = true
      }
    }
  }, [hedges, flowers, grass, vines, dummy])

  return (
    <group>
      <instancedMesh
        ref={hedgeRef}
        args={[undefined, undefined, hedges.length]}
        castShadow
        frustumCulled={false}
      >
        <boxGeometry args={[1.65, 0.72, 0.72]} />
        <primitive object={emeraldMaterial} attach="material" />
      </instancedMesh>
      <instancedMesh
        ref={hedgeLeafRef}
        args={[undefined, undefined, hedges.length * 2]}
        frustumCulled={false}
      >
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial color="#ffffff" roughness={0.8} flatShading />
      </instancedMesh>

      <instancedMesh
        ref={stemRef}
        args={[undefined, undefined, flowers.length]}
        frustumCulled={false}
      >
        <cylinderGeometry args={[0.018, 0.025, 0.35, 4]} />
        <meshStandardMaterial color="#4f8b69" roughness={0.85} />
      </instancedMesh>
      <instancedMesh
        ref={flowerRef}
        args={[undefined, undefined, flowers.length]}
        frustumCulled={false}
      >
        <icosahedronGeometry args={[0.16, 0]} />
        <meshStandardMaterial color="#ffffff" roughness={0.7} flatShading />
      </instancedMesh>

      <instancedMesh
        ref={grassRef}
        args={[undefined, undefined, grass.length]}
        frustumCulled={false}
      >
        <coneGeometry args={[0.12, 0.55, 4]} />
        <meshStandardMaterial color="#4f8b69" roughness={0.9} flatShading />
      </instancedMesh>

      <instancedMesh
        ref={vineRef}
        args={[undefined, undefined, vines.length]}
        frustumCulled={false}
      >
        <cylinderGeometry args={[0.018, 0.018, 1, 4]} />
        <meshStandardMaterial color="#3f8f63" roughness={0.9} />
      </instancedMesh>
      <instancedMesh
        ref={vineLeafRef}
        args={[undefined, undefined, vines.length * 3]}
        frustumCulled={false}
      >
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#ffffff" roughness={0.85} flatShading />
      </instancedMesh>
    </group>
  )
}
