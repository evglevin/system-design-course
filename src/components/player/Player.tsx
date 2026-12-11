import { useNavigate } from '@tanstack/react-router'
import { X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { RichText } from '~/components/RichText'
import { VisualView } from '~/components/visuals/Visual'
import { isQuestion, type QuestionScreen, type Screen } from '~/content/schema'
import { kindLabel, type LessonMeta, neighbours } from '~/content/track'
import { markCompleted } from '~/lib/progress'
import { Feedback } from './Feedback'
import { type Answer, type AnswerOf, emptyAnswer, grade, isReady } from './grading'
import { LessonDone } from './LessonDone'
import { BuildScreen } from './screens/Build'
import { ChoiceScreen, MultiScreen } from './screens/Choice'
import { MatchScreen } from './screens/Match'
import { OrderScreen } from './screens/Order'
import { RecapList } from './screens/Recap'
import { SortScreen } from './screens/Sort'
import { TrueFalseScreen } from './screens/TrueFalse'
import { WireScreen } from './screens/Wire'

interface Step {
  screen: Screen
  /** Position of this screen in the lesson file. */
  index: number
  /** How many times it has been shown before (retries of wrong answers). */
  attempt: number
}

export interface LessonResult {
  firstTryRight: number
  questions: number
  seconds: number
}

/**
 * Plays one lesson: one screen at a time, Check then Continue for questions.
 * A wrong answer comes back before the recap, marked "Try again", until it is right.
 */
export function Player({ meta, screens }: { meta: LessonMeta; screens: Screen[] }) {
  const navigate = useNavigate()
  const [steps, setSteps] = useState<Step[]>(() =>
    screens.map((screen, index) => ({ screen, index, attempt: 0 })),
  )
  const [pos, setPos] = useState(0)
  const step = steps[pos]
  const [answer, setAnswer] = useState<Answer | undefined>(() =>
    step && isQuestion(step.screen) ? emptyAnswer(step.screen) : undefined,
  )
  const [checked, setChecked] = useState(false)
  const [correct, setCorrect] = useState(false)
  const firstTry = useRef(new Map<string, boolean>())
  const startedAt = useRef(Date.now())
  const [result, setResult] = useState<LessonResult>()
  const visited = useRef(new Set<number>([0]))
  const actionRef = useRef<HTMLButtonElement>(null)

  const questionCount = useMemo(() => screens.filter(isQuestion).length, [screens])

  const finish = useCallback(() => {
    markCompleted(meta.key)
    const right = [...firstTry.current.values()].filter(Boolean).length
    setResult({
      firstTryRight: right,
      questions: questionCount,
      seconds: Math.round((Date.now() - startedAt.current) / 1000),
    })
    window.scrollTo({ top: 0 })
  }, [meta.key, questionCount])

  const goNext = useCallback(() => {
    const nextPos = pos + 1
    const next = steps[nextPos]
    if (!next) return finish()
    visited.current.add(next.index)
    setPos(nextPos)
    setAnswer(isQuestion(next.screen) ? emptyAnswer(next.screen) : undefined)
    setChecked(false)
    setCorrect(false)
    window.scrollTo({ top: 0 })
  }, [pos, steps, finish])

  const check = useCallback(() => {
    if (!step || !answer || !isQuestion(step.screen)) return
    const ok = grade(step.screen, answer)
    setCorrect(ok)
    setChecked(true)
    if (step.attempt === 0) firstTry.current.set(step.screen.id, ok)
    if (!ok) {
      // Bring it back before the recap (or at the end if there is none).
      setSteps((all) => {
        const retry: Step = { ...step, attempt: step.attempt + 1 }
        const last = all[all.length - 1]
        const insertAt = last?.screen.type === 'recap' ? all.length - 1 : all.length
        return [...all.slice(0, insertAt), retry, ...all.slice(insertAt)]
      })
    }
  }, [step, answer])

  const question = step && isQuestion(step.screen) ? step.screen : undefined
  const ready = question && answer ? isReady(question, answer) : true
  const primary = question && !checked ? 'Check' : 'Continue'
  const primaryDisabled = primary === 'Check' && !ready

  const onPrimary = useCallback(() => {
    if (primaryDisabled) return
    if (primary === 'Check') check()
    else goNext()
  }, [primary, primaryDisabled, check, goNext])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.repeat || e.metaKey || e.ctrlKey) return
      const target = e.target as HTMLElement | null
      // Let Enter activate the focused control; only use it for the main action otherwise.
      if (target && target !== document.body && target !== actionRef.current) return
      e.preventDefault()
      onPrimary()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onPrimary])

  if (result) {
    return <LessonDone meta={meta} result={result} next={neighbours(meta).next} />
  }
  if (!step) return null

  const total = screens.length
  const shown = Math.min(visited.current.size, total)
  const screen = step.screen
  const heading =
    screen.type === 'concept'
      ? screen.text
      : screen.type === 'recap'
        ? screen.title
        : screen.type === 'true_false'
          ? 'True or false?'
          : screen.prompt
  const fb =
    question && checked ? (correct ? question.check.right : question.check.wrong) : undefined

  return (
    <div className="bg-grid flex min-h-dvh flex-col">
      <div className="mx-auto flex w-full max-w-[592px] flex-1 flex-col px-4">
        <header className="sticky top-0 z-10 -mx-4 bg-bg/80 px-4 pt-[max(10px,env(safe-area-inset-top))] pb-2 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate({ to: '/' })}
              className="-ml-2 flex size-10 shrink-0 items-center justify-center rounded-lg text-text3 hover:text-text"
              aria-label="Close lesson"
            >
              <X size={22} strokeWidth={1.75} />
            </button>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between font-mono text-[11px] font-semibold tracking-[0.06em] text-blue uppercase">
                <span className="truncate">
                  {kindLabel(meta)}
                  {step.attempt > 0 && <span className="text-orange"> · Try again</span>}
                </span>
                <span>
                  <span aria-hidden="true">
                    {shown} / {total}
                  </span>
                  <span className="sr-only">
                    Screen {shown} of {total}
                  </span>
                </span>
              </div>
              <div
                className="mt-1.5 h-[3px] w-full overflow-hidden rounded-full bg-border"
                aria-hidden="true"
              >
                <div
                  className="h-full rounded-full bg-blue transition-[width] duration-300"
                  style={{ width: `${(shown / total) * 100}%` }}
                />
              </div>
            </div>
            <span className="w-8 shrink-0" aria-hidden="true" />
          </div>
        </header>

        <main key={`${pos}-${step.attempt}`} className="animate-screen-in flex flex-1 flex-col">
          <h1 className="mx-auto mt-5 max-w-[500px] text-center text-[22px] leading-[1.3] font-semibold tracking-[-0.4px] text-balance sm:mt-8 sm:text-[26px]">
            <RichText text={heading} />
          </h1>
          <div className="flex flex-1 flex-col items-center justify-center py-8">
            {screen.type === 'concept' && <VisualView visual={screen.visual} />}
            {screen.type === 'recap' && <RecapList screen={screen} />}
            {question && answer && (
              <QuestionView
                screen={question}
                answer={answer}
                onAnswer={setAnswer}
                checked={checked}
              />
            )}
          </div>
        </main>

        <footer className="sticky bottom-0 -mx-4 bg-gradient-to-t from-bg via-bg/95 to-bg/0 px-4 pt-4 pb-[max(16px,env(safe-area-inset-bottom))]">
          {fb && <Feedback right={correct} title={fb.title} body={fb.body} />}
          <button
            ref={actionRef}
            type="button"
            onClick={onPrimary}
            disabled={primaryDisabled}
            className={`h-[52px] w-full rounded-xl text-[17px] font-semibold transition-colors ${
              primaryDisabled
                ? 'border-[1.5px] border-border-strong bg-surface/60 text-text3'
                : 'bg-accent text-on-accent hover:bg-accent-deep'
            }`}
          >
            {primary}
          </button>
        </footer>
      </div>
    </div>
  )
}

