import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Tipos do banco de dados
export interface Database {
  public: {
    Tables: {
      simulados: {
        Row: {
          id: string
          title: string
          description: string | null
          subject: string
          difficulty: "easy" | "medium" | "hard" | "mixed"
          time_limit: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          description?: string | null
          subject: string
          difficulty: "easy" | "medium" | "hard" | "mixed"
          time_limit?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string | null
          subject?: string
          difficulty?: "easy" | "medium" | "hard" | "mixed"
          time_limit?: number
          updated_at?: string
        }
      }
      questions: {
        Row: {
          id: string
          simulado_id: string
          question_text: string
          options: string[]
          correct_answer: number
          explanation: string | null
          difficulty: "easy" | "medium" | "hard"
          topic: string | null
          source: string | null
          created_at: string
        }
        Insert: {
          id?: string
          simulado_id: string
          question_text: string
          options: string[]
          correct_answer: number
          explanation?: string | null
          difficulty: "easy" | "medium" | "hard"
          topic?: string | null
          source?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          simulado_id?: string
          question_text?: string
          options?: string[]
          correct_answer?: number
          explanation?: string | null
          difficulty?: "easy" | "medium" | "hard"
          topic?: string | null
          source?: string | null
        }
      }
      simulado_results: {
        Row: {
          id: string
          simulado_id: string
          score: number
          answers: number[]
          time_spent: number
          completed_at: string
        }
        Insert: {
          id?: string
          simulado_id: string
          score: number
          answers: number[]
          time_spent: number
          completed_at?: string
        }
        Update: {
          id?: string
          simulado_id?: string
          score?: number
          answers?: number[]
          time_spent?: number
          completed_at?: string
        }
      }
      study_plans: {
        Row: {
          id: string
          title: string
          description: string | null
          subjects: string[]
          duration: number
          daily_hours: number
          goals: string[] | null
          milestones: any[] | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          description?: string | null
          subjects: string[]
          duration: number
          daily_hours: number
          goals?: string[] | null
          milestones?: any[] | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string | null
          subjects?: string[]
          duration?: number
          daily_hours?: number
          goals?: string[] | null
          milestones?: any[] | null
          updated_at?: string
        }
      }
    }
  }
}
