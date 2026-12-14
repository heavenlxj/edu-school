import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { CatmullRomCurve3, Color, DoubleSide, ShaderMaterial, Vector3 } from 'three'
import { getBuilding } from '@/data/campus'
import {
  domeGlassMaterial,
  emeraldMaterial,
  emissiveMaterial,
  goldMaterial,
  pearlMaterial,
  stoneMaterial,
} from '@/three/materials'
import { poolFragment, poolVertex } from '@/three/shaders'
import { BuildingShell } from './BuildingShell'

const DOME_RADIUS = 9.6
const DOME_BASE_Y = 0.2

function mulberry32(seed: number) {
  let value = seed
  return () => {
    value += 0x6d2b79f5
    let result = value
    result = Math.imul(result ^ (result >>> 15), result | 1)
    result ^= result + Math.imul(result ^ (result >>> 7), result | 61)
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296
  }
}

function domePoint(angle: number, t: number, radius = DOME_RADIUS): Vector3 {
  return new Vector3(
    Math.cos(angle) * Math.cos(t) * radius,
    DOME_BASE_Y + Math.sin(t) * radius,
    Math.sin(angle) * Math.cos(t) * radius,
  )
}

function LifeCoreGeometry() {
  const meridians = useMemo(() => {
    const curves: CatmullRomCurve3[] = []
    for (let index = 0; index < 12; index += 1) {
      const angle = (index / 12) * Math.PI * 2
      const points = Array.from({ length: 9 }, (_, step) => domePoint(angle, (step / 8) * (Math.PI / 2)))
      curves.push(new CatmullRomCurve3(points))
    }
    return curves
  }, [])

  const trunkCurve = useMemo(
    () =>
      new CatmullRomCurve3([
        new Vector3(0, 0.2, 0),
        new Vector3(0.35, 2.1, 0.2),
        new Vector3(-0.5, 4.1, -0.25),
        new Vector3(0.4, 5.6, 0.3),
        new Vector3(0.1, 7, 0),
      ]),
    [],
  )

  const branches = useMemo(() => {
    const targets = [
      new Vector3(1.8, 6.1, 0.9),
      new Vector3(-1.9, 6.2, -0.7),
      new Vector3(1.1, 5.3, 1.9),
      new Vector3(-1.2, 5.4, -1.8),
    ]
    return targets.map(
      (target, index) =>
        new CatmullRomCurve3([
          new Vector3(0, 4.1 + index * 0.25, 0),
          new Vector3(target.x * 0.35, 4.7 + index * 0.2, target.z * 0.35),
          new Vector3(target.x * 0.7, 5.4 + index * 0.2, target.z * 0.7),
          target,
        ]),
    )
  }, [])

  const rootVeins = useMemo(() => {
    return Array.from({ length: 8 }, (_, index) => {
      const angle = (index / 8) * Math.PI * 2 + 0.2
      return new CatmullRomCurve3([
        new Vector3(0, 0.22, 0),
        new Vector3(Math.cos(angle) * 1.3, 0.22, Math.sin(angle) * 1.3),
        new Vector3(Math.cos(angle + 0.08) * 2.8, 0.22, Math.sin(angle + 0.08) * 2.8),
        new Vector3(Math.cos(angle) * 3.9, 0.22, Math.sin(angle) * 3.9),
      ])
    })
  }, [])

  const canopy = useMemo(() => {
    const random = mulberry32(7791)
    return Array.from({ length: 22 }, (_, index) => {
      const angle = random() * Math.PI * 2
      const radius = index === 0 ? 0 : 0.7 + random() * 2.3
      const height = index === 0 ? 7.4 : 5.2 + random() * 2.8
      return {
        position: [Math.cos(angle) * radius, height, Math.sin(angle) * radius] as [
          number,
          number,
          number,
        ],
        scale: 0.55 + random() * 0.95,
        bright: index % 4 === 0,
      }
    })
  }, [])

  const canopyDust = useMemo(() => {
    const random = mulberry32(4412)
    const positions = new Float32Array(28 * 3)
    for (let index = 0; index < 28; index += 1) {
      const angle = random() * Math.PI * 2
      const radius = 1.2 + random() * 2.8
      positions[index * 3] = Math.cos(angle) * radius
      positions[index * 3 + 1] = 4.8 + random() * 3.2
      positions[index * 3 + 2] = Math.sin(angle) * radius
    }
    return positions
  }, [])

  const floatingStones = useMemo(
    () => [
      { position: [7.4, 3.2, 2.1] as const, scale: 0.9 },
      { position: [-6.8, 4.4, 3.2] as const, scale: 0.7 },
      { position: [4.2, 7.1, -6.2] as const, scale: 0.8 },
      { position: [-4.8, 2.2, -6.8] as const, scale: 0.6 },
      { position: [8.1, 6.4, -2.4] as const, scale: 0.55 },
    ],
    [],
  )

  const treeMaterial = useMemo(() => emissiveMaterial('#2e9d6b', 0.5), [])
  const leafMaterial = useMemo(() => emissiveMaterial('#7df0b8', 0.9), [])
  const veinMaterial = useMemo(() => emissiveMaterial('#5eead4', 1.8), [])
  const waterMaterial = useMemo(() => emissiveMaterial('#6ff3e3', 0.55), [])
  const poolMaterial = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uDeep: { value: new Color('#1f9d95') },
          uShallow: { value: new Color('#9ffff0') },
        },
        vertexShader: poolVertex,
        fragmentShader: poolFragment,
        transparent: true,
        side: DoubleSide,
        depthWrite: false,
      }),
    [],
  )

  useFrame(({ clock }) => {
    poolMaterial.uniforms.uTime.value = clock.elapsedTime
  })

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position-y={0.03} receiveShadow>
        <circleGeometry args={[9.9, 96]} />
        <primitive object={stoneMaterial} attach="material" />
      </mesh>

      <mesh rotation-x={-Math.PI / 2} position-y={0.09}>
        <ringGeometry args={[8.6, 9.9, 96]} />
        <primitive object={pearlMaterial} attach="material" />
      </mesh>

      <mesh position-y={0.35} castShadow>
        <cylinderGeometry args={[9.15, 9.35, 0.7, 96, 1, true]} />
        <primitive object={pearlMaterial} attach="material" />
      </mesh>

      <mesh position-y={DOME_BASE_Y} scale={[1, 0.96, 1]}>
        <sphereGeometry args={[DOME_RADIUS, 64, 40, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <primitive object={domeGlassMaterial} attach="material" />
      </mesh>

      {meridians.map((curve, index) => (
        <mesh key={`meridian-${index}`}>
          <tubeGeometry args={[curve, 40, 0.035, 5, false]} />
          <primitive object={goldMaterial} attach="material" />
        </mesh>
      ))}

      {[0.55, 1.05, 1.32].map((t, index) => {
        const radius = DOME_RADIUS * Math.cos(t)
        const height = DOME_BASE_Y + Math.sin(t) * DOME_RADIUS
        return (
          <mesh key={`dome-ring-${index}`} rotation-x={-Math.PI / 2} position-y={height}>
            <torusGeometry args={[radius, 0.035, 6, 96]} />
            <primitive object={goldMaterial} attach="material" />
          </mesh>
        )
      })}

      <mesh rotation-x={-Math.PI / 2} position-y={0.15}>
        <circleGeometry args={[4.3, 64]} />
        <primitive object={poolMaterial} attach="material" />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.18}>
        <torusGeometry args={[4.3, 0.16, 8, 96]} />
        <primitive object={pearlMaterial} attach="material" />
      </mesh>

      <mesh position-y={0.28} castShadow>
        <cylinderGeometry args={[2.05, 2.35, 0.42, 32]} />
        <primitive object={emeraldMaterial} attach="material" />
      </mesh>

      <mesh castShadow>
        <tubeGeometry args={[trunkCurve, 64, 0.36, 8, false]} />
        <meshStandardMaterial color="#5b4632" roughness={0.85} />
      </mesh>

      {branches.map((curve, index) => (
        <mesh key={`branch-${index}`} castShadow>
          <tubeGeometry args={[curve, 32, 0.17, 6, false]} />
          <meshStandardMaterial color="#5b4632" roughness={0.85} />
        </mesh>
      ))}

      {canopy.map((leaf, index) => (
        <mesh
          key={`canopy-${index}`}
          position={leaf.position}
          scale={leaf.scale}
          castShadow
        >
          <icosahedronGeometry args={[1, 1]} />
          <primitive object={leaf.bright ? leafMaterial : treeMaterial} attach="material" />
        </mesh>
      ))}

      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[canopyDust, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.14}
          color="#d9fff4"
          transparent
          opacity={0.75}
          depthWrite={false}
          sizeAttenuation
        />
      </points>

      {rootVeins.map((curve, index) => (
        <mesh key={`vein-${index}`}>
          <tubeGeometry args={[curve, 24, 0.035, 5, false]} />
          <primitive object={veinMaterial} attach="material" />
        </mesh>
      ))}

      <mesh rotation-x={-Math.PI / 2} position-y={5.2}>
        <torusGeometry args={[5.5, 0.5, 10, 96]} />
        <primitive object={pearlMaterial} attach="material" />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={5.92}>
        <torusGeometry args={[5.6, 0.035, 6, 96]} />
        <primitive object={goldMaterial} attach="material" />
      </mesh>
      {Array.from({ length: 12 }, (_, index) => {
        const angle = (index / 12) * Math.PI * 2
        return (
          <mesh
            key={`ring-post-${index}`}
            position={[Math.cos(angle) * 5.6, 5.75, Math.sin(angle) * 5.6]}
          >
            <cylinderGeometry args={[0.025, 0.025, 0.36, 6]} />
            <primitive object={goldMaterial} attach="material" />
          </mesh>
        )
      })}

      {Array.from({ length: 8 }, (_, index) => {
        const angle = (index / 8) * Math.PI * 2
        return (
          <group key={`garden-${index}`} position={[Math.cos(angle) * 5.5, 5.55, Math.sin(angle) * 5.5]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.48, 0.36, 0.5, 12]} />
              <primitive object={pearlMaterial} attach="material" />
            </mesh>
            <mesh position-y={0.55} castShadow>
              <icosahedronGeometry args={[0.55, 1]} />
              <primitive object={emeraldMaterial} attach="material" />
            </mesh>
          </group>
        )
      })}

      <mesh position={[0, 2.75, 4.9]} rotation-x={0.05}>
        <planeGeometry args={[2.1, 4.9]} />
        <meshBasicMaterial color="#a9fff1" transparent opacity={0.3} side={DoubleSide} depthWrite={false} />
      </mesh>

      {floatingStones.map((stone, index) => (
        <mesh key={`stone-${index}`} position={stone.position} scale={stone.scale} castShadow>
          <icosahedronGeometry args={[1, 0]} />
          <primitive object={stoneMaterial} attach="material" />
        </mesh>
      ))}

      <mesh position-y={0.2} rotation-x={-Math.PI / 2}>
        <torusGeometry args={[6.4, 0.04, 5, 96]} />
        <primitive object={waterMaterial} attach="material" />
      </mesh>

      <pointLight position={[0, 5.6, 0]} color="#7dffd8" intensity={14} distance={20} decay={2} />
    </group>
  )
}

export function LifeCore() {
  return (
    <BuildingShell def={getBuilding('life-core')} labelY={16}>
      <group scale={1.35}>
        <LifeCoreGeometry />
      </group>
    </BuildingShell>
  )
}
