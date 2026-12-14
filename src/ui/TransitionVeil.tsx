import gsap from 'gsap'
import { useEffect, useRef } from 'react'
import { useCampusStore } from '@/store/useCampusStore'

export default function TransitionVeil() {
  const mode = useCampusStore((state) => state.mode)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (mode === 'transition') {
      gsap.to(element, {
        opacity: 1,
        duration: reduced ? 0.08 : 0.3,
        ease: 'power2.out',
        overwrite: true,
      })
    } else if (mode === 'interior' || mode === 'campus') {
      gsap.to(element, {
        opacity: 0,
        duration: reduced ? 0.12 : 0.65,
        delay: 0.05,
        ease: 'power2.inOut',
        overwrite: true,
      })
    }
  }, [mode])

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-30 opacity-0"
      style={{
        background:
          'radial-gradient(circle at 50% 55%, #f8fffb 0%, #bff7ec 35%, rgba(7,27,28,0) 78%)',
      }}
    />
  )
}
