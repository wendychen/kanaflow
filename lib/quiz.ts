import type { Quiz, QuizAnswer, WordsRecord } from './practice-storage'

type QuizWord = { kana: string; romaji: string }

export function quizScore(words: QuizWord[], answers: Record<string, QuizAnswer>) {
  let answered = 0
  let correct = 0
  let resolved = 0
  for (const { kana } of words) {
    const answer = answers[kana]
    if (!answer) continue
    answered += 1
    if (answer.result === 'correct') correct += 1
    if (answer.result !== 'missed') resolved += 1
  }
  return { answered, correct, resolved }
}

/** A run begun before runs had their own storage is picked up from the older per-deck lists. */
export function currentAnswers(quiz: Quiz, learned: string[], attempted: string[]): Record<string, QuizAnswer> {
  if (quiz.started) return quiz.answers
  return Object.fromEntries([
    ...attempted.map((kana) => [kana, { result: 'missed', firstTry: false }] as const),
    // First tries were not saved back then, so only a word with no attempt on file counts as one.
    ...learned.map((kana) => [kana, { result: 'correct', firstTry: !attempted.includes(kana) }] as const),
  ])
}

export function summarizeQuiz(deck: string, words: QuizWord[], answers: Record<string, QuizAnswer>): Omit<WordsRecord, 'id' | 'at'> {
  return {
    kind: 'words',
    name: deck,
    total: words.length,
    correct: quizScore(words, answers).correct,
    firstTry: words.filter(({ kana }) => answers[kana]?.firstTry).length,
    review: words.flatMap(({ kana, romaji }) => {
      const answer = answers[kana]
      return answer?.result === 'correct' ? [] : [{ kana, romaji, revealed: answer?.result === 'revealed' }]
    }),
  }
}
