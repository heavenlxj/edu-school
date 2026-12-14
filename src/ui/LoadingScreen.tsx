import { useEffect, useRef, useState } from 'react'
import { assetUrl } from '@/data/assets'
import { useCampusStore } from '@/store/useCampusStore'

export default function LoadingScreen() {
  const mode = useCampusStore((state) => state.mode)
  const progress = useCampusStore((state) => state.progress)
  const setProgress = useCampusStore((state) => state.setProgress)
  const [hidden, setHidden] = useState(false)
  const finished = useRef(false)

  useEffect(() => {
    const start = performance.now()
    let frame = 0

    const tick = (now: number) => {
      const elapsed = now - start
      const value = Math.min(90, (elapsed / 1600) * 90)
      setProgress(value)
      if (elapsed < 1600) {
        frame = requestAnimationFrame(tick)
      } else if (!finished.current) {
        finished.current = true
        setProgress(100)
        window.setTimeout(() => useCampusStore.getState().finishLoading(), 320)
      }
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [setProgress])

  useEffect(() => {
    if (mode === 'loading') return
    const timeout = window.setTimeout(() => setHidden(true), 950)
    return () => window.clearTimeout(timeout)
  }, [mode])

  if (hidden) return null

  return (
    <div
      className={`fixed inset-0 z-40 overflow-hidden bg-ink transition-opacity duration-700 ${
        mode === 'loading' ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
    >
      <div
        className="absolute inset-0 bg-cover bg-center opacity-80"
        style={{ backgroundImage: `url(${assetUrl('/images/hero.webp')})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-ink/70 via-ink/20 to-ink" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(94,234,212,0.16),transparent_45%)]" />

      <div className="noise relative flex h-full flex-col justify-between p-6 md:p-10">
        <div className="flex items-start justify-between">
          <p className="font-mono text-[9px] tracking-[0.35em] text-pearl/50">
            AN IMMERSIVE 3D CAMPUS EXPERIENCE
          </p>
          <p className="hidden font-mono text-[9px] tracking-[0.35em] text-gold/70 md:block">
            EST. 2040 / SOLARPUNK ECO CITY
          </p>
        </div>

        <div className="max-w-5xl">
          <p className="mb-4 font-mono text-[10px] tracking-[0.45em] text-cyan">
            FUTURE CAMPUS / 未来校园
          </p>
          <h1 className="font-display text-[clamp(3.2rem,10vw,9.5rem)] leading-[0.82] tracking-[-0.04em] text-pearl">
            FUTURE
            <br />
            <span className="text-gold">CAMPUS</span>
            <span className="ml-3 align-top font-mono text-[clamp(0.8rem,1.4vw,1.2rem)] tracking-[0.2em] text-pearl/40">
              2040
            </span>
          </h1>
          <p className="mt-6 max-w-md text-sm leading-relaxed tracking-[0.08em] text-pearl/60">
            未来校园 · 超现实科幻生态城
            <br />
            一座会呼吸的垂直生态岛，等待被探索。
          </p>
        </div>

        <div className="flex items-end justify-between gap-6">
          <div className="w-full max-w-xl">
            <div className="mb-2 flex items-center justify-between font-mono text-[9px] tracking-[0.3em] text-pearl/45">
              <span>INITIALIZING ENVIRONMENT</span>
              <span>{Math.round(progress).toString().padStart(3, '0')}%</span>
            </div>
            <div className="h-px w-full bg-pearl/15">
              <div
                className="h-px bg-gradient-to-r from-cyan to-gold transition-[width] duration-150 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
          <p className="hidden max-w-[16rem] text-right font-mono text-[9px] leading-relaxed tracking-[0.2em] text-pearl/35 md:block">
            FIVE LANDMARKS
            <br />
            ONE LIVING CAMPUS
          </p>
        </div>
      </div>
    </div>
  )
}
