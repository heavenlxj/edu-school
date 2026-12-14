import { RoundedBox } from '@react-three/drei'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { Color, DoubleSide, InstancedMesh, Object3D } from 'three'
import {
  glassMaterial,
  goldMaterial,
  pearlMaterial,
} from '@/three/materials'
import { InteriorPerson } from '@/three/People'
import InteriorShell from './InteriorShell'

const BOOK_COLORS = ['#b45f4d', '#d9a441', '#4f7f6b', '#3d5f8a', '#8a5a8f', '#c47b4f']
const SHELF_LAYERS = [0.55, 1.55, 2.55]

function bookColor(index: number) {
  return new Color(BOOK_COLORS[index % BOOK_COLORS.length])
}

export function LibraryInterior() {
  const booksRef = useRef<InstancedMesh>(null)

  const books = useMemo(() => {
    const items: Array<{ position: [number, number, number]; rotation: number; color: Color }> = []
    const shelves = [
      { radius: 8.4, count: 54 },
      { radius: 7.4, count: 46 },
      { radius: 11.2, count: 40 },
    ]
    shelves.forEach((shelf, shelfIndex) => {
      SHELF_LAYERS.forEach((height, layerIndex) => {
        for (let index = 0; index < shelf.count; index += 1) {
          const ratio = index / (shelf.count - 1)
          const angle = Math.PI * (0.52 + ratio * 0.96)
          const jitter = ((index * 37 + layerIndex * 13) % 7) / 100
          items.push({
            position: [
              Math.cos(angle) * (shelf.radius - jitter * 0.3),
              height + (index % 3) * 0.03,
              Math.sin(angle) * (shelf.radius - jitter * 0.3),
            ],
            rotation: -angle + Math.PI / 2,
            color: bookColor(index + shelfIndex * 3 + layerIndex),
          })
        }
      })
    })
    return items
  }, [])

  useLayoutEffect(() => {
    if (!booksRef.current) return
    const dummy = new Object3D()
    books.forEach((book, index) => {
      dummy.position.set(...book.position)
      dummy.rotation.set(0, book.rotation, 0)
      const heightScale = 0.82 + ((index * 17) % 30) / 100
      dummy.scale.set(1, heightScale, 1)
      dummy.updateMatrix()
      booksRef.current?.setMatrixAt(index, dummy.matrix)
      booksRef.current?.setColorAt(index, book.color)
    })
    booksRef.current.instanceMatrix.needsUpdate = true
    if (booksRef.current.instanceColor) {
      booksRef.current.instanceColor.needsUpdate = true
    }
  }, [books])

  return (
    <InteriorShell radius={13} height={13} levels={[4.5, 8.5]} oculus={10.4} accent="#f5c97b">
      <group>
      {[
        { radius: 8.9, height: 4.2, y: 2.1 },
        { radius: 7.9, height: 3.4, y: 1.7 },
        { radius: 11.7, height: 4.2, y: 2.1 },
      ].map((shelf, index) => (
        <mesh key={`shelf-${index}`} position-y={shelf.y}>
          <cylinderGeometry
            args={[shelf.radius, shelf.radius, shelf.height, 64, 1, true, Math.PI * 0.48, Math.PI * 1.04]}
          />
          <meshStandardMaterial color="#5b4634" roughness={0.88} side={DoubleSide} />
        </mesh>
      ))}

      {[
        { radius: 8.4, layers: SHELF_LAYERS },
        { radius: 7.4, layers: SHELF_LAYERS },
      ].flatMap((shelf) =>
        shelf.layers.map((height) => (
          <mesh
            key={`board-${shelf.radius}-${height}`}
            rotation-x={-Math.PI / 2}
            position-y={height - 0.26}
          >
            <ringGeometry
              args={[
                shelf.radius - 0.3,
                shelf.radius + 0.28,
                64,
                1,
                Math.PI * 0.5,
                Math.PI * 1.0,
              ]}
            />
            <meshStandardMaterial color="#6b5138" roughness={0.86} side={DoubleSide} />
          </mesh>
        )),
      )}

      <instancedMesh
        ref={booksRef}
        args={[undefined, undefined, books.length]}
        frustumCulled={false}
      >
        <boxGeometry args={[0.13, 0.46, 0.32]} />
        <meshStandardMaterial color="#ffffff" roughness={0.85} />
      </instancedMesh>

      <mesh position-y={4.2}>
        <cylinderGeometry args={[0.24, 0.32, 8.2, 16]} />
        <meshBasicMaterial color="#c9fff6" transparent opacity={0.28} />
      </mesh>
      <mesh position-y={4.2}>
        <cylinderGeometry args={[0.08, 0.08, 8.2, 8]} />
        <meshBasicMaterial color="#eafffb" transparent opacity={0.8} />
      </mesh>

      {[
        { angle: 0.5, height: 3.4, radius: 3.4 },
        { angle: 2.7, height: 4.4, radius: 3.6 },
        { angle: 4.6, height: 5.2, radius: 3.2 },
      ].map((pod) => (
        <group
          key={`pod-${pod.angle}`}
          position={[Math.cos(pod.angle) * pod.radius, pod.height, Math.sin(pod.angle) * pod.radius]}
        >
          <mesh>
            <sphereGeometry args={[1.15, 24, 18]} />
            <primitive object={glassMaterial} attach="material" />
          </mesh>
          <mesh rotation-x={-Math.PI / 2} position-y={-0.9}>
            <torusGeometry args={[0.95, 0.05, 6, 48]} />
            <primitive object={goldMaterial} attach="material" />
          </mesh>
          <mesh position-y={-0.7}>
            <cylinderGeometry args={[0.55, 0.65, 0.35, 20]} />
            <primitive object={pearlMaterial} attach="material" />
          </mesh>
        </group>
      ))}

      {[-2.4, 2.4].map((x) => (
        <group key={`table-${x}`} position={[x, 0, 3.0]}>
          <RoundedBox args={[3.1, 0.12, 1.1]} radius={0.04} smoothness={2} castShadow>
            <meshStandardMaterial color="#8a6a4d" roughness={0.82} />
          </RoundedBox>
          {[-1.2, 1.2].map((legX) => (
            <mesh key={legX} position={[legX, -0.35, 0]}>
              <boxGeometry args={[0.08, 0.7, 0.85]} />
              <primitive object={pearlMaterial} attach="material" />
            </mesh>
          ))}
        </group>
      ))}

      <InteriorPerson position={[1.2, 0.05, 3.2]} rotation={0.2} color="#f4f1e8" />
      <InteriorPerson position={[-3.4, 0.05, 2.9]} rotation={-0.2} color="#5eead4" />
      <InteriorPerson position={[6.4, 0.05, -1.9]} rotation={-1.4} color="#f5c97b" />

      <pointLight position={[0, 4.4, 2]} intensity={10} distance={14} decay={2} color="#f5e2b8" />
      </group>
    </InteriorShell>
  )
}
