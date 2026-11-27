import type { ReactNode } from 'react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useGlossary } from './context'

/** A glossary term: dotted underline; tapping it shows the short explanation. */
export function Term({ id, children }: { id: string; children?: ReactNode }) {
  const term = useGlossary().find((t) => t.id === id)
  if (!term) {
    console.warn(`Unknown glossary term: ${id}`)
    return <>{children}</>
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="cursor-help underline decoration-sky-600 decoration-dotted decoration-2 underline-offset-4"
        >
          {children ?? term.term}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-72 text-sm">
        <p className="font-semibold">{term.term}</p>
        <p className="mt-1 text-muted-foreground">{term.short}</p>
      </PopoverContent>
    </Popover>
  )
}
