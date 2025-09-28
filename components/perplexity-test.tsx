"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, CheckCircle, XCircle, AlertTriangle, Info } from "lucide-react"
import { ChatTest } from "./chat-test"

interface TestResult {
  success: boolean
  data?: any
  error?: string
  responseTime?: number
  fallback?: boolean
}

export function PerplexityTest() {
  const [isTestingQuestions, setIsTestingQuestions] = useState(false)
  const [isTestingChat, setIsTestingChat] = useState(false)
  const [isTestingStudyPlan, setIsTestingStudyPlan] = useState(false)
  const [questionsResult, setQuestionsResult] = useState<TestResult | null>(null)
  const [chatResult, setChatResult] = useState<TestResult | null>(null)
  const [studyPlanResult, setStudyPlanResult] = useState<TestResult | null>(null)
  const [customPrompt, setCustomPrompt] = useState("")
  const [testSubject, setTestSubject] = useState("Direito Constitucional")

  const testQuestionGeneration = async () => {
    setIsTestingQuestions(true)
    setQuestionsResult(null)
    const startTime = Date.now()

    try {
      const response = await fetch("/api/generate-questions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          subject: testSubject,
          difficulty: "medium",
          questionCount: 3,
          documentContent: "",
        }),
      })

      const responseTime = Date.now() - startTime

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || `HTTP ${response.status}`)
      }

      const data = await response.json()
      setQuestionsResult({
        success: !data.error,
        data,
        responseTime,
        fallback: !!data.error,
      })
    } catch (error) {
      setQuestionsResult({
        success: false,
        error: error instanceof Error ? error.message : "Erro desconhecido",
        responseTime: Date.now() - startTime,
      })
    } finally {
      setIsTestingQuestions(false)
    }
  }

  const testChatAPI = async () => {
    setIsTestingChat(true)
    setChatResult(null)
    const startTime = Date.now()

    try {
      const testMessage =
        customPrompt || "Explique brevemente o que é o princípio da legalidade no Direito Administrativo."

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: [
            {
              role: "user",
              content: testMessage,
            },
          ],
        }),
      })

      const responseTime = Date.now() - startTime

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }

      // Para streaming, vamos ler o primeiro chunk
      const reader = response.body?.getReader()
      const decoder = new TextDecoder()
      let result = ""

      if (reader) {
        const { value } = await reader.read()
        if (value) {
          result = decoder.decode(value)
        }
        reader.releaseLock()
      }

      setChatResult({
        success: true,
        data: { preview: result.substring(0, 200) + "..." },
        responseTime,
      })
    } catch (error) {
      setChatResult({
        success: false,
        error: error instanceof Error ? error.message : "Erro desconhecido",
        responseTime: Date.now() - startTime,
      })
    } finally {
      setIsTestingChat(false)
    }
  }

  const testStudyPlanGeneration = async () => {
    setIsTestingStudyPlan(true)
    setStudyPlanResult(null)
    const startTime = Date.now()

    try {
      const response = await fetch("/api/generate-study-plan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          subjects: ["Direito Constitucional", "Português"],
          duration: 4,
          dailyHours: 3,
          currentLevel: "intermediario",
        }),
      })

      const responseTime = Date.now() - startTime

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || `HTTP ${response.status}`)
      }

      const data = await response.json()
      setStudyPlanResult({
        success: !data.originalError,
        data,
        responseTime,
        fallback: !!data.fallback,
      })
    } catch (error) {
      setStudyPlanResult({
        success: false,
        error: error instanceof Error ? error.message : "Erro desconhecido",
        responseTime: Date.now() - startTime,
      })
    } finally {
      setIsTestingStudyPlan(false)
    }
  }

  const renderTestResult = (result: TestResult | null, isLoading: boolean) => {
    if (isLoading) {
      return (
        <div className="flex items-center space-x-2 text-blue-600">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Testando...</span>
        </div>
      )
    }

    if (!result) {
      return (
        <div className="flex items-center space-x-2 text-gray-500">
          <AlertTriangle className="h-4 w-4" />
          <span>Aguardando teste</span>
        </div>
      )
    }

    if (result.success) {
      return (
        <div className="space-y-2">
          <div className="flex items-center space-x-2 text-green-600">
            <CheckCircle className="h-4 w-4" />
            <span>Sucesso</span>
            <Badge variant="secondary">{result.responseTime}ms</Badge>
            {result.fallback && <Badge variant="outline">Fallback</Badge>}
          </div>
          {result.fallback && (
            <div className="flex items-center space-x-2 text-orange-600 text-xs">
              <Info className="h-3 w-3" />
              <span>Resposta gerada com dados padrão devido a erro de parsing</span>
            </div>
          )}
          {result.data && (
            <div className="text-xs text-gray-600 bg-gray-50 p-2 rounded max-h-32 overflow-y-auto">
              <pre>{JSON.stringify(result.data, null, 2)}</pre>
            </div>
          )}
        </div>
      )
    }

    return (
      <div className="space-y-2">
        <div className="flex items-center space-x-2 text-red-600">
          <XCircle className="h-4 w-4" />
          <span>Erro</span>
          <Badge variant="destructive">{result.responseTime}ms</Badge>
        </div>
        <div className="text-xs text-red-600 bg-red-50 p-2 rounded">{result.error}</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Teste de Integração Perplexity</CardTitle>
          <CardDescription>
            Verifique se a API da Perplexity está funcionando corretamente em todas as funcionalidades
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="testSubject">Matéria para Teste</Label>
              <Select value={testSubject} onValueChange={setTestSubject}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Direito Constitucional">Direito Constitucional</SelectItem>
                  <SelectItem value="Português">Português</SelectItem>
                  <SelectItem value="Matemática">Matemática</SelectItem>
                  <SelectItem value="Direito Administrativo">Direito Administrativo</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="customPrompt">Prompt Personalizado (Chat)</Label>
              <Textarea
                id="customPrompt"
                placeholder="Digite uma pergunta personalizada para testar o chat..."
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                rows={2}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Teste de Geração de Questões */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Geração de Questões</CardTitle>
            <CardDescription>Testa a API de geração de questões de simulado</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button onClick={testQuestionGeneration} disabled={isTestingQuestions} className="w-full">
              {isTestingQuestions ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Testando...
                </>
              ) : (
                "Testar Questões"
              )}
            </Button>
            {renderTestResult(questionsResult, isTestingQuestions)}
          </CardContent>
        </Card>

        {/* Teste de Chat */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Chat com IA</CardTitle>
            <CardDescription>Testa a API de chat streaming</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button onClick={testChatAPI} disabled={isTestingChat} className="w-full">
              {isTestingChat ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Testando...
                </>
              ) : (
                "Testar Chat"
              )}
            </Button>
            {renderTestResult(chatResult, isTestingChat)}
          </CardContent>
        </Card>

        {/* Teste de Plano de Estudos */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Plano de Estudos</CardTitle>
            <CardDescription>Testa a API de geração de planos</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button onClick={testStudyPlanGeneration} disabled={isTestingStudyPlan} className="w-full">
              {isTestingStudyPlan ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Testando...
                </>
              ) : (
                "Testar Plano"
              )}
            </Button>
            {renderTestResult(studyPlanResult, isTestingStudyPlan)}
          </CardContent>
        </Card>
      </div>

      {/* Teste Simples do Chat */}
      <ChatTest />

      {/* Resumo dos Testes */}
      <Card>
        <CardHeader>
          <CardTitle>Resumo dos Testes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="p-4 border rounded-lg">
              <div className="text-2xl font-bold">
                {questionsResult?.success ? (
                  <span className="text-green-600">✓</span>
                ) : questionsResult?.success === false ? (
                  <span className="text-red-600">✗</span>
                ) : (
                  <span className="text-gray-400">-</span>
                )}
              </div>
              <div className="text-sm text-gray-600">Questões</div>
              {questionsResult?.fallback && (
                <Badge variant="outline" className="text-xs mt-1">
                  Fallback
                </Badge>
              )}
            </div>

            <div className="p-4 border rounded-lg">
              <div className="text-2xl font-bold">
                {chatResult?.success ? (
                  <span className="text-green-600">✓</span>
                ) : chatResult?.success === false ? (
                  <span className="text-red-600">✗</span>
                ) : (
                  <span className="text-gray-400">-</span>
                )}
              </div>
              <div className="text-sm text-gray-600">Chat</div>
            </div>

            <div className="p-4 border rounded-lg">
              <div className="text-2xl font-bold">
                {studyPlanResult?.success ? (
                  <span className="text-green-600">✓</span>
                ) : studyPlanResult?.success === false ? (
                  <span className="text-red-600">✗</span>
                ) : (
                  <span className="text-gray-400">-</span>
                )}
              </div>
              <div className="text-sm text-gray-600">Planos</div>
              {studyPlanResult?.fallback && (
                <Badge variant="outline" className="text-xs mt-1">
                  Fallback
                </Badge>
              )}
            </div>
          </div>

          <div className="mt-4 space-y-2">
            <div className="p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>Dica:</strong> Se algum teste falhar, verifique se a variável de ambiente PERPLEXITY_API_KEY
                está configurada corretamente e se você tem créditos disponíveis na sua conta Perplexity.
              </p>
            </div>
            <div className="p-3 bg-orange-50 rounded-lg">
              <p className="text-sm text-orange-800">
                <strong>Fallback:</strong> Quando marcado como "Fallback", significa que a API respondeu mas houve erro
                no parsing do JSON. O sistema gerou uma resposta padrão para manter a funcionalidade.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
