// Generated from Supabase. Includes the pending local lesson_attempts migration.
export type Database = {
  __InternalSupabase: {
    PostgrestVersion: '17.1'
  }
  public: {
    Tables: {
      cards: {
        Row: {
          created_at: string
          difficulty: number
          due: string
          entry_id: string
          exercise: string
          lang: string
          lapses: number
          last_review: string | null
          learning_steps: number
          reps: number
          scheduled_days: number
          stability: number
          state: number
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          difficulty?: number
          due?: string
          entry_id: string
          exercise: string
          lang: string
          lapses?: number
          last_review?: string | null
          learning_steps?: number
          reps?: number
          scheduled_days?: number
          stability?: number
          state?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          difficulty?: number
          due?: string
          entry_id?: string
          exercise?: string
          lang?: string
          lapses?: number
          last_review?: string | null
          learning_steps?: number
          reps?: number
          scheduled_days?: number
          stability?: number
          state?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      lesson_attempts: {
        Row: {
          attempted_at: string
          id: string
          lang: string
          lesson_id: string
          score: number
          user_id: string
        }
        Insert: Database['public']['Tables']['lesson_attempts']['Row']
        Update: Partial<Database['public']['Tables']['lesson_attempts']['Row']>
        Relationships: []
      }
      lesson_progress: {
        Row: {
          attempts: number
          best_score: number
          completed_at: string | null
          lang: string
          last_score: number
          lesson_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          attempts?: number
          best_score?: number
          completed_at?: string | null
          lang: string
          last_score?: number
          lesson_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          attempts?: number
          best_score?: number
          completed_at?: string | null
          lang?: string
          last_score?: number
          lesson_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          current_lang: string
          display_name: string | null
          id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          current_lang?: string
          display_name?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          current_lang?: string
          display_name?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: { [_ in never]: never }
    Functions: {
      get_leaderboard: {
        Args: { course_lang: string }
        Returns: {
          display_name: string
          is_self: boolean
          lessons_passed: number
          place: number
          points: number
          tests_passed: number
        }[]
      }
    }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}

export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']
