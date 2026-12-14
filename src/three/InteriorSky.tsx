import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { BackSide, Color, ShaderMaterial } from 'three'
import { skyFragment, skyLocalVertex } from './shaders'

export default function InteriorSky() {
  const material = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uTop: { value: new Color('#3d8fc4') },
          uHorizon: { value: new Color('#c9f2ee') },
          uHorizonWarm: { value: new Color('#ffe2b5') },
          uBottom: { value: new Color('#eafbf8') },
          uSunColor: { value: new Color('#fff0c8') },
          uSunDirection: { value: [-0.4, 0.5, -0.6] },
        },
        vertexShader: skyLocalVertex,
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
      <sphereGeometry args={[110, 48, 32]} />
      <primitive object={material} attach="material" />
    </mesh>
  )
}
