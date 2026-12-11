/**
 * Brand mark: a three-node cluster with one leader (blue), the picture of a distributed system.
 * Keep in sync with public/favicon.svg (same 64×64 geometry).
 */
export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="shrink-0">
      <rect width="64" height="64" rx="16" fill="var(--ink)" />
      <path
        d="M32 18L16 44H48Z"
        fill="none"
        stroke="var(--bg)"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="18" r="8" fill="var(--blue)" />
      <circle cx="16" cy="44" r="8" fill="var(--bg)" />
      <circle cx="48" cy="44" r="8" fill="var(--bg)" />
    </svg>
  )
}
