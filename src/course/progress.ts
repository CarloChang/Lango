import { useLiveQuery } from 'dexie-react-hooks'
import { db, type LessonProgressRow } from '@/lib/db'
import type { Lang } from '@/lib/languages'
import { syncUserData } from '@/lib/sync'
import { PASS_SCORE, type Course, type Lesson } from './types'

export type ProgressMap = Map<string, LessonProgressRow>

/** Records a finished practice: keeps the best score and the first completion date. */
export async function saveLessonResult(userId: string, lang: Lang, lessonId: string, score: number) {
  await db.transaction('rw', db.lessonProgress, db.pendingLessonUpdates, async () => {
    const now = new Date().toISOString()
    const previous = await db.lessonProgress.get([userId, lessonId])
    await db.pendingLessonUpdates.add({
      kind: 'attempt',
      id: crypto.randomUUID(),
      user_id: userId,
      lesson_id: lessonId,
      lang,
      score,
      attempted_at: now,
    })
    await db.lessonProgress.put({
      user_id: userId,
      lesson_id: lessonId,
      lang,
      best_score: Math.max(previous?.best_score ?? 0, score),
      last_score: score,
      attempts: (previous?.attempts ?? 0) + 1,
      completed_at: previous?.completed_at ?? now,
      updated_at: now,
      dirty: 1,
    })
  })
  void syncUserData(userId)
}

export function useLessonProgress(userId: string, lang: Lang): ProgressMap | undefined {
  return useLiveQuery(
    async () => {
      const rows = await db.lessonProgress.where('[user_id+lang]').equals([userId, lang]).toArray()
      return new Map(rows.map((r) => [r.lesson_id, r]))
    },
    [userId, lang],
  )
}

export function isPassed(row: LessonProgressRow | undefined): boolean {
  return Boolean(row && row.best_score >= PASS_SCORE)
}

export function allLessons(course: Course): Lesson[] {
  return course.units.flatMap((u) => u.lessons)
}

/** The first lesson not yet passed, in course order. Undefined when everything is passed. */
export function recommendedLesson(course: Course, progress: ProgressMap): Lesson | undefined {
  return allLessons(course).find((lesson) => !isPassed(progress.get(lesson.id)))
}

export function nextLesson(course: Course, lessonId: string): Lesson | undefined {
  const lessons = allLessons(course)
  const index = lessons.findIndex((l) => l.id === lessonId)
  return index >= 0 ? lessons[index + 1] : undefined
}
