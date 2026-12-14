import { beforeEach, describe, expect, it } from 'vitest'
import { pickQuality, useCampusStore } from './useCampusStore'

describe('useCampusStore', () => {
  beforeEach(() => {
    useCampusStore.setState(useCampusStore.getInitialState(), true)
  })

  it('starts in loading and enters campus when loading finishes', () => {
    expect(useCampusStore.getState().mode).toBe('loading')

    useCampusStore.getState().finishLoading()

    expect(useCampusStore.getState().mode).toBe('campus')
  })

  it('selects and clears a building only in campus mode', () => {
    useCampusStore.getState().finishLoading()
    useCampusStore.getState().select('library')

    expect(useCampusStore.getState().selectedId).toBe('library')

    useCampusStore.getState().select(null)
    expect(useCampusStore.getState().selectedId).toBeNull()

    useCampusStore.getState().finishLoading() // no-op once in campus
    useCampusStore.getState().beginEnter('library')
    useCampusStore.getState().select('library')
    expect(useCampusStore.getState().selectedId).toBe('library')
  })

  it('walks the enter transition lifecycle', () => {
    useCampusStore.getState().finishLoading()
    useCampusStore.getState().beginEnter('innovation-center')

    const entering = useCampusStore.getState()
    expect(entering.mode).toBe('transition')
    expect(entering.transitionDirection).toBe('enter')
    expect(entering.activeInterior).toBe('innovation-center')
    expect(entering.selectedId).toBe('innovation-center')

    useCampusStore.getState().completeEnter()

    expect(useCampusStore.getState().mode).toBe('interior')
    expect(useCampusStore.getState().transitionDirection).toBeNull()
  })

  it('walks the exit transition lifecycle and clears the selection', () => {
    useCampusStore.getState().finishLoading()
    useCampusStore.getState().beginEnter('sports-center')
    useCampusStore.getState().completeEnter()
    useCampusStore.getState().beginExit()

    expect(useCampusStore.getState().mode).toBe('transition')
    expect(useCampusStore.getState().transitionDirection).toBe('exit')
    expect(useCampusStore.getState().activeInterior).toBe('sports-center')

    useCampusStore.getState().completeExit()

    const campus = useCampusStore.getState()
    expect(campus.mode).toBe('campus')
    expect(campus.activeInterior).toBeNull()
    expect(campus.selectedId).toBeNull()
    expect(campus.transitionDirection).toBeNull()
  })

  it('ignores enter requests outside campus mode', () => {
    useCampusStore.getState().beginEnter('library')

    expect(useCampusStore.getState().mode).toBe('loading')
    expect(useCampusStore.getState().activeInterior).toBeNull()
  })

  it('ignores completion callbacks that do not match the active direction', () => {
    useCampusStore.getState().finishLoading()
    useCampusStore.getState().completeEnter()
    useCampusStore.getState().completeExit()

    expect(useCampusStore.getState().mode).toBe('campus')
  })

  it('resets the view and interior preset', () => {
    useCampusStore.getState().finishLoading()
    useCampusStore.getState().select('library')
    useCampusStore.getState().setInteriorPreset(2)

    useCampusStore.getState().resetView()

    const state = useCampusStore.getState()
    expect(state.selectedId).toBeNull()
    expect(state.interiorPreset).toBe(0)
    expect(state.resetNonce).toBe(1)
  })

  it('toggles auto rotate and quality', () => {
    useCampusStore.getState().setAutoRotate(true)
    useCampusStore.getState().setQuality('low')

    expect(useCampusStore.getState().autoRotate).toBe(true)
    expect(useCampusStore.getState().quality).toBe('low')
  })
})

describe('pickQuality', () => {
  it('drops quality when reduced motion is requested', () => {
    expect(pickQuality({ reducedMotion: true, cores: 16, dpr: 1 })).toBe('low')
  })

  it('keeps high quality on a capable machine', () => {
    expect(pickQuality({ reducedMotion: false, cores: 16, dpr: 1 })).toBe('high')
  })

  it('drops quality on low core counts or very high dpr', () => {
    expect(pickQuality({ reducedMotion: false, cores: 2, dpr: 1 })).toBe('low')
    expect(pickQuality({ reducedMotion: false, cores: 16, dpr: 3 })).toBe('low')
  })

  it('keeps high quality on a retina four-core machine', () => {
    expect(pickQuality({ reducedMotion: false, cores: 4, dpr: 2 })).toBe('high')
  })
})
