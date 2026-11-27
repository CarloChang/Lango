import { useEffect, useRef, useState } from 'react'
import HanziWriter from 'hanzi-writer'
import { ExerciseLayout } from '@/components/ExerciseLayout'
import { SpeakButton } from '@/components/SpeakButton'
import { Button } from '@/components/ui/button'
import type { ZhEntry } from '@/lib/entry'
import { Rating, type Grade } from '@/lib/srs'
import type { ExerciseProps } from '@/study/types'

const SIZE = 260

type Status = 'loading' | 'writing' | 'done' | 'error'

function gradeFor(mistakes: number, gaveUp: boolean): Grade {
  if (gaveUp) return Rating.Again
  if (mistakes === 0) return Rating.Good
  if (mistakes <= 3) return Rating.Hard
  return Rating.Again
}

/** Rice-grid (米字格) guide lines behind the drawing area. */
function RiceGrid() {
  return (
    <svg className="pointer-events-none absolute inset-0 text-border" width={SIZE} height={SIZE} aria-hidden>
      <g stroke="currentColor" strokeDasharray="4 4" strokeWidth="1">
        <line x1="0" y1="0" x2={SIZE} y2={SIZE} />
        <line x1={SIZE} y1="0" x2="0" y2={SIZE} />
        <line x1={SIZE / 2} y1="0" x2={SIZE / 2} y2={SIZE} />
        <line x1="0" y1={SIZE / 2} x2={SIZE} y2={SIZE / 2} />
      </g>
    </svg>
  )
}

export function WritingExercise({ entry, onAnswer, onSkip }: ExerciseProps<ZhEntry>) {
  const chars = Array.from(entry.simplified)
  const [index, setIndex] = useState(0)
  const [mistakes, setMistakes] = useState(0)
  const [gaveUp, setGaveUp] = useState(false)
  const [status, setStatus] = useState<Status>('loading')
  const target = useRef<HTMLDivElement>(null)
  const writer = useRef<HanziWriter | null>(null)

  useEffect(() => {
    const el = target.current
    if (!el) return
    const all = Array.from(entry.simplified)
    const w = HanziWriter.create(el, all[index], {
      width: SIZE,
      height: SIZE,
      padding: 12,
      showCharacter: false,
      showOutline: false,
      showHintAfterMisses: 3,
      highlightOnComplete: true,
      strokeColor: '#171717',
      drawingColor: '#171717',
      onLoadCharDataSuccess: () => setStatus('writing'),
      onLoadCharDataError: () => setStatus('error'),
    })
    writer.current = w
    w.quiz({
      onComplete: ({ totalMistakes }) => {
        setMistakes((m) => m + totalMistakes)
        if (index < all.length - 1) window.setTimeout(() => setIndex((i) => i + 1), 600)
        else setStatus('done')
      },
    })
    return () => {
      w.cancelQuiz()
      writer.current = null
      el.replaceChildren()
    }
  }, [entry, index])

  function showStrokes() {
    const w = writer.current
    if (!w) return
    setGaveUp(true)
    w.cancelQuiz()
    w.animateCharacter({
      onComplete: () => {
        if (index < chars.length - 1) window.setTimeout(() => setIndex((i) => i + 1), 600)
        else setStatus('done')
      },
    })
  }

  return (
    <ExerciseLayout
      actions={
        status === 'done' ? (
          <Button size="lg" className="w-full" onClick={() => onAnswer(gradeFor(mistakes, gaveUp))}>
            Continuar
          </Button>
        ) : status === 'error' ? (
          <Button size="lg" variant="outline" className="w-full" onClick={onSkip}>
            Saltar por ahora
          </Button>
        ) : (
          <Button size="lg" variant="outline" className="w-full" onClick={showStrokes} disabled={status !== 'writing'}>
            No me acuerdo: ver trazos
          </Button>
        )
      }
    >
      <div className="flex items-center gap-3">
        <p className="text-2xl">{entry.pinyin}</p>
        <SpeakButton text={entry.simplified} lang="zh" audio={entry.audio[0]} />
      </div>
      <p lang="en" className="max-w-md text-muted-foreground">
        {entry.glosses.slice(0, 2).join('; ')}
      </p>
      {chars.length > 1 && (
        <p className="text-sm text-muted-foreground">
          Carácter {index + 1} de {chars.length}
        </p>
      )}

      <div className="relative rounded-xl border bg-card" style={{ width: SIZE, height: SIZE }}>
        <RiceGrid />
        <div ref={target} className="relative touch-none" />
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
          {gaveUp ? 'Repásalo otra vez pronto' : mistakes === 0 ? '¡Perfecto!' : `Hecho, con ${mistakes} fallo${mistakes === 1 ? '' : 's'}`}
        </p>
      )}
    </ExerciseLayout>
  )
}
