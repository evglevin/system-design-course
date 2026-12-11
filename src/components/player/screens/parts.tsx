import { Check, X } from 'lucide-react'
import type { ReactNode } from 'react'

export type Mark = 'idle' | 'selected' | 'right' | 'wrong' | 'missed' | 'dim'

const optionTone: Record<Mark, string> = {
  idle: 'border-border-strong bg-surface hover:border-blue/60 hover:bg-surface-hover',
  selected: 'border-blue bg-blue-soft',
  right: 'border-green bg-surface',
  wrong: 'border-red bg-surface',
  missed: 'border-green border-dashed bg-surface',
  dim: 'border-border bg-surface opacity-70',
}

export function OptionButton({
  mark,
  onClick,
  disabled,
  indicator,
  children,
  pressed,
}: {
  mark: Mark
  onClick: () => void
  disabled: boolean
  indicator: ReactNode
  children: ReactNode
  pressed?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={pressed}
      className={`flex min-h-[58px] w-full items-center gap-3 rounded-[10px] border-[1.5px] px-5 py-3 text-left text-[17px] leading-snug transition-colors sm:text-[18px] ${optionTone[mark]} ${
        mark === 'wrong' ? 'animate-shake' : ''
      }`}
    >
      <span className="min-w-0 flex-1">{children}</span>
      {indicator}
    </button>
  )
}

export function RadioMark({ mark }: { mark: Mark }) {
  if (mark === 'selected')
    return (
      <span className="flex size-[22px] shrink-0 items-center justify-center rounded-full bg-accent text-white">
        <Check size={13} strokeWidth={3.5} />
      </span>
    )
  if (mark === 'right' || mark === 'missed')
    return (
      <span className="flex size-[22px] shrink-0 items-center justify-center rounded-full bg-green-solid text-white">
        <Check size={13} strokeWidth={3.5} />
      </span>
    )
  if (mark === 'wrong')
    return (
      <span className="flex size-[22px] shrink-0 items-center justify-center rounded-full bg-red-solid text-white">
        <X size={13} strokeWidth={3.5} />
      </span>
    )
  return <span className="size-[22px] shrink-0 rounded-full border-[1.5px] border-border-strong" />
}

export function BoxMark({ mark }: { mark: Mark }) {
  const filled =
    mark === 'selected'
      ? 'bg-accent'
      : mark === 'right' || mark === 'missed'
        ? 'bg-green-solid'
        : mark === 'wrong'
          ? 'bg-red-solid'
          : ''
  if (!filled)
    return (
      <span className="size-[20px] shrink-0 rounded-[5px] border-[1.5px] border-border-strong" />
    )
  return (
    <span
      className={`flex size-[20px] shrink-0 items-center justify-center rounded-[5px] text-white ${filled}`}
    >
      {mark === 'wrong' ? <X size={12} strokeWidth={3.5} /> : <Check size={12} strokeWidth={3.5} />}
    </span>
  )
}

export function Hint({ children }: { children: ReactNode }) {
  return <p className="mt-3 text-center font-mono text-[12px] text-text3">{children}</p>
}
