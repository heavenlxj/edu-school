import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  Color,
  InstancedMesh,
  MeshStandardMaterial,
  Object3D,
} from 'three'
import { BUILDINGS } from '@/data/campus'

const TREE_COUNT = 110
const BUSH_COUNT = 240
const LEAVES_PER_TREE = 9
const BRANCHES_PER_TREE = 3
const LEAVES_PER_BUSH = 4

const TREE_COLORS = ['#3f8f63', '#5fae7c', '#2f7d5a', '#79c893', '#3d9c8c']
const BUSH_COLORS = ['#6fbf8d', '#4c9f77', '#8ed4a4', '#5eead4']

const PADS: Array<[number, number]> = [
  [0, 21.5],
  [10, 24.5],
]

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

function isPlantable(x: number, z: number) {
  const radius = Math.hypot(x, z)
  if (radius < 12.9 || radius > 27.1) return false
  if (radius > 15.1 && radius < 19.6) return false
  for (const building of BUILDINGS) {
    const distance = Math.hypot(x - building.position[0], z - building.position[2])
    if (distance < building.radius + 2.4) return false
  }
  for (const [padX, padZ] of PADS) {
    if (Math.hypot(x - padX, z - padZ) < 3.6) return false
  }
  return true
}

function scatter(count: number, seed: number) {
  const random = mulberry32(seed)
  const points: Array<[number, number]> = []
  let guard = 0
  while (points.length < count && guard < count * 120) {
    guard += 1
    const angle = random() * Math.PI * 2
    const radius = Math.sqrt(random() * (27.1 ** 2 - 12.9 ** 2) + 12.9 ** 2)
    const x = Math.cos(angle) * radius
    const z = Math.sin(angle) * radius
    if (isPlantable(x, z)) points.push([x, z])
  }
  return points
}

