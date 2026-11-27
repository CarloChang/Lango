import { useEffect, useRef, useState } from 'react'
import { ChoiceExercise } from '@/course/exercises/ChoiceExercise'
import { MatchExercise } from '@/course/exercises/MatchExercise'
import { StrokeExercise } from '@/course/exercises/StrokeExercise'
import { TypeExercise } from '@/course/exercises/TypeExercise'
import type { LessonExercise } from '@/course/types'
import type { Lang } from '@/lib/languages'

export type PracticeOutcome = {
  score: number
  skipped: number
  results: (boolean | null)[]
}

type Props = {
  exercises: readonly (LessonExercise & { topic?: string })[]
  lang: Lang
  onFinish: (outcome: PracticeOutcome) => void
}

export function CoursePractice({ exercises, lang, onFinish }: Props) {
  const [results, setResults] = useState<(boolean | null)[]>([])
  const progress = useRef<HTMLParagraphElement>(null)
  const lastSubmittedIndex = useRef(-1)
  const index = results.length
  const total = exercises.length
  const exercise = exercises[index]

  useEffect(() => {
    if (index > 0 && index < total) {
      progress.current?.focus({ preventScroll: true })
      progress.current?.scrollIntoView({ block: 'start' })
    }
  }, [index, total])

  function done(correct: boolean | null) {
    if (lastSubmittedIndex.current === index) return
    lastSubmittedIndex.current = index
    const next = [...results, correct]
    if (next.length < total) setResults(next)
    else onFinish({
      score: next.filter((result) => result === true).length / total,
      skipped: next.filter((result) => result === null).length,
      results: next,
    })
  }

  if (!exercise) return null

  return (
    <>
      <p ref={progress} tabIndex={-1} className="mb-2 flex scroll-mt-[calc(4rem+env(safe-area-inset-top))] flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm outline-none">
        <span className="font-medium">{exercise.topic ?? 'Práctica'}</span>
        <span className="text-muted-foreground tabular-nums">Ejercicio {index + 1} de {total}</span>
      </p>
      <progress
        value={index}
        max={total}
        aria-label="Progreso de la práctica"
        className="mb-2 h-1.5 w-full appearance-none overflow-hidden rounded-full bg-muted [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:bg-primary"
      />
      {exercise.type === 'stroke' ? (
        <StrokeExercise key={index} exercise={exercise} onDone={done} />
      ) : exercise.type === 'type' || exercise.type === 'pinyin' ? (
        <TypeExercise key={index} exercise={exercise} lang={lang} onDone={done} />
      ) : exercise.type === 'match' ? (
        <MatchExercise key={index} exercise={exercise} onDone={done} />
      ) : (
        <ChoiceExercise key={index} exercise={exercise} lang={lang} onDone={done} />
      )}
    </>
  )
}
