import {
  additionalHiraganaRows,
  additionalKatakanaRows,
  gojuonRows,
  smallKanaRows,
  voicedRows,
  type KanaScript,
} from '@/app/kana-data'

export type Kana = { character: string; romaji: string }
/** `id` is the first character. Saved progress is keyed by it, so never reorder a set's first kana. */
export type KanaSet = { id: string; label: string; script: KanaScript; kana: Kana[] }

const cells = [...gojuonRows, ...voicedRows, ...smallKanaRows, ...additionalHiraganaRows].flatMap((row) =>
  row.cells.flatMap((cell) => (cell ? [cell] : [])),
)

// Labels are romaji, so the picker does not give away answers in the from-memory round.
const SETS = [
  ['Vowels', 'あいうえお'],
  ['K row', 'かきくけこ'],
  ['S row', 'さしすせそ'],
  ['T row', 'たちつてと'],
  ['N row', 'なにぬねの'],
  ['H row', 'はひふへほ'],
  ['M row', 'まみむめも'],
  ['Y and W rows', 'やゆよわを'],
  ['R row', 'らりるれろ'],
  ['N and review', 'んわをらろ'],
  ['G row', 'がぎぐげご'],
  ['Z row', 'ざじずぜぞ'],
  ['D row', 'だぢづでど'],
  ['B row', 'ばびぶべぼ'],
  ['P row', 'ぱぴぷぺぽ'],
  ['Small vowels', 'ぁぃぅぇぉ'],
  ['Small ya, yu, yo, tsu, wa', 'ゃゅょっゎ'],
  ['Rare kana', 'ゕゖゔゐゑ'],
] as const

const SMALL_KANA = new Set('ぁぃぅぇぉゃゅょっゎゕゖァィゥェォャュョッヮヵヶ')

function buildSets(script: KanaScript): KanaSet[] {
  return SETS.map(([label, characters]) => {
    const kana = Array.from(characters, (hiragana) => {
      const cell = cells.find((candidate) => candidate.hiragana === hiragana)
      if (!cell) throw new Error(`Unknown kana: ${hiragana}`)
      return { character: script === 'hiragana' ? hiragana : cell.katakana, romaji: cell.romaji }
    })
    return { id: kana[0].character, label, script, kana }
  })
}

const oldVoicedKana = additionalKatakanaRows.flatMap((row) =>
  row.cells.flatMap((cell) => (cell ? [{ character: cell.katakana, romaji: cell.romaji }] : [])),
)

export const kanaSets: Record<KanaScript, KanaSet[]> = {
  hiragana: buildSets('hiragana'),
  katakana: [
    ...buildSets('katakana'),
    { id: oldVoicedKana[0].character, label: 'Old voiced kana', script: 'katakana', kana: oldVoicedKana },
  ],
}

export const allSets = [...kanaSets.hiragana, ...kanaSets.katakana]

/** How a kana is named where the character itself is hidden, such as "small tsu". */
export function readingOf({ character, romaji }: Kana) {
  return SMALL_KANA.has(character) ? `small ${romaji}` : romaji
}

export function findSetFor(character: string) {
  return allSets.find((set) => set.kana.some((kana) => kana.character === character))
}
