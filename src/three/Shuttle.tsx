import { RoundedBox } from '@react-three/drei'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { CatmullRomCurve3, Vector3, type Group } from 'three'
import { assetUrl } from '@/data/assets'
import { useCampusStore } from '@/store/useCampusStore'
import {
  darkMetalMaterial,
  emissiveMaterial,
  glassMaterial,
  goldMaterial,
  pearlMaterial,
} from './materials'
import { OptionalGLB } from './OptionalGLB'

function buildRoute() {
  const points = Array.from({ length: 16 }, (_, index) => {
    const angle = (index / 16) * Math.PI * 2
    const radius = 27.6 + Math.sin(angle * 3) * 0.5
    return new Vector3(Math.cos(angle) * radius, 18 + Math.sin(angle * 4) * 0.45, Math.sin(angle) * radius)
  })
  return new CatmullRomCurve3(points, true)
}

function ShuttleBody({ accent }: { accent: string }) {
  return (
    <OptionalGLB url={assetUrl('/models/shuttle.glb')}>
      <>
        <RoundedBox args={[1.05, 0.4, 1.95]} radius={0.15} smoothness={4} position-y={0.58} castShadow>
          <primitive object={pearlMaterial} attach="material" />
        </RoundedBox>
        <RoundedBox args={[0.98, 0.16, 1.82]} radius={0.08} smoothness={3} position-y={0.31}>
          <primitive object={darkMetalMaterial} attach="material" />
        </RoundedBox>
        <RoundedBox args={[0.84, 0.34, 1.28]} radius={0.11} smoothness={4} position-y={0.85}>
          <primitive object={glassMaterial} attach="material" />
        </RoundedBox>
        <RoundedBox args={[0.72, 0.07, 1.08]} radius={0.03} smoothness={3} position-y={1.04}>
          <primitive object={pearlMaterial} attach="material" />
        </RoundedBox>
        <mesh position-y={1.2}>
          <sphereGeometry args={[0.1, 12, 10]} />
          <primitive object={emissiveMaterial(accent, 2)} attach="material" />
        </mesh>
        {[
          [-0.53, 0.24, 0.6],
          [0.53, 0.24, 0.6],
          [-0.53, 0.24, -0.6],
          [0.53, 0.24, -0.6],
        ].map((wheel, index) => (
          <group key={`wheel-${index}`} position={wheel as [number, number, number]} rotation-z={Math.PI / 2}>
            <mesh>
              <cylinderGeometry args={[0.17, 0.17, 0.09, 16]} />
              <primitive object={darkMetalMaterial} attach="material" />
            </mesh>
            <mesh position-y={0.055}>
              <cylinderGeometry args={[0.08, 0.08, 0.02, 12]} />
              <primitive object={goldMaterial} attach="material" />
            </mesh>
          </group>
        ))}
        {[-0.32, 0.32].map((x) => (
          <mesh key={`headlight-${x}`} position={[x, 0.58, 0.99]}>
            <sphereGeometry args={[0.055, 10, 8]} />
            <meshBasicMaterial color="#fff7dd" />
          </mesh>
        ))}
        {[-0.32, 0.32].map((x) => (
          <mesh key={`taillight-${x}`} position={[x, 0.58, -0.99]}>
            <sphereGeometry args={[0.045, 10, 8]} />
            <meshBasicMaterial color={accent} />
          </mesh>
        ))}
        <mesh position-y={0.18}>
          <boxGeometry args={[0.86, 0.025, 1.72]} />
          <primitive object={emissiveMaterial(accent, 1.8)} attach="material" />
        </mesh>
        <mesh position={[0, 0.58, 1.02]}>
          <boxGeometry args={[0.62, 0.16, 0.03]} />
          <meshBasicMaterial color="#c9fff6" />
        </mesh>
        <pointLight color={accent} intensity={3} distance={5} decay={2} />
      </>
    </OptionalGLB>
  )
}

function ShuttleVehicle({ curve, phase }: { curve: CatmullRomCurve3; phase: number }) {
  const groupRef = useRef<Group>(null)
  const position = useRef(new Vector3())
  const tangent = useRef(new Vector3())

  useFrame(({ clock }) => {
    if (!groupRef.current) return
    const t = (clock.elapsedTime * 0.011 + phase) % 1
    curve.getPointAt(t, position.current)
    curve.getTangentAt(t, tangent.current)
    groupRef.current.position.copy(position.current)
    groupRef.current.lookAt(
      position.current.x + tangent.current.x,
      position.current.y + tangent.current.y,
      position.current.z + tangent.current.z,
    )
    groupRef.current.position.y += Math.sin(clock.elapsedTime * 1.6 + phase * 9) * 0.06
  })

  return (
    <group ref={groupRef} scale={1.25}>
      <ShuttleBody accent="#5eead4" />
    </group>
  )
}

function AirLane() {
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position-y={18}>
        <torusGeometry args={[27.6, 0.035, 6, 160]} />
        <meshBasicMaterial color="#5eead4" transparent opacity={0.18} depthWrite={false} />
      </mesh>
      {Array.from({ length: 12 }, (_, index) => {
        const angle = (index / 12) * Math.PI * 2
        return (
          <mesh key={`lane-beacon-${index}`} position={[Math.cos(angle) * 27.6, 18, Math.sin(angle) * 27.6]}>
            <sphereGeometry args={[0.12, 10, 8]} />
            <primitive object={emissiveMaterial('#9ffff0', 1.6)} attach="material" />
          </mesh>
        )
      })}
    </group>
  )
}

function ParkingPad({
  position,
  rotation,
  accent,
}: {
  position: [number, number, number]
  rotation: number
  accent: string
}) {
  return (
    <group position={position} rotation-y={rotation}>
      <mesh position-y={0.06} receiveShadow>
        <cylinderGeometry args={[2.2, 2.4, 0.16, 32]} />
        <meshStandardMaterial color="#cdbfa7" roughness={0.82} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.15}>
        <ringGeometry args={[1.85, 2.05, 48]} />
        <primitive object={emissiveMaterial(accent, 1.1)} attach="material" />
      </mesh>
      <mesh position={[0, 2.2, -2.3]}>
        <cylinderGeometry args={[0.05, 0.07, 4.2, 6]} />
        <primitive object={goldMaterial} attach="material" />
      </mesh>
      <mesh position={[0, 4.4, -2.3]}>
        <sphereGeometry args={[0.14, 10, 8]} />
        <primitive object={emissiveMaterial(accent, 2)} attach="material" />
      </mesh>
      <mesh position={[0, 9, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 18, 6]} />
        <meshBasicMaterial color={accent} transparent opacity={0.18} depthWrite={false} />
      </mesh>
      <group position={[0, 0.12, 0]} rotation-y={Math.PI / 2} scale={1.35}>
        <ShuttleBody accent={accent} />
      </group>
    </group>
  )
}

export default function Shuttle() {
  const curve = useMemo(buildRoute, [])
  const selectedId = useCampusStore((state) => state.selectedId)
  const mode = useCampusStore((state) => state.mode)
  const showFlying = !selectedId && mode === 'campus'

  return (
    <group>
      {showFlying && <ShuttleVehicle curve={curve} phase={0.12} />}
      <AirLane />
      <ParkingPad position={[0, 0.12, 21.5]} rotation={0.2} accent="#5eead4" />
      <ParkingPad position={[10, 0.12, 24.5]} rotation={-0.7} accent="#f5c97b" />
    </group>
  )
}
