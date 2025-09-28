import { supabaseStorage } from "./supabase-storage"
import type { Simulado } from "@/types"

// Re-exportar tipos
export type { SimuladoResult, UserProgress } from "./supabase-storage"

// Wrapper que usa Supabase como padrão, com fallback para localStorage
class StorageService {
  private useSupabase = true

  // Simulados
  async saveSimulado(simulado: Simulado): Promise<void> {
    if (this.useSupabase) {
      try {
        await supabaseStorage.saveSimulado(simulado)
        return
      } catch (error) {
        console.warn("Falha ao salvar no Supabase, usando localStorage:", error)
        this.useSupabase = false
      }
    }

    // Fallback para localStorage
    if (typeof window !== "undefined") {
      const simulados = this.getSimuladosFromLocalStorage()
      const existingIndex = simulados.findIndex((s) => s.id === simulado.id)

      if (existingIndex >= 0) {
        simulados[existingIndex] = simulado
      } else {
        simulados.push(simulado)
      }

      localStorage.setItem("simulados", JSON.stringify(simulados))
    }
  }

  async getSimulados(): Promise<Simulado[]> {
    if (this.useSupabase) {
      try {
        return await supabaseStorage.getSimulados()
      } catch (error) {
        console.warn("Falha ao buscar do Supabase, usando localStorage:", error)
        this.useSupabase = false
      }
    }

    // Fallback para localStorage
    return this.getSimuladosFromLocalStorage()
  }

  async getSimuladoById(id: string): Promise<Simulado | null> {
    if (this.useSupabase) {
      try {
        return await supabaseStorage.getSimuladoById(id)
      } catch (error) {
        console.warn("Falha ao buscar do Supabase, usando localStorage:", error)
        this.useSupabase = false
      }
    }

    // Fallback para localStorage
    const simulados = this.getSimuladosFromLocalStorage()
    return simulados.find((s) => s.id === id) || null
  }

  async deleteSimulado(id: string): Promise<void> {
    if (this.useSupabase) {
      try {
        await supabaseStorage.deleteSimulado(id)
        return
      } catch (error) {
        console.warn("Falha ao deletar do Supabase, usando localStorage:", error)
        this.useSupabase = false
      }
    }

    // Fallback para localStorage
    if (typeof window !== "undefined") {
      const simulados = this.getSimuladosFromLocalStorage().filter((s) => s.id !== id)
      localStorage.setItem("simulados", JSON.stringify(simulados))
    }
  }

  // Métodos auxiliares para localStorage
  private getSimuladosFromLocalStorage(): Simulado[] {
    if (typeof window === "undefined") return []

    try {
      const data = localStorage.getItem("simulados")
      return data ? JSON.parse(data) : []
    } catch {
      return []
    }
  }

  // Resultados - delegando para supabaseStorage
  saveResult = supabaseStorage.saveResult.bind(supabaseStorage)
  getResults = supabaseStorage.getResults.bind(supabaseStorage)
  getResultsBySimuladoId = supabaseStorage.getResultsBySimuladoId.bind(supabaseStorage)

  // Planos de Estudo - delegando para supabaseStorage
  saveStudyPlan = supabaseStorage.saveStudyPlan.bind(supabaseStorage)
  getStudyPlans = supabaseStorage.getStudyPlans.bind(supabaseStorage)

  // Progresso do Usuário - delegando para supabaseStorage
  getUserProgress = supabaseStorage.getUserProgress.bind(supabaseStorage)

  // Limpar dados - delegando para supabaseStorage
  clearAllData = supabaseStorage.clearAllData.bind(supabaseStorage)
}

export const storageService = new StorageService()
