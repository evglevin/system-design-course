import { useNavigate } from '@tanstack/react-router'
import { ArrowRight, Check, X } from 'lucide-react'
import {
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { RichText } from '~/components/RichText'
import { RecapPoints } from '~/components/StudyPoints'
import { VisualView } from '~/components/visuals/Visual'
import { isQuestion, type QuestionScreen, type Screen } from '~/content/schema'
import { type LessonMeta, neighbours } from '~/content/track'
import { markCompleted } from '~/lib/progress'
import { Feedback } from './Feedback'
import { type Answer, type AnswerOf, emptyAnswer, grade, isReady } from './grading'
import { LessonDone } from './LessonDone'
import { BuildScreen } from './screens/Build'
import { ChoiceScreen, MultiScreen } from './screens/Choice'
import { MatchScreen } from './screens/Match'
import { OrderScreen } from './screens/Order'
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
    markCompleted(meta.id)
    const right = [...firstTry.current.values()].filter(Boolean).length
    setResult({
      firstTryRight: right,
      questions: questionCount,
      seconds: Math.round((Date.now() - startedAt.current) / 1000),
    })
    window.scrollTo({ top: 0 })
  }, [meta.id, questionCount])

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

  // Keep the entire feedback in view on shorter screens without covering the answers.
  const footerRef = useRef<HTMLElement>(null)
  useEffect(() => {
    if (checked) footerRef.current?.scrollIntoView({ block: 'nearest' })
  }, [checked])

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
    <div className="graph-paper">
      {/* Clipped sideways: each screen slides in from the right and would otherwise flash a
          horizontal scrollbar while it does. */}
      <div className="flex min-h-dvh w-full flex-col overflow-x-clip">
        <header className="mx-auto flex w-full max-w-[632px] items-center gap-4 px-5 pt-[var(--top)] md:max-w-[1040px] md:gap-6 md:px-10 md:pt-8">
          <button
            type="button"
            onClick={() => navigate({ to: '/' })}
            className="-ml-2 flex size-11 shrink-0 items-center justify-center rounded-full text-text2 hover:bg-blue-soft hover:text-blue"
            aria-label="Close lesson"
          >
            <X size={25} strokeWidth={2.25} />
          </button>
          <div className="lesson-progress" aria-hidden="true">
            <div style={{ width: `${(shown / total) * 100}%` }} />
          </div>
          <span
            className="font-plain text-[15px] font-semibold text-text2 tabular-nums"
            aria-hidden="true"
          >
            {shown} / {total}
          </span>
          <span className="sr-only">
            Screen {shown} of {total}
          </span>
        </header>

        <main
          key={`${pos}-${step.attempt}`}
          className={`animate-screen-in mx-auto flex w-full max-w-[632px] flex-1 flex-col items-center justify-start px-5 py-7 md:max-w-[760px] md:justify-center md:px-10 ${
            screen.type === 'concept' ? 'gap-12 sm:gap-20' : 'gap-7 sm:gap-14'
          }`}
        >
          <div className="w-full text-center">
            {step.attempt > 0 && <span className="marker-label">Try again</span>}
            <h1 className={`lesson-prompt ${question ? 'question' : ''}`}>
              <RichText text={heading} />
            </h1>
          </div>
          <SettledCenter anchor={screen.type === 'sort' ? 'bottom' : 'top'}>
            {screen.type === 'concept' && <VisualView visual={screen.visual} />}
            {screen.type === 'recap' && <RecapPoints points={screen.points} />}
            {question && answer && (
              <QuestionView
                screen={question}
                answer={answer}
                onAnswer={setAnswer}
                checked={checked}
              />
            )}
          </SettledCenter>
        </main>

        {/* On desktop the action sits in a ruled bar along the bottom. Once an answer is
            checked the bar turns green or red and carries the feedback beside the button. */}
        <footer
          ref={footerRef}
          className={`w-full transition-colors md:border-t-2 ${
            fb
              ? correct
                ? 'md:border-green md:bg-green-light'
                : 'md:border-red md:bg-red-light'
              : 'md:border-border md:bg-bg/80 md:backdrop-blur-[2px]'
          }`}
        >
          <div className="mx-auto flex w-full max-w-[632px] flex-col items-center gap-4 px-5 pt-3 pb-[max(24px,env(safe-area-inset-bottom))] md:min-h-[136px] md:max-w-[1040px] md:flex-row md:justify-end md:gap-8 md:px-10 md:py-7">
            {fb && <Feedback right={correct} title={fb.title} body={fb.body} />}
            <button
              ref={actionRef}
              type="button"
              onClick={onPrimary}
              disabled={primaryDisabled}
              className="paper-action lesson-action md:shrink-0"
            >
              {primary}
              {primary === 'Continue' ? (
                <ArrowRight size={20} aria-hidden="true" />
              ) : (
                <Check size={20} aria-hidden="true" />
              )}
            </button>
          </div>
        </footer>
      </div>
    </div>
  )
}

/**
 * On phones, centers a screen's content in the space below the prompt, then holds it
 * there. Content that grows as it is answered must not slide under the reader's finger,
 * so the offset is set when the screen opens and only changes when the space itself
 * does (rotation, the feedback sheet growing the footer). `anchor` says which edge
 * holds: a sort screen keeps its buttons at the bottom still and lets the bins above
 * them grow upward.
 */
function SettledCenter({
  anchor,
  children,
}: {
  anchor: 'top' | 'bottom'
  children: ReactNode
}) {
  const box = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  const [offset, setOffset] = useState<number>()

  useLayoutEffect(() => {
    const el = box.current
    const main = el?.parentElement
    const footer = main?.nextElementSibling
    if (!el || !main || !footer) return
    // The space is measured from the window, not from this box, which grows with its content.
    const place = () => {
      const top = el.getBoundingClientRect().top + window.scrollY
      const below = Number.parseFloat(getComputedStyle(main).paddingBottom) + footer.clientHeight
      const space = window.innerHeight - top - below
      const content = inner.current?.offsetHeight ?? 0
      setOffset(Math.max(0, Math.round((space - content) / 2)))
    }
    place()
    const ro = new ResizeObserver(place)
    ro.observe(footer)
    window.addEventListener('resize', place)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', place)
    }
  }, [])

  return (
    <div
      ref={box}
      style={
        offset === undefined
          ? undefined
          : anchor === 'top'
            ? { paddingTop: offset }
            : { paddingBottom: offset }
      }
      className={`flex w-full flex-1 flex-col items-center md:flex-none md:py-0! ${
        offset === undefined ? 'justify-center' : anchor === 'top' ? 'justify-start' : 'justify-end'
      }`}
    >
      <div ref={inner} className="flex w-full flex-col items-center">
        {children}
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
    <div className="graph-paper">
      <div className="mx-auto max-w-[632px] px-5 pt-7 md:max-w-[1040px] md:px-10 md:pt-8">
        <div className="lesson-progress mr-16 ml-12" />
        <div className="mx-auto mt-10 h-7 w-3/4 animate-pulse rounded bg-border" />
        <div className="mx-auto mt-3 h-7 w-1/2 animate-pulse rounded bg-border" />
      </div>
    </div>
  )
}
