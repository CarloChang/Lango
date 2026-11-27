import { createContext, useContext } from 'react'
import type { Session } from '@supabase/supabase-js'
import type { Tables } from '@/lib/database.types'

export type Profile = Tables<'profiles'>

export type AuthState = {
  session: Session | null
  profile: Profile | null
  loading: boolean
  updateProfile: (changes: Partial<Pick<Profile, 'display_name' | 'current_lang'>>) => Promise<void>
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthState | null>(null)

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
