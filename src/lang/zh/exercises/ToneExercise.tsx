import { useMemo, useState, type FormEvent } from 'react'
import { Check, Volume2, X } from 'lucide-react'
import { ExerciseLayout } from '@/components/ExerciseLayout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { ZhEntry } from '@/lib/entry'
import { numberedToMarked, parseNumbered, pinyinMatches, spokenTones, syllableChars } from '@/lib/pinyin'
import { say } from '@/lib/speech'
import { Rating } from '@/lib/srs'
import { cn } from '@/lib/utils'
import { useExerciseAudio } from '@/study/useExerciseAudio'
import type { ExerciseProps } from '@/study/types'

const TONES = [1, 2, 3, 4, 5] as const

type Syllable = { base: string; tone: number; spoken: number }

function syllablesOf(entry: ZhEntry): Syllable[] {
  const parsed = parseNumbered(entry.pinyinNumbered)
  const spoken = spokenTones(syllableChars(entry.simplified, parsed.length), entry.tones)
  return parsed.map((s, i) => ({ base: s.letters, tone: entry.tones[i], spoken: spoken[i] }))
}

const toNumbered = (syllables: Syllable[], key: 'tone' | 'spoken') =>
  syllables.map((s) => `${s.base}${s[key]}`).join(' ')

export function ToneExercise({ entry, onAnswer }: ExerciseProps<ZhEntry>) {
  const syllables = useMemo(() => syllablesOf(entry), [entry])
  const changed = syllables.some((s) => s.spoken !== s.tone)
  const [chosen, setChosen] = useState<(number | null)[]>(() => syllables.map(() => null))
  const [typed, setTyped] = useState('')
  const [result, setResult] = useState<boolean | null>(null)
  const audio = useExerciseAudio(entry.id, () => say(entry.simplified, 'zh', entry.audio[0]))

  const usingTyped = typed.trim() !== ''
  const canCheck = audio.heard && (usingTyped || chosen.every((t) => t !== null))

  function check(e?: FormEvent) {
    e?.preventDefault()
    if (!canCheck || result !== null) return
    // What you hear (after tone changes) and the dictionary tones are both right.
    const correct = usingTyped
      ? pinyinMatches(typed, [toNumbered(syllables, 'spoken'), toNumbered(syllables, 'tone')])
      : chosen.every((t, i) => t === syllables[i].spoken) || chosen.every((t, i) => t === syllables[i].tone)
    setResult(correct)
  }

  const answered = result !== null
  const written = syllables.map((s) => numberedToMarked(`${s.base}${s.tone}`)).join(' ')
  const said = syllables.map((s) => numberedToMarked(`${s.base}${s.spoken}`)).join(' ')

  return (
    <ExerciseLayout
      actions={
        answered ? (
          <Button size="lg" className="w-full" onClick={() => onAnswer(result ? Rating.Good : Rating.Again)}>
            Continuar
          </Button>
        ) : (
          <Button size="lg" className="w-full" disabled={!canCheck} onClick={() => check()}>
            {audio.heard ? 'Comprobar' : 'Escucha primero el audio'}
          </Button>
        )
      }
    >
      <p className="text-sm text-muted-foreground">Escucha y elige el tono de cada sílaba, tal como suena</p>
      <Button
        type="button"
        variant={audio.failed ? 'default' : 'outline'}
        size="icon-lg"
        className="size-16 rounded-full"
        aria-label={audio.failed ? 'Escuchar' : 'Volver a escuchar'}
        onClick={audio.play}
      >
        <Volume2 className="size-6" />
      </Button>
      {audio.failed && <p className="text-sm text-amber-800">No se ha podido reproducir solo. Toca el altavoz.</p>}

      <div className="flex w-full max-w-md flex-col gap-3">
        {syllables.map((syllable, i) => (
          <div key={i} role="radiogroup" aria-label={`Tono de la sílaba ${i + 1}`} className="grid grid-cols-5 gap-2">
            {TONES.map((tone) => {
              const selected = chosen[i] === tone
              const isRight = answered && syllable.spoken === tone
              const isWrong = answered && selected && !result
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
                    isWrong && !isRight && 'border-red-500 bg-red-50 text-red-900',
                    isRight && 'border-emerald-500 bg-emerald-50 text-emerald-900',
                    usingTyped && !answered && 'opacity-40',
                  )}
                >
                  {numberedToMarked(`${syllable.base}${tone}`)}
                </button>
              )
            })}
          </div>
        ))}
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
          <p className="text-xl">{changed ? said : written}</p>
          {changed && (
            <p className="text-sm">
              Se escribe <span className="font-medium">{written}</span>, pero se dice{' '}
              <span className="font-medium">{said}</span> por un cambio de tono.
            </p>
          )}
          <p lang="en" className="text-sm text-muted-foreground">
            {entry.glosses[0]}
          </p>
        </div>
      )}
    </ExerciseLayout>
  )
}
