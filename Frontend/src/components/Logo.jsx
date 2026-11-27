export default function Logo({ light = false, compact = false }) {
  return (
    <span className="inline-flex items-center gap-3">
      <svg viewBox="0 0 48 48" className="h-11 w-11 shrink-0" aria-hidden="true">
        <rect width="48" height="48" rx="14" fill={light ? '#e0f2fe' : '#0284c7'} />
        <circle cx="24" cy="24" r="13" fill="none" stroke={light ? '#0369a1' : '#ffffff'} strokeWidth="1.8" />
        <path d="M24 9.5 27.2 22 24 25.2 20.8 22 24 9.5Z" fill={light ? '#0284c7' : '#ffffff'} />
        <path d="M24 38.5 20.8 26 24 22.8 27.2 26 24 38.5Z" fill={light ? '#0b1f33' : '#bae6fd'} opacity="0.9" />
        <text
          x="24"
          y="26.5"
          textAnchor="middle"
          fontSize="8"
          fontFamily="Syne, sans-serif"
          fontWeight="700"
          fill={light ? '#0369a1' : '#ffffff'}
        >
          N
        </text>
      </svg>
      {compact ? null : (
        <span className="leading-tight">
          <span className={`block font-display text-lg font-bold tracking-tight ${light ? 'text-white' : 'text-ink'}`}>
            Norte Digital
          </span>
          <span className={`block text-xs ${light ? 'text-sky-100' : 'text-muted'}`}>Agencia digital</span>
        </span>
      )}
    </span>
  )
}
