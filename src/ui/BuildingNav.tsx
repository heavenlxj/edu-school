import { BUILDINGS } from '@/data/campus'
import { useCampusStore } from '@/store/useCampusStore'

export default function BuildingNav() {
  const selectedId = useCampusStore((state) => state.selectedId)
  const hoveredId = useCampusStore((state) => state.hoveredId)
  const select = useCampusStore((state) => state.select)
  const setHovered = useCampusStore((state) => state.setHovered)

  return (
    <>
      <nav className="absolute left-5 top-1/2 hidden -translate-y-1/2 flex-col gap-0.5 md:flex">
        <p className="mb-3 ml-4 font-mono text-[8px] tracking-[0.35em] text-pearl/35">
          EXPLORE / 探索
        </p>
        {BUILDINGS.map((building) => {
          const active = selectedId === building.id || hoveredId === building.id
          return (
            <button
              key={building.id}
              type="button"
              aria-label={`前往${building.nameZh}`}
              onMouseEnter={() => setHovered(building.id)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => select(building.id)}
              className="group pointer-events-auto relative flex w-[240px] items-center gap-3 rounded-r-md py-2.5 pl-4 pr-3 text-left transition-colors hover:bg-pearl/5"
            >
              <span
                className="absolute left-0 top-1/2 h-0 w-px -translate-y-1/2 transition-all duration-300 group-hover:h-7"
                style={{ backgroundColor: building.accent, height: active ? 28 : undefined }}
              />
              <span
                className="font-mono text-[9px] tracking-[0.2em] transition-colors"
                style={{ color: active ? building.accent : 'rgba(244,241,232,0.35)' }}
              >
                {building.index}
              </span>
              <span className="flex flex-col">
                <span
                  className={`whitespace-nowrap font-display text-[10px] tracking-[0.16em] transition-colors ${
                    active ? 'text-pearl' : 'text-pearl/60'
                  }`}
                >
                  {building.nameEn}
                </span>
                <span className="text-[9px] tracking-[0.14em] text-pearl/35">
                  {building.nameZh}
                </span>
              </span>
              {selectedId === building.id && (
                <span
                  className="ml-auto h-1 w-1 rounded-full"
                  style={{ backgroundColor: building.accent }}
                />
              )}
            </button>
          )
        })}
      </nav>

      <nav className="pointer-events-auto absolute bottom-20 left-3 right-3 flex gap-2 overflow-x-auto pb-1 md:hidden">
        {BUILDINGS.map((building) => {
          const active = selectedId === building.id
          return (
            <button
              key={building.id}
              type="button"
              aria-label={`前往${building.nameZh}`}
              onClick={() => select(building.id)}
              className={`shrink-0 rounded-full border px-3 py-2 font-mono text-[9px] tracking-[0.12em] backdrop-blur-md transition-colors ${
                active
                  ? 'border-cyan/60 bg-ink/70 text-cyan'
                  : 'border-pearl/15 bg-ink/40 text-pearl/60'
              }`}
            >
              {building.index} {building.nameZh}
            </button>
          )
        })}
      </nav>
    </>
  )
}
