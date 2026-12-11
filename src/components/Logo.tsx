export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex shrink-0 items-center justify-center rounded-[9px] bg-ink font-mono font-bold text-bg"
      style={{ width: size, height: size, fontSize: size * 0.38, letterSpacing: '-0.5px' }}
    >
      &gt;_
    </span>
  )
}
