import { useEffect, useMemo, useState } from 'react'
import type { MDXContent } from 'mdx/types'
import { ArrowLeft, BookOpen, RotateCcw } from 'lucide-react'
import { Link, Navigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { useAuth } from '@/auth/auth-context'
import { Button } from '@/components/ui/button'
import { CoursePractice, type PracticeOutcome } from '@/course/CoursePractice'
import { mdxComponents } from '@/course/mdx/components'
import { CourseContext } from '@/course/mdx/context'
import { nextLesson, saveLessonResult } from '@/course/progress'
import { getCourse } from '@/course/registry'
import { PASS_SCORE, type Course, type GlossaryTerm, type Lesson } from '@/course/types'
import { isLang, type Lang } from '@/lib/languages'

type Step = 'theory' | 'practice' | 'result'

function Theory({ lesson, onPractice }: { lesson: Lesson; onPractice: () => void }) {
  const [Content, setContent] = useState<MDXContent | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    lesson
      .theory()
      .then((mod) => !cancelled && setContent(() => mod.default))
      .catch(() => !cancelled && setFailed(true))
    return () => {
      cancelled = true
    }
  }, [lesson])

  return (
    <>
      <article className="prose prose-neutral max-w-none flex-1 pb-6 prose-h2:mt-8 prose-h2:text-xl prose-h3:text-lg sm:prose-h2:text-2xl">
        {failed ? (
          <p>No se pudo cargar la teoría. Comprueba la conexión y vuelve a intentarlo.</p>
        ) : Content ? (
          <Content components={mdxComponents} />
        ) : (
          <p className="text-muted-foreground">Cargando…</p>
        )}
      </article>
      <div className="sticky bottom-0 -mx-4 border-t bg-background/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur sm:mx-0 sm:px-0">
        <Button size="lg" className="w-full" onClick={onPractice} disabled={lesson.exercises.length === 0}>
          Practicar ({lesson.exercises.length} ejercicios)
        </Button>
      </div>
    </>
  )
}

function Result({
  course,
  lesson,
  outcome: { score, skipped },
  onRetry,
  onReread,
}: {
  course: Course
  lesson: Lesson
  outcome: PracticeOutcome
  onRetry: () => void
  onReread: () => void
}) {
  const passed = score >= PASS_SCORE
  const next = nextLesson(course, lesson.id)
  const percent = Math.round(score * 100)

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 py-10 text-center">
      <p className={passed ? 'text-5xl font-semibold text-emerald-700' : 'text-5xl font-semibold text-amber-700'}>
        {percent} %
      </p>
      <p className="text-xl font-semibold">{passed ? '¡Lección superada!' : 'Casi: repasa y vuelve a intentarlo'}</p>
      <p className="max-w-sm text-muted-foreground">
        {passed
          ? 'Puedes seguir con la siguiente o repetir esta cuando quieras.'
          : `Para darla por superada hace falta un ${Math.round(PASS_SCORE * 100)} %. Puedes seguir igualmente, pero te recomendamos repasar la teoría.`}
      </p>
      {skipped > 0 && (
        <p className="max-w-sm rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          {skipped === 1 ? 'Quedó 1 ejercicio sin hacer.' : `Quedaron ${skipped} ejercicios sin hacer.`}{' '}
          Los ejercicios omitidos cuentan en la nota.
        </p>
      )}
      <div className="flex w-full max-w-sm flex-col gap-2">
        {next && (
          <Button asChild size="lg" variant={passed ? 'default' : 'outline'}>
            <Link to={`../${next.id}`} relative="path">
              Siguiente: {next.title}
            </Link>
          </Button>
        )}
        {!passed && (
          <Button size="lg" onClick={onReread}>
            <BookOpen /> Repasar la teoría
          </Button>
        )}
        <Button size="lg" variant="outline" onClick={onRetry}>
          <RotateCcw /> Repetir la práctica
        </Button>
        <Button asChild size="lg" variant="ghost">
          <Link to="../.." relative="path">
            Volver al curso
          </Link>
        </Button>
      </div>
    </div>
  )
}

function LessonFlow({
  course,
  glossary,
  lesson,
  lang,
  userId,
}: {
  course: Course
  glossary: GlossaryTerm[]
  lesson: Lesson
  lang: Lang
  userId: string
}) {
  const [step, setStep] = useState<Step>('theory')
  const [outcome, setOutcome] = useState<PracticeOutcome>({ score: 0, skipped: 0, results: [] })
  const [attempt, setAttempt] = useState(0)
  const context = useMemo(() => ({ lang, glossary }), [lang, glossary])

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [step])

  async function save(result: PracticeOutcome) {
    try {
      await saveLessonResult(userId, lang, lesson.id, result.score)
    } catch (error) {
      console.error('Failed to save lesson result', error)
      toast.error('No se pudo guardar el resultado', {
        id: 'lesson-save',
        description: 'Tu nota no se ha guardado todavía.',
        action: { label: 'Reintentar', onClick: () => void save(result) },
        duration: Infinity,
      })
    }
  }

  async function finish(result: PracticeOutcome) {
    setOutcome(result)
    await save(result)
    setStep('result')
  }

  return (
    <CourseContext.Provider value={context}>
      {step === 'theory' && <Theory lesson={lesson} onPractice={() => setStep('practice')} />}
      {step === 'practice' && <CoursePractice key={attempt} exercises={lesson.exercises} lang={lang} onFinish={finish} />}
      {step === 'result' && (
        <Result
          course={course}
          lesson={lesson}
          outcome={outcome}
          onRetry={() => {
            setAttempt((a) => a + 1)
            setStep('practice')
          }}
          onReread={() => setStep('theory')}
        />
      )}
    </CourseContext.Provider>
  )
}

export function LessonPage() {
  const { lang, lessonId } = useParams()
  const { session } = useAuth()
  const entry = isLang(lang) ? getCourse(lang) : undefined
  const unit = entry?.course.units.find((u) => u.lessons.some((l) => l.id === lessonId))
  const lesson = unit?.lessons.find((l) => l.id === lessonId)
  if (!entry || !unit || !lesson || !session || !isLang(lang)) return <Navigate to="../.." relative="path" replace />

  const number = unit.lessons.indexOf(lesson) + 1

  return (
    <div className="flex min-h-[calc(100dvh-7.5rem)] flex-col">
      <div className="flex items-center gap-1 pb-3">
        <Button asChild variant="ghost" size="icon" aria-label="Volver al curso">
          <Link to="../.." relative="path">
            <ArrowLeft />
          </Link>
        </Button>
        <div className="min-w-0">
          <p className="truncate text-xs text-muted-foreground">
            {unit.title} · Lección {number}
          </p>
          <h1 className="truncate font-semibold">{lesson.title}</h1>
        </div>
      </div>
      <LessonFlow
        key={lesson.id}
        course={entry.course}
        glossary={entry.glossary}
        lesson={lesson}
        lang={lang}
        userId={session.user.id}
      />
    </div>
  )
}
