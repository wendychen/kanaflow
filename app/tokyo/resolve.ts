import { TOURS, type PhraseSource, type StopSource } from './guide'
import { STOP_PHOTOS, type StopPhoto } from './photos'
import { vocabularyByKana } from '../vocabulary'
import { guideWords, jlptLevels, type JlptLevel } from '@/lib/jlpt-levels'

export type StudyWord = { kana: string; meaning: string; level?: JlptLevel; href?: string }
/** A piece of a reading: plain text, or a word to study. */
export type Segment = { text: string; word?: StudyWord }
export type Phrase = {
  english: string
  japanese: string
  romaji: string
  segments: Segment[]
  /** The hardest level among the phrase's study words. Grammar is not rated. */
  level?: JlptLevel
}
export type Stop = Omit<StopSource, 'phrases'> & { phrases: Phrase[]; photo: StopPhoto }
export type Tour = { id: 'travel' | 'living'; label: string; summary: string; stops: Stop[] }

function findWord(lemma: string): StudyWord {
  const [kana, kanji] = lemma.split('/')
  // With kanji given, the deck's word of the same reading would be the wrong homograph.
  if (!kanji) {
    const decks = Object.entries(vocabularyByKana).filter(([, deck]) => deck.some((word) => word.kana === kana))
    // Prefer the deck of the word's first kana, which is where a learner would look.
    const found = decks.find(([character]) => character === kana[0]) ?? decks[0]
    if (found) {
      const [character, deck] = found
      const { meaning } = deck.find((word) => word.kana === kana)!
      return {
        kana,
        meaning,
        level: jlptLevels.get(kana),
        href: `/kana/${encodeURIComponent(character)}#${encodeURIComponent(kana)}`,
      }
    }
  }
  const listed = guideWords[lemma]
  // Thrown at build time, so a broken link cannot ship.
  if (!listed) throw new Error(`The Tokyo guide marks an unknown word: ${lemma}`)
  return { kana, ...listed }
}

function resolvePhrase([english, japanese, reading, romaji]: PhraseSource): Phrase {
  const segments = reading.split(/(\[[^\]]+\])/).filter(Boolean).map((part): Segment => {
    if (!part.startsWith('[')) return { text: part }
    const [surface, lemma] = part.slice(1, -1).split(':')
    return { text: surface, word: findWord(lemma ?? surface) }
  })
  const levels = segments.flatMap(({ word }) => (word?.level ? [word.level] : []))
  return { english, japanese, romaji, segments, level: levels.length ? (Math.min(...levels) as JlptLevel) : undefined }
}

export function getTours(): Tour[] {
  return TOURS.map((tour) => ({
    ...tour,
    stops: tour.stops.map((stop) => {
      const photo = STOP_PHOTOS[stop.id]
      if (!photo) throw new Error(`The Tokyo guide has no photo for ${stop.id}`)
      return { ...stop, photo, phrases: stop.phrases.map(resolvePhrase) }
    }),
  }))
}
