"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Loader2, CheckCircle, XCircle, Database, TestTube } from "lucide-react"
import { supabase } from "@/lib/supabase"
import { supabaseStorage } from "@/lib/supabase-storage"
import { createSampleSimulado } from "@/lib/sample-simulado"

export function SupabaseTest() {
  const [isTestingConnection, setIsTestingConnection] = useState(false)
  const [isTestingCRUD, setIsTestingCRUD] = useState(false)
  const [connectionResult, setConnectionResult] = useState<any>(null)
  const [crudResult, setCrudResult] = useState<any>(null)

  const testConnection = async () => {
    setIsTestingConnection(true)
    setConnectionResult(null)

    try {
      const startTime = Date.now()

      // Testar conexão básica
      const { data, error } = await supabase.from("simulados").select("count").limit(1)

      const responseTime = Date.now() - startTime

      if (error) throw error

      setConnectionResult({
        success: true,
        responseTime,
        message: "Conexão com Supabase estabelecida com sucesso",
        data: data,
      })
    } catch (error) {
      setConnectionResult({
        success: false,
        error: error instanceof Error ? error.message : "Erro desconhecido",
        message: "Falha na conexão com Supabase",
      })
    } finally {
      setIsTestingConnection(false)
    }
  }

  const testCRUDOperations = async () => {
    setIsTestingCRUD(true)
    setCrudResult(null)

    try {
      const startTime = Date.now()

      // Criar um simulado de teste
      const testSimulado = createSampleSimulado()
      testSimulado.title = "Teste CRUD - " + new Date().toISOString()

      console.log("Salvando simulado de teste...")
      await supabaseStorage.saveSimulado(testSimulado)

      console.log("Buscando simulados...")
      const simulados = await supabaseStorage.getSimulados()

      console.log("Buscando simulado por ID...")
      const foundSimulado = await supabaseStorage.getSimuladoById(testSimulado.id)

      console.log("Salvando resultado de teste...")
      await supabaseStorage.saveResult({
        id: crypto.randomUUID(),
        simuladoId: testSimulado.id,
        score: 85,
        answers: [1, 2, 0, 1, 3],
        timeSpent: 900,
        completedAt: new Date(),
      })

      console.log("Buscando resultados...")
      const results = await supabaseStorage.getResults()

      console.log("Buscando progresso do usuário...")
      const progress = await supabaseStorage.getUserProgress()

      console.log("Deletando simulado de teste...")
      await supabaseStorage.deleteSimulado(testSimulado.id)

      const responseTime = Date.now() - startTime

      setCrudResult({
        success: true,
        responseTime,
        message: "Todas as operações CRUD executadas com sucesso",
        details: {
          simuladosSalvos: simulados.length,
          simuladoEncontrado: !!foundSimulado,
          resultadosSalvos: results.length,
          progressoCalculado: !!progress,
        },
      })
    } catch (error) {
      setCrudResult({
        success: false,
        error: error instanceof Error ? error.message : "Erro desconhecido",
        message: "Falha nas operações CRUD",
      })
    } finally {
      setIsTestingCRUD(false)
    }
  }

  const renderTestResult = (result: any, isLoading: boolean, title: string) => {
    if (isLoading) {
      return (
        <div className="flex items-center space-x-2 text-blue-600">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Testando {title}...</span>
        </div>
      )
    }

    if (!result) {
      return (
        <div className="flex items-center space-x-2 text-gray-500">
          <Database className="h-4 w-4" />
          <span>Aguardando teste</span>
        </div>
      )
    }

    if (result.success) {
      return (
        <div className="space-y-2">
          <div className="flex items-center space-x-2 text-green-600">
            <CheckCircle className="h-4 w-4" />
            <span>{result.message}</span>
            <Badge variant="secondary">{result.responseTime}ms</Badge>
          </div>
          {result.details && (
            <div className="text-xs text-gray-600 bg-gray-50 p-2 rounded">
              <pre>{JSON.stringify(result.details, null, 2)}</pre>
            </div>
          )}
        </div>
      )
    }

    return (
      <div className="space-y-2">
        <div className="flex items-center space-x-2 text-red-600">
          <XCircle className="h-4 w-4" />
          <span>{result.message}</span>
        </div>
        <div className="text-xs text-red-600 bg-red-50 p-2 rounded">{result.error}</div>
      </div>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Database className="h-5 w-5" />
          <span>Teste de Integração Supabase</span>
        </CardTitle>
        <CardDescription>Verificar se a integração com Supabase está funcionando corretamente</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Teste de Conexão */}
          <div className="space-y-4">
            <h4 className="font-medium">1. Teste de Conexão</h4>
            <Button onClick={testConnection} disabled={isTestingConnection} className="w-full" variant="outline">
              {isTestingConnection ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Testando...
                </>
              ) : (
                <>
                  <Database className="mr-2 h-4 w-4" />
                  Testar Conexão
                </>
              )}
            </Button>
            {renderTestResult(connectionResult, isTestingConnection, "conexão")}
          </div>

          {/* Teste CRUD */}
          <div className="space-y-4">
            <h4 className="font-medium">2. Teste de Operações CRUD</h4>
            <Button onClick={testCRUDOperations} disabled={isTestingCRUD} className="w-full">
              {isTestingCRUD ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Testando...
                </>
              ) : (
                <>
                  <TestTube className="mr-2 h-4 w-4" />
                  Testar CRUD
                </>
              )}
            </Button>
            {renderTestResult(crudResult, isTestingCRUD, "operações CRUD")}
          </div>
        </div>

        {/* Informações de Configuração */}
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h5 className="font-medium text-blue-800 mb-2">Configuração Supabase</h5>
          <div className="text-sm text-blue-700 space-y-1">
            <p>• URL: {process.env.NEXT_PUBLIC_SUPABASE_URL ? "✓ Configurada" : "✗ Não configurada"}</p>
            <p>• Anon Key: {process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? "✓ Configurada" : "✗ Não configurada"}</p>
            <p>• Tabelas: simulados, questions, simulado_results, study_plans</p>
            <p>• Fallback: localStorage (automático em caso de falha)</p>
          </div>
        </div>

        {/* Status Geral */}
        {(connectionResult || crudResult) && (
          <div className="p-4 border rounded-lg">
            <h5 className="font-medium mb-2">Status Geral da Integração</h5>
            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="p-3 border rounded">
                <div className="text-2xl font-bold">
                  {connectionResult?.success ? (
                    <span className="text-green-600">✓</span>
                  ) : connectionResult?.success === false ? (
                    <span className="text-red-600">✗</span>
                  ) : (
                    <span className="text-gray-400">-</span>
                  )}
                </div>
                <div className="text-sm text-gray-600">Conexão</div>
              </div>
              <div className="p-3 border rounded">
                <div className="text-2xl font-bold">
                  {crudResult?.success ? (
                    <span className="text-green-600">✓</span>
                  ) : crudResult?.success === false ? (
                    <span className="text-red-600">✗</span>
                  ) : (
                    <span className="text-gray-400">-</span>
                  )}
                </div>
                <div className="text-sm text-gray-600">CRUD</div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
