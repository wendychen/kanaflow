// Speech engines stay silent on a lone small kana, so play the full-size one.
const SMALL = 'ぁぃぅぇぉゃゅょっゎゕゖァィゥェォャュョッヮヵヶ'
const FULL = 'あいうえおやゆよつわかけアイウエオヤユヨツワカケ'

/** Returns false when the browser has no speech synthesis. */
export function speak(text: string) {
  if (!('speechSynthesis' in window)) return false
  const index = SMALL.indexOf(text)
  const utterance = new SpeechSynthesisUtterance(text.length === 1 && index >= 0 ? FULL[index] : text)
  utterance.lang = 'ja-JP'
  utterance.rate = 0.8
  window.speechSynthesis.cancel()
  window.speechSynthesis.speak(utterance)
  return true
}
