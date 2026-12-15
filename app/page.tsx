'use client'

import Link from 'next/link'
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { BookOpen, Check, Flame, RotateCcw, Sparkles, Volume2, VolumeX, X } from 'lucide-react'
import { encodeStroke, INK_COLOR, INK_SIZE, INK_WIDTH, inkToPath, type Point } from '@/lib/ink'
import { beginLiveStroke, endLiveStroke, removeLiveStroke } from '@/lib/live-canvas'
import {
  countStreak,
  createSetStore,
  practiceDaysStore,
  preferencesStore,
  recordPracticeDay,
  useSaveFailed,
  useStored,
  type CellProgress,
} from '@/lib/practice-storage'

type Kana = [character: string, reading: string]
type KanaGroup = { label: string; kana: Kana[] }

function createGroup(label: string, characters: string, readings: string[]): KanaGroup {
  return {
    label,
    kana: Array.from(characters, (character, index) => [character, readings[index]] as Kana),
  }
}

const hiraganaGroups: KanaGroup[] = [
  createGroup('あ行', 'あいうえお', ['a', 'i', 'u', 'e', 'o']),
  createGroup('か行', 'かきくけこ', ['ka', 'ki', 'ku', 'ke', 'ko']),
  createGroup('さ行', 'さしすせそ', ['sa', 'shi', 'su', 'se', 'so']),
  createGroup('た行', 'たちつてと', ['ta', 'chi', 'tsu', 'te', 'to']),
  createGroup('な行', 'なにぬねの', ['na', 'ni', 'nu', 'ne', 'no']),
  createGroup('は行', 'はひふへほ', ['ha', 'hi', 'fu', 'he', 'ho']),
  createGroup('ま行', 'まみむめも', ['ma', 'mi', 'mu', 'me', 'mo']),
  createGroup('や・わ行', 'やゆよわを', ['ya', 'yu', 'yo', 'wa', 'wo']),
  createGroup('ら行', 'らりるれろ', ['ra', 'ri', 'ru', 're', 'ro']),
  createGroup('ん・まとめ', 'んわをらろ', ['n', 'wa', 'wo', 'ra', 'ro']),
  createGroup('が行', 'がぎぐげご', ['ga', 'gi', 'gu', 'ge', 'go']),
  createGroup('ざ行', 'ざじずぜぞ', ['za', 'ji', 'zu', 'ze', 'zo']),
  createGroup('だ行', 'だぢづでど', ['da', 'ji', 'zu', 'de', 'do']),
  createGroup('ば行', 'ばびぶべぼ', ['ba', 'bi', 'bu', 'be', 'bo']),
  createGroup('ぱ行', 'ぱぴぷぺぽ', ['pa', 'pi', 'pu', 'pe', 'po']),
  createGroup('小さい あ行', 'ぁぃぅぇぉ', ['a', 'i', 'u', 'e', 'o']),
  createGroup('小さい や・つ・わ', 'ゃゅょっゎ', ['ya', 'yu', 'yo', 'tsu', 'wa']),
  createGroup('まれな文字', 'ゕゖゔゐゑ', ['ka', 'ke', 'vu', 'wi', 'we']),
]

function toKatakana(character: string) {
  return String.fromCharCode(character.charCodeAt(0) + 0x60)
}

function toKatakanaLabel(label: string) {
  if (label === 'や・わ行') return 'ヤ・ワ行'
  if (label === 'ん・まとめ') return 'ン・まとめ'
  if (label === '小さい や・つ・わ') return '小さい ヤ・ツ・ワ'
  return label.replace(/([ぁ-ゖ])行$/, (row) => `${toKatakana(row[0])}行`)
}

const katakanaGroups: KanaGroup[] = hiraganaGroups.map(({ label, kana }) => ({
  label: toKatakanaLabel(label),
  kana: kana.map(([character, reading]) => [toKatakana(character), reading] as Kana),
}))
katakanaGroups.push({
  label: '濁点つき旧仮名',
  kana: [['ヷ', 'va'], ['ヸ', 'vi'], ['ヹ', 've'], ['ヺ', 'vo']],
})

