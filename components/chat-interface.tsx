"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Send, Paperclip, Bot, User, AlertCircle, RefreshCw, Wifi, WifiOff } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"

interface ChatMessage {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
  error?: boolean
  fallback?: boolean
}

export function ChatInterface() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "1",
      role: "assistant",
      content:
        "Olá! Sou sua assistente especializada em concursos públicos. Como posso ajudá-lo hoje? Posso esclarecer dúvidas sobre matérias, criar questões personalizadas ou orientar seus estudos.",
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isOnline, setIsOnline] = useState(true)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const scrollAreaRef = useRef<HTMLDivElement>(null)

  // Verificar status da conexão
  useEffect(() => {
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)

    window.addEventListener("online", handleOnline)
    window.addEventListener("offline", handleOffline)

    return () => {
      window.removeEventListener("online", handleOnline)
      window.removeEventListener("offline", handleOffline)
    }
  }, [])

  // Auto scroll para a última mensagem
  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollElement = scrollAreaRef.current.querySelector("[data-radix-scroll-area-viewport]")
      if (scrollElement) {
        scrollElement.scrollTop = scrollElement.scrollHeight
      }
    }
  }, [messages])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: input.trim(),
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setIsLoading(true)
    setError(null)

    try {
      console.log("Enviando mensagem para o chat...")

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: [
            {
              role: "user",
              content: userMessage.content,
            },
          ],
        }),
      })

      console.log("Resposta recebida:", response.status)

      const data = await response.json()
      console.log("Dados:", data)

      if (!response.ok) {
        throw new Error(data.error || data.message || `HTTP ${response.status}`)
      }

      if (data.success && data.message) {
        const assistantMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: data.message,
          timestamp: new Date(),
          fallback: data.fallback,
        }

        setMessages((prev) => [...prev, assistantMessage])

        // Mostrar aviso se for fallback
        if (data.fallback) {
          console.warn("Resposta de fallback:", data.originalError)
        }
      } else {
        throw new Error("Resposta inválida da API")
      }
    } catch (error) {
      console.error("Erro no chat:", error)

      const errorMessage = error instanceof Error ? error.message : "Erro desconhecido"
      setError(errorMessage)

      // Adicionar mensagem de erro
      const errorResponse: ChatMessage = {
        id: (Date.now() + 2).toString(),
        role: "assistant",
        content: `Desculpe, ocorreu um erro: ${errorMessage}

**Possíveis soluções:**
• Verifique sua conexão com a internet
• Recarregue a página e tente novamente
• Use a aba "Teste API" para verificar a configuração
• Aguarde alguns instantes e tente novamente

**Modo Offline:** Mesmo com problemas de conectividade, posso ajudar com informações básicas sobre concursos públicos!`,
        timestamp: new Date(),
        error: true,
      }

      setMessages((prev) => [...prev, errorResponse])
    } finally {
      setIsLoading(false)
    }
  }

  const handleRetry = () => {
    setError(null)
    // Reenviar a última mensagem do usuário
    const lastUserMessage = messages.filter((m) => m.role === "user").pop()
    if (lastUserMessage) {
      setInput(lastUserMessage.content)
    }
  }

  const handleFileUpload = () => {
    fileInputRef.current?.click()
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  return (
    <div className="flex flex-col h-[600px]">
      {/* Status da conexão */}
      <div className="flex items-center justify-between p-2 bg-gray-50 border-b">
        <div className="flex items-center space-x-2">
          {isOnline ? <Wifi className="h-4 w-4 text-green-600" /> : <WifiOff className="h-4 w-4 text-red-600" />}
          <span className="text-xs text-gray-600">{isOnline ? "Online" : "Offline"} • Chat com IA Especializada</span>
        </div>
        <div className="flex items-center space-x-1">
          {messages.some((m) => m.fallback) && (
            <Badge variant="outline" className="text-xs">
              Modo Fallback
            </Badge>
          )}
        </div>
      </div>

      {/* Área de erro */}
      {error && (
        <Alert className="m-4 border-red-200 bg-red-50">
          <AlertCircle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-800">
            <div className="flex items-center justify-between">
              <span>{error}</span>
              <Button variant="outline" size="sm" onClick={handleRetry} className="ml-2">
                <RefreshCw className="h-3 w-3 mr-1" />
                Tentar Novamente
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      )}

      <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
        <div className="space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex items-start space-x-3 ${message.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {message.role === "assistant" && (
                <Avatar className={message.error ? "bg-red-600" : message.fallback ? "bg-orange-600" : "bg-blue-600"}>
                  <AvatarFallback>
                    {message.error ? (
                      <AlertCircle className="h-4 w-4 text-white" />
                    ) : (
                      <Bot className="h-4 w-4 text-white" />
                    )}
                  </AvatarFallback>
                </Avatar>
              )}

              <Card
                className={`max-w-[80%] ${
                  message.role === "user"
                    ? "bg-blue-600 text-white"
                    : message.error
                      ? "bg-red-50 border-red-200"
                      : message.fallback
                        ? "bg-orange-50 border-orange-200"
                        : "bg-gray-50"
                }`}
              >
                <CardContent className="p-3">
                  <p
                    className={`text-sm whitespace-pre-wrap ${
                      message.error ? "text-red-800" : message.fallback ? "text-orange-800" : ""
                    }`}
                  >
                    {message.content}
                  </p>
                  <div className="flex items-center justify-between mt-2">
                    <p
                      className={`text-xs ${
                        message.role === "user"
                          ? "text-blue-100"
                          : message.error
                            ? "text-red-600"
                            : message.fallback
                              ? "text-orange-600"
                              : "text-gray-500"
                      }`}
                    >
                      {message.timestamp.toLocaleTimeString()}
                    </p>
                    {message.fallback && (
                      <Badge variant="outline" className="text-xs">
                        Fallback
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>

              {message.role === "user" && (
                <Avatar className="bg-gray-600">
                  <AvatarFallback>
                    <User className="h-4 w-4 text-white" />
                  </AvatarFallback>
                </Avatar>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex items-start space-x-3">
              <Avatar className="bg-blue-600">
                <AvatarFallback>
                  <Bot className="h-4 w-4 text-white" />
                </AvatarFallback>
              </Avatar>
              <Card className="bg-gray-50">
                <CardContent className="p-3">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div
                      className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                      style={{ animationDelay: "0.1s" }}
                    ></div>
                    <div
                      className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                      style={{ animationDelay: "0.2s" }}
                    ></div>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    {isOnline ? "Consultando IA especializada..." : "Processando em modo offline..."}
                  </p>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </ScrollArea>

      <div className="border-t p-4">
        <form onSubmit={handleSubmit}>
          <div className="flex space-x-2">
            <Button variant="outline" size="icon" onClick={handleFileUpload} className="shrink-0" disabled={isLoading}>
              <Paperclip className="h-4 w-4" />
            </Button>
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={
                isOnline ? "Digite sua pergunta sobre concursos públicos..." : "Digite sua pergunta (modo offline)..."
              }
              className="flex-1"
              disabled={isLoading}
            />
            <Button type="submit" disabled={isLoading || !input.trim()} className="shrink-0">
              {isLoading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </div>
          <input ref={fileInputRef} type="file" className="hidden" accept=".pdf,.doc,.docx,.txt" multiple />
        </form>

        {/* Dicas de uso */}
        <div className="mt-2 text-xs text-gray-500 text-center">
          {!isOnline && "Modo offline ativo • "}
          Experimente perguntas como: "O que é legalidade?", "Dicas de estudo", "Direito constitucional"
        </div>
      </div>
    </div>
  )
}
