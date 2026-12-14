import { assetUrl } from '@/data/assets'

export default function WebGLFallback() {
  return (
    <div className="fixed inset-0 overflow-hidden bg-ink">
      <div
        className="absolute inset-0 bg-cover bg-center opacity-55"
        style={{ backgroundImage: `url(${assetUrl('/images/hero.webp')})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/30" />
      <div className="relative flex h-full flex-col items-center justify-center px-6 text-center">
        <p className="font-mono text-[9px] tracking-[0.35em] text-gold/70">
          FUTURE CAMPUS 2040
        </p>
        <h1 className="mt-4 font-display text-3xl tracking-[0.04em] text-pearl md:text-5xl">
          此体验需要 WebGL2
        </h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-pearl/55">
          当前浏览器没有启用 WebGL2，无法加载交互式校园。
          请使用最新版 Chrome、Edge、Safari 或 Firefox，并确认硬件加速已开启。
        </p>
      </div>
    </div>
  )
}
