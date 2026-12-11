import type { QuestionScreen, ScreenOf } from '~/content/schema'
import type { AnswerOf } from '../grading'

type QType = QuestionScreen['type']

/** Props every question screen receives from the player. */
export interface QProps<T extends QType> {
  screen: ScreenOf<T>
  answer: AnswerOf<T>
  onAnswer: (answer: AnswerOf<T>) => void
  /** True after the learner pressed Check: inputs lock and show right/wrong. */
  checked: boolean
}
