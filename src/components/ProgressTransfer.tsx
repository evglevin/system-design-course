import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Check,
  ChevronRight,
  ClipboardPaste,
  Copy,
} from 'lucide-react'
import { type ReactNode, useRef, useState } from 'react'
import { lessons, retiredBits } from '~/content/track'
import { replaceProgress, useProgress } from '~/lib/progress'
import { decodeProgress, encodeProgress } from '~/lib/progressCode'

const registry = { lessons, retiredBits }
const knownIds = new Set(lessons.map((l) => l.id))

// min-h, not h: a label that wraps grows the button instead of spilling out of it.
const primary =
  'min-h-11 flex-1 rounded-xl px-3 py-1.5 leading-tight border-2 border-ink bg-accent font-semibold text-on-accent disabled:opacity-50'
const secondary =
  'min-h-11 flex-1 rounded-xl px-3 py-1.5 leading-tight border-2 border-border-strong font-semibold'
const field =
  'h-11 min-w-0 flex-1 rounded-xl border-2 border-border-strong bg-surface px-3 font-mono text-[15px] uppercase tracking-wide'

function lessonCount(n: number) {
  return `${n} ${n === 1 ? 'lesson' : 'lessons'} done`
}

type Mode = 'idle' | 'copy' | 'enter'

/** Moves completed lessons between devices with a short code (see `~/lib/progressCode`). */
export function ProgressTransfer({ onDone }: { onDone: () => void }) {
  const [mode, setMode] = useState<Mode>('idle')

  if (mode === 'copy') return <CopyCode onBack={() => setMode('idle')} />
  if (mode === 'enter') return <EnterCode onBack={() => setMode('idle')} onDone={onDone} />
  return (
    <div className="divide-y divide-border overflow-hidden rounded-xl border-2 border-border-strong">
      <TransferRow
        icon={<ArrowUpFromLine size={18} />}
        title="Copy progress code"
        hint="Take your progress to another device"
        onClick={() => setMode('copy')}
      />
      <TransferRow
        icon={<ArrowDownToLine size={18} />}
        title="Enter progress code"
        hint="Bring progress from another device"
        onClick={() => setMode('enter')}
      />
    </div>
  )
}

function TransferRow({
  icon,
  title,
  hint,
  onClick,
}: {
  icon: ReactNode
  title: string
  hint: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-surface-hover focus-visible:bg-surface-hover"
    >
      <span
        aria-hidden="true"
        className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-light text-blue"
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold leading-tight">{title}</span>
        <span className="mt-0.5 block text-sm leading-tight text-text3">{hint}</span>
      </span>
      <ChevronRight
        size={18}
        aria-hidden="true"
        className="shrink-0 text-text3 transition-transform group-hover:translate-x-0.5"
      />
    </button>
  )
}

function CopyCode({ onBack }: { onBack: () => void }) {
  const { completed } = useProgress()
  const inputRef = useRef<HTMLInputElement>(null)
  const [copied, setCopied] = useState(false)
  const done = [...completed].filter((id) => knownIds.has(id)).length

  if (done === 0) {
    return (
      <div className="space-y-3">
        <p className="text-[15px] text-text2">Nothing to copy yet. Finish a lesson first.</p>
        <button type="button" onClick={onBack} className={`${secondary} w-full`}>
          Back
        </button>
      </div>
    )
  }

  const code = encodeProgress(completed, registry)

  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
    } catch {
      // No clipboard access: select the code so a long-press or Cmd+C copies it.
      inputRef.current?.select()
      return
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="space-y-3">
      <p className="text-[15px] text-text2">
        Code for {lessonCount(done)}. Paste it on your other device under Settings → Enter progress
        code.
      </p>
      <div className="flex gap-2">
        <input
          ref={inputRef}
          readOnly
          value={code}
          onFocus={(e) => e.currentTarget.select()}
          aria-label="Progress code"
          className={field}
        />
        <button
          type="button"
          onClick={copy}
          className="flex h-11 shrink-0 items-center gap-1.5 rounded-xl border-2 border-ink bg-accent px-4 font-semibold text-on-accent"
        >
          {copied ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <button type="button" onClick={onBack} className={`${secondary} w-full`}>
        Back
      </button>
    </div>
  )
}

type EnterState =
  | { step: 'typing'; error?: string }
  | { step: 'confirm'; ids: string[] }
  | { step: 'same' }

function EnterCode({ onBack, onDone }: { onBack: () => void; onDone: () => void }) {
  const { completed } = useProgress()
  const [value, setValue] = useState('')
  const [state, setState] = useState<EnterState>({ step: 'typing' })
  const inputRef = useRef<HTMLInputElement>(null)
  const current = [...completed].filter((id) => knownIds.has(id))

  async function paste() {
    try {
      const text = await navigator.clipboard.readText()
      setValue(text.trim())
      setState({ step: 'typing' })
    } catch {
      // Clipboard reading refused: let the person paste into the field themselves.
      inputRef.current?.focus()
    }
  }

  function submit() {
    const result = decodeProgress(value, registry)
    if (!result.ok) {
      setState({
        step: 'typing',
        error:
          result.reason === 'newer'
            ? 'This code comes from a newer version of the course. Reload the app and try again.'
            : 'That code doesn’t look right. Check it and try again.',
      })
      return
    }
    const same = result.ids.length === current.length && result.ids.every((id) => completed.has(id))
    setState(same ? { step: 'same' } : { step: 'confirm', ids: result.ids })
  }

  if (state.step === 'same') {
    return (
      <div className="space-y-3">
        <p className="text-[15px] text-text2">
          Already up to date: this device has the same progress.
        </p>
        <button type="button" onClick={onBack} className={`${secondary} w-full`}>
          Back
        </button>
      </div>
    )
  }

  if (state.step === 'confirm') {
    return (
      <div className="space-y-3">
        <p className="text-[15px]">
          This device: {lessonCount(current.length)}.
          <br />
          Code: {lessonCount(state.ids.length)}.
        </p>
        <p className="text-[15px] text-text2">Replace this device’s progress with the code’s?</p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              replaceProgress(state.ids)
              onDone()
            }}
            className={primary}
          >
            Replace
          </button>
          <button type="button" onClick={onBack} className={secondary}>
            Cancel
          </button>
        </div>
      </div>
    )
  }

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
    >
      <div className="flex gap-2">
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => {
            setValue(e.target.value)
            if (state.error) setState({ step: 'typing' })
          }}
          placeholder="1XXX-XXXX-…"
          autoCapitalize="characters"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          aria-label="Progress code"
          aria-invalid={Boolean(state.error)}
          aria-describedby={state.error ? 'progress-code-error' : undefined}
          className={field}
        />
        <button
          type="button"
          onClick={paste}
          className="flex h-11 shrink-0 items-center gap-1.5 rounded-xl border-2 border-border-strong px-4 font-semibold"
        >
          <ClipboardPaste size={18} aria-hidden="true" />
          Paste
        </button>
      </div>
      {state.error && (
        <p id="progress-code-error" role="alert" className="text-[15px] text-red">
          {state.error}
        </p>
      )}
      <div className="flex gap-2">
        <button type="submit" disabled={!value.trim()} className={primary}>
          Import
        </button>
        <button type="button" onClick={onBack} className={secondary}>
          Cancel
        </button>
      </div>
    </form>
  )
}
