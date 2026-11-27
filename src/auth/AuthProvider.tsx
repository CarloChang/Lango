import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'
import { AuthContext, type AuthState, type Profile } from './auth-context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [sessionLoading, setSessionLoading] = useState(true)
  // The profile is stored with the id of the user it belongs to: when the user changes,
  // the stale profile is ignored without having to clear it inside an effect.
  const [loaded, setLoaded] = useState<{ userId: string; profile: Profile | null } | null>(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setSessionLoading(false)
    })
    // No Supabase calls inside this callback: they can deadlock the client.
    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const userId = session?.user.id
  const profile = userId && loaded?.userId === userId ? loaded.profile : null
  const profileLoading = Boolean(userId) && loaded?.userId !== userId

  useEffect(() => {
    if (!userId) return
    let cancelled = false
    supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()
      .then(({ data, error }) => {
        if (cancelled) return
        if (error) console.error('Failed to load profile', error)
        setLoaded({ userId, profile: data })
      })
    return () => {
      cancelled = true
    }
  }, [userId])

  const updateProfile = useCallback<AuthState['updateProfile']>(
    async (changes) => {
      if (!userId) return
      const { data, error } = await supabase
        .from('profiles')
        .update(changes)
        .eq('id', userId)
        .select()
        .single()
      if (error) throw error
      setLoaded({ userId, profile: data })
    },
    [userId],
  )

  const signOut = useCallback(async () => {
    await supabase.auth.signOut()
  }, [])

  const value = useMemo<AuthState>(
    () => ({
      session,
      profile,
      loading: sessionLoading || profileLoading,
      updateProfile,
      signOut,
    }),
    [session, profile, sessionLoading, profileLoading, updateProfile, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
