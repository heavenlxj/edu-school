import { RoundedBox } from '@react-three/drei'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  CatmullRomCurve3,
  Color,
  DoubleSide,
  InstancedMesh,
  MeshStandardMaterial,
  Object3D,
  Shape,
  ShapeGeometry,
  Vector3,
} from 'three'
import {
  emeraldMaterial,
  emissiveMaterial,
  glassMaterial,
  pearlMaterial,
} from '@/three/materials'
import { InteriorPerson } from '@/three/People'
import InteriorShell from './InteriorShell'

const LEAF_COLORS = ['#3f9c66', '#6fd18f', '#2f7d52', '#8ee6a8', '#4fbf86']

function TreeCrown() {
  const ref = useRef<InstancedMesh>(null)
  const sway = useMemo(() => ({ value: 0 }), [])
  const leafMaterial = useMemo(() => {
    const material = new MeshStandardMaterial({
      color: '#ffffff',
      side: DoubleSide,
      roughness: 0.72,
      metalness: 0.02,
      emissive: new Color('#1f6b45'),
      emissiveIntensity: 0.25,
    })
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = sway
      shader.vertexShader = `uniform float uTime;\n${shader.vertexShader}`
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float swayPhase = instanceMatrix[3].x * 0.4 + instanceMatrix[3].z * 0.3;
        float swayAmount = sin(uTime * 1.05 + swayPhase) * 0.04;
        transformed.x += swayAmount * (position.y + 0.8);
        transformed.z += swayAmount * 0.6 * (position.y + 0.8);`,
      )
    }
    return material
  }, [sway])
  useFrame(({ clock }) => {
    sway.value = clock.elapsedTime
  })

  const leafGeometry = useMemo(() => {
    const shape = new Shape()
    shape.moveTo(0, 0)
    shape.bezierCurveTo(0.3, 0.2, 0.24, 0.76, 0, 1)
    shape.bezierCurveTo(-0.24, 0.76, -0.3, 0.2, 0, 0)
    return new ShapeGeometry(shape, 10)
  }, [])

  const leaves = useMemo(
    () =>
      Array.from({ length: 190 }, (_, index) => {
        const angle = index * 2.399963 + 0.4
        const radius = 0.25 + Math.sqrt((index % 18) / 18) * 2.2
        const height = 4.0 + (index % 13) * 0.2 + Math.sin(index * 1.7) * 0.2
        return {
          position: new Vector3(
            Math.cos(angle) * radius,
            height,
            Math.sin(angle) * radius,
          ),
          roll: Math.sin(index * 2.1) * 0.8,
          scale: 0.45 + ((index * 7) % 14) * 0.03,
          color: new Color(LEAF_COLORS[index % LEAF_COLORS.length]),
        }
      }),
    [],
  )

  useLayoutEffect(() => {
    const dummy = new Object3D()
    const outward = new Vector3()
    leaves.forEach((leaf, index) => {
      outward
        .set(leaf.position.x, 0.7 + Math.abs(leaf.position.y) * 0.02, leaf.position.z)
        .normalize()
      dummy.position.copy(leaf.position)
      dummy.lookAt(
        leaf.position.x + outward.x,
        leaf.position.y + outward.y,
        leaf.position.z + outward.z,
      )
      dummy.rotateZ(leaf.roll)
      dummy.scale.set(leaf.scale * 0.8, leaf.scale, 1)
      dummy.updateMatrix()
      ref.current?.setMatrixAt(index, dummy.matrix)
      ref.current?.setColorAt(index, leaf.color)
    })
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true
    if (ref.current?.instanceColor) ref.current.instanceColor.needsUpdate = true
  }, [leaves])

  return (
    <instancedMesh
      ref={ref}
      args={[leafGeometry, undefined, leaves.length]}
      castShadow
    >
      <primitive object={leafMaterial} attach="material" />
    </instancedMesh>
  )
}

export function LifeCoreInterior() {
  const steps = useMemo(
    () =>
      Array.from({ length: 7 }, (_, index) => {
        const angle = index * 0.9 + 0.3
        return {
          position: [Math.cos(angle) * 3.4, 0.75 + index * 0.5, Math.sin(angle) * 3.4] as [
            number,
            number,
            number,
          ],
          rotation: -angle,
        }
      }),
    [],
  )

  const benches = useMemo(
    () =>
      [0.4, 2.5, 4.6].map((angle) => ({
        position: [Math.cos(angle) * 7.1, 0.35, Math.sin(angle) * 7.1] as [number, number, number],
        rotation: -angle,
      })),
    [],
  )

  return (
    <InteriorShell radius={13} height={12} levels={[4.5, 8]} oculus={10.4} accent="#5eead4">
      <group name="life-props">
      <mesh position-y={0.03} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[5.6, 64]} />
        <meshStandardMaterial color="#cdbfa7" roughness={0.88} />
      </mesh>

      <mesh rotation-x={-Math.PI / 2} position-y={0.24}>
        <torusGeometry args={[5.3, 0.34, 10, 96]} />
        <primitive object={emissiveMaterial('#5eead4', 0.85)} attach="material" />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.28}>
        <torusGeometry args={[4.95, 0.08, 6, 96]} />
        <primitive object={glassMaterial} attach="material" />
      </mesh>

      <mesh position-y={0.45} castShadow>
        <cylinderGeometry args={[1.5, 1.8, 0.6, 24]} />
        <primitive object={emeraldMaterial} attach="material" />
      </mesh>

      <mesh castShadow>
        <tubeGeometry
          args={[
            new CatmullRomCurve3([
              new Vector3(0, 0.4, 0),
              new Vector3(0.18, 1.8, 0.12),
              new Vector3(-0.22, 3.2, -0.16),
              new Vector3(0.14, 4.6, 0.1),
              new Vector3(0, 5.2, 0),
            ]),
            56,
            0.27,
            8,
            false,
          ]}
        />
        <meshStandardMaterial color="#5b4632" roughness={0.85} />
      </mesh>

      {[
        [[0, 4.2, 0], [0.7, 4.9, 0.2], [1.35, 5.7, 0.45]],
        [[0, 4.1, 0], [-0.6, 4.9, -0.3], [-1.25, 5.8, -0.5]],
        [[0, 3.8, 0], [0.5, 4.6, -0.7], [0.75, 5.6, -1.25]],
        [[0, 3.9, 0], [-0.5, 4.7, 0.6], [-0.8, 5.7, 1.2]],
        [[0, 4.6, 0], [0.3, 5.4, -0.4], [0.5, 6.15, -0.7]],
      ].map((points, index) => (
        <mesh key={`tree-branch-${index}`} castShadow>
          <tubeGeometry
            args={[
              new CatmullRomCurve3(points.map(([x, y, z]) => new Vector3(x, y, z))),
              28,
              0.1,
              6,
              false,
            ]}
          />
          <meshStandardMaterial color="#5b4632" roughness={0.85} />
        </mesh>
      ))}

      {Array.from({ length: 16 }, (_, index) => {
        const angle = index * 2.399963 + 0.4
        const radius = 0.35 + Math.sqrt((index % 6) / 6) * 1.65
        const height = 4.35 + (index % 7) * 0.3 + Math.sin(index) * 0.15
        const scale = 0.12 + (index % 4) * 0.03
        return (
          <mesh
            key={`tree-cluster-${index}`}
            position={[Math.cos(angle) * radius, height, Math.sin(angle) * radius]}
            scale={[scale * 1.2, scale, scale * 1.2]}
            castShadow
          >
            <icosahedronGeometry args={[1, 1]} />
            <primitive object={emissiveMaterial('#2f7d52', 0.25)} attach="material" />
          </mesh>
        )
      })}

      <TreeCrown />

      {[0.4, 2.0, 3.8, 5.2].map((angle, index) => (
        <mesh key={`tree-vine-${index}`}>
          <tubeGeometry
            args={[
              new CatmullRomCurve3([
                new Vector3(Math.cos(angle) * 1.4, 5.2, Math.sin(angle) * 1.4),
                new Vector3(Math.cos(angle + 0.1) * 1.8, 4.2, Math.sin(angle + 0.1) * 1.8),
                new Vector3(Math.cos(angle) * 1.6, 3.2, Math.sin(angle) * 1.6),
              ]),
              20,
              0.025,
              5,
              false,
            ]}
          />
          <primitive object={emissiveMaterial('#4fbf86', 0.4)} attach="material" />
        </mesh>
      ))}

      {[0.5, 2.3, 4.1, 5.7].map((angle, index) => (
        <mesh
          key={`tree-glow-${index}`}
          position={[Math.cos(angle) * 2.2, 5.1 + (index % 2) * 0.5, Math.sin(angle) * 2.2]}
        >
          <sphereGeometry args={[0.1, 10, 8]} />
          <primitive object={emissiveMaterial('#bffcf2', 1.8)} attach="material" />
        </mesh>
      ))}

      {steps.map((step, index) => (
        <RoundedBox
          key={`step-${index}`}
          args={[1.55, 0.16, 0.95]}
          radius={0.05}
          smoothness={2}
          position={step.position}
          rotation-y={step.rotation}
        >
          <primitive object={pearlMaterial} attach="material" />
        </RoundedBox>
      ))}

      {benches.map((bench, index) => (
        <group key={`bench-${index}`} position={bench.position} rotation-y={bench.rotation}>
          <RoundedBox args={[2.3, 0.34, 0.7]} radius={0.08} smoothness={2} castShadow>
            <meshStandardMaterial color="#8a6a4d" roughness={0.82} />
          </RoundedBox>
          <mesh position={[-0.9, -0.2, 0]}>
            <boxGeometry args={[0.12, 0.4, 0.5]} />
            <meshStandardMaterial color="#6d5139" roughness={0.9} />
          </mesh>
          <mesh position={[0.9, -0.2, 0]}>
            <boxGeometry args={[0.12, 0.4, 0.5]} />
            <meshStandardMaterial color="#6d5139" roughness={0.9} />
          </mesh>
        </group>
      ))}

      {[0.2, 1.2, 2.2, 3.2, 4.2, 5.2].map((angle, index) => (
        <group key={`planter-${index}`} position={[Math.cos(angle) * 8.1, 0.3, Math.sin(angle) * 8.1]}>
          <mesh>
            <cylinderGeometry args={[0.5, 0.4, 0.6, 12]} />
            <primitive object={pearlMaterial} attach="material" />
          </mesh>
          <mesh position-y={0.6}>
            <icosahedronGeometry args={[0.55, 1]} />
            <primitive object={emeraldMaterial} attach="material" />
          </mesh>
        </group>
      ))}

      {[0.8, 2.1, 3.4, 4.7, 5.9].map((angle, index) => (
        <mesh key={`orb-${index}`} position={[Math.cos(angle) * 6.2, 4.4 + (index % 3) * 0.9, Math.sin(angle) * 6.2]}>
          <sphereGeometry args={[0.16, 12, 12]} />
          <primitive object={emissiveMaterial(index % 2 === 0 ? '#bffcf2' : '#f5c97b', 1.8)} attach="material" />
        </mesh>
      ))}

      <InteriorPerson position={[3.4, 0.05, 4.2]} rotation={-0.6} color="#f4f1e8" />
      <InteriorPerson position={[-3.9, 0.05, 3.4]} rotation={0.7} color="#5eead4" />
      <InteriorPerson position={[5.7, 0.05, -1.3]} rotation={3.5} color="#f08a7a" />
      <InteriorPerson position={[6.5, 0.36, 2.7]} rotation={-0.4} color="#f5c97b" seated />

      <pointLight position={[0, 3.4, 2]} intensity={8} distance={12} decay={2} color="#8dffe0" />
      </group>
    </InteriorShell>
  )
}
