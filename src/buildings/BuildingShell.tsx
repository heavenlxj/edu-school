import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useRef, type ReactNode } from 'react'
import { AdditiveBlending, DoubleSide, type Mesh, type MeshBasicMaterial } from 'three'
import type { BuildingDef } from '@/data/campus'
import { useCampusStore } from '@/store/useCampusStore'
import { OptionalGLB } from '@/three/OptionalGLB'
import { buildingHitRadius } from './hitRadius'
import { Hologram } from './Hologram'

interface BuildingShellProps {
  def: BuildingDef
  children: ReactNode
  labelY?: number
}

export function BuildingShell({ def, children, labelY = 10 }: BuildingShellProps) {
  const hoveredId = useCampusStore((state) => state.hoveredId)
  const selectedId = useCampusStore((state) => state.selectedId)
  const setHovered = useCampusStore((state) => state.setHovered)
  const select = useCampusStore((state) => state.select)

  const active = hoveredId === def.id || selectedId === def.id
  const selected = selectedId === def.id
  const hitRadius = buildingHitRadius(def)

  const ringRef = useRef<Mesh>(null)
  const ringMaterialRef = useRef<MeshBasicMaterial>(null)

  useFrame(({ clock }) => {
    if (!ringRef.current || !ringMaterialRef.current) return
    const pulse = selected ? 1 + Math.sin(clock.elapsedTime * 2.4) * 0.035 : 1
    ringRef.current.scale.setScalar(pulse)
    ringRef.current.rotation.z = clock.elapsedTime * 0.12
    const target = selected ? 0.9 : active ? 0.5 : 0.14
    ringMaterialRef.current.opacity += (target - ringMaterialRef.current.opacity) * 0.12
  })

  return (
    <group position={def.position} rotation-y={def.rotationY}>
      <OptionalGLB url={def.model}>{children}</OptionalGLB>

      <mesh
        position={[0, 5.5, 0]}
        onClick={(event) => {
          event.stopPropagation()
          select(def.id)
        }}
        onPointerOver={(event) => {
          event.stopPropagation()
          setHovered(def.id)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          setHovered(null)
          document.body.style.cursor = 'auto'
        }}
      >
        <cylinderGeometry args={[hitRadius, hitRadius, 17, 24]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
      </mesh>

      <mesh rotation-x={-Math.PI / 2} position-y={0.12}>
        <torusGeometry args={[def.radius, 0.06, 8, 96]} />
        <meshBasicMaterial color={def.accent} transparent opacity={0.22} side={DoubleSide} depthWrite={false} />
      </mesh>

      <mesh ref={ringRef} rotation-x={-Math.PI / 2} position-y={0.2}>
        <torusGeometry args={[def.radius * 1.04, 0.025, 6, 128]} />
        <meshBasicMaterial
          ref={ringMaterialRef}
          color={def.accent}
          transparent
          opacity={0.14}
          side={DoubleSide}
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </mesh>

      <Hologram def={def} positionY={labelY + 3.4} />

      {hoveredId === def.id && selectedId !== def.id && (
        <Html center position={[0, labelY, 0]} distanceFactor={64} zIndexRange={[100, 0]}>
          <div className="pointer-events-none select-none whitespace-nowrap rounded-full border border-white/20 bg-ink/60 px-3 py-1.5 text-center backdrop-blur-md">
            <span className="font-mono text-[8px] tracking-[0.3em] text-cyan">{def.index}</span>
            <span className="ml-2 font-display text-xs tracking-[0.18em] text-pearl">{def.nameEn}</span>
            <div className="mt-0.5 text-[10px] tracking-[0.12em] text-pearl/60">{def.nameZh}</div>
          </div>
        </Html>
      )}
    </group>
  )
}
