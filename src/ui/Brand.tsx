interface BrandProps {
  compact?: boolean
}

export default function Brand({ compact = false }: BrandProps) {
  return (
    <div className="flex items-center gap-3">
      <svg
        width={compact ? 30 : 38}
        height={compact ? 30 : 38}
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden
        className="shrink-0"
      >
        <circle cx="24" cy="24" r="6" fill="#5eead4" />
        <ellipse
          cx="24"
          cy="24"
          rx="19"
          ry="7"
          stroke="#f4f1e8"
          strokeWidth="1.2"
          transform="rotate(-24 24 24)"
        />
        <ellipse
          cx="24"
          cy="24"
          rx="15"
          ry="5"
          stroke="#f5c97b"
          strokeWidth="0.7"
          opacity="0.65"
          transform="rotate(32 24 24)"
        />
        <circle cx="39" cy="15" r="2" fill="#f5c97b" />
      </svg>
      <div>
        <p
          className={`font-display leading-none tracking-[0.12em] text-pearl ${
            compact ? 'text-sm' : 'text-lg'
          }`}
        >
          FUTURE CAMPUS
        </p>
        <p className="mt-1 font-mono text-[8px] tracking-[0.35em] text-gold/80">
          2040 / SOLARPUNK ECO CITY
        </p>
      </div>
    </div>
  )
}