export default function Vegetation() {
  const trunkRef = useRef<InstancedMesh>(null)
  const branchRef = useRef<InstancedMesh>(null)
  const leafRef = useRef<InstancedMesh>(null)
  const bushLeafRef = useRef<InstancedMesh>(null)
  const sway = useMemo(() => ({ value: 0 }), [])
  const leafMaterial = useMemo(() => {
    const material = new MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.78,
      flatShading: true,
    })
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = sway
      shader.vertexShader = `uniform float uTime;\n${shader.vertexShader}`
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float swayPhase = instanceMatrix[3].x * 0.35 + instanceMatrix[3].z * 0.25;
        float swayAmount = sin(uTime * 1.15 + swayPhase) * 0.035;
        transformed.x += swayAmount * (position.y + 1.0);
        transformed.z += swayAmount * 0.55 * (position.y + 1.0);`,
      )
    }
    return material
  }, [sway])

  useFrame(({ clock }) => {
    sway.value = clock.elapsedTime
  })

  const trees = useMemo(() => {
    const random = mulberry32(2040)
    return scatter(TREE_COUNT, 2040).map(([x, z]) => ({
      x,
      z,
      scale: 0.72 + random() * 0.85,
      rotation: random() * Math.PI * 2,
      lean: (random() - 0.5) * 0.16,
      colors: [
        new Color(TREE_COLORS[Math.floor(random() * TREE_COLORS.length)]),
        new Color(TREE_COLORS[Math.floor(random() * TREE_COLORS.length)]),
        new Color(TREE_COLORS[Math.floor(random() * TREE_COLORS.length)]),
      ],
      phase: random() * Math.PI * 2,
    }))
  }, [])

  const bushes = useMemo(() => {
    const random = mulberry32(9040)
    return scatter(BUSH_COUNT, 9040).map(([x, z]) => ({
      x,
      z,
      scale: 0.3 + random() * 0.45,
      rotation: random() * Math.PI * 2,
      colors: [
        new Color(BUSH_COLORS[Math.floor(random() * BUSH_COLORS.length)]),
        new Color(BUSH_COLORS[Math.floor(random() * BUSH_COLORS.length)]),
      ],
    }))
  }, [])

  useLayoutEffect(() => {
    const dummy = new Object3D()

    if (trunkRef.current) {
      trees.forEach((tree, index) => {
        dummy.position.set(tree.x, 1.15 * tree.scale, tree.z)
        dummy.rotation.set(tree.lean, tree.rotation, tree.lean * 0.5)
        dummy.scale.set(tree.scale * 0.85, tree.scale, tree.scale * 0.85)
        dummy.updateMatrix()
        trunkRef.current?.setMatrixAt(index, dummy.matrix)
      })
      trunkRef.current.instanceMatrix.needsUpdate = true
    }

    if (branchRef.current) {
      trees.forEach((tree, treeIndex) => {
        for (let branch = 0; branch < BRANCHES_PER_TREE; branch += 1) {
          const angle = tree.rotation + (branch / BRANCHES_PER_TREE) * Math.PI * 2
          dummy.position.set(
            tree.x + Math.cos(angle) * 0.32 * tree.scale,
            2.35 * tree.scale,
            tree.z + Math.sin(angle) * 0.32 * tree.scale,
          )
          dummy.rotation.set(Math.cos(angle) * 0.62, 0, -Math.sin(angle) * 0.62)
          dummy.scale.set(tree.scale, tree.scale * 0.9, tree.scale)
          dummy.updateMatrix()
          branchRef.current?.setMatrixAt(treeIndex * BRANCHES_PER_TREE + branch, dummy.matrix)
        }
      })
      branchRef.current.instanceMatrix.needsUpdate = true
    }

    if (leafRef.current) {
      trees.forEach((tree, treeIndex) => {
        for (let leaf = 0; leaf < LEAVES_PER_TREE; leaf += 1) {
          const angle = tree.rotation + (leaf / LEAVES_PER_TREE) * Math.PI * 2 + tree.phase
          const radius = (0.45 + (leaf % 4) * 0.32) * tree.scale
          const height = (2.35 + (leaf % 5) * 0.38) * tree.scale
          const scale = (0.28 + ((leaf * 7) % 10) * 0.028) * tree.scale
          dummy.position.set(
            tree.x + Math.cos(angle) * radius,
            height,
            tree.z + Math.sin(angle) * radius,
          )
          dummy.rotation.set(tree.phase + leaf * 0.4, angle, tree.lean)
          dummy.scale.set(scale * 1.2, scale, scale * 1.2)
          dummy.updateMatrix()
          const leafIndex = treeIndex * LEAVES_PER_TREE + leaf
          leafRef.current?.setMatrixAt(leafIndex, dummy.matrix)
          leafRef.current?.setColorAt(leafIndex, tree.colors[leaf % 3])
        }
      })
      leafRef.current.instanceMatrix.needsUpdate = true
      if (leafRef.current.instanceColor) {
        leafRef.current.instanceColor.needsUpdate = true
      }
    }

    if (bushLeafRef.current) {
      bushes.forEach((bush, bushIndex) => {
        for (let leaf = 0; leaf < LEAVES_PER_BUSH; leaf += 1) {
          const angle = bush.rotation + (leaf / LEAVES_PER_BUSH) * Math.PI * 2
          const radius = bush.scale * 0.32
          dummy.position.set(
            bush.x + Math.cos(angle) * radius,
            0.24 + bush.scale * (0.35 + (leaf % 2) * 0.25),
            bush.z + Math.sin(angle) * radius,
          )
          dummy.rotation.set(0, angle, 0)
          dummy.scale.set(bush.scale * 0.7, bush.scale * 0.55, bush.scale * 0.7)
          dummy.updateMatrix()
          const leafIndex = bushIndex * LEAVES_PER_BUSH + leaf
          bushLeafRef.current?.setMatrixAt(leafIndex, dummy.matrix)
          bushLeafRef.current?.setColorAt(leafIndex, bush.colors[leaf % 2])
        }
      })
      bushLeafRef.current.instanceMatrix.needsUpdate = true
      if (bushLeafRef.current.instanceColor) {
        bushLeafRef.current.instanceColor.needsUpdate = true
      }
    }
  }, [trees, bushes])

  return (
    <group>
      <instancedMesh
        ref={trunkRef}
        args={[undefined, undefined, trees.length]}
        castShadow
        frustumCulled={false}
      >
        <cylinderGeometry args={[0.11, 0.22, 2.3, 5]} />
        <meshStandardMaterial color="#5a4632" roughness={0.9} />
      </instancedMesh>

      <instancedMesh
        ref={branchRef}
        args={[undefined, undefined, trees.length * BRANCHES_PER_TREE]}
        castShadow
        frustumCulled={false}
      >
        <cylinderGeometry args={[0.035, 0.075, 1.55, 5]} />
        <meshStandardMaterial color="#5a4632" roughness={0.9} />
      </instancedMesh>

      <instancedMesh
        ref={leafRef}
        args={[undefined, undefined, trees.length * LEAVES_PER_TREE]}
        castShadow
        frustumCulled={false}
      >
        <icosahedronGeometry args={[1, 1]} />
        <primitive object={leafMaterial} attach="material" />
      </instancedMesh>

      <instancedMesh
        ref={bushLeafRef}
        args={[undefined, undefined, bushes.length * LEAVES_PER_BUSH]}
        castShadow
        frustumCulled={false}
      >
        <icosahedronGeometry args={[1, 0]} />
        <primitive object={leafMaterial} attach="material" />
      </instancedMesh>
    </group>
  )
}
