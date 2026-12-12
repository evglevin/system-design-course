import { Check } from 'lucide-react'
import { RichText } from './RichText'

export function StudyPoints({
  points,
  completed = false,
}: {
  points: string[]
  completed?: boolean
}) {
  return (
    <ol className="note-card w-full divide-y divide-border px-4 sm:px-5">
      {points.map((point, i) => (
        <li key={point} className="flex items-start gap-3 py-3.5 text-[16px] leading-relaxed">
          <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-blue-soft font-hand text-lg text-blue">
            {i + 1}
          </span>
          <span className="min-w-0 flex-1">
            <RichText text={point} />
          </span>
          {completed && (
            <Check
              size={20}
              strokeWidth={3}
              className="mt-1 shrink-0 text-green"
              aria-hidden="true"
            />
          )}
        </li>
      ))}
    </ol>
  )
}
