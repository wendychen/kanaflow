import type { KanaScript } from '@/app/kana-data'

const SCRIPTS = [['hiragana', 'Hiragana'], ['katakana', 'Katakana']] as const

export function ScriptToggle({ value, onChange, disabled }: { value: KanaScript; onChange: (script: KanaScript) => void; disabled?: boolean }) {
  return (
    <div role="group" aria-label="Script" className="flex shrink-0 rounded-xl bg-sand">
      {SCRIPTS.map(([script, label]) => (
        <button
          key={script}
          type="button"
          disabled={disabled}
          aria-pressed={script === value}
          onClick={() => onChange(script)}
          className={`min-h-11 rounded-xl border px-3 text-xs font-semibold sm:text-sm ${script === value ? 'border-line bg-card text-brand' : 'border-transparent text-muted'}`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
