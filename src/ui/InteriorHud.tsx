import { getBuilding } from '@/data/campus'
import { useCampusStore } from '@/store/useCampusStore'

export default function InteriorHud() {
  const activeInterior = useCampusStore((state) => state.activeInterior)
  const mode = useCampusStore((state) => state.mode)
  const interiorPreset = useCampusStore((state) => state.interiorPreset)
  const beginExit = useCampusStore((state) => state.beginExit)
  const setInteriorPreset = useCampusStore((state) => state.setInteriorPreset)

  if (!activeInterior || mode === 'campus') return null

  const building = getBuilding(activeInterior)
  const busy = mode === 'transition'

  return (
    <>
      <div
        className="absolute left-4 top-4 md:left-6 md:top-6"
        style={{ paddingTop: 'env(safe-area-inset-top)' }}
      >
        <button
          type="button"
          aria-label="返回校园全景"
          onClick={beginExit}
          disabled={busy}
          className={`pointer-events-auto flex items-center gap-2 rounded-full border border-pearl/20 bg-ink/55 px-3.5 py-2 font-mono text-[9px] tracking-[0.22em] text-pearl/75 backdrop-blur-md transition-colors hover:border-cyan/50 hover:text-cyan ${
            busy ? 'opacity-40' : ''
          }`}
        >
          <svg width="14" height="10" viewBox="0 0 14 10" fill="none" aria-hidden>
            <path
              d="M13 5H1M5 1L1 5l4 4"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </svg>
          <span className="sm:hidden">返回</span>
          <span className="hidden sm:inline">返回校园 / BACK</span>
        </button>
      </div>

      <div className="absolute left-1/2 top-20 -translate-x-1/2 text-center md:top-6">
        <p className="font-mono text-[8px] tracking-[0.32em] text-pearl/35">
          INTERIOR / {building.index}
        </p>
        <p className="mt-1 font-display text-sm tracking-[0.16em] text-pearl md:text-base">
          {building.nameEn}
        </p>
        <p className="mt-0.5 text-[10px] tracking-[0.18em] text-pearl/45">{building.nameZh}</p>
      </div>

      <div
        className="absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-3 rounded-full border border-pearl/12 bg-ink/45 px-4 py-2.5 backdrop-blur-md"
        style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
      >
        {building.interior.presets.map((_, index) => (
          <button
            key={index}
            type="button"
            aria-label={`室内视角 ${index + 1}`}
            onClick={() => setInteriorPreset(index)}
            className="pointer-events-auto grid h-5 w-5 place-items-center"
          >
            <span
              className={`block h-1.5 w-1.5 rounded-full transition-all ${
                interiorPreset === index ? 'scale-125 bg-gold' : 'bg-pearl/30 hover:bg-pearl/60'
              }`}
            />
          </button>
        ))}
        <span className="ml-1 font-mono text-[8px] tracking-[0.2em] text-pearl/35">
          VIEWPOINT
        </span>
      </div>

      <div
        className="absolute bottom-5 left-5 hidden md:block"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <p className="font-mono text-[8px] tracking-[0.28em] text-pearl/30">
          DRAG TO LOOK · SCROLL TO ZOOM
        </p>
      </div>
    </>
  )
}
