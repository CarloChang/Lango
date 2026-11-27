import type { ReactNode } from 'react'

type Props = { children: ReactNode; actions: ReactNode }

/** Prompt centred in the available space; actions pinned to the bottom, within thumb reach. */
export function ExerciseLayout({ children, actions }: Props) {
  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-1 flex-col items-center justify-center gap-4 py-6 text-center">{children}</div>
      <div className="sticky bottom-0 -mx-4 border-t bg-background/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:px-0">
        {actions}
      </div>
    </div>
  )
}
