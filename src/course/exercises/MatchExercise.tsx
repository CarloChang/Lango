import { useState } from 'react'
import { Check, RotateCcw, X } from 'lucide-react'
import { ExerciseLayout } from '@/components/ExerciseLayout'
import { Button } from '@/components/ui/button'
import type { LessonExercise } from '@/course/types'

type Props = {
  exercise: Extract<LessonExercise, { type: 'match' }>
  onDone: (correct: boolean) => void
}

export function MatchExercise({ exercise, onDone }: Props) {
  const { pairs } = exercise
  const [rightOrder] = useState(() => {
    const indexes = pairs.map((_, index) => index)
    for (let index = indexes.length - 1; index > 0; index--) {
      const swap = Math.floor(Math.random() * (index + 1))
      ;[indexes[index], indexes[swap]] = [indexes[swap], indexes[index]]
    }
    return indexes.every((value, index) => value === index) ? [...indexes.slice(1), indexes[0]] : indexes
  })
  const [selected, setSelected] = useState<number | null>(null)
  const [linked, setLinked] = useState<Record<number, number>>({})
  const [checked, setChecked] = useState(false)
  const linkedCount = Object.keys(linked).length
  const correct = pairs.every((_, index) => linked[index] === index)

  function connect(right: number) {
    if (selected === null || checked) return
    setLinked((previous) => {
      const next = { ...previous }
      for (const key of Object.keys(next)) {
        if (next[Number(key)] === right) delete next[Number(key)]
      }
      next[selected] = right
      return next
    })
    setSelected(null)
  }

  return (
    <ExerciseLayout
      actions={
        checked ? (
          <Button size="lg" className="w-full" onClick={() => onDone(correct)}>Continuar</Button>
        ) : (
          <Button size="lg" className="w-full" disabled={linkedCount !== pairs.length} onClick={() => setChecked(true)}>
            Comprobar parejas
          </Button>
        )
      }
    >
      <div>
        <p className="text-lg font-medium">{exercise.prompt}</p>
        <p className="mt-1 text-sm text-muted-foreground">Toca un elemento de la izquierda y luego su pareja.</p>
      </div>
      <div className="grid w-full max-w-md grid-cols-2 gap-3">
        <div className="grid gap-2" role="group" aria-label="Primera columna">
          {pairs.map(({ left }, index) => (
            <Button
              key={left}
              variant="outline"
              className="h-auto min-h-12 justify-start gap-2 whitespace-normal px-2.5 text-left aria-pressed:border-primary aria-pressed:bg-accent"
              aria-pressed={selected === index}
              disabled={checked}
              onClick={() => setSelected(index)}
            >
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent text-xs text-accent-foreground">
                {index + 1}
              </span>
              {left}
            </Button>
          ))}
        </div>
        <div className="grid gap-2" role="group" aria-label="Segunda columna">
          {rightOrder.map((index) => {
            const partner = pairs.findIndex((_, candidate) => linked[candidate] === index)
            const right = pairs[index].right
            const paired = partner !== -1
            return (
              <Button
                key={right}
                variant="outline"
                className="h-auto min-h-12 justify-start gap-2 whitespace-normal px-2.5 text-left"
                aria-label={paired ? `${right}, pareja ${partner + 1}` : right}
                disabled={selected === null || checked}
                onClick={() => connect(index)}
              >
                {paired && (
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent text-xs text-accent-foreground" aria-hidden>
                    {checked ? (partner === index ? <Check className="size-3" /> : <X className="size-3" />) : partner + 1}
                  </span>
                )}
                {right}
              </Button>
            )
          })}
        </div>
      </div>
      {checked ? (
        <div role="status" className="max-w-md text-sm">
          <p className="font-semibold">{correct ? '¡Todas las parejas correctas!' : 'Revisa las parejas correctas'}</p>
          <p className="mt-1">{exercise.explanation}</p>
        </div>
      ) : (
        <div className="flex w-full max-w-md items-center justify-between gap-2">
          <p className="text-sm text-muted-foreground" role="status">{linkedCount} de {pairs.length} parejas</p>
          <Button variant="ghost" className="min-h-11" disabled={linkedCount === 0 && selected === null} onClick={() => {
            setSelected(null)
            setLinked({})
          }}>
            <RotateCcw aria-hidden /> Borrar parejas
          </Button>
        </div>
      )}
    </ExerciseLayout>
  )
}
