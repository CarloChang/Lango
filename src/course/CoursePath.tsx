import { ArrowRight, CircleCheck, CircleDashed, CirclePlay, ClipboardCheck } from 'lucide-react'
import { Link } from 'react-router'
import { cn } from '@/lib/utils'
import { isPassed, recommendedLesson, useLessonProgress } from './progress'
import type { Course } from './types'

/** Units and lessons in order; the next recommended lesson stands out, but every lesson is open. */
export function CoursePath({ course, userId }: { course: Course; userId: string }) {
  const progress = useLessonProgress(userId, course.lang)
  if (!progress) return <p className="text-muted-foreground">Cargando…</p>
  const recommended = recommendedLesson(course, progress)

  return (
    <div className="flex flex-col gap-6">
      {course.units.map((unit, u) => {
        const passed = unit.lessons.filter((l) => isPassed(progress.get(l.id))).length
        const bestTest = unit.test ? progress.get(unit.test.id)?.best_score : undefined
        return (
          <section key={unit.id} aria-labelledby={`${unit.id}-title`} className="flex flex-col gap-3">
            <header className="flex flex-wrap items-end justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Unidad {u + 1}</p>
                <h2 id={`${unit.id}-title`} className="text-lg font-semibold">
                  {unit.title}
                </h2>
                <p className="text-sm text-muted-foreground">{unit.description}</p>
              </div>
              <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
                {passed} de {unit.lessons.length} lecciones superadas
              </span>
            </header>

            <progress
              value={passed}
              max={unit.lessons.length}
              aria-label={`Lecciones superadas en ${unit.title}`}
              className="h-1.5 w-full appearance-none overflow-hidden rounded-full bg-accent [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:bg-accent [&::-webkit-progress-value]:bg-primary"
            />

            {unit.test && (
              <Link
                to={`test/${unit.id}`}
                className="flex min-h-16 items-center gap-3 rounded-xl border border-primary/25 bg-card p-3 hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent text-primary">
                  <ClipboardCheck className="size-5" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">Test de unidad</span>
                  <span className="block text-sm text-muted-foreground">Imágenes, escucha, pinyin y parejas</span>
                  {bestTest !== undefined && <span className="block text-sm font-medium text-primary">Mejor nota: {Math.round(bestTest * 100)} %</span>}
                </span>
                <ArrowRight className="size-5 shrink-0 text-primary" aria-hidden />
              </Link>
            )}

            <ol className="flex flex-col gap-2">
              {unit.lessons.map((lesson, i) => {
                const row = progress.get(lesson.id)
                const done = isPassed(row)
                const isNext = recommended?.id === lesson.id
                const Icon = done ? CircleCheck : isNext ? CirclePlay : CircleDashed
                return (
                  <li key={lesson.id}>
                    <Link
                      to={`leccion/${lesson.id}`}
                      className={cn(
                        'flex min-h-16 items-center gap-3 rounded-xl border bg-card p-3 motion-safe:transition-colors',
                        'hover:bg-accent active:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none',
                        isNext && 'border-primary bg-primary/5 ring-1 ring-primary',
                      )}
                    >
                      <Icon
                        className={cn(
                          'size-6 shrink-0',
                          done ? 'text-emerald-600' : isNext ? 'text-primary' : 'text-muted-foreground',
                        )}
                        aria-hidden
                      />
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="font-medium">
                          {i + 1}. {lesson.title}
                        </span>
                        <span className="text-sm text-muted-foreground">{lesson.summary}</span>
                      </span>
                      {isNext ? (
                        <span className="shrink-0 rounded-full bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground">
                          Siguiente
                        </span>
                      ) : row ? (
                        <span
                          className={cn('shrink-0 text-sm tabular-nums', done ? 'text-emerald-700' : 'text-amber-700')}
                        >
                          {Math.round(row.best_score * 100)} %
                        </span>
                      ) : null}
                    </Link>
                  </li>
                )
              })}
            </ol>
          </section>
        )
      })}
    </div>
  )
}
