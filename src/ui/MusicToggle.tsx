import { useAmbientMusic } from '@/hooks/useAmbientMusic'

export default function MusicToggle() {
  const { enabled, playing, toggle } = useAmbientMusic()

  return (
    <button
      type="button"
      aria-label={enabled ? '关闭背景音乐' : '开启背景音乐'}
      title={enabled ? '背景音乐：开' : '背景音乐：关'}
      data-enabled={enabled}
      data-playing={playing}
      data-music-toggle
      onClick={toggle}
      className={`pointer-events-auto fixed right-3 top-16 z-30 grid h-10 w-10 place-items-center rounded-full border backdrop-blur-md transition-colors md:right-5 md:top-[4.5rem] ${
        enabled
          ? 'border-cyan/50 bg-cyan/12 text-cyan'
          : 'border-pearl/15 bg-ink/45 text-pearl/55 hover:border-pearl/35 hover:text-pearl'
      }`}
    >
      {enabled ? (
        <span className="flex items-end gap-[2px]" aria-hidden>
          <span
            className={`w-[3px] rounded-full bg-current ${playing ? 'animate-[musicBar_0.9s_ease-in-out_infinite]' : ''}`}
            style={{ height: 6 + (playing ? 6 : 0) }}
          />
          <span
            className={`w-[3px] rounded-full bg-current ${playing ? 'animate-[musicBar_1.2s_ease-in-out_infinite_0.15s]' : ''}`}
            style={{ height: 13 }}
          />
          <span
            className={`w-[3px] rounded-full bg-current ${playing ? 'animate-[musicBar_0.8s_ease-in-out_infinite_0.3s]' : ''}`}
            style={{ height: 9 }}
          />
          <span
            className={`w-[3px] rounded-full bg-current ${playing ? 'animate-[musicBar_1.1s_ease-in-out_infinite_0.45s]' : ''}`}
            style={{ height: 4 }}
          />
        </span>
      ) : (
        <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden>
          <path
            d="M9.5 3.2 6.2 4.1v6.2a2 2 0 1 1-1.2-1.8V3.3l4.5-1.2v1.1ZM9.5 4.9v5.4a2 2 0 1 1-1.2-1.8V4.4l1.2-.3Z"
            fill="currentColor"
          />
          <path d="M2 2l12 12" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      )}
    </button>
  )
}
