import type { ReactNode } from 'react'

export function TrailMarker({ children }: { children: ReactNode }) {
  return (
    <span className="trail-marker" aria-hidden="true">
      <svg
        aria-hidden="true"
        className="pencil-circle"
        viewBox="0 0 42 42"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
      >
        <path d="M25 4C7 1-3 24 11 35C23 44 39 34 38 18C37 10 30 3 19 5" strokeWidth="2.6" />
        <path d="M8 32C-2 17 11 1 24 5M34 10Q41 23 32 33" strokeWidth="1.25" />
      </svg>
      {children}
    </span>
  )
}
