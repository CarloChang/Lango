import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Check, X } from 'lucide-react'
import { ExerciseLayout } from '@/components/ExerciseLayout'
import { SpeakButton } from '@/components/SpeakButton'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { ZhEntry } from '@/lib/entry'
import { numberedToMarked, pinyinMatches } from '@/lib/pinyin'
import { say } from '@/lib/speech'
import { Rating } from '@/lib/srs'
import { cn } from '@/lib/utils'
import type { ExerciseProps } from '@/study/types'

const TONES = [1, 2, 3, 4, 5] as const

type Syllable = { base: string; tone: number; choosable: boolean }

function syllablesOf(entry: ZhEntry): Syllable[] {
  return entry.pinyinNumbered.split(' ').map((s, i) => {
    const base = s.replace(/[0-5]$/, '').replace(/u:|v/g, 'ü')
    // Erhua "r" has no vowel to mark, so there is nothing to choose.
    return { base, tone: entry.tones[i], choosable: /[aeiouü]/.test(base) }
  })
}

export function ToneExercise({ entry, onAnswer }: ExerciseProps<ZhEntry>) {
  const syllables = useMemo(() => syllablesOf(entry), [entry])
  const [chosen, setChosen] = useState<(number | null)[]>(() => syllables.map((s) => (s.choosable ? null : 5)))
  const [typed, setTyped] = useState('')
  const [result, setResult] = useState<boolean | null>(null)

  useEffect(() => {
    void say(entry.simplified, 'zh', entry.audio[0])
  }, [entry])

  const usingTyped = typed.trim() !== ''
  const canCheck = usingTyped || chosen.every((t) => t !== null)

  function check(e?: FormEvent) {
    e?.preventDefault()
    if (!canCheck || result !== null) return
    const correct = usingTyped
      ? pinyinMatches(typed, entry.pinyin)
      : chosen.every((tone, i) => tone === syllables[i].tone)
    setResult(correct)
  }

  const answered = result !== null

  return (
    <ExerciseLayout
      actions={
        answered ? (
          <Button size="lg" className="w-full" onClick={() => onAnswer(result ? Rating.Good : Rating.Again)}>
            Continuar
          </Button>
        ) : (
          <Button size="lg" className="w-full" disabled={!canCheck} onClick={() => check()}>
            Comprobar
          </Button>
        )
      }
    >
      <p className="text-sm text-muted-foreground">Escucha y elige el tono de cada sílaba</p>
      <SpeakButton text={entry.simplified} lang="zh" audio={entry.audio[0]} label="Volver a escuchar" className="size-16" />

      <div className="flex w-full max-w-md flex-col gap-3">
        {syllables.map((syllable, i) =>
          syllable.choosable ? (
            <div key={i} role="radiogroup" aria-label={`Tono de la sílaba ${i + 1}`} className="grid grid-cols-5 gap-2">
              {TONES.map((tone) => {
                const selected = chosen[i] === tone
                const isRight = answered && syllable.tone === tone
                const isWrong = answered && selected && syllable.tone !== tone
                return (
                  <button
                    key={tone}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    disabled={answered || usingTyped}
                    onClick={() => setChosen((prev) => prev.map((t, j) => (j === i ? tone : t)))}
                    className={cn(
                      'flex min-h-12 items-center justify-center rounded-lg border text-base transition-colors',
                      'focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none',
                      'active:bg-accent disabled:cursor-default',
                      selected && !answered && 'border-primary bg-primary text-primary-foreground',
                      isRight && 'border-emerald-500 bg-emerald-50 text-emerald-900',
                      isWrong && 'border-red-500 bg-red-50 text-red-900',
                      usingTyped && !answered && 'opacity-40',
                    )}
                  >
                    {numberedToMarked(`${syllable.base}${tone}`)}
                  </button>
                )
              })}
            </div>
          ) : null,
        )}
      </div>

      <form onSubmit={check} className="flex w-full max-w-md flex-col gap-2 text-left">
        <Label htmlFor="pinyin">O escribe el pinyin</Label>
        <Input
          id="pinyin"
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          placeholder="ni3 hao3 · nǐ hǎo"
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          disabled={answered}
        />
      </form>

      {answered && (
        <div
          role="status"
          className={cn(
            'flex w-full max-w-md flex-col items-center gap-1 rounded-xl border p-4',
            result ? 'border-emerald-200 bg-emerald-50' : 'border-red-200 bg-red-50',
          )}
        >
          <p className="flex items-center gap-2 font-medium">
            {result ? <Check className="size-5 text-emerald-700" /> : <X className="size-5 text-red-700" />}
            {result ? '¡Correcto!' : 'No era eso'}
          </p>
          <p lang="zh-CN" className="font-hanzi text-4xl">
            {entry.simplified}
          </p>
          <p className="text-xl">{entry.pinyin}</p>
          <p lang="en" className="text-sm text-muted-foreground">
            {entry.glosses[0]}
          </p>
        </div>
      )}
    </ExerciseLayout>
  )
}
