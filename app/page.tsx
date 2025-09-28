"use client"

import { useState, useEffect } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChatInterface } from "@/components/chat-interface"
import { SimuladoGenerator } from "@/components/simulado-generator"
import { StudyPlanGenerator } from "@/components/study-plan-generator"
import { SimuladoViewer } from "@/components/simulado-viewer"
import { Dashboard } from "@/components/dashboard"
import { PerplexityTest } from "@/components/perplexity-test"
import { SupabaseTest } from "@/components/supabase-test"
import { BookOpen, MessageSquare, Target, BarChart3, FileText, TestTube, Database } from "lucide-react"

export default function Home() {
  const [activeTab, setActiveTab] = useState("dashboard")

  // Escutar eventos de mudança de tab
  useEffect(() => {
    const handleTabChange = (event: CustomEvent) => {
      setActiveTab(event.detail)
    }

    window.addEventListener("tabChange", handleTabChange as EventListener)
    return () => window.removeEventListener("tabChange", handleTabChange as EventListener)
  }, [])

  // Função para navegar entre tabs
  const handleNavigate = (tab: string) => {
    setActiveTab(tab)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="bg-blue-600 p-2 rounded-lg">
                <BookOpen className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">SimuCNU</h1>
                <p className="text-sm text-gray-600">Plataforma Inteligente para Concursos Públicos</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-7 bg-white shadow-sm">
            <TabsTrigger value="dashboard" className="flex items-center space-x-2">
              <BarChart3 className="h-4 w-4" />
              <span>Dashboard</span>
            </TabsTrigger>
            <TabsTrigger value="chat" className="flex items-center space-x-2">
              <MessageSquare className="h-4 w-4" />
              <span>Chat IA</span>
            </TabsTrigger>
            <TabsTrigger value="generator" className="flex items-center space-x-2">
              <FileText className="h-4 w-4" />
              <span>Gerar Simulado</span>
            </TabsTrigger>
            <TabsTrigger value="study-plan" className="flex items-center space-x-2">
              <Target className="h-4 w-4" />
              <span>Plano de Estudos</span>
            </TabsTrigger>
            <TabsTrigger value="simulados" className="flex items-center space-x-2">
              <BookOpen className="h-4 w-4" />
              <span>Meus Simulados</span>
            </TabsTrigger>
            <TabsTrigger value="test" className="flex items-center space-x-2">
              <TestTube className="h-4 w-4" />
              <span>Teste API</span>
            </TabsTrigger>
            <TabsTrigger value="supabase" className="flex items-center space-x-2">
              <Database className="h-4 w-4" />
              <span>Supabase</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6">
            <Dashboard onNavigate={handleNavigate} />
          </TabsContent>

          <TabsContent value="chat" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Chat com IA Especializada</CardTitle>
                <CardDescription>
                  Converse com nossa IA especializada em concursos públicos. Faça perguntas, tire dúvidas e receba
                  orientações personalizadas.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ChatInterface />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="generator" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Gerador de Simulados</CardTitle>
                <CardDescription>
                  Crie simulados personalizados baseados em temas específicos ou documentos anexados.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <SimuladoGenerator />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="study-plan" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Plano de Estudos Personalizado</CardTitle>
                <CardDescription>
                  Gere um plano de estudos otimizado baseado em suas necessidades e disponibilidade.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <StudyPlanGenerator />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="simulados" className="space-y-6">
            <SimuladoViewer />
          </TabsContent>

          <TabsContent value="test" className="space-y-6">
            <PerplexityTest />
          </TabsContent>

          <TabsContent value="supabase" className="space-y-6">
            <SupabaseTest />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
