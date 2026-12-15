import { allSets } from './kana-sets'
import { createSetStore, historyStore, migrationStore, type KanaHistory } from './practice-storage'

// Frozen copy of the 100-box shuffle. Changing it would credit old boxes to the wrong kana.
function createPracticeSequence(kanaCount: number, cellCount: number, seed: number) {
  if (kanaCount <= 0) return []

  let randomState = seed >>> 0
  const random = () => {
    randomState = (Math.imul(randomState, 1664525) + 1013904223) >>> 0
    return randomState / 4294967296
  }
  const remaining = Array.from(
    { length: kanaCount },
    (_, index) => Math.floor(cellCount / kanaCount) + (index < cellCount % kanaCount ? 1 : 0),
  )
  const sequence: number[] = []

  for (let position = 0; position < cellCount; position += 1) {
    const available = remaining
      .map((count, index) => ({ count, index }))
      .filter(({ count }) => count > 0)
    const withoutRepeat = available.filter(({ index }) => index !== sequence[position - 1])
    const choices = withoutRepeat.length > 0 ? withoutRepeat : available
    const highestCount = Math.max(...choices.map(({ count }) => count))
    const mostNeeded = choices.filter(({ count }) => count === highestCount)
    const selected = mostNeeded[Math.floor(random() * mostNeeded.length)]

    sequence.push(selected.index)
    remaining[selected.index] -= 1
  }

  return sequence
}

/** Turns boxes completed in the 100-box version into history, once. The old data is left in place. */
export function migratePractice() {
  if (migrationStore.get()) return
  const carried: KanaHistory = {}
  for (const { id, kana } of allSets) {
    const { round, cells } = createSetStore(id).get()
    const completed = Object.entries(cells).filter(([, cell]) => cell.done)
    if (completed.length === 0) continue
    const sequence = createPracticeSequence(kana.length, 100, id.charCodeAt(0) * 1_000 + round)
    for (const [position] of completed) {
      const character = kana[sequence[Number(position)]]?.character
      if (!character) continue
      carried[character] = { writes: (carried[character]?.writes ?? 0) + 1, recalled: 0 }
    }
  }
  if (Object.keys(carried).length > 0) {
    historyStore.update((history) => {
      const next = { ...history }
      for (const [character, { writes }] of Object.entries(carried)) {
        next[character] = { writes: (next[character]?.writes ?? 0) + writes, recalled: next[character]?.recalled ?? 0 }
      }
      return next
    })
  }
  migrationStore.update(() => true)
}
