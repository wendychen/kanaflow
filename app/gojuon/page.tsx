import type { Metadata } from 'next'
import { deckSummaries } from '../vocabulary'
import KanaChart from './kana-chart'

export const metadata: Metadata = {
  title: 'Kana chart',
  description: 'The full hiragana and katakana chart, with sound, writing practice and words.',
}

export default function GojuonPage() {
  return <KanaChart decks={deckSummaries(5)} />
}
