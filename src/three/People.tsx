import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  Color,
  DynamicDrawUsage,
  Object3D,
  type InstancedMesh,
} from 'three'

const OUTER_WALKERS = 32
const INNER_WALKERS = 14
const STANDERS = 10

const BODY_COLORS = [
  '#f4f1e8',
  '#5eead4',
  '#f5c97b',
  '#f08a7a',
  '#7dd3fc',
  '#b6e3c6',
  '#e8d5b5',
  '#d9b8ff',
]
const SKIN_COLORS = ['#f2d5b8', '#e8c4a0', '#c68b59', '#8d5a3b', '#a9744f']
const HAIR_COLORS = ['#2b2118', '#4a3323', '#1f1a16', '#6b4a2f', '#101010']

interface PersonData {
  angle: number
  radius: number
  speed: number
  direction: number
  phase: number
  scale: number
  body: Color
  skin: Color
  hair: Color
  walking: boolean
}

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

function makePeople(): PersonData[] {
  const random = mulberry32(2041)
  const people: PersonData[] = []

  const makePerson = (radius: number, walking: boolean, speed: number): PersonData => ({
    angle: random() * Math.PI * 2,
    radius,
    speed,
    direction: random() > 0.5 ? 1 : -1,
    phase: random() * Math.PI * 2,
    scale: 1.02 + random() * 0.16,
    body: new Color(BODY_COLORS[Math.floor(random() * BODY_COLORS.length)]),
    skin: new Color(SKIN_COLORS[Math.floor(random() * SKIN_COLORS.length)]),
    hair: new Color(HAIR_COLORS[Math.floor(random() * HAIR_COLORS.length)]),
    walking,
  })

  for (let index = 0; index < OUTER_WALKERS; index += 1) {
    people.push(makePerson(32.25 + random() * 0.4, true, 0.007 + random() * 0.005))
  }

  for (let index = 0; index < INNER_WALKERS; index += 1) {
    people.push(makePerson(14.45 + random() * 0.25, true, 0.004 + random() * 0.003))
  }

  for (let index = 0; index < STANDERS; index += 1) {
    people.push(makePerson(13.95 + random() * 0.25, false, 0))
  }

  return people
}

export default function People() {
  const bodyRef = useRef<InstancedMesh>(null)
  const headRef = useRef<InstancedMesh>(null)
  const hairRef = useRef<InstancedMesh>(null)
  const legsRef = useRef<InstancedMesh>(null)
  const armsRef = useRef<InstancedMesh>(null)
  const dummy = useMemo(() => new Object3D(), [])
  const people = useMemo(makePeople, [])

  const update = (time: number) => {
    const body = bodyRef.current
    const head = headRef.current
    const hair = hairRef.current
    const legs = legsRef.current
    if (!body || !head || !hair || !legs) return

    const arms = armsRef.current

    people.forEach((person, index) => {
      const angle =
        person.angle + (person.walking ? time * person.speed * person.direction : 0)
      const x = Math.cos(angle) * person.radius
      const z = Math.sin(angle) * person.radius
      const yaw = -angle + (person.direction > 0 ? 0 : Math.PI)
      const bob = person.walking
        ? Math.abs(Math.sin(time * 6.2 + person.phase)) * 0.035
        : Math.sin(time * 1.1 + person.phase) * 0.012
      const scale = person.scale

      dummy.rotation.set(0, yaw, 0)
      dummy.scale.setScalar(scale)

      dummy.position.set(x, 0.72 * scale + bob, z)
      dummy.updateMatrix()
      body.setMatrixAt(index, dummy.matrix)

      dummy.position.set(x, 1.38 * scale + bob, z)
      dummy.updateMatrix()
      head.setMatrixAt(index, dummy.matrix)

      dummy.position.set(x, 1.47 * scale + bob, z)
      dummy.scale.set(scale, scale * 0.55, scale)
      dummy.updateMatrix()
      hair.setMatrixAt(index, dummy.matrix)

      dummy.scale.setScalar(scale)
      const offsetX = Math.cos(angle) * 0.075 * scale
      const offsetZ = Math.sin(angle) * 0.075 * scale
      dummy.position.set(x + offsetX, 0.26 * scale + bob * 0.4, z + offsetZ)
      dummy.updateMatrix()
      legs.setMatrixAt(index * 2, dummy.matrix)
      dummy.position.set(x - offsetX, 0.26 * scale + bob * 0.4, z - offsetZ)
      dummy.updateMatrix()
      legs.setMatrixAt(index * 2 + 1, dummy.matrix)

      if (arms) {
        dummy.position.set(x + offsetX * 2.7, 0.95 * scale + bob, z + offsetZ * 2.7)
        dummy.updateMatrix()
        arms.setMatrixAt(index * 2, dummy.matrix)
        dummy.position.set(x - offsetX * 2.7, 0.95 * scale + bob, z - offsetZ * 2.7)
        dummy.updateMatrix()
        arms.setMatrixAt(index * 2 + 1, dummy.matrix)
      }
    })

    body.instanceMatrix.needsUpdate = true
    head.instanceMatrix.needsUpdate = true
    hair.instanceMatrix.needsUpdate = true
    legs.instanceMatrix.needsUpdate = true
    if (arms) arms.instanceMatrix.needsUpdate = true
  }

  useLayoutEffect(() => {
    const body = bodyRef.current
    const head = headRef.current
    const hair = hairRef.current
    const legs = legsRef.current
    if (!body || !head || !hair || !legs) return

    const arms = armsRef.current

    body.instanceMatrix.setUsage(DynamicDrawUsage)
    head.instanceMatrix.setUsage(DynamicDrawUsage)
    hair.instanceMatrix.setUsage(DynamicDrawUsage)
    legs.instanceMatrix.setUsage(DynamicDrawUsage)
    arms?.instanceMatrix.setUsage(DynamicDrawUsage)

    people.forEach((person, index) => {
      body.setColorAt(index, person.body)
      head.setColorAt(index, person.skin)
      hair.setColorAt(index, person.hair)
      arms?.setColorAt(index * 2, person.body)
      arms?.setColorAt(index * 2 + 1, person.body)
    })
    body.instanceColor!.needsUpdate = true
    head.instanceColor!.needsUpdate = true
    hair.instanceColor!.needsUpdate = true
    if (arms?.instanceColor) arms.instanceColor.needsUpdate = true

    update(0)
  }, [people])

  useFrame(({ clock }) => update(clock.elapsedTime))

  return (
    <group>
      <instancedMesh ref={bodyRef} args={[undefined, undefined, people.length]} frustumCulled={false}>
        <capsuleGeometry args={[0.16, 0.55, 4, 8]} />
        <meshStandardMaterial color="#ffffff" roughness={0.72} metalness={0.04} />
      </instancedMesh>
      <instancedMesh ref={headRef} args={[undefined, undefined, people.length]} frustumCulled={false}>
        <sphereGeometry args={[0.16, 10, 8]} />
        <meshStandardMaterial color="#ffffff" roughness={0.78} />
      </instancedMesh>
      <instancedMesh ref={hairRef} args={[undefined, undefined, people.length]} frustumCulled={false}>
        <sphereGeometry args={[0.17, 10, 8]} />
        <meshStandardMaterial color="#ffffff" roughness={0.82} />
      </instancedMesh>
      <instancedMesh
        ref={legsRef}
        args={[undefined, undefined, people.length * 2]}
        frustumCulled={false}
      >
        <boxGeometry args={[0.1, 0.5, 0.13]} />
        <meshStandardMaterial color="#273433" roughness={0.85} />
      </instancedMesh>
      <instancedMesh
        ref={armsRef}
        args={[undefined, undefined, people.length * 2]}
        frustumCulled={false}
      >
        <capsuleGeometry args={[0.045, 0.38, 4, 6]} />
        <meshStandardMaterial color="#ffffff" roughness={0.75} />
      </instancedMesh>
    </group>
  )
}

