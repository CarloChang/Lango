import { useEffect, useRef, useState } from 'react'
import HanziWriter from 'hanzi-writer'
import { ExerciseLayout } from '@/components/ExerciseLayout'
import { Button } from '@/components/ui/button'
import type { LessonExercise } from '@/course/types'

const SIZE = 240
const MAX_MISTAKES = 3

type Props = {
  exercise: Extract<LessonExercise, { type: 'stroke' }>
  /** null = could not be done (offline); it doesn't count towards the score. */
  onDone: (correct: boolean | null) => void
}

type Status = 'loading' | 'writing' | 'done' | 'error'

/** Trace a character over its grey outline, stroke by stroke. */
export function StrokeExercise({ exercise, onDone }: Props) {
  const target = useRef<HTMLDivElement>(null)
  const writer = useRef<HanziWriter | null>(null)
  const [status, setStatus] = useState<Status>('loading')
  const [mistakes, setMistakes] = useState(0)
  const [gaveUp, setGaveUp] = useState(false)

  useEffect(() => {
    const el = target.current
    if (!el) return
    const w = HanziWriter.create(el, exercise.char, {
      width: SIZE,
      height: SIZE,
      padding: 12,
      showCharacter: false,
      showOutline: true,
      showHintAfterMisses: 2,
      highlightOnComplete: true,
      strokeColor: '#171717',
      drawingColor: '#171717',
      onLoadCharDataSuccess: () => setStatus('writing'),
      onLoadCharDataError: () => setStatus('error'),
    })
    writer.current = w
    w.quiz({
      onComplete: ({ totalMistakes }) => {
        setMistakes(totalMistakes)
        setStatus('done')
      },
    })
    return () => {
      w.cancelQuiz()
      writer.current = null
      el.replaceChildren()
    }
  }, [exercise.char])

  function showStrokes() {
    const w = writer.current
    if (!w) return
    setGaveUp(true)
    w.cancelQuiz()
    w.animateCharacter({ onComplete: () => setStatus('done') })
  }

  const correct = !gaveUp && mistakes <= MAX_MISTAKES

  return (
    <ExerciseLayout
      actions={
        status === 'done' ? (
          <Button size="lg" className="w-full" onClick={() => onDone(correct)}>
            Continuar
          </Button>
        ) : status === 'error' ? (
          <Button size="lg" variant="outline" className="w-full" onClick={() => onDone(null)}>
            Saltar (sin conexión)
          </Button>
        ) : (
          <Button size="lg" variant="outline" className="w-full" disabled={status !== 'writing'} onClick={showStrokes}>
            Ver los trazos
          </Button>
        )
      }
    >
      <p className="max-w-md text-lg font-medium">{exercise.prompt ?? `Escribe ${exercise.char}`}</p>
      <p className="text-sm text-muted-foreground">Sigue la silueta gris, trazo a trazo, con el dedo.</p>
      <div className="relative rounded-xl border bg-card" style={{ width: SIZE, height: SIZE }}>
        <div ref={target} className="touch-none" />
        {status === 'loading' && (
          <p className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">Cargando…</p>
        )}
        {status === 'error' && (
          <p className="absolute inset-0 flex items-center justify-center p-6 text-sm text-muted-foreground">
            No se pudieron cargar los trazos. Hace falta conexión a internet.
          </p>
        )}
      </div>
      {status === 'done' && (
        <p role="status" className="font-medium">
          {gaveUp ? 'Fíjate en el orden e inténtalo en el repaso' : mistakes === 0 ? '¡Perfecto!' : `Hecho, con ${mistakes} fallo${mistakes === 1 ? '' : 's'}`}
        </p>
      )}
    </ExerciseLayout>
  )
}