function createPracticeSequence(kanaCount: number, cellCount: number, seed: number) {
  if (kanaCount <= 0) return []

  let randomState = seed >>> 0
  const random = () => {
    randomState = (Math.imul(randomState, 1664525) + 1013904223) >>> 0
    return randomState / 4294967296
  }
  const remaining = Array.from(
    { length: kanaCount },
    (_, index) => Math.floor(cellCount / kanaCount) + (index < cellCount % kanaCount ? 1 : 0),
  )
  const sequence: number[] = []

  for (let position = 0; position < cellCount; position += 1) {
    const available = remaining
      .map((count, index) => ({ count, index }))
      .filter(({ count }) => count > 0)
    const withoutRepeat = available.filter(({ index }) => index !== sequence[position - 1])
    const choices = withoutRepeat.length > 0 ? withoutRepeat : available
    const highestCount = Math.max(...choices.map(({ count }) => count))
    const mostNeeded = choices.filter(({ count }) => count === highestCount)
    const selected = mostNeeded[Math.floor(random() * mostNeeded.length)]

    sequence.push(selected.index)
    remaining[selected.index] -= 1
  }

  return sequence
}

function speak(text: string) {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'ja-JP'
    utterance.rate = 0.75
    window.speechSynthesis.speak(utterance)
  }
}

type WritingCellProps = {
  index: number
  kana: Kana
  progress?: CellProgress
  onStroke: (index: number, stroke: string) => void
  onDone: (index: number, character: string) => void
  onClear: (index: number) => void
}

const WritingCell = memo(function WritingCell({ index, kana, progress, onStroke, onDone, onClear }: WritingCellProps) {
  const layerRef = useRef<HTMLDivElement>(null)
  const activeStroke = useRef<{ pointerId: number; points: Point[]; paint: (from: Point, to: Point) => void } | null>(null)
  const ink = progress?.ink
  const done = progress?.done ?? false
  const canComplete = !done && Boolean(ink?.length)
  const inkPath = useMemo(() => inkToPath(ink ?? []), [ink])

  // Swap live ink for saved SVG in the same frame, so a finished stroke never flickers.
  useLayoutEffect(() => {
    if (!activeStroke.current && layerRef.current) removeLiveStroke(layerRef.current)
  }, [ink])
  // A pad can unmount mid-stroke, and must not keep the shared canvas busy.
  useLayoutEffect(() => () => {
    if (activeStroke.current) endLiveStroke()
  }, [])

  const point = (event: React.PointerEvent<HTMLDivElement>): Point => {
    const rect = event.currentTarget.getBoundingClientRect()
    const scale = (value: number, size: number) => Math.round(Math.min(INK_SIZE, Math.max(0, value * (INK_SIZE / size))))
    return { x: scale(event.clientX - rect.left, rect.width), y: scale(event.clientY - rect.top, rect.height) }
  }
  const start = (event: React.PointerEvent<HTMLDivElement>) => {
    if (done || !layerRef.current || event.button !== 0) return
    const paint = beginLiveStroke(layerRef.current)
    if (!paint) return
    const position = point(event)
    activeStroke.current = { pointerId: event.pointerId, points: [position], paint }
    event.currentTarget.setPointerCapture(event.pointerId)
    paint(position, position)
  }
  const draw = (event: React.PointerEvent<HTMLDivElement>) => {
    const stroke = activeStroke.current
    if (stroke?.pointerId !== event.pointerId) return
    const position = point(event)
    const previous = stroke.points[stroke.points.length - 1]
    if (Math.hypot(position.x - previous.x, position.y - previous.y) < 2) return
    stroke.points.push(position)
    stroke.paint(previous, position)
  }
  const end = (event: React.PointerEvent<HTMLDivElement>) => {
    const stroke = activeStroke.current
    if (stroke?.pointerId !== event.pointerId) return
    activeStroke.current = null
    endLiveStroke()
    onStroke(index, encodeStroke(stroke.points))
  }
  // Keyboard and switch users cannot draw, so Enter or Space on the pad counts as practice.
  const completeWithKeyboard = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    if (!done && !event.repeat) onDone(index, kana[0])
  }
  return <article className={`writing-cell relative rounded-xl border p-2 transition-colors ${done ? 'border-[#c9aa62] bg-[#fff7dd]' : 'border-[#e5d8c5] bg-[#fffaf0]'}`}>
    <div className="flex items-center justify-between px-1"><span className="font-serif text-lg text-[#332d28]">{kana[0]}</span><span className="font-mono text-[9px] text-[#675c52]">{kana[1]}</span></div>
    <div className="relative mt-1 aspect-square overflow-hidden rounded-lg border border-dashed border-[#ddcdb7] bg-[#fcf7ed]" style={{ backgroundImage: 'linear-gradient(#eadfce 1px, transparent 1px), linear-gradient(90deg, #eadfce 1px, transparent 1px)', backgroundSize: '50% 50%' }}>
      <div className="pointer-events-none absolute inset-0 grid place-items-center font-serif text-[62px] leading-none text-[#be3a2e]/[0.10]">{kana[0]}</div>
      {inkPath && <svg viewBox={`0 0 ${INK_SIZE} ${INK_SIZE}`} className="pointer-events-none absolute inset-0 size-full" aria-hidden="true"><path data-ink d={inkPath} fill="none" stroke={INK_COLOR} strokeWidth={INK_WIDTH} strokeLinecap="round" strokeLinejoin="round" /></svg>}
      <div ref={layerRef} className="pointer-events-none absolute inset-0" />
      <div data-pad className="relative size-full touch-none select-none focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#be3a2e]" onPointerDown={start} onPointerMove={draw} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end} onKeyDown={completeWithKeyboard} tabIndex={0} role="button" aria-disabled={done} aria-label={`${kana[0]}を書く。キーボードでは Enter で完了`} />
      {done && <div className="absolute right-1 top-1 grid size-5 place-items-center rounded-full bg-[#c9aa62] text-[#332d28]"><Check className="size-3" /></div>}
    </div>
    <div className="mt-1 flex gap-1"><button onClick={() => onClear(index)} className="grid size-11 shrink-0 place-items-center rounded-md text-[#675c52] hover:bg-[#f5eadb]" aria-label={`${kana[0]}を書き直す`}><RotateCcw className="size-3" /></button><button onClick={() => onDone(index, kana[0])} disabled={!canComplete} className={`flex h-11 min-w-0 flex-1 items-center justify-center rounded-md text-xs font-bold ${canComplete ? 'bg-[#be3a2e] text-[#fff8e8]' : 'bg-[#efe4d2] text-[#675c52]'}`}>{done ? 'できた' : '完了'}</button></div>
  </article>
})

