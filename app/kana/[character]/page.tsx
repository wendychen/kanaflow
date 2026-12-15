import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { allHiraganaCharacters, allKatakanaCharacters } from '../../kana-data'
import { decksByScript, vocabularyByKana } from '../../vocabulary'
import { jlptLevels } from '@/lib/jlpt-levels'
import WordPractice from './word-practice'

type KanaWordPageProps = {
  params: Promise<{ character: string }>
}

// Every valid page is known at build time, so none needs a server render.
export const dynamicParams = false

export function generateStaticParams() {
  return [...allHiraganaCharacters, ...allKatakanaCharacters].map((character) => ({ character }))
}

function decodeCharacter(character: string) {
  try {
    return decodeURIComponent(character)
  } catch {
    return character
  }
}

export async function generateMetadata({ params }: KanaWordPageProps): Promise<Metadata> {
  const { character: rawCharacter } = await params
  const character = decodeCharacter(rawCharacter)
  return {
    title: `Words with ${character}`,
    description: `Listen to words with ${character}, see what they mean and type them in romaji.`,
  }
}

export default async function KanaWordPage({ params }: KanaWordPageProps) {
  const { character: rawCharacter } = await params
  const character = decodeCharacter(rawCharacter)
  const isHiragana = allHiraganaCharacters.has(character)
  if (!isHiragana && !allKatakanaCharacters.has(character)) notFound()
  const script = isHiragana ? 'hiragana' : 'katakana'

  return <WordPractice character={character} words={(vocabularyByKana[character] ?? []).map((word) => ({ ...word, level: jlptLevels.get(word.kana) }))} availableKana={Object.keys(decksByScript[script])} />
}
