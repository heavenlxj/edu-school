import { Environment, Lightformer } from '@react-three/drei'
import { Bloom, BrightnessContrast, EffectComposer, HueSaturation, SMAA, Vignette } from '@react-three/postprocessing'
import { BUILDINGS } from '@/data/campus'
import { BUILDING_COMPONENTS } from '@/buildings'
import { useCampusStore } from '@/store/useCampusStore'
import InteriorStage from '@/interiors/InteriorStage'
import Bridges from './Bridges'
import CameraRig from './CameraRig'
import FloatingIslands from './FloatingIslands'
import Island from './Island'
import Monumental from './Monumental'
import Particles from './Particles'
import People from './People'
import Shuttle from './Shuttle'
import SkyBackground from './SkyBackground'
import StreetFurniture from './StreetFurniture'
import Vegetation from './Vegetation'
import Greenery from './Greenery'

export default function Scene() {
  const quality = useCampusStore((state) => state.quality)
  const mode = useCampusStore((state) => state.mode)

  return (
    <>
      <CameraRig />
      <fog attach="fog" args={['#8fc7c0', 130, 320]} />

      <group visible={mode !== 'interior'}>
        <ambientLight intensity={0.12} />
        <hemisphereLight args={['#cfefff', '#24423a', 0.55]} />
        <directionalLight
          castShadow
          color="#fff1d0"
          intensity={2.1}
          position={[32, 42, 20]}
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-left={-42}
          shadow-camera-right={42}
          shadow-camera-top={42}
          shadow-camera-bottom={-42}
          shadow-camera-near={1}
          shadow-camera-far={120}
          shadow-bias={-0.0004}
        />

        <Environment resolution={256}>
          <Lightformer
            form="rect"
            intensity={2.4}
            color="#ffffff"
            position={[0, 12, -8]}
            scale={[20, 8, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.6}
            color="#9ff5e8"
            position={[-10, 4, 8]}
            scale={[10, 10, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.2}
            color="#f5c97b"
            position={[10, 3, 8]}
            scale={[8, 8, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.1}
            color="#fff4dd"
            position={[8, 8, -10]}
            scale={[12, 6, 1]}
          />
        </Environment>

        <SkyBackground />
        <FloatingIslands />
        <Island />
        <Vegetation />
        <Greenery />

        {BUILDINGS.map((building) => {
          const BuildingComponent = BUILDING_COMPONENTS[building.id]
          return BuildingComponent ? <BuildingComponent key={building.id} /> : null
        })}

        <Bridges />
        <Shuttle />
        <People />
        <StreetFurniture />
        <Monumental />
        <Particles />
      </group>

      <InteriorStage />

      {quality === 'high' && (
        <EffectComposer>
          <Bloom intensity={0.62} luminanceThreshold={0.7} mipmapBlur />
          <BrightnessContrast brightness={-0.015} contrast={0.1} />
          <HueSaturation saturation={0.12} />
          <Vignette offset={0.2} darkness={0.72} />
          <SMAA />
        </EffectComposer>
      )}
    </>
  )
}
