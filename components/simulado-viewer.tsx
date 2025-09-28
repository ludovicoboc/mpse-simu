"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Play, Clock, FileText, Filter, Trash2 } from "lucide-react"
import { SimuladoExecutor } from "./simulado-executor"
import { storageService, type SimuladoResult } from "@/lib/storage"
import type { Simulado } from "@/types"
import { v4 as uuidv4 } from "uuid"

export function SimuladoViewer() {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterDifficulty, setFilterDifficulty] = useState("all")
  const [simulados, setSimulados] = useState<Simulado[]>([])
  const [currentSimulado, setCurrentSimulado] = useState<Simulado | null>(null)
  const [isExecuting, setIsExecuting] = useState(false)
  const [simuladoResults, setSimuladoResults] = useState<
    Record<string, { bestScore: number | null; attempts: number }>
  >({})

  const getBestScore = async (simuladoId: string) => {
    try {
      const results = await storageService.getResultsBySimuladoId(simuladoId)
      return results.length > 0 ? Math.max(...results.map((r) => r.score)) : null
    } catch (error) {
      console.error("Erro ao buscar resultados:", error)
      return null
    }
  }

  const getAttempts = async (simuladoId: string) => {
    try {
      const results = await storageService.getResultsBySimuladoId(simuladoId)
      return results.length
    } catch (error) {
      console.error("Erro ao buscar tentativas:", error)
      return 0
    }
  }

  const loadSimuladoResults = async (simulados: Simulado[]) => {
    const results: Record<string, { bestScore: number | null; attempts: number }> = {}

    for (const simulado of simulados) {
      const [bestScore, attempts] = await Promise.all([getBestScore(simulado.id), getAttempts(simulado.id)])
      results[simulado.id] = { bestScore, attempts }
    }

    setSimuladoResults(results)
  }

  useEffect(() => {
    loadSimulados()
  }, [])

  const loadSimulados = async () => {
    const savedSimulados = await storageService.getSimulados()
    setSimulados(savedSimulados)
    await loadSimuladoResults(savedSimulados)
  }

  const filteredSimulados = simulados.filter((simulado) => {
    const matchesSearch =
      simulado.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      simulado.subject.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesDifficulty = filterDifficulty === "all" || simulado.difficulty === filterDifficulty
    return matchesSearch && matchesDifficulty
  })

  const handleStartSimulado = (simulado: Simulado) => {
    setCurrentSimulado(simulado)
    setIsExecuting(true)
  }

  const handleSimuladoComplete = async (score: number, answers: number[]) => {
    if (!currentSimulado) return

    const result: SimuladoResult = {
      id: uuidv4(),
      simuladoId: currentSimulado.id,
      score,
      answers,
      completedAt: new Date(),
      timeSpent: currentSimulado.timeLimit * 60, // Simplificado
    }

    await storageService.saveResult(result)
    setIsExecuting(false)
    setCurrentSimulado(null)
    await loadSimulados() // Recarregar para atualizar estatísticas
  }

  const handleExitSimulado = () => {
    setIsExecuting(false)
    setCurrentSimulado(null)
  }

  const handleDeleteSimulado = async (id: string) => {
    if (confirm("Tem certeza que deseja excluir este simulado?")) {
      await storageService.deleteSimulado(id)
      await loadSimulados()
    }
  }

  const getSimuladoResults = (simuladoId: string) => {
    return storageService.getResultsBySimuladoId(simuladoId)
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return "bg-green-100 text-green-800"
      case "medium":
        return "bg-yellow-100 text-yellow-800"
      case "hard":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getDifficultyLabel = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return "Fácil"
      case "medium":
        return "Médio"
      case "hard":
        return "Difícil"
      default:
        return difficulty
    }
  }

  if (isExecuting && currentSimulado) {
    return (
      <SimuladoExecutor simulado={currentSimulado} onComplete={handleSimuladoComplete} onExit={handleExitSimulado} />
    )
  }

  return (
    <div className="space-y-6">
      {/* Filtros e Busca */}
      <Card>
        <CardHeader>
          <CardTitle>Meus Simulados</CardTitle>
          <CardDescription>Gerencie e acesse todos os seus simulados criados</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Buscar simulados..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterDifficulty} onValueChange={setFilterDifficulty}>
              <SelectTrigger className="w-full sm:w-48">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Filtrar por dificuldade" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as dificuldades</SelectItem>
                <SelectItem value="easy">Fácil</SelectItem>
                <SelectItem value="medium">Médio</SelectItem>
                <SelectItem value="hard">Difícil</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Lista de Simulados */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredSimulados.map((simulado) => {
          const bestScore = simuladoResults[simulado.id]?.bestScore
          const attempts = simuladoResults[simulado.id]?.attempts || 0

          return (
            <Card key={simulado.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="space-y-1 flex-1">
                    <CardTitle className="text-lg">{simulado.title}</CardTitle>
                    <CardDescription>{simulado.description}</CardDescription>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge className={getDifficultyColor(simulado.difficulty)}>
                      {getDifficultyLabel(simulado.difficulty)}
                    </Badge>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteSimulado(simulado.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between text-sm text-gray-600">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-1">
                      <FileText className="h-4 w-4" />
                      <span>{simulado.questions.length} questões</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Clock className="h-4 w-4" />
                      <span>{simulado.timeLimit} min</span>
                    </div>
                  </div>
                  <Badge variant="outline">{simulado.subject}</Badge>
                </div>

                {bestScore !== null && (
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-blue-800">Melhor resultado: {bestScore}%</span>
                      <span className="text-xs text-blue-600">
                        {attempts} tentativa{attempts !== 1 ? "s" : ""}
                      </span>
                    </div>
                  </div>
                )}

                <div className="flex space-x-2">
                  <Button className="flex-1" size="sm" onClick={() => handleStartSimulado(simulado)}>
                    <Play className="h-4 w-4 mr-2" />
                    {bestScore !== null ? "Refazer" : "Iniciar"}
                  </Button>
                </div>

                <div className="text-xs text-gray-500">
                  Criado em {new Date(simulado.createdAt).toLocaleDateString("pt-BR")}
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {filteredSimulados.length === 0 && (
        <Card>
          <CardContent className="text-center py-8">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum simulado encontrado</h3>
            <p className="text-gray-600 mb-4">
              {searchTerm || filterDifficulty !== "all"
                ? "Tente ajustar os filtros de busca"
                : "Você ainda não criou nenhum simulado"}
            </p>
            <Button onClick={() => (window.location.hash = "#generator")}>Criar Primeiro Simulado</Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
