import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  AdditiveBlending,
  DoubleSide,
  InstancedMesh,
  Object3D,
  ShaderMaterial,
  type Mesh,
} from 'three'
import { emissiveMaterial, goldMaterial, pearlMaterial } from './materials'

const COLUMN_COUNT = 24
const PYLONS = [
  { angle: 0.95, height: 14 },
  { angle: 2.35, height: 12 },
  { angle: 3.95, height: 15 },
  { angle: 5.45, height: 13 },
]

function Colonnade() {
  const columnRef = useRef<InstancedMesh>(null)
  const lightRef = useRef<InstancedMesh>(null)
  const dummy = useMemo(() => new Object3D(), [])

  useLayoutEffect(() => {
    for (let index = 0; index < COLUMN_COUNT; index += 1) {
      const angle = (index / COLUMN_COUNT) * Math.PI * 2
      dummy.position.set(Math.cos(angle) * 33.1, 3.5, Math.sin(angle) * 33.1)
      dummy.rotation.set(0, 0, 0)
      dummy.scale.setScalar(1)
      dummy.updateMatrix()
      columnRef.current?.setMatrixAt(index, dummy.matrix)
      dummy.position.y = 7.05
      dummy.updateMatrix()
      lightRef.current?.setMatrixAt(index, dummy.matrix)
    }
    if (columnRef.current) columnRef.current.instanceMatrix.needsUpdate = true
    if (lightRef.current) lightRef.current.instanceMatrix.needsUpdate = true
  }, [dummy])

  return (
    <group>
      <instancedMesh ref={columnRef} args={[undefined, undefined, COLUMN_COUNT]} frustumCulled={false}>
        <cylinderGeometry args={[0.16, 0.24, 7, 8]} />
        <primitive object={pearlMaterial} attach="material" />
      </instancedMesh>
      <instancedMesh ref={lightRef} args={[undefined, undefined, COLUMN_COUNT]} frustumCulled={false}>
        <sphereGeometry args={[0.09, 8, 6]} />
        <primitive object={emissiveMaterial('#bffcf2', 1.6)} attach="material" />
      </instancedMesh>
      <mesh rotation-x={-Math.PI / 2} position-y={7.1}>
        <torusGeometry args={[33.1, 0.14, 8, 192]} />
        <primitive object={goldMaterial} attach="material" />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={7.3}>
        <torusGeometry args={[33.1, 0.035, 5, 192]} />
        <primitive object={emissiveMaterial('#5eead4', 1.1)} attach="material" />
      </mesh>
    </group>
  )
}

function Pylons() {
  return (
    <group>
      {PYLONS.map((pylon, index) => {
        const x = Math.cos(pylon.angle) * 33.4
        const z = Math.sin(pylon.angle) * 33.4
        return (
          <group key={`pylon-${index}`} position={[x, 0, z]}>
            <mesh position-y={pylon.height / 2}>
              <cylinderGeometry args={[0.16, 0.42, pylon.height, 8]} />
              <primitive object={pearlMaterial} attach="material" />
            </mesh>
            {[0.28, 0.55, 0.8].map((fraction) => (
              <mesh key={fraction} position-y={pylon.height * fraction}>
                <cylinderGeometry args={[0.24, 0.3, 0.12, 8]} />
                <primitive object={goldMaterial} attach="material" />
              </mesh>
            ))}
            <mesh position-y={pylon.height + 0.35}>
              <sphereGeometry args={[0.22, 12, 10]} />
              <primitive object={emissiveMaterial(index % 2 === 0 ? '#bffcf2' : '#f5c97b', 2.2)} attach="material" />
            </mesh>
            <mesh rotation-x={-Math.PI / 2} position-y={pylon.height + 0.55}>
              <torusGeometry args={[0.9, 0.04, 6, 32]} />
              <primitive object={emissiveMaterial('#5eead4', 1.2)} attach="material" />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}

function CentralHalo() {
  const innerRef = useRef<Mesh>(null)
  const outerRef = useRef<Mesh>(null)

  useFrame(({ clock }) => {
    if (innerRef.current) innerRef.current.rotation.z = clock.elapsedTime * 0.12
    if (outerRef.current) outerRef.current.rotation.z = -clock.elapsedTime * 0.08
  })

  return (
    <group>
      <mesh ref={innerRef} rotation-x={Math.PI / 2} position-y={17}>
        <torusGeometry args={[6.4, 0.08, 8, 96]} />
        <primitive object={goldMaterial} attach="material" />
      </mesh>
      <mesh ref={outerRef} rotation-x={Math.PI / 2} position-y={19}>
        <torusGeometry args={[4.6, 0.045, 6, 96]} />
        <primitive object={emissiveMaterial('#5eead4', 1.4)} attach="material" />
      </mesh>
      <mesh position-y={21}>
        <cylinderGeometry args={[0.12, 0.2, 16, 8]} />
        <meshBasicMaterial color="#bffcf2" transparent opacity={0.35} blending={AdditiveBlending} depthWrite={false} />
      </mesh>
      {Array.from({ length: 6 }, (_, index) => {
        const angle = (index / 6) * Math.PI * 2
        return (
          <mesh key={`halo-shard-${index}`} position={[Math.cos(angle) * 5.6, 18 + (index % 3), Math.sin(angle) * 5.6]}>
            <octahedronGeometry args={[0.18, 0]} />
            <primitive object={emissiveMaterial('#bffcf2', 1.6)} attach="material" />
          </mesh>
        )
      })}
    </group>
  )
}

function Waterfalls() {
  const material = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: { uTime: { value: 0 } },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          varying vec2 vUv;
          void main() {
            float streak = sin(vUv.x * 34.0 + sin(vUv.y * 9.0 + uTime * 1.2) * 2.0) * 0.5 + 0.5;
            float flow = smoothstep(0.0, 0.12, vUv.y) * smoothstep(1.0, 0.75, vUv.y);
            vec3 color = mix(vec3(0.18, 0.7, 0.75), vec3(0.92, 1.0, 1.0), streak);
            gl_FragColor = vec4(color, flow * (0.2 + streak * 0.25));
          }
        `,
        transparent: true,
        side: DoubleSide,
        depthWrite: false,
      }),
    [],
  )

  useFrame(({ clock }) => {
    material.uniforms.uTime.value = clock.elapsedTime
  })

  return (
    <group>
      {[0.45, 2.1, 4.6].map((angle) => (
        <group key={`waterfall-${angle}`}>
          <mesh
            position={[Math.cos(angle) * 33.7, -8.5, Math.sin(angle) * 33.7]}
            rotation-y={Math.PI / 2 - angle}
          >
            <planeGeometry args={[4.2, 17]} />
            <primitive object={material} attach="material" />
          </mesh>
          <mesh position={[Math.cos(angle) * 33.5, 0.15, Math.sin(angle) * 33.5]} rotation-x={-Math.PI / 2}>
            <ringGeometry args={[1.8, 2.2, 32]} />
            <primitive object={emissiveMaterial('#bffcf2', 0.9)} attach="material" />
          </mesh>
        </group>
      ))}
    </group>
  )
}

export default function Monumental() {
  return (
    <group>
      <Colonnade />
      <Pylons />
      <CentralHalo />
      <Waterfalls />
    </group>
  )
}
