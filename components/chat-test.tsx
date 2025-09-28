"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Loader2, CheckCircle, XCircle, TestTube, AlertTriangle } from "lucide-react"

export function ChatTest() {
  const [isTestingSimple, setIsTestingSimple] = useState(false)
  const [isTestingNetwork, setIsTestingNetwork] = useState(false)
  const [simpleResult, setSimpleResult] = useState<any>(null)
  const [networkResult, setNetworkResult] = useState<any>(null)

  const testNetworkConnectivity = async () => {
    setIsTestingNetwork(true)
    setNetworkResult(null)

    try {
      // Testar conectividade básica
      const startTime = Date.now()
      const response = await fetch("https://httpbin.org/get", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      })
      const responseTime = Date.now() - startTime

      setNetworkResult({
        success: response.ok,
        status: response.status,
        responseTime,
        message: response.ok ? "Conectividade OK" : "Problema de conectividade",
      })
    } catch (error) {
      setNetworkResult({
        success: false,
        error: error instanceof Error ? error.message : "Erro de rede",
        message: "Falha na conectividade",
      })
    } finally {
      setIsTestingNetwork(false)
    }
  }

  const testSimpleChat = async () => {
    setIsTestingSimple(true)
    setSimpleResult(null)

    try {
      console.log("Testando chat simples...")

      const startTime = Date.now()
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: [
            {
              role: "user",
              content: "Olá, você pode me explicar o que é o princípio da legalidade?",
            },
          ],
        }),
      })
      const responseTime = Date.now() - startTime

      console.log("Status da resposta:", response.status)

      const data = await response.json()
      console.log("Dados recebidos:", data)

      setSimpleResult({
        success: response.ok && data.success,
        status: response.status,
        responseTime,
        data: data,
        error: !response.ok ? data.error || data.message : null,
        fallback: data.fallback,
      })
    } catch (error) {
      console.error("Erro no teste:", error)
      setSimpleResult({
        success: false,
        error: error instanceof Error ? error.message : "Erro desconhecido",
        networkError: error instanceof TypeError && error.message.includes("fetch"),
      })
    } finally {
      setIsTestingSimple(false)
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <TestTube className="h-5 w-5" />
            <span>Diagnóstico de Conectividade</span>
          </CardTitle>
          <CardDescription>Verificar se há problemas de rede ou configuração</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Teste de Rede */}
            <div className="space-y-3">
              <h4 className="font-medium">1. Teste de Conectividade</h4>
              <Button
                onClick={testNetworkConnectivity}
                disabled={isTestingNetwork}
                className="w-full"
                variant="outline"
              >
                {isTestingNetwork ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Testando Rede...
                  </>
                ) : (
                  "Testar Conectividade"
                )}
              </Button>

              {networkResult && (
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    {networkResult.success ? (
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-600" />
                    )}
                    <span className={networkResult.success ? "text-green-600" : "text-red-600"}>
                      {networkResult.message}
                    </span>
                    {networkResult.responseTime && <Badge variant="outline">{networkResult.responseTime}ms</Badge>}
                  </div>
                  {networkResult.error && (
                    <div className="text-xs text-red-600 bg-red-50 p-2 rounded">{networkResult.error}</div>
                  )}
                </div>
              )}
            </div>

            {/* Teste do Chat */}
            <div className="space-y-3">
              <h4 className="font-medium">2. Teste do Chat</h4>
              <Button onClick={testSimpleChat} disabled={isTestingSimple} className="w-full">
                {isTestingSimple ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Testando Chat...
                  </>
                ) : (
                  "Testar Chat"
                )}
              </Button>

              {simpleResult && (
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    {simpleResult.success ? (
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-600" />
                    )}
                    <span className={simpleResult.success ? "text-green-600" : "text-red-600"}>
                      {simpleResult.success ? "Chat Funcionando" : "Erro no Chat"}
                    </span>
                    {simpleResult.status && <Badge variant="outline">HTTP {simpleResult.status}</Badge>}
                    {simpleResult.fallback && <Badge variant="outline">Fallback</Badge>}
                  </div>

                  {simpleResult.error && (
                    <div className="p-2 bg-red-50 border border-red-200 rounded">
                      <p className="text-xs text-red-800">
                        <strong>Erro:</strong> {simpleResult.error}
                      </p>
                      {simpleResult.networkError && (
                        <p className="text-xs text-red-600 mt-1">
                          <AlertTriangle className="h-3 w-3 inline mr-1" />
                          Possível problema de rede ou CORS
                        </p>
                      )}
                    </div>
                  )}

                  {simpleResult.success && simpleResult.data?.message && (
                    <div className="p-2 bg-green-50 border border-green-200 rounded">
                      <p className="text-xs text-green-800">
                        <strong>Resposta:</strong> {simpleResult.data.message.substring(0, 150)}...
                      </p>
                      {simpleResult.fallback && (
                        <p className="text-xs text-orange-600 mt-1">
                          <AlertTriangle className="h-3 w-3 inline mr-1" />
                          Usando resposta de fallback (API externa indisponível)
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Informações de Debug */}
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded">
            <h5 className="font-medium text-blue-800 mb-2">Informações de Debug</h5>
            <div className="text-xs text-blue-700 space-y-1">
              <p>• URL da API: /api/chat</p>
              <p>• Método: POST</p>
              <p>• Timeout: 30 segundos</p>
              <p>• Fallback: Ativado para problemas de rede</p>
              <p>• User Agent: SimuCNU/1.0</p>
            </div>
          </div>

          {/* Detalhes técnicos */}
          {(simpleResult || networkResult) && (
            <details className="text-xs">
              <summary className="cursor-pointer text-gray-600">Ver dados técnicos completos</summary>
              <div className="mt-2 space-y-2">
                {networkResult && (
                  <div>
                    <strong>Teste de Rede:</strong>
                    <pre className="p-2 bg-gray-100 rounded overflow-auto">
                      {JSON.stringify(networkResult, null, 2)}
                    </pre>
                  </div>
                )}
                {simpleResult && (
                  <div>
                    <strong>Teste do Chat:</strong>
                    <pre className="p-2 bg-gray-100 rounded overflow-auto">{JSON.stringify(simpleResult, null, 2)}</pre>
                  </div>
                )}
              </div>
            </details>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
