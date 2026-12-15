import { useEffect, type RefObject } from 'react'
import { speak } from './speech'

// Lets a swipe or smooth scroll settle, so cards passed on the way stay silent.
const SETTLE_MS = 350

/** Says `word` once its card has settled and its photo is showing. */
export function useAutoplay(word: string, index: number, enabled: boolean, listRef: RefObject<HTMLOListElement | null>) {
  useEffect(() => {
    if (!enabled) return
    let cancelled = false
    const cleanups: (() => void)[] = []

    const play = () => {
      if (cancelled) return
      // Browsers block speech until the first tap or key press on the site, so wait for one.
      if (navigator.userActivation?.hasBeenActive === false) {
        const onGesture = (event: Event) => {
          // The tap that mutes must not play the word first.
          if (event.target instanceof Element && event.target.closest('[data-autoplay]')) return
          stopWaiting()
          if (!cancelled) speak(word)
        }
        const stopWaiting = () => {
          document.removeEventListener('pointerup', onGesture)
          document.removeEventListener('keydown', onGesture)
        }
        document.addEventListener('pointerup', onGesture)
        document.addEventListener('keydown', onGesture)
        cleanups.push(stopWaiting)
        return
      }
      speak(word)
    }

    const timer = window.setTimeout(() => {
      const image = listRef.current?.children[index]?.querySelector('img')
      if (!image || image.complete) {
        play()
        return
      }
      // A missing photo must not leave the card silent.
      image.addEventListener('load', play, { once: true })
      image.addEventListener('error', play, { once: true })
      cleanups.push(() => {
        image.removeEventListener('load', play)
        image.removeEventListener('error', play)
      })
    }, SETTLE_MS)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
      cleanups.forEach((cleanup) => cleanup())
    }
  }, [word, index, enabled, listRef])
}
