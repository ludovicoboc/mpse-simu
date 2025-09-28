"use client"

import type React from "react"
import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Upload, FileText, CheckCircle, AlertCircle, Download, Eye, X } from "lucide-react"
import { parseAndValidateSimuladoJson, type ValidationResult, type ValidationError } from "@/lib/json-validator"
import { storageService } from "@/lib/storage"
import type { Simulado } from "@/types"

interface SimuladoImportProps {
  onImportSuccess?: () => void
  onCancel?: () => void
}

export function SimuladoImport({ onImportSuccess, onCancel }: SimuladoImportProps) {
  const [file, setFile] = useState<File | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null)
  const [simuladoPreview, setSimuladoPreview] = useState<Simulado | null>(null)
  const [showPreview, setShowPreview] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0]
    if (selectedFile && selectedFile.type === "application/json") {
      setFile(selectedFile)
      validateAndPreviewFile(selectedFile)
    } else {
      setFile(null)
      setValidationResult({
        isValid: false,
        errors: [{ field: "file", message: "Por favor, selecione um arquivo JSON válido" }]
      })
    }
  }

  const validateAndPreviewFile = async (selectedFile: File) => {
    setIsProcessing(true)
    try {
      const content = await selectedFile.text()
      const result = parseAndValidateSimuladoJson(content)
      
      setValidationResult(result.result)
      
      if (result.simulado) {
        setSimuladoPreview(result.simulado)
        setShowPreview(true)
      }
    } catch (error) {
      setValidationResult({
        isValid: false,
        errors: [{ field: "file", message: "Erro ao ler o arquivo" }]
      })
    } finally {
      setIsProcessing(false)
    }
  }

  const handleImport = async () => {
    if (!simuladoPreview) return

    setIsProcessing(true)
    try {
      await storageService.saveSimulado(simuladoPreview)
      setValidationResult(null)
      setSimuladoPreview(null)
      setFile(null)
      setShowPreview(false)
      onImportSuccess?.()
    } catch (error) {
      console.error("Erro ao importar simulado:", error)
      
      let errorMessage = "Erro ao salvar o simulado"
      
      if (error instanceof Error) {
        // Verificar se é um erro de configuração do Supabase
        if (error.message.includes("Configuração do Supabase não encontrada")) {
          errorMessage = "Erro de configuração do Supabase. Verifique se as variáveis de ambiente estão configuradas corretamente."
        } 
        // Verificar se é um erro de conexão
        else if (error.message.includes("Erro de conexão com o Supabase")) {
          errorMessage = "Não foi possível conectar ao banco de dados. Verifique sua conexão com a internet."
        }
        // Verificar se é um erro específico do simulado
        else if (error.message.includes("Erro ao salvar simulado")) {
          errorMessage = `Erro ao salvar o simulado: ${error.message.replace("Erro ao salvar simulado: ", "")}`
        }
        // Verificar se é um erro específico das questões
        else if (error.message.includes("Erro ao salvar questões")) {
          errorMessage = `Erro ao salvar as questões: ${error.message.replace("Erro ao salvar questões: ", "")}`
        }
        // Outros erros
        else {
          errorMessage = `Erro: ${error.message}`
        }
      }
      
      setValidationResult({
        isValid: false,
        errors: [{ field: "import", message: errorMessage }]
      })
    } finally {
      setIsProcessing(false)
    }
  }

  const handleCancel = () => {
    setFile(null)
    setValidationResult(null)
    setSimuladoPreview(null)
    setShowPreview(false)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
    onCancel?.()
  }

  const downloadExample = () => {
    const example = {
      title: "Simulado de Exemplo - Direito Constitucional",
      description: "Simulado de exemplo para demonstrar o formato JSON",
      subject: "Direito Constitucional",
      difficulty: "medium",
      timeLimit: 30,
      questions: [
        {
          question: "Segundo a Constituição Federal de 1988, qual é o fundamento da República Federativa do Brasil que se refere à proteção da pessoa humana?",
          options: [
            "A) Soberania",
            "B) Cidadania", 
            "C) Dignidade da pessoa humana",
            "D) Valores sociais do trabalho",
            "E) Pluralismo político"
          ],
          correctAnswer: 2,
          explanation: "A dignidade da pessoa humana é um dos fundamentos da República Federativa do Brasil, previsto no art. 1º, III da CF/88.",
          difficulty: "medium",
          topic: "Princípios Fundamentais",
          source: "CF/88, art. 1º, III"
        }
      ]
    }

    const blob = new Blob([JSON.stringify(example, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "simulado-example.json"
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy": return "bg-green-100 text-green-800"
      case "medium": return "bg-yellow-100 text-yellow-800"
      case "hard": return "bg-red-100 text-red-800"
      case "mixed": return "bg-purple-100 text-purple-800"
      default: return "bg-gray-100 text-gray-800"
    }
  }

  const getDifficultyLabel = (difficulty: string) => {
    switch (difficulty) {
      case "easy": return "Fácil"
      case "medium": return "Médio"
      case "hard": return "Difícil"
      case "mixed": return "Misto"
      default: return difficulty
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Upload className="h-5 w-5" />
            <span>Importar Simulado via JSON</span>
          </CardTitle>
          <CardDescription>
            Selecione um arquivo JSON contendo um simulado para importá-lo para o sistema.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Área de Upload */}
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
            <Upload className="mx-auto h-12 w-12 text-gray-400" />
            <div className="mt-4">
              <label htmlFor="json-file-upload" className="cursor-pointer">
                <span className="mt-2 block text-sm font-medium text-gray-900">
                  Clique para selecionar arquivo JSON
                </span>
                <span className="mt-1 block text-xs text-gray-500">
                  Apenas arquivos .json até 5MB
                </span>
              </label>
              <input
                id="json-file-upload"
                ref={fileInputRef}
                type="file"
                className="sr-only"
                accept=".json"
                onChange={handleFileSelect}
              />
            </div>
          </div>

          {/* Arquivo Selecionado */}
          {file && (
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-2">
                <FileText className="h-4 w-4 text-gray-500" />
                <span className="text-sm font-medium">{file.name}</span>
                <Badge variant="secondary">
                  {(file.size / 1024).toFixed(1)} KB
                </Badge>
              </div>
              <Button variant="ghost" size="sm" onClick={handleCancel}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          )}

          {/* Resultado da Validação */}
          {validationResult && (
            <Alert className={validationResult.isValid ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"}>
              <AlertCircle className={`h-4 w-4 ${validationResult.isValid ? "text-green-600" : "text-red-600"}`} />
              <AlertDescription>
                {validationResult.isValid ? (
                  <span className="text-green-800">Arquivo JSON válido e pronto para importação!</span>
                ) : (
                  <div className="space-y-1">
                    <span className="text-red-800 font-medium">O arquivo JSON contém erros:</span>
                    {validationResult.errors.map((error: ValidationError, index: number) => (
                      <div key={index} className="text-sm text-red-700">
                        • Campo <span className="font-mono font-semibold">{error.field}</span>: {error.message}
                      </div>
                    ))}
                  </div>
                )}
              </AlertDescription>
            </Alert>
          )}

          {/* Botões de Ação */}
          <div className="flex space-x-2">
            <Button
              variant="outline"
              onClick={downloadExample}
              className="flex items-center space-x-2"
            >
              <Download className="h-4 w-4" />
              <span>Baixar Exemplo</span>
            </Button>
            
            {file && validationResult?.isValid && (
              <Button
                onClick={handleImport}
                disabled={isProcessing}
                className="flex items-center space-x-2"
              >
                {isProcessing ? (
                  <>
                    <div className="animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full" />
                    <span>Importando...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4" />
                    <span>Importar Simulado</span>
                  </>
                )}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Pré-visualização */}
      {showPreview && simuladoPreview && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Eye className="h-5 w-5" />
              <span>Pré-visualização do Simulado</span>
            </CardTitle>
            <CardDescription>
              Revise os dados do simulado antes de confirmar a importação.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="font-semibold text-sm text-gray-700 mb-2">Informações Básicas</h4>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="text-gray-600">Título:</span>
                    <span className="font-medium ml-2">{simuladoPreview.title}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Matéria:</span>
                    <span className="font-medium ml-2">{simuladoPreview.subject}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Dificuldade:</span>
                    <Badge className={`ml-2 ${getDifficultyColor(simuladoPreview.difficulty)}`}>
                      {getDifficultyLabel(simuladoPreview.difficulty)}
                    </Badge>
                  </div>
                  <div>
                    <span className="text-gray-600">Tempo Limite:</span>
                    <span className="font-medium ml-2">{simuladoPreview.timeLimit} minutos</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Descrição:</span>
                    <span className="font-medium ml-2">{simuladoPreview.description || "Sem descrição"}</span>
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className="font-semibold text-sm text-gray-700 mb-2">Questões</h4>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="text-gray-600">Total de Questões:</span>
                    <span className="font-medium ml-2">{simuladoPreview.questions.length}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Distribuição por Dificuldade:</span>
                    <div className="ml-2 mt-1 space-y-1">
                      {["easy", "medium", "hard"].map(difficulty => {
                        const count = simuladoPreview.questions.filter(q => q.difficulty === difficulty).length
                        if (count === 0) return null
                        return (
                          <div key={difficulty} className="flex items-center space-x-2">
                            <Badge className={`text-xs ${getDifficultyColor(difficulty)}`}>
                              {getDifficultyLabel(difficulty)}
                            </Badge>
                            <span className="text-xs">{count} questões</span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Amostra das Questões */}
            <div>
              <h4 className="font-semibold text-sm text-gray-700 mb-2">Amostra das Questões</h4>
              <div className="space-y-3">
                {simuladoPreview.questions.slice(0, 2).map((question, index) => (
                  <div key={index} className="p-3 border rounded-lg bg-gray-50">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Questão {index + 1}</span>
                      <Badge className={`text-xs ${getDifficultyColor(question.difficulty)}`}>
                        {getDifficultyLabel(question.difficulty)}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-700 mb-2">{question.question}</p>
                    <div className="space-y-1">
                      {question.options.slice(0, 3).map((option, optIndex) => (
                        <div key={optIndex} className="text-xs text-gray-600">
                          {option}
                        </div>
                      ))}
                      {question.options.length > 3 && (
                        <div className="text-xs text-gray-500">
                          ... e mais {question.options.length - 3} opções
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                
                {simuladoPreview.questions.length > 2 && (
                  <p className="text-sm text-gray-500 text-center">
                    ... e mais {simuladoPreview.questions.length - 2} questões
                  </p>
                )}
              </div>
            </div>

            {/* Botões de Confirmação */}
            <div className="flex space-x-2 pt-4 border-t">
              <Button variant="outline" onClick={handleCancel}>
                Cancelar
              </Button>
              <Button
                onClick={handleImport}
                disabled={isProcessing}
                className="flex items-center space-x-2"
              >
                {isProcessing ? (
                  <>
                    <div className="animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full" />
                    <span>Importando...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4" />
                    <span>Confirmar Importação</span>
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
