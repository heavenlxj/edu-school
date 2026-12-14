import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { ShaderMaterial } from 'three'
import { cloudSeaFragment, cloudSeaVertex } from './shaders'

export default function CloudSea() {
  const material = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
        },
        vertexShader: cloudSeaVertex,
        fragmentShader: cloudSeaFragment,
        transparent: true,
        depthWrite: false,
      }),
    [],
  )

  useFrame(({ clock }) => {
    material.uniforms.uTime.value = clock.elapsedTime
  })

  return (
    <mesh rotation-x={-Math.PI / 2} position-y={-24} renderOrder={-5}>
      <planeGeometry args={[900, 900, 1, 1]} />
      <primitive object={material} attach="material" />
    </mesh>
  )
}
