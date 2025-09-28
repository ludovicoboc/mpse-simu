"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Upload, FileText, Loader2, CheckCircle, TestTube } from "lucide-react"
import type { Question } from "@/types"
import { storageService } from "@/lib/storage"
import type { Simulado } from "@/types"
import { createSampleSimulado } from "@/lib/sample-simulado"
import { v4 as uuidv4 } from "uuid"

export function SimuladoGenerator() {
  const [formData, setFormData] = useState({
    subject: "",
    difficulty: "",
    questionCount: 10,
    timeLimit: 60,
    description: "",
  })
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedQuestions, setGeneratedQuestions] = useState<Question[]>([])
  const [error, setError] = useState<string | null>(null)

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || [])
    setUploadedFiles((prev) => [...prev, ...files])
  }

  const removeFile = (index: number) => {
    setUploadedFiles((prev) => prev.filter((_, i) => i !== index))
  }

  const createTestSimulado = async () => {
    const sampleSimulado = createSampleSimulado()
    await storageService.saveSimulado(sampleSimulado)
    setGeneratedQuestions(sampleSimulado.questions)
    setError(null)
  }

  const generateSimulado = async () => {
    setIsGenerating(true)
    setError(null)

    try {
      let documentContent = ""

      // Processar arquivos anexados (simulação)
      if (uploadedFiles.length > 0) {
        documentContent = "Conteúdo dos documentos anexados..."
      }

      const response = await fetch("/api/generate-questions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          subject: formData.subject,
          difficulty: formData.difficulty,
          questionCount: formData.questionCount,
          documentContent,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Erro ao gerar simulado")
      }

      const result = await response.json()

      if (result.questions && result.questions.length > 0) {
        // Criar objeto simulado
        const simulado: Simulado = {
          id: uuidv4(), // Usar UUID em vez de timestamp
          title: `${formData.subject} - ${getDifficultyLabel(formData.difficulty)}`,
          description: formData.description || `Simulado de ${formData.subject} com ${formData.questionCount} questões`,
          questions: result.questions.map((q: any) => ({
            ...q,
            id: uuidv4(), // Garantir que cada questão tenha UUID
          })),
          timeLimit: formData.timeLimit,
          createdAt: new Date(),
          subject: formData.subject,
          difficulty: formData.difficulty as "easy" | "medium" | "hard" | "mixed",
        }

        // Salvar no storage
        storageService.saveSimulado(simulado)

        setGeneratedQuestions(result.questions)
      } else {
        throw new Error("Nenhuma questão foi gerada")
      }
    } catch (error) {
      console.error("Error generating simulado:", error)
      setError(error instanceof Error ? error.message : "Erro desconhecido")
    } finally {
      setIsGenerating(false)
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
      case "mixed":
        return "Misto"
      default:
        return difficulty
    }
  }

  return (
    <div className="space-y-6">
      {/* Botão de Teste Rápido */}
      <Card className="border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 text-blue-800">
            <TestTube className="h-5 w-5" />
            <span>Teste Rápido</span>
          </CardTitle>
          <CardDescription className="text-blue-700">
            Crie um simulado de exemplo para testar a funcionalidade sem usar a API
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            onClick={createTestSimulado}
            variant="outline"
            className="w-full border-blue-300 text-blue-700 hover:bg-blue-100"
          >
            <TestTube className="mr-2 h-4 w-4" />
            Criar Simulado de Teste (5 questões)
          </Button>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Configurações do Simulado</CardTitle>
            <CardDescription>Defina os parâmetros para gerar seu simulado personalizado</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="subject">Matéria/Assunto</Label>
              <Input
                id="subject"
                placeholder="Ex: Direito Constitucional, Matemática, Português..."
                value={formData.subject}
                onChange={(e) => handleInputChange("subject", e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="difficulty">Dificuldade</Label>
                <Select onValueChange={(value) => handleInputChange("difficulty", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="easy">Fácil</SelectItem>
                    <SelectItem value="medium">Médio</SelectItem>
                    <SelectItem value="hard">Difícil</SelectItem>
                    <SelectItem value="mixed">Misto</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="questionCount">Nº de Questões</Label>
                <Select onValueChange={(value) => handleInputChange("questionCount", Number.parseInt(value))}>
                  <SelectTrigger>
                    <SelectValue placeholder="10" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">5 questões</SelectItem>
                    <SelectItem value="10">10 questões</SelectItem>
                    <SelectItem value="20">20 questões</SelectItem>
                    <SelectItem value="30">30 questões</SelectItem>
                    <SelectItem value="50">50 questões</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="timeLimit">Tempo Limite (minutos)</Label>
              <Input
                id="timeLimit"
                type="number"
                value={formData.timeLimit}
                onChange={(e) => handleInputChange("timeLimit", Number.parseInt(e.target.value))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Descrição (opcional)</Label>
              <Textarea
                id="description"
                placeholder="Descreva o foco específico do simulado..."
                value={formData.description}
                onChange={(e) => handleInputChange("description", e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Documentos de Referência</CardTitle>
            <CardDescription>Anexe documentos para gerar questões baseadas no conteúdo específico</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <Upload className="mx-auto h-12 w-12 text-gray-400" />
              <div className="mt-4">
                <label htmlFor="file-upload" className="cursor-pointer">
                  <span className="mt-2 block text-sm font-medium text-gray-900">Clique para anexar arquivos</span>
                  <span className="mt-1 block text-xs text-gray-500">PDF, DOC, DOCX, TXT até 10MB</span>
                </label>
                <input
                  id="file-upload"
                  name="file-upload"
                  type="file"
                  className="sr-only"
                  multiple
                  accept=".pdf,.doc,.docx,.txt"
                  onChange={handleFileUpload}
                />
              </div>
            </div>

            {uploadedFiles.length > 0 && (
              <div className="space-y-2">
                <Label>Arquivos Anexados</Label>
                {uploadedFiles.map((file, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <div className="flex items-center space-x-2">
                      <FileText className="h-4 w-4 text-gray-500" />
                      <span className="text-sm">{file.name}</span>
                      <Badge variant="secondary">{(file.size / 1024).toFixed(1)} KB</Badge>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => removeFile(index)}>
                      ×
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <Button
              onClick={generateSimulado}
              disabled={!formData.subject || !formData.difficulty || isGenerating}
              className="w-full"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Gerando Simulado...
                </>
              ) : (
                "Gerar Simulado com IA"
              )}
            </Button>
          </CardContent>
        </Card>
      </div>

      {generatedQuestions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <span>Simulado Gerado com Sucesso!</span>
            </CardTitle>
            <CardDescription>{generatedQuestions.length} questões foram geradas</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {generatedQuestions.slice(0, 2).map((question, index) => (
                <div key={index} className="p-4 border rounded-lg">
                  <h4 className="font-medium mb-2">Questão {index + 1}</h4>
                  <p className="text-sm text-gray-700 mb-3">{question.question}</p>
                  <div className="space-y-1">
                    {question.options.map((option, optIndex) => (
                      <div key={optIndex} className="text-sm text-gray-600">
                        {option}
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 flex items-center space-x-2">
                    <Badge variant={question.difficulty === "hard" ? "destructive" : "secondary"}>
                      {question.difficulty}
                    </Badge>
                    <Badge variant="outline">{question.topic}</Badge>
                  </div>
                </div>
              ))}

              {generatedQuestions.length > 2 && (
                <p className="text-sm text-gray-500 text-center">... e mais {generatedQuestions.length - 2} questões</p>
              )}

              <div className="flex space-x-2 pt-4">
                <Button className="flex-1" onClick={() => (window.location.hash = "#simulados")}>
                  Ver Todos os Simulados
                </Button>
                <Button variant="outline" className="flex-1">
                  Criar Outro Simulado
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