interface InteriorPersonProps {
  position: [number, number, number]
  rotation?: number
  color?: string
  skin?: string
  hair?: string
  seated?: boolean
  scale?: number
}

export function InteriorPerson({
  position,
  rotation = 0,
  color = '#f4f1e8',
  skin = '#d9a77c',
  hair = '#2b2118',
  seated = false,
  scale = 1,
}: InteriorPersonProps) {
  if (seated) {
    return (
      <group position={position} rotation-y={rotation} scale={scale}>
        <mesh position-y={0.65}>
          <capsuleGeometry args={[0.2, 0.4, 4, 8]} />
          <meshStandardMaterial color={color} roughness={0.72} />
        </mesh>
        <mesh position={[0, 0.3, 0.28]} rotation-x={Math.PI / 2}>
          <boxGeometry args={[0.28, 0.5, 0.14]} />
          <meshStandardMaterial color="#273433" roughness={0.85} />
        </mesh>
        <mesh position={[0.22, 0.72, 0]} rotation-z={-0.25}>
          <capsuleGeometry args={[0.05, 0.36, 4, 6]} />
          <meshStandardMaterial color={color} roughness={0.72} />
        </mesh>
        <mesh position={[-0.22, 0.72, 0]} rotation-z={0.25}>
          <capsuleGeometry args={[0.05, 0.36, 4, 6]} />
          <meshStandardMaterial color={color} roughness={0.72} />
        </mesh>
        <mesh position-y={1.15}>
          <sphereGeometry args={[0.18, 12, 10]} />
          <meshStandardMaterial color={skin} roughness={0.8} />
        </mesh>
        <mesh position-y={1.24} scale={[1, 0.55, 1]}>
          <sphereGeometry args={[0.19, 12, 10]} />
          <meshStandardMaterial color={hair} roughness={0.85} />
        </mesh>
      </group>
    )
  }

  return (
    <group position={position} rotation-y={rotation} scale={scale}>
      <mesh position-y={0.86}>
        <capsuleGeometry args={[0.18, 0.72, 4, 8]} />
        <meshStandardMaterial color={color} roughness={0.72} />
      </mesh>
      {[-0.09, 0.09].map((x) => (
        <mesh key={`leg-${x}`} position={[x, 0.3, 0]}>
          <boxGeometry args={[0.1, 0.58, 0.14]} />
          <meshStandardMaterial color="#273433" roughness={0.85} />
        </mesh>
      ))}
      {[-0.22, 0.22].map((x) => (
        <mesh
          key={`arm-${x}`}
          position={[x, 0.95, 0]}
          rotation-z={x > 0 ? -0.16 : 0.16}
        >
          <capsuleGeometry args={[0.05, 0.4, 4, 6]} />
          <meshStandardMaterial color={color} roughness={0.72} />
        </mesh>
      ))}
      <mesh position-y={1.57}>
        <sphereGeometry args={[0.18, 12, 10]} />
        <meshStandardMaterial color={skin} roughness={0.8} />
      </mesh>
      <mesh position-y={1.66} scale={[1, 0.55, 1]}>
        <sphereGeometry args={[0.19, 12, 10]} />
        <meshStandardMaterial color={hair} roughness={0.85} />
      </mesh>
    </group>
  )
}
