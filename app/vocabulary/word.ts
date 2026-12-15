export type VocabularyWord = {
  kana: string
  romaji: string
  /** English meaning, checked against JMdict. Also used as the photo's alt text. */
  meaning: string
  alternatives?: string[]
  /** Absent until a photo has been chosen and reviewed. */
  imageUrl?: string
}

const BLOB_HOST = 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/'

/** A validated word that has no photo yet. */
export function textWord(kana: string, romaji: string, meaning: string, alternatives?: string[]): VocabularyWord {
  return { kana, romaji, meaning, alternatives }
}

/** A word whose photo is public/words/<romaji>.webp. Sources are in public/words/CREDITS.md. */
export function photoWord(kana: string, romaji: string, meaning: string, alternatives?: string[]): VocabularyWord {
  return { kana, romaji, meaning, alternatives, imageUrl: `/words/${romaji}.webp` }
}

/** A word from the first deck, whose photo is in Vercel Blob storage. */
export function blobWord(kana: string, romaji: string, meaning: string, file: string, alternatives?: string[]): VocabularyWord {
  return { kana, romaji, meaning, alternatives, imageUrl: `${BLOB_HOST}${file}` }
}

export function buildDecks(words: VocabularyWord[], decks: Record<string, string>): Record<string, VocabularyWord[]> {
  const wordByKana = new Map(words.map((word) => [word.kana, word]))
  return Object.fromEntries(
    Object.entries(decks).map(([character, names]) => [
      character,
      names.split(' ').map((name) => {
        const word = wordByKana.get(name)
        if (!word || !name.includes(character)) throw new Error(`Bad word in the ${character} deck: ${name}`)
        return word
      }),
    ]),
  )
}