function QuestionView({
  screen,
  answer,
  onAnswer,
  checked,
}: {
  screen: QuestionScreen
  answer: Answer
  onAnswer: (a: Answer) => void
  checked: boolean
}) {
  switch (screen.type) {
    case 'choice':
      return (
        <ChoiceScreen
          screen={screen}
          answer={answer as AnswerOf<'choice'>}
          onAnswer={onAnswer}
          checked={checked}
        />
      )
    case 'true_false':
      return (
        <TrueFalseScreen
          screen={screen}
          answer={answer as AnswerOf<'true_false'>}
          onAnswer={onAnswer}
          checked={checked}
        />
      )
    case 'multi':
      return (
        <MultiScreen
          screen={screen}
          answer={answer as AnswerOf<'multi'>}
          onAnswer={onAnswer}
          checked={checked}
        />
      )
    case 'sort':
      return (
        <SortScreen
          screen={screen}
          answer={answer as AnswerOf<'sort'>}
          onAnswer={onAnswer}
          checked={checked}
        />
      )
    case 'order':
      return (
        <OrderScreen
          screen={screen}
          answer={answer as AnswerOf<'order'>}
          onAnswer={onAnswer}
          checked={checked}
        />
      )
    case 'wire':
      return (
        <WireScreen
          screen={screen}
          answer={answer as AnswerOf<'wire'>}
          onAnswer={onAnswer}
          checked={checked}
        />
      )
    case 'build':
      return (
        <BuildScreen
          screen={screen}
          answer={answer as AnswerOf<'build'>}
          onAnswer={onAnswer}
          checked={checked}
        />
      )
    case 'match':
      return (
        <MatchScreen
          screen={screen}
          answer={answer as AnswerOf<'match'>}
          onAnswer={onAnswer}
          checked={checked}
        />
      )
  }
}

export function PlayerSkeleton() {
  return (
    <div className="bg-grid min-h-dvh">
      <div className="mx-auto max-w-[592px] px-4 pt-4">
        <div className="ml-11 h-[3px] rounded-full bg-border" />
        <div className="mx-auto mt-10 h-7 w-3/4 animate-pulse rounded bg-border" />
        <div className="mx-auto mt-3 h-7 w-1/2 animate-pulse rounded bg-border" />
      </div>
    </div>
  )
}
