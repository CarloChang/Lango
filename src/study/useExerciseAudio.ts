import { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'

export type ExerciseAudio = {
  /** The audio has played at least once: answering is allowed. */
  heard: boolean
  /** The last attempt failed (autoplay blocked, file missing, no voice). */
  failed: boolean
  play: () => void
}

/**
 * Plays an exercise's audio on mount and tracks whether it was actually heard, so a listening
 * exercise is never graded when nothing played. `key` identifies the audio; `play` resolves
 * to whether playback started.
 */
export function useExerciseAudio(key: string, play: () => Promise<boolean>, enabled = true): ExerciseAudio {
  const [heard, setHeard] = useState(!enabled)
  const [failed, setFailed] = useState(false)
  const playRef = useRef(play)
  const request = useRef({ id: 0 })

  useEffect(() => {
    playRef.current = play
  })

  const run = useCallback(async (fromTap: boolean) => {
    const id = ++request.current.id
    const ok = await playRef.current()
    if (id !== request.current.id) return
    if (ok) {
      setHeard(true)
      setFailed(false)
    } else {
      setFailed(true)
      if (fromTap) toast.error('No se pudo reproducir el audio', { id: 'exercise-audio' })
    }
  }, [])

  useEffect(() => {
    const playback = request.current
    if (enabled) void run(false)
    return () => {
      playback.id++
    }
  }, [key, enabled, run])

  return { heard, failed, play: () => void run(true) }
}
