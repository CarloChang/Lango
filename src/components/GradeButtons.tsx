import { useMemo } from 'react'
import type { CardRow } from '@/lib/db'
import { GRADES, previewIntervals, Rating, type Grade } from '@/lib/srs'
import { cn } from '@/lib/utils'

const LABELS: Record<Grade, string> = {
  [Rating.Again]: 'Otra vez',
  [Rating.Hard]: 'Difícil',
  [Rating.Good]: 'Bien',
  [Rating.Easy]: 'Fácil',
}

const STYLES: Record<Grade, string> = {
  [Rating.Again]: 'border-red-200 bg-red-50 text-red-900 active:bg-red-100 hover:bg-red-100',
  [Rating.Hard]: 'border-amber-200 bg-amber-50 text-amber-900 active:bg-amber-100 hover:bg-amber-100',
  [Rating.Good]: 'border-emerald-200 bg-emerald-50 text-emerald-900 active:bg-emerald-100 hover:bg-emerald-100',
  [Rating.Easy]: 'border-sky-200 bg-sky-50 text-sky-900 active:bg-sky-100 hover:bg-sky-100',
}

type Props = { card: CardRow; onAnswer: (grade: Grade) => void }

/** Self-grading buttons, each labelled with when the card would come back. */
export function GradeButtons({ card, onAnswer }: Props) {
  const intervals = useMemo(() => previewIntervals(card), [card])

  return (
    <div className="grid grid-cols-4 gap-2">
      {GRADES.map((grade) => (
        <button
          key={grade}
          type="button"
          onClick={() => onAnswer(grade)}
          className={cn(
            'flex min-h-14 flex-col items-center justify-center rounded-xl border px-1 py-2 text-sm font-medium transition-colors',
            'focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none',
            STYLES[grade],
          )}
        >
          <span>{LABELS[grade]}</span>
          <span className="text-xs font-normal opacity-70">{intervals[grade]}</span>
        </button>
      ))}
    </div>
  )
}
