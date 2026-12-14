import { renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { useCampusStore } from '@/store/useCampusStore'
import { useKeyboard } from './useKeyboard'

function press(key: string) {
  window.dispatchEvent(new KeyboardEvent('keydown', { key }))
}

describe('useKeyboard', () => {
  beforeEach(() => {
    useCampusStore.setState(useCampusStore.getInitialState(), true)
  })

  it('resets the campus view with R', () => {
    useCampusStore.getState().finishLoading()
    const before = useCampusStore.getState().resetNonce

    renderHook(() => useKeyboard())
    press('r')

    expect(useCampusStore.getState().resetNonce).toBe(before + 1)
  })

  it('returns the interior to its first preset instead of breaking the camera', () => {
    useCampusStore.getState().finishLoading()
    useCampusStore.getState().beginEnter('life-core')
    useCampusStore.getState().completeEnter()
    useCampusStore.getState().setInteriorPreset(2)
    const before = useCampusStore.getState().resetNonce

    renderHook(() => useKeyboard())
    press('r')

    expect(useCampusStore.getState().interiorPreset).toBe(0)
    expect(useCampusStore.getState().resetNonce).toBe(before)
  })
})
