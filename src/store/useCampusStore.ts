import { create } from 'zustand'
import { BUILDINGS, type BuildingId } from '@/data/campus'

export type Mode = 'loading' | 'campus' | 'transition' | 'interior'
export type Quality = 'high' | 'low'
export type TransitionDirection = 'enter' | 'exit' | null

export interface CampusState {
  mode: Mode
  selectedId: BuildingId | null
  hoveredId: BuildingId | null
  activeInterior: BuildingId | null
  transitionDirection: TransitionDirection
  autoRotate: boolean
  quality: Quality
  progress: number
  resetNonce: number
  interiorPreset: number
  finishLoading: () => void
  setProgress: (progress: number) => void
  setHovered: (id: BuildingId | null) => void
  select: (id: BuildingId | null) => void
  beginEnter: (id: BuildingId) => void
  completeEnter: () => void
  beginExit: () => void
  completeExit: () => void
  resetView: () => void
  setAutoRotate: (value: boolean) => void
  setQuality: (quality: Quality) => void
  setInteriorPreset: (index: number) => void
}

const initialState = {
  mode: 'loading' as Mode,
  selectedId: null,
  hoveredId: null,
  activeInterior: null,
  transitionDirection: null,
  autoRotate: false,
  quality: 'high' as Quality,
  progress: 0,
  resetNonce: 0,
  interiorPreset: 0,
}

export const useCampusStore = create<CampusState>()((set) => ({
  ...initialState,

  finishLoading: () => set((state) => (state.mode === 'loading' ? { mode: 'campus' } : {})),

  setProgress: (progress) =>
    set(() => ({ progress: Math.max(0, Math.min(100, progress)) })),

  setHovered: (hoveredId) => set(() => ({ hoveredId })),

  select: (selectedId) =>
    set((state) => (state.mode === 'campus' ? { selectedId } : {})),

  beginEnter: (id) =>
    set((state) =>
      state.mode === 'campus' && BUILDINGS.some((building) => building.id === id)
        ? {
            mode: 'transition',
            transitionDirection: 'enter',
            activeInterior: id,
            selectedId: id,
          }
        : {},
    ),

  completeEnter: () =>
    set((state) =>
      state.transitionDirection === 'enter'
        ? { mode: 'interior', transitionDirection: null }
        : {},
    ),

  beginExit: () =>
    set((state) =>
      state.mode === 'interior'
        ? { mode: 'transition', transitionDirection: 'exit' }
        : {},
    ),

  completeExit: () =>
    set((state) =>
      state.transitionDirection === 'exit'
        ? {
            mode: 'campus',
            transitionDirection: null,
            activeInterior: null,
            selectedId: null,
            interiorPreset: 0,
          }
        : {},
    ),

  resetView: () =>
    set((state) => ({
      resetNonce: state.resetNonce + 1,
      selectedId: null,
      interiorPreset: 0,
    })),

  setAutoRotate: (autoRotate) => set(() => ({ autoRotate })),

  setQuality: (quality) => set(() => ({ quality })),

  setInteriorPreset: (interiorPreset) => set(() => ({ interiorPreset })),
}))

export function pickQuality(input: {
  reducedMotion: boolean
  cores: number
  dpr: number
}): Quality {
  if (input.reducedMotion || input.cores <= 2 || input.dpr >= 3) {
    return 'low'
  }
  return 'high'
}
