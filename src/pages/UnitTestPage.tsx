import { ArrowLeft, ArrowRight, BookOpen, RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { useAuth } from '@/auth/auth-context'
import { Button } from '@/components/ui/button'
import { CoursePractice, type PracticeOutcome } from '@/course/CoursePractice'
import { saveLessonResult } from '@/course/progress'
import { getCourse } from '@/course/registry'
import { PASS_SCORE, type Unit } from '@/course/types'
import { isLang, type Lang } from '@/lib/languages'

const passPercent = Math.round(PASS_SCORE * 100)

function UnitTest({ unit, test, lang, userId }: { unit: Unit; test: NonNullable<Unit['test']>; lang: Lang; userId: string }) {
  const [started, setStarted] = useState(false)
  const [outcome, setOutcome] = useState<PracticeOutcome | null>(null)
  const [saveState, setSaveState] = useState<'saving' | 'saved' | 'failed'>('saving')
  const resultHeading = useRef<HTMLHeadingElement>(null)
  const exerciseCount = test.exercises.length
  const coursePath = `/${lang}`

  useEffect(() => {
    if (outcome) {
      window.scrollTo({ top: 0 })
      resultHeading.current?.focus()
    }
  }, [outcome])

  async function save(score: number) {
    setSaveState('saving')
    try {
      await saveLessonResult(userId, lang, test.id, score)
      setSaveState('saved')
    } catch (error) {
      console.error('Failed to save unit test result', error)
      setSaveState('failed')
    }
  }

  function finish(result: PracticeOutcome) {
    setOutcome(result)
    void save(result.score)
  }

  const topicResults = new Map<string, { correct: number; total: number }>()
  if (outcome) {
    test.exercises.forEach(({ topic }, index) => {
      const result = topicResults.get(topic) ?? { correct: 0, total: 0 }
      result.total++
      if (outcome.results[index] === true) result.correct++
      topicResults.set(topic, result)
    })
  }

  return (
    <div className="flex min-h-[calc(100dvh-8rem)] flex-col">
      <header className="mb-5 flex items-center gap-2">
        <Button asChild variant="ghost" size="icon" aria-label="Volver al curso">
          <Link to={coursePath}><ArrowLeft /></Link>
        </Button>
        <div>
          <p className="text-sm text-muted-foreground">Test de unidad</p>
          <h1 className="font-semibold">{unit.title}</h1>
        </div>
      </header>

      {!started ? (
        <section className="rounded-2xl border bg-card p-5 sm:p-8">
          <BookOpen className="mb-4 size-6 text-primary" aria-hidden />
          <h2 className="text-2xl font-semibold tracking-tight">Pon a prueba lo aprendido</h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            Escucha los tonos, escribe pinyin, empareja conceptos y asocia imágenes con sus caracteres.
          </p>
          <p className="my-5 text-sm font-medium">{exerciseCount} ejercicios · Aprobado desde {passPercent} %</p>
          <Button size="lg" onClick={() => setStarted(true)} className="w-full sm:w-auto">
            Empezar test <ArrowRight aria-hidden />
          </Button>
        </section>
      ) : outcome ? (
        <section className="mx-auto w-full max-w-lg space-y-5 rounded-2xl border bg-card p-5 sm:p-8">
          <div>
            <h2 ref={resultHeading} tabIndex={-1} className="text-xl font-semibold outline-none">
              {outcome.score >= PASS_SCORE ? '¡Unidad superada!' : 'Resultado del test'}
            </h2>
            <p className="mt-2 text-5xl font-semibold tracking-tight text-primary tabular-nums">{Math.round(outcome.score * 100)} %</p>
            <p className="mt-2 text-sm text-muted-foreground">
              {outcome.results.filter((correct) => correct === true).length} de {exerciseCount} aciertos · Aprobado desde {passPercent} %
            </p>
            {outcome.skipped > 0 && <p className="mt-2 text-sm">Sin responder: {outcome.skipped}</p>}
          </div>
          <ul aria-label="Aciertos por tema" className="divide-y border-y text-sm">
            {[...topicResults].map(([topic, { correct, total }]) => (
              <li key={topic} className="flex justify-between gap-4 py-2.5">
                <span>{topic}</span>
                <span className="shrink-0 text-muted-foreground tabular-nums">{correct} de {total}</span>
              </li>
            ))}
          </ul>
          <div className="space-y-2">
            {saveState !== 'saved' && (
              <p role="status" className="text-sm text-muted-foreground">
                {saveState === 'saving' ? 'Guardando resultado…' : 'No se pudo guardar el resultado.'}
              </p>
            )}
            {saveState === 'failed' && (
              <Button variant="outline" size="lg" className="w-full" onClick={() => void save(outcome.score)}>
                Guardar de nuevo
              </Button>
            )}
            <Button size="lg" className="w-full" disabled={saveState === 'saving'} onClick={() => setOutcome(null)}>
              <RotateCcw aria-hidden /> Repetir el test
            </Button>
            <Button asChild variant="outline" size="lg" className="w-full">
              <Link to={coursePath}>Volver al curso</Link>
            </Button>
          </div>
        </section>
      ) : (
        <CoursePractice exercises={test.exercises} lang={lang} onFinish={finish} />
      )}
    </div>
  )
}

export function UnitTestPage() {
  const { lang, unitId } = useParams()
  const { session } = useAuth()
  if (!session || !isLang(lang)) return <Navigate to="/" replace />
  const unit = getCourse(lang)?.course.units.find((item) => item.id === unitId)
  if (!unit?.test?.exercises.length) return <Navigate to={`/${lang}`} replace />

  return <UnitTest key={`${session.user.id}:${unit.id}`} unit={unit} test={unit.test} lang={lang} userId={session.user.id} />
}
