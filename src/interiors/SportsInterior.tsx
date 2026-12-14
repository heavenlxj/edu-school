import { DoubleSide } from 'three'
import {
  emissiveMaterial,
  glassMaterial,
  pearlMaterial,
} from '@/three/materials'
import { InteriorPerson } from '@/three/People'
import InteriorShell from './InteriorShell'

export function SportsInterior() {
  return (
    <InteriorShell radius={15} height={13} levels={[4.5, 9]} oculus={12.4} accent="#86efac">
      <group>
      <mesh rotation-x={-Math.PI / 2} position-y={0.18} receiveShadow>
        <planeGeometry args={[14, 8]} />
        <meshStandardMaterial color="#79b894" roughness={0.82} />
      </mesh>

      {[-7, 7].map((x) => (
        <mesh key={`line-x-${x}`} position={[x, 0.21, 0]}>
          <boxGeometry args={[0.08, 0.02, 7.8]} />
          <meshBasicMaterial color="#f0fff6" />
        </mesh>
      ))}
      {[-4, 4].map((z) => (
        <mesh key={`line-z-${z}`} position={[0, 0.21, z]}>
          <boxGeometry args={[13.8, 0.02, 0.08]} />
          <meshBasicMaterial color="#f0fff6" />
        </mesh>
      ))}
      <mesh position={[0, 0.21, 0]}>
        <boxGeometry args={[13.8, 0.02, 0.08]} />
        <meshBasicMaterial color="#f0fff6" />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.22}>
        <torusGeometry args={[1.8, 0.04, 5, 72]} />
        <meshBasicMaterial color="#f0fff6" />
      </mesh>

      {[-5.6, 5.6].map((x) => (
        <group key={`hoop-${x}`} position={[x, 0, 0]}>
          <mesh position-y={1.6}>
            <cylinderGeometry args={[0.09, 0.12, 3.2, 8]} />
            <primitive object={pearlMaterial} attach="material" />
          </mesh>
          <mesh position={[0, 3.2, 0]}>
            <boxGeometry args={[1.4, 0.85, 0.08]} />
            <primitive object={glassMaterial} attach="material" />
          </mesh>
          <mesh position={[0, 2.75, 0.45]} rotation-x={Math.PI / 2}>
            <torusGeometry args={[0.38, 0.04, 6, 24]} />
            <primitive object={emissiveMaterial('#ffb86b', 1.2)} attach="material" />
          </mesh>
          <mesh position={[0, 2.75, 0.45]}>
            <cylinderGeometry args={[0.38, 0.38, 0.02, 24, 1, true]} />
            <meshBasicMaterial color="#c8fff4" transparent opacity={0.35} side={DoubleSide} />
          </mesh>
        </group>
      ))}

      <mesh position={[0, 5.4, -7.6]}>
        <boxGeometry args={[3.4, 1.6, 0.18]} />
        <meshStandardMaterial color="#102a2a" roughness={0.5} metalness={0.4} />
      </mesh>
      <mesh position={[0, 5.4, -7.5]}>
        <planeGeometry args={[3.0, 1.2]} />
        <primitive object={emissiveMaterial('#5eead4', 0.7)} attach="material" />
      </mesh>

      <InteriorPerson position={[-3.4, 0.2, 1.2]} rotation={1.2} color="#f4f1e8" />
      <InteriorPerson position={[3.6, 0.2, -1.3]} rotation={-2.0} color="#f08a7a" />
      <InteriorPerson position={[0.5, 0.2, 3.2]} rotation={2.9} color="#7dd3fc" />

      <pointLight position={[0, 5, 4]} intensity={12} distance={16} decay={2} color="#d9fff2" />
      </group>
    </InteriorShell>
  )
}
