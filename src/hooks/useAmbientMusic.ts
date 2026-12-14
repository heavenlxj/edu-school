import { useCallback, useEffect, useRef, useState } from 'react'
import { assetUrl } from '@/data/assets'

const TRACK = assetUrl('/audio/campus-theme.mp3')
const STORAGE_KEY = 'future-campus-music-enabled'

export function useAmbientMusic() {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const fadeTimer = useRef<number | null>(null)
  const started = useRef(false)
  const enabledRef = useRef(true)
  const [enabled, setEnabled] = useState(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEY) !== 'off'
    } catch {
      return true
    }
  })
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    enabledRef.current = enabled
  }, [enabled])

  const fadeTo = useCallback((target: number, duration: number) => {
    const audio = audioRef.current
    if (!audio) return
    if (fadeTimer.current) window.clearInterval(fadeTimer.current)
    const startVolume = audio.volume
    const steps = Math.max(1, Math.round(duration / 50))
    let step = 0
    fadeTimer.current = window.setInterval(() => {
      step += 1
      const ratio = Math.min(1, step / steps)
      audio.volume = Math.min(1, Math.max(0, startVolume + (target - startVolume) * ratio))
      if (ratio >= 1 && fadeTimer.current) {
        window.clearInterval(fadeTimer.current)
        fadeTimer.current = null
      }
    }, 50)
  }, [])

  const start = useCallback(async () => {
    const audio = audioRef.current
    if (!audio) return
    try {
      audio.volume = 0
      await audio.play()
      setPlaying(true)
      fadeTo(0.32, 2400)
    } catch {
      setPlaying(false)
    }
  }, [fadeTo])

  useEffect(() => {
    const audio = new Audio(TRACK)
    audio.loop = true
    audio.preload = 'none'
    audio.volume = 0
    audioRef.current = audio

    const onFirstGesture = (event: Event) => {
      const target = event.target as HTMLElement | null
      if (target?.closest('[data-music-toggle]')) return
      if (enabledRef.current && !started.current) {
        started.current = true
        void start()
      }
    }

    window.addEventListener('pointerdown', onFirstGesture, { once: true })
    window.addEventListener('keydown', onFirstGesture, { once: true })

    return () => {
      window.removeEventListener('pointerdown', onFirstGesture)
      window.removeEventListener('keydown', onFirstGesture)
      if (fadeTimer.current) window.clearInterval(fadeTimer.current)
      audio.pause()
      audio.src = ''
      audioRef.current = null
    }
  }, [start])

  const toggle = useCallback(() => {
    if (!enabled) {
      setEnabled(true)
      try {
        window.localStorage.setItem(STORAGE_KEY, 'on')
      } catch {
        // localStorage may be unavailable in private contexts.
      }
      started.current = true
      void start()
      return
    }

    if (playing) {
      setEnabled(false)
      try {
        window.localStorage.setItem(STORAGE_KEY, 'off')
      } catch {
        // localStorage may be unavailable in private contexts.
      }
      const audio = audioRef.current
      if (audio) {
        fadeTo(0, 450)
        window.setTimeout(() => audio.pause(), 500)
      }
      setPlaying(false)
      return
    }

    started.current = true
    void start()
  }, [enabled, fadeTo, playing, start])

  return { enabled, playing, toggle }
}
