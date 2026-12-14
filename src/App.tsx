import { Canvas } from '@react-three/fiber'
import { Suspense, useState } from 'react'
import { ACESFilmicToneMapping, PCFShadowMap, SRGBColorSpace } from 'three'
import { DEFAULT_CAMERA } from '@/data/campus'
import { useKeyboard } from '@/hooks/useKeyboard'
import { useQualityBootstrap } from '@/hooks/useQualityBootstrap'
import Scene from '@/three/Scene'
import Hud from '@/ui/Hud'
import LoadingScreen from '@/ui/LoadingScreen'
import MusicToggle from '@/ui/MusicToggle'
import TransitionVeil from '@/ui/TransitionVeil'
import WebGLBoundary from '@/ui/WebGLBoundary'
import WebGLFallback from '@/ui/WebGLFallback'
import { useCampusStore } from '@/store/useCampusStore'
import { supportsWebGL2 } from '@/utils/webgl'

export default function App() {
  useKeyboard()
  useQualityBootstrap()
  const quality = useCampusStore((state) => state.quality)
  const [webgl2] = useState(() => supportsWebGL2())

  if (!webgl2) return <WebGLFallback />

  return (
    <main className="fixed inset-0 h-[100dvh] w-full">
      <WebGLBoundary fallback={<WebGLFallback />}>
        <Canvas
          shadows={quality === 'high' ? { type: PCFShadowMap } : false}
          dpr={quality === 'high' ? [1, 1.75] : [1, 1.25]}
          camera={{ position: DEFAULT_CAMERA.position, fov: 42, near: 0.1, far: 1200 }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
          onCreated={({ gl, camera }) => {
            gl.toneMapping = ACESFilmicToneMapping
            gl.toneMappingExposure = 1.05
            gl.outputColorSpace = SRGBColorSpace
            camera.lookAt(0, 3, 0)
            if (import.meta.env.DEV) {
              ;(window as unknown as { __camera?: typeof camera }).__camera = camera
            }
          }}
          onPointerMissed={() => useCampusStore.getState().select(null)}
        >
          <Suspense fallback={null}>
            <Scene />
          </Suspense>
        </Canvas>
      </WebGLBoundary>
      <Hud />
      <MusicToggle />
      <TransitionVeil />
      <LoadingScreen />
    </main>
  )
}
