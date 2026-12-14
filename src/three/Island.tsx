import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, DoubleSide, ShaderMaterial } from 'three'
import { waterFragment, waterVertex } from './shaders'
import { cliffMaterial, pearlMaterial } from './materials'
import { createGrassTexture, createRoadTexture, createStoneTexture } from './textures'

function WaterRing() {
  const material = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uDeep: { value: new Color('#0f5c5c') },
          uShallow: { value: new Color('#6fe3d1') },
          uGlow: { value: new Color('#c8fff4') },
        },
        vertexShader: waterVertex,
        fragmentShader: waterFragment,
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
    <mesh rotation-x={-Math.PI / 2} position-y={0.08} receiveShadow>
      <ringGeometry args={[15.4, 18.6, 160, 4]} />
      <primitive object={material} attach="material" />
    </mesh>
  )
}

export default function Island() {
  const grassTexture = useMemo(createGrassTexture, [])
  const stoneTexture = useMemo(createStoneTexture, [])
  const roadTexture = useMemo(createRoadTexture, [])

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position-y={0.02} receiveShadow>
        <circleGeometry args={[34, 160]} />
        <meshStandardMaterial
          map={grassTexture}
          color="#ffffff"
          roughness={0.94}
          metalness={0.02}
        />
      </mesh>

      <mesh position-y={-3} receiveShadow>
        <cylinderGeometry args={[34, 28, 6, 96, 1, true]} />
        <primitive object={cliffMaterial} attach="material" />
      </mesh>

      <mesh position-y={-12}>
        <cylinderGeometry args={[28, 8, 12, 96, 1, true]} />
        <primitive object={cliffMaterial} attach="material" />
      </mesh>

      <mesh rotation-x={-Math.PI / 2} position-y={0.05} receiveShadow>
        <ringGeometry args={[29, 31.4, 128]} />
        <meshStandardMaterial map={stoneTexture} color="#ffffff" roughness={0.86} />
      </mesh>

      <mesh rotation-x={-Math.PI / 2} position-y={0.06} receiveShadow>
        <ringGeometry args={[27.4, 29, 128]} />
        <meshStandardMaterial map={roadTexture} color="#ffffff" roughness={0.9} metalness={0.1} />
      </mesh>

      <mesh rotation-x={-Math.PI / 2} position-y={0.07} receiveShadow>
        <ringGeometry args={[15.1, 15.6, 128]} />
        <meshStandardMaterial color="#bff7ee" transparent opacity={0.35} />
      </mesh>

      <mesh rotation-x={-Math.PI / 2} position-y={0.07} receiveShadow>
        <ringGeometry args={[18.6, 19.5, 128]} />
        <primitive object={pearlMaterial} attach="material" />
      </mesh>

      <mesh rotation-x={-Math.PI / 2} position-y={0.07} receiveShadow>
        <ringGeometry args={[31.5, 33.5, 160]} />
        <meshStandardMaterial color="#d8d0be" roughness={0.84} metalness={0.04} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.08}>
        <ringGeometry args={[31.5, 31.75, 160]} />
        <meshStandardMaterial color="#d8b26a" roughness={0.34} metalness={0.6} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.08}>
        <ringGeometry args={[33.25, 33.5, 160]} />
        <meshStandardMaterial color="#d8b26a" roughness={0.34} metalness={0.6} />
      </mesh>

      <WaterRing />

      <mesh position-y={-0.35}>
        <cylinderGeometry args={[34.2, 34.2, 0.7, 128, 1, true]} />
        <meshStandardMaterial color="#d9d2c0" roughness={0.9} metalness={0.04} side={DoubleSide} />
      </mesh>
    </group>
  )
}
