import { useEffect } from 'react'
import { syncUserData } from '@/lib/sync'

/** Syncs cards on mount, when the connection comes back and when the app returns to the foreground. */
export function useCardSync(userId: string | undefined) {
  useEffect(() => {
    if (!userId) return
    const run = () => void syncUserData(userId)
    const onVisible = () => {
      if (document.visibilityState === 'visible') run()
    }
    run()
    window.addEventListener('online', run)
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      window.removeEventListener('online', run)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [userId])
}
