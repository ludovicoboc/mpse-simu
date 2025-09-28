"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { BookOpen, Target, Clock, TrendingUp, Calendar, Plus, Upload } from "lucide-react"
import { storageService, type UserProgress, type SimuladoResult } from "@/lib/storage"
import type { Simulado } from "@/types"
import { SimuladoImport } from "./simulado-import"

interface DashboardProps {
  onNavigate?: (tab: string) => void
}

interface WeeklyStats {
  simulados: number
  questions: number
  averageScore: number
}

export function Dashboard({ onNavigate }: DashboardProps) {
  const [userProgress, setUserProgress] = useState<UserProgress | null>(null)
  const [recentResults, setRecentResults] = useState<SimuladoResult[]>([])
  const [simulados, setSimulados] = useState<Simulado[]>([])
  const [weeklyStats, setWeeklyStats] = useState<WeeklyStats>({ simulados: 0, questions: 0, averageScore: 0 })
  const [isLoading, setIsLoading] = useState(true)
  const [showImportModal, setShowImportModal] = useState(false)

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      setIsLoading(true)

      // Carregar dados em paralelo
      const [progress, results, allSimulados] = await Promise.all([
        storageService.getUserProgress(),
        storageService.getResults(),
        storageService.getSimulados(),
      ])

      setUserProgress(progress)
      setRecentResults(results.slice(-5).reverse()) // Últimos 5 resultados
      setSimulados(allSimulados)

      // Calcular estatísticas semanais
      const oneWeekAgo = new Date()
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)

      const weeklyResults = results.filter((result) => new Date(result.completedAt) >= oneWeekAgo)

      setWeeklyStats({
        simulados: weeklyResults.length,
        questions: weeklyResults.reduce((sum, r) => sum + r.answers.length, 0),
        averageScore:
          weeklyResults.length > 0 ? weeklyResults.reduce((sum, r) => sum + r.score, 0) / weeklyResults.length : 0,
      })
    } catch (error) {
      console.error("Erro ao carregar dados do dashboard:", error)
      // Definir valores padrão em caso de erro
      setUserProgress({
        totalSimulados: 0,
        totalQuestions: 0,
        averageScore: 0,
        studyTime: 0,
        lastActivity: new Date(),
      })
      setRecentResults([])
      setSimulados([])
      setWeeklyStats({ simulados: 0, questions: 0, averageScore: 0 })
    } finally {
      setIsLoading(false)
    }
  }

  const getSimuladoTitle = (simuladoId: string) => {
    const simulado = simulados.find((s) => s.id === simuladoId)
    return simulado?.title || "Simulado Removido"
  }

  const handleNavigateToGenerator = () => {
    if (onNavigate) {
      onNavigate("generator")
    } else {
      // Fallback: usar hash navigation
      window.location.hash = "#generator"
      // Trigger tab change event
      const event = new CustomEvent("tabChange", { detail: "generator" })
      window.dispatchEvent(event)
    }
  }

  const handleNavigateToSimulados = () => {
    if (onNavigate) {
      onNavigate("simulados")
    } else {
      // Fallback: usar hash navigation
      window.location.hash = "#simulados"
      const event = new CustomEvent("tabChange", { detail: "simulados" })
      window.dispatchEvent(event)
    }
  }

  const handleImportSuccess = () => {
    setShowImportModal(false)
    loadDashboardData() // Recarregar dados para mostrar o novo simulado
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[1, 2].map((i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="animate-pulse">
                  <div className="h-6 bg-gray-200 rounded w-1/2 mb-4"></div>
                  <div className="space-y-2">
                    <div className="h-4 bg-gray-200 rounded"></div>
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Modal de Importação */}
      {showImportModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Importar Simulado via JSON</h2>
                <Button variant="ghost" onClick={() => setShowImportModal(false)}>
                  ×
                </Button>
              </div>
              <SimuladoImport 
                onImportSuccess={handleImportSuccess}
                onCancel={() => setShowImportModal(false)}
              />
            </div>
          </div>
        </div>
      )}

      {/* Estatísticas Gerais */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Simulados Realizados</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{userProgress?.totalSimulados || 0}</div>
            <p className="text-xs text-muted-foreground">+{weeklyStats.simulados} esta semana</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Questões Resolvidas</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{userProgress?.totalQuestions || 0}</div>
            <p className="text-xs text-muted-foreground">+{weeklyStats.questions} esta semana</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Taxa de Acertos</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {userProgress?.averageScore ? Math.round(userProgress.averageScore) : 0}%
            </div>
            <p className="text-xs text-muted-foreground">Média geral</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Simulados Criados</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{simulados.length}</div>
            <p className="text-xs text-muted-foreground">Disponíveis para estudo</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Progresso Semanal */}
        <Card>
          <CardHeader>
            <CardTitle>Progresso Semanal</CardTitle>
            <CardDescription>Acompanhe seu desempenho ao longo da semana</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Meta Semanal</span>
                <span>{weeklyStats.simulados}/5 simulados</span>
              </div>
              <Progress value={(weeklyStats.simulados / 5) * 100} className="h-2" />
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm">Simulados esta semana</span>
                <Badge variant="secondary">{weeklyStats.simulados}</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Questões respondidas</span>
                <Badge variant="secondary">{weeklyStats.questions}</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Média de acertos</span>
                <Badge variant="secondary">
                  {weeklyStats.averageScore ? Math.round(weeklyStats.averageScore) : 0}%
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Simulados Recentes */}
        <Card>
          <CardHeader>
            <CardTitle>Resultados Recentes</CardTitle>
            <CardDescription>Seus últimos resultados e desempenho</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentResults.length > 0 ? (
                <>
                  {recentResults.map((result) => (
                    <div key={result.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="space-y-1">
                        <p className="text-sm font-medium">{getSimuladoTitle(result.simuladoId)}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(result.completedAt).toLocaleDateString("pt-BR")}
                        </p>
                      </div>
                      <div className="text-right">
                        <Badge
                          variant={result.score >= 80 ? "default" : result.score >= 60 ? "secondary" : "destructive"}
                        >
                          {result.score}%
                        </Badge>
                      </div>
                    </div>
                  ))}
                  <Button variant="outline" className="w-full" onClick={handleNavigateToSimulados}>
                    Ver Todos os Simulados
                  </Button>
                </>
              ) : (
                <div className="text-center py-4">
                  <p className="text-sm text-gray-500 mb-3">Nenhum simulado realizado ainda</p>
                  <Button onClick={handleNavigateToGenerator}>
                    <Plus className="h-4 w-4 mr-2" />
                    Criar Primeiro Simulado
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Simulados Disponíveis */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center space-x-2">
                <Calendar className="h-5 w-5" />
                <span>Simulados Disponíveis</span>
              </CardTitle>
              <CardDescription>Seus simulados criados prontos para uso</CardDescription>
            </div>
            <div className="flex space-x-2">
              <Button
                variant="outline"
                onClick={() => setShowImportModal(true)}
                className="flex items-center space-x-2"
              >
                <Upload className="h-4 w-4" />
                <span>Importar JSON</span>
              </Button>
              <Button onClick={handleNavigateToGenerator} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="h-4 w-4 mr-2" />
                Criar Novo
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {simulados.length > 0 ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {simulados.slice(0, 6).map((simulado) => (
                  <div key={simulado.id} className="p-3 border rounded-lg">
                    <h4 className="font-medium text-sm mb-1">{simulado.title}</h4>
                    <p className="text-xs text-gray-600 mb-2">{simulado.questions.length} questões</p>
                    <div className="flex justify-between items-center">
                      <Badge variant="outline" className="text-xs">
                        {simulado.subject}
                      </Badge>
                      <Button size="sm" variant="ghost" onClick={handleNavigateToSimulados}>
                        Iniciar
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              {simulados.length > 6 && (
                <div className="text-center">
                  <Button variant="outline" onClick={handleNavigateToSimulados}>
                    Ver todos os {simulados.length} simulados
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="mb-4">
                <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                <h3 className="text-lg font-medium text-gray-900 mb-1">Nenhum simulado criado ainda</h3>
                <p className="text-sm text-gray-500">Comece criando seu primeiro simulado personalizado</p>
              </div>
              <div className="flex justify-center space-x-2">
                <Button
                  variant="outline"
                  onClick={() => setShowImportModal(true)}
                  className="flex items-center space-x-2"
                >
                  <Upload className="h-4 w-4" />
                  <span>Importar JSON</span>
                </Button>
                <Button onClick={handleNavigateToGenerator} className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Criar Primeiro Simulado
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