export default function Page() {
  const preferences = useStored(preferencesStore)
  const script = preferences?.script ?? 'ひらがな'
  const isMuted = preferences?.muted ?? false
  const groups = script === 'ひらがな' ? hiraganaGroups : katakanaGroups
  const groupIndex = Math.max(0, groups.findIndex(({ kana }) => kana[0][0] === preferences?.group))
  const practiceGroup = groups[groupIndex]
  const practiceSet = practiceGroup.kana
  const setId = practiceSet[0][0]
  const setStore = useMemo(() => createSetStore(setId), [setId])
  const progress = useStored(setStore)
  const practiceDays = useStored(practiceDaysStore)
  const saveFailed = useSaveFailed()
  const ready = preferences !== null && progress !== null
  const practiceRound = progress?.round ?? 0
  const [showWin, setShowWin] = useState(false)
  const winTimer = useRef<number | undefined>(undefined)
  const allKanaCount = new Set(groups.flatMap(({ kana }) => kana.map(([character]) => character))).size
  const sequenceSeed = setId.charCodeAt(0) * 1_000 + practiceRound
  const sequence = useMemo(
    () => createPracticeSequence(practiceSet.length, 100, sequenceSeed),
    [practiceSet.length, sequenceSeed],
  )
  const completedCount = Object.values(progress?.cells ?? {}).filter(({ done }) => done).length

  useEffect(() => () => window.clearTimeout(winTimer.current), [])

  const addStroke = useCallback((index: number, stroke: string) => {
    setStore.update(({ round, cells }) => ({
      round,
      cells: { ...cells, [index]: { done: cells[index]?.done ?? false, ink: [...(cells[index]?.ink ?? []), stroke] } },
    }))
  }, [setStore])

  const markComplete = useCallback((index: number, character: string) => {
    if (setStore.get().cells[index]?.done) return
    setStore.update(({ round, cells }) => ({
      round,
      cells: { ...cells, [index]: { ink: cells[index]?.ink ?? [], done: true } },
    }))
    recordPracticeDay()
    if (!preferencesStore.get().muted) speak(character)
    setShowWin(true)
    window.clearTimeout(winTimer.current)
    winTimer.current = window.setTimeout(() => setShowWin(false), 1800)
  }, [setStore])

  const clearCell = useCallback((index: number) => {
    setStore.update(({ round, cells }) => {
      const next = { ...cells }
      delete next[index]
      return { round, cells: next }
    })
  }, [setStore])

  const reset = () => {
    const hasWork = Object.keys(setStore.get().cells).length > 0
    if (hasWork && !window.confirm('このセットの練習を全部消しますか？')) return
    setStore.update(({ round }) => ({ round: round + 1, cells: {} }))
    setShowWin(false)
  }

  const selectSet = (nextScript: typeof script, group: string) => {
    preferencesStore.update((current) => ({ ...current, script: nextScript, group }))
    setShowWin(false)
  }

  return <main className="min-h-screen overflow-x-hidden bg-[#f7f1e5] text-[#2f2b27]">
    <div className="mx-auto flex min-h-screen w-full max-w-[720px] flex-col px-4 pb-8 pt-5 sm:px-7">
      <header className="flex items-center justify-between"><div className="flex items-center gap-3"><img src="/logo.svg" width={48} height={48} alt="" className="size-12" /><div><p className="font-serif text-[19px] font-semibold tracking-tight">ことばの森</p><p className="text-[11px] tracking-[0.18em] text-[#675c52]">かなの練習</p></div></div><div className="flex items-center gap-2 rounded-full border border-[#dfd2bf] bg-[#fffaf0]/75 px-3 py-2 text-sm font-semibold"><Flame className="size-4 fill-[#d98c3f] text-[#d98c3f]" /> {practiceDays ? countStreak(practiceDays) : '–'}日</div></header>
      <section className="mt-8"><div className="flex items-end justify-between gap-4"><div><p className="mb-1 text-xs font-semibold tracking-[0.15em] text-[#be3a2e]">今日の練習</p><h1 className="font-serif text-[31px] font-semibold leading-tight">{practiceSet.length}文字を、100回<br />なぞってみよう</h1></div><div className="pb-1 text-right"><p className="text-2xl font-semibold">{ready ? completedCount : '–'}<span className="text-sm text-[#675c52]"> / 100</span></p><p className="text-[11px] text-[#675c52]">できたマス</p></div></div><div className="mt-5 h-2 overflow-hidden rounded-full bg-[#e7dac8]" role="progressbar" aria-label="できたマス" aria-valuemin={0} aria-valuemax={100} aria-valuenow={completedCount}><div className="h-full rounded-full bg-[#be3a2e] transition-all" style={{ width: `${completedCount}%` }} /></div><p className="mt-2 text-xs text-[#675c52]">{practiceSet.map(([character]) => character).join(' ・ ')} の順番をランダムに練習中</p></section>
      <div className="mt-4 flex justify-end"><Link href="/gojuon" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#e5d8c5] bg-[#fffaf0] px-3 py-2 text-xs font-semibold text-[#be3a2e] transition hover:bg-[#f5eadb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#be3a2e]"><BookOpen className="size-4" aria-hidden="true" />五十音表を見る</Link></div>
      <div className="mt-6 grid grid-cols-2 rounded-xl bg-[#e9dfcf] p-1.5" role="group" aria-label="文字の種類">{(['ひらがな', 'カタカナ'] as const).map((item) => <button key={item} aria-pressed={script === item} disabled={!ready} onClick={() => { if (item !== script) selectSet(item, '') }} className={`min-h-11 rounded-lg py-2.5 text-sm font-semibold transition-all ${script === item ? 'bg-[#fffaf0] text-[#be3a2e] shadow-sm' : 'text-[#675c52]'}`}>{item}</button>)}</div>
      {saveFailed && <p role="alert" className="mt-4 rounded-xl border border-[#be3a2e] bg-[#fff4ef] p-3 text-sm text-[#8d2923]">このブラウザーに保存できません。ページを閉じると練習は消えます。</p>}
      <section className="mt-4 rounded-2xl border border-[#e8dac5] bg-[#efe4d2]/70 p-3">
        <div className="mb-2 flex items-center justify-between gap-3">
          <label htmlFor="kana-group" className="text-sm font-semibold">練習セット</label>
          <span className="text-[11px] text-[#675c52]">全{allKanaCount}文字</span>
        </div>
        <select id="kana-group" value={groupIndex} disabled={!ready} onChange={(event) => selectSet(script, groups[Number(event.target.value)].kana[0][0])} className="block min-h-11 w-full rounded-xl border border-[#8f8173] bg-[#fffaf0] px-3 py-2.5 text-sm font-semibold text-[#332d28] outline-none focus-visible:ring-2 focus-visible:ring-[#be3a2e]">
          {groups.map((group, index) => <option key={`${group.label}-${index}`} value={index}>{group.label}　{group.kana.map(([character]) => character).join(' ')}</option>)}
        </select>
        <p className="mt-2 text-[11px] text-[#675c52]">基本・濁音・半濁音・小さい文字・まれな文字を収録</p>
      </section>
      <section className="mt-5 rounded-[25px] border border-[#e8dac5] bg-[#fffaf0] p-3 shadow-[0_12px_35px_rgba(98,70,41,0.08)] sm:p-4"><div className="flex items-center justify-between px-1 pb-3"><div><p className="text-sm font-bold">100マス練習</p><p className="text-xs text-[#675c52]">{practiceSet.length}文字を均等に、ランダムな順番で。</p></div><div className="flex gap-1"><button disabled={!ready} aria-pressed={!isMuted} onClick={() => preferencesStore.update((current) => ({ ...current, muted: !current.muted }))} className="grid size-11 place-items-center rounded-full text-[#675c52] hover:bg-[#f5eadb]" aria-label="音声">{isMuted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}</button><button onClick={reset} disabled={!ready} className="grid size-11 place-items-center rounded-full text-[#675c52] hover:bg-[#f5eadb]" aria-label="すべてリセット"><RotateCcw className="size-4" /></button></div></div><div className="writing-grid grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-5">{sequence.map((kanaIndex, index) => <WritingCell key={`${setId}-${practiceRound}-${index}`} index={index} kana={practiceSet[kanaIndex]} progress={progress?.cells[index]} onStroke={addStroke} onDone={markComplete} onClear={clearCell} />)}</div></section>
      <section className="mt-5 flex items-center gap-3 rounded-2xl border border-[#e8dac5] bg-[#efe4d2]/70 p-4"><div className="grid size-10 shrink-0 place-items-center rounded-full bg-[#f9ecd8] text-[#be3a2e]"><Sparkles className="size-5" /></div><div><p className="text-sm font-semibold">小さな一歩も、すごい。</p><p className="mt-0.5 text-xs text-[#675c52]">1マスできるたび、森が少しずつ育つよ。</p></div></section>
    </div>
    {showWin && <div className="fixed inset-x-5 top-5 z-10 mx-auto flex max-w-[470px] items-center gap-3 rounded-2xl border border-[#e6c88f] bg-[#fff8e8] px-4 py-3 shadow-xl" role="status"><div className="grid size-9 place-items-center rounded-full bg-[#e7b33b] text-[#332d28]"><Sparkles className="size-4" /></div><div><p className="text-sm font-bold">すばらしい！</p><p className="text-xs text-[#675c52]">1マスできたね。次もいこう。</p></div><button className="ml-auto grid size-11 shrink-0 place-items-center text-[#675c52]" onClick={() => setShowWin(false)} aria-label="閉じる"><X className="size-4" /></button></div>}
  </main>
}
