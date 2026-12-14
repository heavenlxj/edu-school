import { INTERIOR_STAGE } from '@/data/campus'
import { useCampusStore } from '@/store/useCampusStore'
import { INTERIOR_COMPONENTS } from './index'

export default function InteriorStage() {
  const activeInterior = useCampusStore((state) => state.activeInterior)
  if (!activeInterior) return null

  const Interior = INTERIOR_COMPONENTS[activeInterior]
  if (!Interior) return null

  return (
    <group name="interior-stage" position={INTERIOR_STAGE}>
      <ambientLight intensity={0.38} />
      <directionalLight position={[10, 14, 12]} intensity={1.0} color="#fff2d9" />
      <directionalLight position={[-10, 8, -6]} intensity={0.35} color="#9fe9e0" />
      <pointLight position={[-9, 6, 8]} intensity={12} distance={32} decay={2} color="#5eead4" />
      <pointLight position={[9, 5, -4]} intensity={10} distance={30} decay={2} color="#f5c97b" />

      <Interior />
    </group>
  )
}
