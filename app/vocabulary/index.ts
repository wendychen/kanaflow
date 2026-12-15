import type { KanaScript } from '../kana-data'
import { hiraganaDecks } from './hiragana'
import { katakanaDecks } from './katakana'

export type { VocabularyWord } from './word'

export const decksByScript = { hiragana: hiraganaDecks, katakana: katakanaDecks }

export const vocabularyByKana = { ...hiraganaDecks, ...katakanaDecks }

export type DeckSummary = { character: string; script: KanaScript; words: string[] }

/** The word names in each deck, small enough to send to the overview pages. */
export function deckSummaries(limit?: number): DeckSummary[] {
  return (['hiragana', 'katakana'] as const).flatMap((script) =>
    Object.entries(decksByScript[script]).map(([character, deck]) => ({
      character,
      script,
      words: deck.slice(0, limit).map(({ kana }) => kana),
    })),
  )
}
