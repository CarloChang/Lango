import { useState } from 'react'
import { Check, Volume2, X } from 'lucide-react'
import { ExerciseLayout } from '@/components/ExerciseLayout'
import { Button } from '@/components/ui/button'
import { syllableAudioUrl, textAudioUrl } from '@/course/audio'
import type { LessonExercise } from '@/course/types'
import type { Lang } from '@/lib/languages'
import { playFile, say } from '@/lib/speech'
import { cn } from '@/lib/utils'
import { useExerciseAudio } from '@/study/useExerciseAudio'

type ChoiceLike = Extract<LessonExercise, { type: 'choice' | 'image-choice' | 'listen-choose' | 'listen-word' }>

type Props = { exercise: ChoiceLike; lang: Lang; onDone: (correct: boolean | null) => void }

/** Display order of the options: text questions are shuffled so the answer's position can't be memorised. */
function optionOrder(exercise: ChoiceLike): number[] {
  const order = exercise.options.map((_, i) => i)
  if (exercise.type === 'listen-choose') return order // syllable sets read best in tone order
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  return order
}

function play(exercise: ChoiceLike, lang: Lang) {
  if (exercise.type === 'listen-choose') return playFile(syllableAudioUrl(lang, exercise.audio))
  if (exercise.type === 'listen-word') return say(exercise.text, lang, textAudioUrl(lang, exercise.text))
  return Promise.resolve(true)
}

export function ChoiceExercise({ exercise, lang, onDone }: Props) {
  const [picked, setPicked] = useState<number | null>(null)
  const [order] = useState(() => optionOrder(exercise))
  const [imageFailed, setImageFailed] = useState(false)
  const listening = exercise.type === 'listen-choose' || exercise.type === 'listen-word'
  const visual = exercise.type === 'image-choice'
  const answered = picked !== null
  const correct = picked === exercise.answer
  // Listening questions can't be answered until the audio has actually played.
  const audioKey = exercise.type === 'listen-choose' ? exercise.audio : exercise.type === 'listen-word' ? exercise.text : ''
  const audio = useExerciseAudio(audioKey, () => play(exercise, lang), listening)

  const prompt =
    exercise.prompt ?? (exercise.type === 'listen-choose' ? 'Escucha: ¿qué sílaba es?' : 'Escucha y elige')

  return (
    <ExerciseLayout
      actions={
        listening && audio.failed && !audio.heard ? (
          <Button size="lg" variant="outline" className="w-full" onClick={() => onDone(null)}>
            Saltar por falta de audio
          </Button>
        ) : (
          <Button size="lg" className="w-full" disabled={!answered} onClick={() => onDone(correct)}>
            Continuar
          </Button>
        )
      }
    >
      <p className="max-w-md text-lg font-medium">{prompt}</p>
      {visual && (
        imageFailed ? (
          <p className="w-full max-w-sm rounded-xl border bg-card p-4 text-sm">{exercise.image.alt}</p>
        ) : (
          <img
            src={exercise.image.src}
            alt={exercise.image.alt}
            onError={() => setImageFailed(true)}
            className="aspect-[3/2] w-full max-w-sm rounded-xl border bg-muted object-cover"
          />
        )
      )}
      {listening && (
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
      )}
      {listening && audio.failed && !audio.heard && (
        <p className="text-sm text-amber-800">No se ha podido reproducir solo. Toca el altavoz para escuchar.</p>
      )}

      <div
        className={cn('grid w-full max-w-md gap-2', (listening || visual) && exercise.options.length <= 4 && 'grid-cols-2')}
        role="group"
        aria-label="Opciones"
      >
        {order.map((i) => {
          const option = exercise.options[i]
          const isAnswer = i === exercise.answer
          const isPicked = i === picked
          return (
            <button
              key={option}
              type="button"
              aria-pressed={isPicked}
              lang={visual ? (lang === 'zh' ? 'zh-CN' : lang) : undefined}
              disabled={answered || !audio.heard}
              onClick={() => setPicked(i)}
              className={cn(
                'flex min-h-12 items-center justify-center gap-2 rounded-xl border px-4 py-3 text-base transition-colors',
                'hover:bg-accent active:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none',
                'disabled:cursor-default disabled:hover:bg-transparent',
                listening && 'text-xl',
                visual && (lang === 'zh' ? 'font-hanzi text-2xl' : 'text-lg'),
                answered && isAnswer && 'border-emerald-500 bg-emerald-50 text-emerald-900 disabled:hover:bg-emerald-50',
                answered && isPicked && !isAnswer && 'border-red-500 bg-red-50 text-red-900 disabled:hover:bg-red-50',
              )}
            >
              {answered && isAnswer && <Check className="size-4 shrink-0" aria-hidden />}
              {answered && isPicked && !isAnswer && <X className="size-4 shrink-0" aria-hidden />}
              {option}
            </button>
          )
        })}
      </div>

      {answered && (
        <p
          role="status"
          className={cn('max-w-md text-sm', correct ? 'text-emerald-800' : 'text-red-800')}
        >
          <span className="font-semibold">{correct ? '¡Correcto!' : 'No era esa.'}</span>
          {exercise.explanation && <span className="text-foreground"> {exercise.explanation}</span>}
        </p>
      )}
    </ExerciseLayout>
  )
}
