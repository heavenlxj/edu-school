import { OrbitControls } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import gsap from 'gsap'
import { useEffect, useRef } from 'react'
import {
  Raycaster,
  Vector2,
  type Mesh,
  type MeshStandardMaterial,
  type PerspectiveCamera,
} from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import {
  DEFAULT_CAMERA,
  getBuilding,
  interiorWorldPose,
  type CameraPose,
} from '@/data/campus'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { useCampusStore } from '@/store/useCampusStore'
import {
  CAMPUS_MAX_POLAR_ANGLE,
  INTERIOR_MAX_DISTANCE,
  INTERIOR_MAX_POLAR_ANGLE,
  INTERIOR_MIN_DISTANCE,
  cameraMaxPolarAngle,
} from './cameraLimits'

const CAMPUS_FLY = 1.1
const ENTER_FLY = 0.8
const EXIT_FLY = 0.45

export default function CameraRig() {
  const camera = useThree((state) => state.camera)
  const scene = useThree((state) => state.scene)
  const portrait = useThree((state) => state.size.width < state.size.height)
  const mode = useCampusStore((state) => state.mode)
  const selectedId = useCampusStore((state) => state.selectedId)
  const direction = useCampusStore((state) => state.transitionDirection)
  const resetNonce = useCampusStore((state) => state.resetNonce)
  const interiorPreset = useCampusStore((state) => state.interiorPreset)
  const autoRotate = useCampusStore((state) => state.autoRotate)
  const reducedMotion = useReducedMotion()
  const flyScale = reducedMotion ? 0.12 : 1

  if (import.meta.env.DEV) {
    ;(window as unknown as { __scene?: typeof scene }).__scene = scene
    ;(window as unknown as { __raycast?: (x: number, y: number) => unknown }).__raycast = (
      x: number,
      y: number,
    ) => {
      const raycaster = new Raycaster()
      raycaster.setFromCamera(new Vector2(x, y), camera)
      return raycaster
        .intersectObjects(scene.children, true)
        .slice(0, 8)
        .map((hit) => {
          const object = hit.object as Mesh
          const material = Array.isArray(object.material) ? object.material[0] : object.material
          const color = (material as MeshStandardMaterial | undefined)?.color?.getHexString?.()
          return {
            geo: object.geometry?.type,
            mat: material?.type,
            color,
            y: Math.round(hit.point.y),
            z: Math.round(hit.point.z),
            distance: Math.round(hit.distance),
          }
        })
    }
  }

  const controlsRef = useRef<OrbitControlsImpl>(null)
  const tweensRef = useRef<gsap.core.Tween[]>([])
  const previousMode = useRef(mode)
  const justReturned = useRef(false)

  const killTweens = () => {
    tweensRef.current.forEach((tween) => tween.kill())
    tweensRef.current = []
  }

  const setPose = (pose: CameraPose) => {
    camera.position.set(...pose.position)
    if (controlsRef.current) {
      controlsRef.current.target.set(...pose.target)
      controlsRef.current.update()
    }
  }

  const fitPose = (pose: CameraPose, interior = false): CameraPose => {
    if (!portrait) return pose
    const scale = interior ? 1.8 : 1.6
    const [tx, ty, tz] = pose.target
    return {
      position: [
        tx + (pose.position[0] - tx) * scale,
        ty + (pose.position[1] - ty) * scale,
        tz + (pose.position[2] - tz) * scale,
      ],
      target: pose.target,
    }
  }

  const tweenPose = (pose: CameraPose, duration: number, onComplete?: () => void) => {
    const controls = controlsRef.current
    if (!controls) return
    killTweens()
    if (duration <= 0) {
      setPose(pose)
      onComplete?.()
      return
    }
    const positionTween = gsap.to(camera.position, {
      x: pose.position[0],
      y: pose.position[1],
      z: pose.position[2],
      duration,
      ease: 'power3.inOut',
      overwrite: 'auto',
    })
    const targetTween = gsap.to(controls.target, {
      x: pose.target[0],
      y: pose.target[1],
      z: pose.target[2],
      duration,
      ease: 'power3.inOut',
      overwrite: 'auto',
      onUpdate: () => controls.update(),
      onComplete,
    })
    tweensRef.current = [positionTween, targetTween]
  }

  useEffect(() => {
    const controls = controlsRef.current
    if (!controls) return
    const previous = previousMode.current
    previousMode.current = mode
    const state = useCampusStore.getState()
    let timeout: number | undefined

    if (mode === 'transition' && direction === 'enter' && state.activeInterior) {
      controls.enabled = false
      const def = getBuilding(state.activeInterior)
      tweenPose(fitPose(def.camera), ENTER_FLY * flyScale, () => useCampusStore.getState().completeEnter())
    } else if (mode === 'interior' && state.activeInterior) {
      killTweens()
      controls.enabled = true
      const pose = interiorWorldPose(getBuilding(state.activeInterior), state.interiorPreset)
      setPose(fitPose(pose, true))
      controls.minDistance = INTERIOR_MIN_DISTANCE
      controls.maxDistance = INTERIOR_MAX_DISTANCE
      controls.maxPolarAngle = INTERIOR_MAX_POLAR_ANGLE
      controls.update()
    } else if (mode === 'transition' && direction === 'exit') {
      controls.enabled = false
      timeout = window.setTimeout(
        () => useCampusStore.getState().completeExit(),
        EXIT_FLY * 1000 * flyScale,
      )
    } else if (mode === 'campus') {
      controls.enabled = true
      controls.minDistance = 12
      controls.maxDistance = portrait ? 240 : 90
      controls.maxPolarAngle = CAMPUS_MAX_POLAR_ANGLE
      if (previous === 'transition' || previous === 'interior') {
        killTweens()
        setPose(fitPose(DEFAULT_CAMERA))
        justReturned.current = true
      } else if (previous === 'loading') {
        setPose(fitPose(DEFAULT_CAMERA))
      }
    }

    return () => {
      if (timeout) window.clearTimeout(timeout)
    }
  }, [mode, direction, camera])

  useEffect(() => {
    if (mode !== 'transition') return
    const fallback = window.setTimeout(() => {
      const state = useCampusStore.getState()
      if (state.mode !== 'transition') return
      if (state.transitionDirection === 'enter') state.completeEnter()
      else if (state.transitionDirection === 'exit') state.completeExit()
    }, 2000)
    return () => window.clearTimeout(fallback)
  }, [mode])

  useEffect(() => {
    if (mode !== 'campus') return
    if (justReturned.current) {
      justReturned.current = false
      return
    }
    if (selectedId) {
      tweenPose(fitPose(getBuilding(selectedId).camera), CAMPUS_FLY * flyScale)
    } else {
      tweenPose(fitPose(DEFAULT_CAMERA), CAMPUS_FLY * flyScale)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId])

  useEffect(() => {
    if (resetNonce === 0) return
    if (useCampusStore.getState().mode !== 'campus') return
    tweenPose(fitPose(DEFAULT_CAMERA), 0.9 * flyScale)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetNonce])

  useEffect(() => {
    if (mode !== 'interior') return
    const state = useCampusStore.getState()
    if (!state.activeInterior) return
    tweenPose(
      fitPose(interiorWorldPose(getBuilding(state.activeInterior), interiorPreset), true),
      0.7 * flyScale,
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [interiorPreset])

  useEffect(() => {
    const perspective = camera as PerspectiveCamera
    const nextFov = mode === 'interior' ? (portrait ? 62 : 50) : portrait ? 56 : 42
    perspective.fov = nextFov
    perspective.updateProjectionMatrix()
  }, [mode, portrait, camera])

  useEffect(() => {
    const state = useCampusStore.getState()
    if (state.mode === 'campus') {
      if (controlsRef.current) {
        controlsRef.current.maxDistance = portrait ? 240 : 90
      }
      const pose = state.selectedId
        ? getBuilding(state.selectedId).camera
        : DEFAULT_CAMERA
      tweenPose(fitPose(pose), 0.4)
    } else if (state.mode === 'interior' && state.activeInterior) {
      tweenPose(
        fitPose(
          interiorWorldPose(getBuilding(state.activeInterior), state.interiorPreset),
          true,
        ),
        0.4,
      )
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [portrait])

  useEffect(() => {
    return () => killTweens()
  }, [])

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.06}
      enablePan
      minDistance={mode === 'interior' ? INTERIOR_MIN_DISTANCE : 12}
      maxDistance={mode === 'interior' ? INTERIOR_MAX_DISTANCE : portrait ? 240 : 90}
      minPolarAngle={0.15}
      maxPolarAngle={cameraMaxPolarAngle(mode)}
      autoRotate={autoRotate && mode === 'campus'}
      autoRotateSpeed={0.35}
    />
  )
}
