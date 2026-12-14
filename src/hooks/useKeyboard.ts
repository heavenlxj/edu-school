import { useEffect } from 'react'
import { BUILDINGS } from '@/data/campus'
import { useCampusStore } from '@/store/useCampusStore'

export function useKeyboard() {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return
      }

      const state = useCampusStore.getState()

      if (event.key >= '1' && event.key <= '5') {
        const building = BUILDINGS[Number(event.key) - 1]
        if (building) state.select(building.id)
        return
      }

      if (event.key === 'Escape') {
        if (state.mode === 'interior') state.beginExit()
        else state.select(null)
        return
      }

      if (event.key.toLowerCase() === 'r') {
        if (state.mode === 'interior') state.setInteriorPreset(0)
        else state.resetView()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])
}
