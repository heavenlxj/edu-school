import { useEffect, useState, type ReactNode } from 'react'
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'
import type { Group } from 'three'

interface OptionalGLBProps {
  url?: string
  children: ReactNode
}

let loadQueue: Promise<void> = Promise.resolve()
const modelCache = new Map<string, Promise<GLTF>>()

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const result = loadQueue.then(task, task)
  loadQueue = result.then(
    () => undefined,
    () => undefined,
  )
  return result
}

function loadModel(url: string): Promise<GLTF> {
  return new Promise((resolve, reject) => {
    const attempt = (remaining: number) => {
      new GLTFLoader().load(
        url,
        resolve,
        undefined,
        (error) => {
          if (remaining <= 0) {
            reject(error)
            return
          }
          window.setTimeout(() => attempt(remaining - 1), 650)
        },
      )
    }
    attempt(2)
  })
}

function getModel(url: string): Promise<GLTF> {
  if (!modelCache.has(url)) {
    modelCache.set(url, enqueue(() => loadModel(url)))
  }
  return modelCache.get(url)!
}

export function OptionalGLB({ url, children }: OptionalGLBProps) {
  const [scene, setScene] = useState<Group | null>(null)

  useEffect(() => {
    if (!url) {
      setScene(null)
      return
    }

    let cancelled = false
    getModel(url)
      .then((gltf) => {
        if (cancelled) return
        const clone = gltf.scene.clone(true)
        clone.traverse((object) => {
          object.castShadow = true
          object.receiveShadow = true
        })
        setScene(clone)
      })
      .catch(() => {
        if (!cancelled) setScene(null)
      })

    return () => {
      cancelled = true
    }
  }, [url])

  return scene ? <primitive object={scene} /> : <>{children}</>
}
