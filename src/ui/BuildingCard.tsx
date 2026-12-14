import { getBuilding } from '@/data/campus'
import { useCampusStore } from '@/store/useCampusStore'

export default function BuildingCard() {
  const selectedId = useCampusStore((state) => state.selectedId)
  const mode = useCampusStore((state) => state.mode)
  const select = useCampusStore((state) => state.select)
  const beginEnter = useCampusStore((state) => state.beginEnter)

  if (!selectedId || mode !== 'campus') return null

  const building = getBuilding(selectedId)

  return (
    <aside
      className="card-in pointer-events-auto fixed inset-x-0 bottom-0 z-30 max-h-[62dvh] overflow-y-auto rounded-t-2xl border-t border-pearl/15 bg-ink/80 backdrop-blur-xl md:inset-x-auto md:bottom-auto md:right-5 md:top-1/2 md:max-h-[calc(100dvh-6rem)] md:w-[370px] md:-translate-y-1/2 md:rounded-2xl md:border"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <button
        type="button"
        aria-label="关闭建筑介绍"
        onClick={() => select(null)}
        className="absolute right-3 top-3 z-10 grid h-8 w-8 place-items-center rounded-full border border-pearl/20 bg-ink/60 text-pearl/70 transition-colors hover:border-cyan/50 hover:text-cyan"
      >
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
          <path d="M1 1l10 10M11 1L1 11" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      </button>

      <div className="relative aspect-[16/9] w-full overflow-hidden md:aspect-[16/10] md:rounded-t-2xl">
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(135deg, ${building.accent}33, #071b1c 70%)`,
          }}
        />
        <img
          src={building.image}
          alt={`${building.nameZh}概念图`}
          className="absolute inset-0 h-full w-full object-cover"
          loading="eager"
          onError={(event) => {
            event.currentTarget.style.display = 'none'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/95 via-ink/10 to-transparent" />
        <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
          <div>
            <p className="font-mono text-[8px] tracking-[0.32em] text-pearl/50">
              {building.index} / LANDMARK
            </p>
            <h2 className="mt-1 font-display text-xl leading-tight tracking-[0.04em] text-pearl">
              {building.nameEn}
            </h2>
            <p className="mt-0.5 text-[11px] tracking-[0.18em] text-pearl/60">
              {building.nameZh}
            </p>
          </div>
          <span
            className="mb-1 h-2 w-2 shrink-0 rounded-full"
            style={{ backgroundColor: building.accent }}
          />
        </div>
      </div>

      <div className="p-4 md:p-5">
        <p
          className="text-[13px] leading-relaxed tracking-[0.04em]"
          style={{ color: building.accent }}
        >
          {building.tagline}
        </p>
        <p className="mt-3 line-clamp-3 text-[12px] leading-relaxed text-pearl/60 md:line-clamp-none">
          {building.description}
        </p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {building.features.map((feature) => (
            <span
              key={feature}
              className="rounded-full border border-pearl/12 bg-pearl/5 px-2.5 py-1 font-mono text-[8px] tracking-[0.14em] text-pearl/55"
            >
              {feature}
            </span>
          ))}
        </div>

        <button
          type="button"
          onClick={() => beginEnter(building.id)}
          className="group mt-5 flex w-full items-center justify-between rounded-lg bg-gold px-4 py-3 text-left transition-transform hover:scale-[1.01]"
        >
          <span className="font-display text-[11px] font-medium tracking-[0.2em] text-ink">
            进入内部 / ENTER
          </span>
          <svg width="18" height="10" viewBox="0 0 18 10" fill="none" aria-hidden>
            <path
              d="M1 5h15M12 1l4 4-4 4"
              stroke="#071b1c"
              strokeWidth="1.2"
              className="transition-transform group-hover:translate-x-0.5"
            />
          </svg>
        </button>
      </div>
    </aside>
  )
}
