import type { Metadata } from 'next'
import { deckSummaries } from '../vocabulary'
import { DeckList } from './deck-list'

export const metadata: Metadata = {
  title: 'Words',
  description: 'Photo word decks for each kana.',
}

export default function WordsPage() {
  return <DeckList decks={deckSummaries()} />
}
