import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { BackSide, Color, ShaderMaterial } from 'three'
import { skyFragment, skyVertex } from './shaders'

export default function Sky() {
  const material = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uTop: { value: new Color('#0d4f7a') },
          uHorizon: { value: new Color('#79cbd4') },
          uHorizonWarm: { value: new Color('#ffd39a') },
          uBottom: { value: new Color('#c7ecec') },
          uSunColor: { value: new Color('#ffe6b0') },
          uSunDirection: { value: [-0.45, 0.32, -0.55] },
        },
        vertexShader: skyVertex,
        fragmentShader: skyFragment,
        side: BackSide,
        depthWrite: false,
      }),
    [],
  )

  useFrame(({ clock }) => {
    material.uniforms.uTime.value = clock.elapsedTime
  })

  return (
    <mesh renderOrder={-10} frustumCulled={false}>
      <sphereGeometry args={[450, 48, 32]} />
      <primitive object={material} attach="material" />
    </mesh>
  )
}
