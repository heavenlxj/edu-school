import { useEffect } from 'react'
import { pickQuality, useCampusStore } from '@/store/useCampusStore'

export function useQualityBootstrap() {
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const quality = pickQuality({
      reducedMotion,
      cores: navigator.hardwareConcurrency ?? 8,
      dpr: window.devicePixelRatio ?? 1,
    })
    const state = useCampusStore.getState()
    state.setQuality(quality)
    if (reducedMotion) state.setAutoRotate(false)
  }, [])
}
