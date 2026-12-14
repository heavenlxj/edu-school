import type { ReactNode } from 'react'
import { useFullscreen } from '@/hooks/useFullscreen'
import { useCampusStore } from '@/store/useCampusStore'

function ControlButton({
  label,
  active,
  onClick,
  children,
}: {
  label: string
  active?: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`pointer-events-auto grid h-10 w-10 place-items-center rounded-full border backdrop-blur-md transition-colors ${
        active
          ? 'border-cyan/60 bg-cyan/15 text-cyan'
          : 'border-pearl/15 bg-ink/45 text-pearl/65 hover:border-pearl/35 hover:text-pearl'
      }`}
    >
      {children}
    </button>
  )
}

export default function Controls() {
  const resetView = useCampusStore((state) => state.resetView)
  const autoRotate = useCampusStore((state) => state.autoRotate)
  const setAutoRotate = useCampusStore((state) => state.setAutoRotate)
  const { isFullscreen, toggle } = useFullscreen()

  return (
    <div
      className="absolute bottom-4 right-3 flex gap-2 md:bottom-5 md:right-5"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <ControlButton label="复位视角" onClick={resetView}>
        <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden>
          <path
            d="M2.5 6.5A6 6 0 1 1 2 9M2.5 2v4.5H7"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </ControlButton>
      <ControlButton
        label={autoRotate ? '停止自动旋转' : '自动旋转'}
        active={autoRotate}
        onClick={() => setAutoRotate(!autoRotate)}
      >
        <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden>
          <path
            d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9M13.5 1.8v3.3h-3.3"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </ControlButton>
      <ControlButton label={isFullscreen ? '退出全屏' : '全屏'} onClick={toggle}>
        {isFullscreen ? (
          <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden>
            <path
              d="M6 2v4H2M10 2v4h4M6 14v-4H2M10 14v-4h4"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ) : (
          <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden>
            <path
              d="M2 6V2h4M14 6V2h-4M2 10v4h4M14 10v4h-4"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </ControlButton>
    </div>
  )
}
