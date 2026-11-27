import { useState, type FormEvent } from 'react'
import { Check, X } from 'lucide-react'
import { ExerciseLayout } from '@/components/ExerciseLayout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { answerMatches } from '@/course/answers'
import type { LessonExercise } from '@/course/types'
import type { Lang } from '@/lib/languages'
import { numberedToMarked, pinyinMatches } from '@/lib/pinyin'
import { cn } from '@/lib/utils'

type Props = {
  exercise: Extract<LessonExercise, { type: 'type' | 'pinyin' }>
  lang: Lang
  onDone: (correct: boolean) => void
}

const KEYBOARD_HINT: Partial<Record<Lang, string>> = {
  ru: 'Escribe con el teclado ruso. No hace falta poner el acento.',
}

/** Write the answer; shows the expected one after checking. */
export function TypeExercise({ exercise, lang, onDone }: Props) {
  const [value, setValue] = useState('')
  const [result, setResult] = useState<boolean | null>(null)
  const answered = result !== null
  const pinyin = exercise.type === 'pinyin'
  const answer = pinyin ? numberedToMarked(exercise.answers[0]) : exercise.answers[0]
  const keyboardHint = pinyin ? 'Puedes usar números o tildes para los tonos.' : KEYBOARD_HINT[lang]

  function check(e?: FormEvent) {
    e?.preventDefault()
    if (answered || value.trim() === '') return
    setResult(pinyin ? pinyinMatches(value, exercise.answers) : answerMatches(lang, value, exercise.answers))
  }

  return (
    <ExerciseLayout
      actions={
        answered ? (
          <Button size="lg" className="w-full" onClick={() => onDone(Boolean(result))}>
            Continuar
          </Button>
        ) : (
          <Button size="lg" className="w-full" disabled={value.trim() === ''} onClick={() => check()}>
            Comprobar
          </Button>
        )
      }
    >
      <p className="max-w-md text-lg font-medium">{exercise.prompt}</p>
      {exercise.hint && <p className="max-w-md text-sm text-muted-foreground">{exercise.hint}</p>}

      <form onSubmit={check} className="flex w-full max-w-md flex-col gap-2 text-left">
        <Input
          aria-label="Tu respuesta"
          lang={pinyin ? 'zh-Latn' : lang}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          disabled={answered}
          className={cn(
            'text-lg',
            answered && (result ? 'border-emerald-500 bg-emerald-50' : 'border-red-500 bg-red-50'),
          )}
        />
        {keyboardHint && !answered && <p className="text-xs text-muted-foreground">{keyboardHint}</p>}
      </form>

      {answered && (
        <div role="status" className={cn('max-w-md text-sm', result ? 'text-emerald-800' : 'text-red-800')}>
          <p className="flex items-center justify-center gap-1.5 font-semibold">
            {result ? <Check className="size-4" aria-hidden /> : <X className="size-4" aria-hidden />}
            {result ? '¡Correcto!' : 'No es así.'}
          </p>
          {!result && (
            <p className="mt-1 text-foreground">
              Respuesta: <span lang={pinyin ? 'zh-Latn' : lang} className="font-semibold">{answer}</span>
            </p>
          )}
          {exercise.explanation && <p className="mt-1 text-foreground">{exercise.explanation}</p>}
        </div>
      )}
    </ExerciseLayout>
  )
}
