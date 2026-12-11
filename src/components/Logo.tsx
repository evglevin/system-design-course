/**
 * Brand mark: one service fanning out to two, the shape of most architecture diagrams.
 * Keep in sync with public/favicon.svg (same 64×64 geometry).
 */
export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="shrink-0">
      <rect width="64" height="64" rx="16" fill="var(--ink)" />
      <path
        d="M32 26v6M19 39v-7h26v7"
        fill="none"
        stroke="var(--bg)"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <rect x="22" y="12" width="20" height="14" rx="4" fill="var(--blue)" />
      <rect x="9" y="38" width="20" height="14" rx="4" fill="var(--bg)" />
      <rect x="35" y="38" width="20" height="14" rx="4" fill="var(--bg)" />
    </svg>
  )
}
