import type { Metadata } from 'next'
import { CHECKED_ON, EMERGENCY } from './guide'
import { getTours } from './resolve'
import { TokyoGuide } from './tokyo-guide'

export const metadata: Metadata = {
  title: 'Tokyo guide',
  description: 'A map of Tokyo with travel and living tours, useful phrases and the JLPT level of their words.',
}

export default function TokyoPage() {
  return <TokyoGuide tours={getTours()} emergency={EMERGENCY} checkedOn={CHECKED_ON} />
}
