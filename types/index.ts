export interface Question {
  id: string
  question: string
  options: string[]
  correctAnswer: number
  explanation: string
  difficulty: "easy" | "medium" | "hard"
  topic: string
  source?: string
}

export interface Simulado {
  id: string
  title: string
  description: string
  questions: Question[]
  timeLimit: number // em minutos
  createdAt: Date
  subject: string
  difficulty: "easy" | "medium" | "hard" | "mixed"
}

export interface StudyPlan {
  id: string
  title: string
  subjects: string[]
  duration: number // em semanas
  dailyHours: number
  goals: string[]
  milestones: Milestone[]
  createdAt: Date
}

export interface Milestone {
  id: string
  title: string
  description: string
  dueDate: Date
  completed: boolean
  simulados: string[]
}

export interface ChatMessage {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
  attachments?: File[]
}

export interface PerplexityResponse {
  choices: Array<{
    message: {
      content: string
    }
  }>
}

// Tipos para resultados
export interface SimuladoResult {
  id: string
  simuladoId: string
  score: number
  answers: number[]
  completedAt: Date
  timeSpent: number
}

export interface UserProgress {
  totalSimulados: number
  totalQuestions: number
  averageScore: number
  studyTime: number
  lastActivity: Date
}
