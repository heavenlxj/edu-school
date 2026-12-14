import { useCampusStore } from '@/store/useCampusStore'
import Brand from './Brand'
import BuildingCard from './BuildingCard'
import BuildingNav from './BuildingNav'
import Controls from './Controls'
import InteriorHud from './InteriorHud'

export default function Hud() {
  const mode = useCampusStore((state) => state.mode)
  const interiorMode = mode === 'interior' || mode === 'transition'

  return (
    <div className="pointer-events-none fixed inset-0 z-20">
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(7,27,28,0.38),transparent_20%,transparent_80%,rgba(7,27,28,0.28))]" />

      {!interiorMode && (
        <>
          <div
            className="absolute left-4 top-4 md:left-6 md:top-6"
            style={{ paddingTop: 'env(safe-area-inset-top)' }}
          >
            <Brand />
          </div>

          <div className="absolute right-4 top-4 hidden text-right md:right-6 md:top-6 md:block">
            <p className="font-mono text-[8px] tracking-[0.35em] text-pearl/40">
              AN IMMERSIVE 3D CAMPUS
            </p>
            <p className="mt-1 font-mono text-[8px] tracking-[0.35em] text-gold/60">
              SOLARPUNK ECO CITY / 2040
            </p>
          </div>

          <BuildingNav />

          <div className="absolute bottom-5 left-6 hidden max-w-xs md:block"
            style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
          >
            <p className="font-mono text-[8px] tracking-[0.28em] text-pearl/35">
              DRAG TO ORBIT · SCROLL TO ZOOM
            </p>
            <p className="mt-1 font-mono text-[8px] tracking-[0.28em] text-pearl/25">
              RIGHT-DRAG TO PAN · 1–5 QUICK SELECT
            </p>
          </div>

          <Controls />
        </>
      )}

      <BuildingCard />
      <InteriorHud />
    </div>
  )
}
