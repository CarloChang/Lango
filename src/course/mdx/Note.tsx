import type { ReactNode } from 'react'
import { Lightbulb, TriangleAlert } from 'lucide-react'
import { cn } from '@/lib/utils'

/** Callout: kind="tip" for help, kind="trap" for a common mistake. */
export function Note({ kind = 'tip', title, children }: { kind?: 'tip' | 'trap'; title?: string; children: ReactNode }) {
  const Icon = kind === 'trap' ? TriangleAlert : Lightbulb
  return (
    <aside
      className={cn(
        'my-4 flex gap-3 rounded-xl border p-4 text-sm [&_p]:my-1',
        kind === 'trap' ? 'border-amber-200 bg-amber-50 text-amber-950' : 'border-sky-200 bg-sky-50 text-sky-950',
      )}
    >
      <Icon className="mt-0.5 size-5 shrink-0" aria-hidden />
      <div>
        <p className="font-semibold">{title ?? (kind === 'trap' ? 'Ojo' : 'Truco')}</p>
        {children}
      </div>
    </aside>
  )
}
