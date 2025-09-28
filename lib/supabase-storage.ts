import { supabase } from "./supabase"
import type { Simulado, StudyPlan, Question } from "@/types"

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

class SupabaseStorageService {
  // Simulados
  async saveSimulado(simulado: Simulado): Promise<void> {
    try {
      // Verificar se as variáveis de ambiente do Supabase estão configuradas
      if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
        throw new Error("Configuração do Supabase não encontrada. Verifique as variáveis de ambiente NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY.")
      }

      // Verificar a conexão com o Supabase
      const { data: testData, error: testError } = await supabase.from("simulados").select("count", { count: "exact", head: true })
      if (testError) {
        throw new Error(`Erro de conexão com o Supabase: ${testError.message}`)
      }

      // Salvar o simulado
      const { data: simuladoData, error: simuladoError } = await supabase
        .from("simulados")
        .upsert({
          id: simulado.id,
          title: simulado.title,
          description: simulado.description || null,
          subject: simulado.subject,
          difficulty: simulado.difficulty,
          time_limit: simulado.timeLimit || null,
        })
        .select()
        .single()

      if (simuladoError) {
        console.error("Erro detalhado ao salvar simulado:", simuladoError)
        throw new Error(`Erro ao salvar simulado: ${simuladoError.message}`)
      }

      // Deletar questões existentes se for uma atualização
      const { error: deleteError } = await supabase.from("questions").delete().eq("simulado_id", simulado.id)
      if (deleteError) {
        console.error("Erro ao deletar questões existentes:", deleteError)
        throw new Error(`Erro ao deletar questões existentes: ${deleteError.message}`)
      }

      // Salvar as questões
      const questionsToInsert = simulado.questions.map((question) => ({
        simulado_id: simulado.id,
        question_text: question.question,
        options: question.options,
        correct_answer: question.correctAnswer,
        explanation: question.explanation || null,
        difficulty: question.difficulty,
        topic: question.topic || null,
        source: question.source || null,
      }))

      const { error: questionsError } = await supabase.from("questions").insert(questionsToInsert)

      if (questionsError) {
        console.error("Erro detalhado ao salvar questões:", questionsError)
        throw new Error(`Erro ao salvar questões: ${questionsError.message}`)
      }

      console.log("Simulado salvo com sucesso:", simulado.id)
    } catch (error) {
      console.error("Erro ao salvar simulado:", error)
      throw error
    }
  }

  async getSimulados(): Promise<Simulado[]> {
    try {
      const { data: simulados, error: simuladosError } = await supabase
        .from("simulados")
        .select("*")
        .order("created_at", { ascending: false })

      if (simuladosError) throw simuladosError

      const simuladosWithQuestions: Simulado[] = []

      for (const simulado of simulados) {
        const { data: questions, error: questionsError } = await supabase
          .from("questions")
          .select("*")
          .eq("simulado_id", simulado.id)
          .order("created_at", { ascending: true })

        if (questionsError) throw questionsError

        const formattedQuestions: Question[] = questions.map((q) => ({
          id: q.id,
          question: q.question_text,
          options: q.options,
          correctAnswer: q.correct_answer,
          explanation: q.explanation || "",
          difficulty: q.difficulty,
          topic: q.topic || "",
          source: q.source || "",
        }))

        simuladosWithQuestions.push({
          id: simulado.id,
          title: simulado.title,
          description: simulado.description || "",
          subject: simulado.subject,
          difficulty: simulado.difficulty,
          timeLimit: simulado.time_limit,
          createdAt: new Date(simulado.created_at),
          questions: formattedQuestions,
        })
      }

      return simuladosWithQuestions
    } catch (error) {
      console.error("Erro ao buscar simulados:", error)
      return []
    }
  }

  async getSimuladoById(id: string): Promise<Simulado | null> {
    try {
      const { data: simulado, error: simuladoError } = await supabase
        .from("simulados")
        .select("*")
        .eq("id", id)
        .single()

      if (simuladoError) throw simuladoError

      const { data: questions, error: questionsError } = await supabase
        .from("questions")
        .select("*")
        .eq("simulado_id", id)
        .order("created_at", { ascending: true })

      if (questionsError) throw questionsError

      const formattedQuestions: Question[] = questions.map((q) => ({
        id: q.id,
        question: q.question_text,
        options: q.options,
        correctAnswer: q.correct_answer,
        explanation: q.explanation || "",
        difficulty: q.difficulty,
        topic: q.topic || "",
        source: q.source || "",
      }))

      return {
        id: simulado.id,
        title: simulado.title,
        description: simulado.description || "",
        subject: simulado.subject,
        difficulty: simulado.difficulty,
        timeLimit: simulado.time_limit,
        createdAt: new Date(simulado.created_at),
        questions: formattedQuestions,
      }
    } catch (error) {
      console.error("Erro ao buscar simulado:", error)
      return null
    }
  }

  async deleteSimulado(id: string): Promise<void> {
    try {
      const { error } = await supabase.from("simulados").delete().eq("id", id)

      if (error) throw error
    } catch (error) {
      console.error("Erro ao deletar simulado:", error)
      throw error
    }
  }

  // Resultados
  async saveResult(result: SimuladoResult): Promise<void> {
    try {
      const { error } = await supabase.from("simulado_results").insert({
        simulado_id: result.simuladoId,
        score: result.score,
        answers: result.answers,
        time_spent: result.timeSpent,
        completed_at: result.completedAt.toISOString(),
      })

      if (error) throw error
    } catch (error) {
      console.error("Erro ao salvar resultado:", error)
      throw error
    }
  }

  async getResults(): Promise<SimuladoResult[]> {
    try {
      const { data, error } = await supabase
        .from("simulado_results")
        .select("*")
        .order("completed_at", { ascending: false })

      if (error) throw error

      return data.map((result) => ({
        id: result.id,
        simuladoId: result.simulado_id,
        score: result.score,
        answers: result.answers,
        timeSpent: result.time_spent,
        completedAt: new Date(result.completed_at),
      }))
    } catch (error) {
      console.error("Erro ao buscar resultados:", error)
      return []
    }
  }

  async getResultsBySimuladoId(simuladoId: string): Promise<SimuladoResult[]> {
    try {
      // Verificar se as variáveis de ambiente do Supabase estão configuradas
      if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
        throw new Error("Configuração do Supabase não encontrada. Verifique as variáveis de ambiente NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY.")
      }

      // Verificar se o simulado existe antes de buscar os resultados
      const { data: simuladoCheck, error: simuladoCheckError } = await supabase
        .from("simulados")
        .select("id")
        .eq("id", simuladoId)
        .single()

      if (simuladoCheckError) {
        console.error("Erro ao verificar existência do simulado:", simuladoCheckError)
        throw new Error(`Erro ao verificar existência do simulado: ${simuladoCheckError.message}`)
      }

      if (!simuladoCheck) {
        console.warn(`Simulado com ID ${simuladoId} não encontrado`)
        return []
      }

      const { data, error } = await supabase
        .from("simulado_results")
        .select("*")
        .eq("simulado_id", simuladoId)
        .order("completed_at", { ascending: false })

      if (error) {
        console.error("Erro detalhado ao buscar resultados do simulado:", error)
        throw new Error(`Erro ao buscar resultados do simulado: ${error.message}`)
      }

      return data.map((result) => ({
        id: result.id,
        simuladoId: result.simulado_id,
        score: result.score,
        answers: result.answers,
        timeSpent: result.time_spent,
        completedAt: new Date(result.completed_at),
      }))
    } catch (error) {
      console.error("Erro ao buscar resultados do simulado:", error)
      return []
    }
  }

  // Planos de Estudo
  async saveStudyPlan(plan: StudyPlan): Promise<void> {
    try {
      const { error } = await supabase.from("study_plans").upsert({
        id: plan.id,
        title: plan.title,
        description: "",
        subjects: plan.subjects,
        duration: plan.duration,
        daily_hours: plan.dailyHours,
        goals: plan.goals,
        milestones: plan.milestones,
      })

      if (error) throw error
    } catch (error) {
      console.error("Erro ao salvar plano de estudos:", error)
      throw error
    }
  }

  async getStudyPlans(): Promise<StudyPlan[]> {
    try {
      const { data, error } = await supabase.from("study_plans").select("*").order("created_at", { ascending: false })

      if (error) throw error

      return data.map((plan) => ({
        id: plan.id,
        title: plan.title,
        subjects: plan.subjects,
        duration: plan.duration,
        dailyHours: plan.daily_hours,
        goals: plan.goals || [],
        milestones: plan.milestones || [],
        createdAt: new Date(plan.created_at),
      }))
    } catch (error) {
      console.error("Erro ao buscar planos de estudos:", error)
      return []
    }
  }

  // Progresso do Usuário
  async getUserProgress(): Promise<UserProgress> {
    try {
      const results = await this.getResults()

      if (results.length === 0) {
        return {
          totalSimulados: 0,
          totalQuestions: 0,
          averageScore: 0,
          studyTime: 0,
          lastActivity: new Date(),
        }
      }

      const totalQuestions = results.reduce((sum, r) => sum + r.answers.length, 0)
      const averageScore = results.reduce((sum, r) => sum + r.score, 0) / results.length
      const studyTime = results.reduce((sum, r) => sum + r.timeSpent, 0)
      const lastActivity = new Date(Math.max(...results.map((r) => r.completedAt.getTime())))

      return {
        totalSimulados: results.length,
        totalQuestions,
        averageScore,
        studyTime,
        lastActivity,
      }
    } catch (error) {
      console.error("Erro ao calcular progresso:", error)
      return {
        totalSimulados: 0,
        totalQuestions: 0,
        averageScore: 0,
        studyTime: 0,
        lastActivity: new Date(),
      }
    }
  }

  // Limpar dados
  async clearAllData(): Promise<void> {
    try {
      await supabase.from("simulado_results").delete().neq("id", "00000000-0000-0000-0000-000000000000")
      await supabase.from("questions").delete().neq("id", "00000000-0000-0000-0000-000000000000")
      await supabase.from("simulados").delete().neq("id", "00000000-0000-0000-0000-000000000000")
      await supabase.from("study_plans").delete().neq("id", "00000000-0000-0000-0000-000000000000")
    } catch (error) {
      console.error("Erro ao limpar dados:", error)
      throw error
    }
  }
}

export const supabaseStorage = new SupabaseStorageService()
