"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Calendar, Clock, Target, Loader2, CheckCircle } from "lucide-react"
import { storageService } from "@/lib/storage"
import type { StudyPlan } from "@/types"

export function StudyPlanGenerator() {
  const [formData, setFormData] = useState({
    subjects: [] as string[],
    duration: 12,
    dailyHours: 4,
    currentLevel: "",
    goals: "",
    examDate: "",
  })
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedPlan, setGeneratedPlan] = useState<any>(null)

  const availableSubjects = [
    "Direito Constitucional",
    "Direito Administrativo",
    "Português",
    "Matemática",
    "Raciocínio Lógico",
    "Informática",
    "Atualidades",
    "Direito Penal",
    "Direito Civil",
    "Contabilidade",
    "Administração Pública",
    "Economia",
    "Estatística",
  ]

  const handleSubjectChange = (subject: string, checked: boolean) => {
    setFormData((prev) => ({
      ...prev,
      subjects: checked ? [...prev.subjects, subject] : prev.subjects.filter((s) => s !== subject),
    }))
  }

  const generateStudyPlan = async () => {
    setIsGenerating(true)

    try {
      const response = await fetch("/api/generate-study-plan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        throw new Error("Erro ao gerar plano de estudos")
      }

      const result = await response.json()

      // Criar objeto do plano de estudos
      const studyPlan: StudyPlan = {
        id: Date.now().toString(),
        title: result.title || `Plano de Estudos - ${formData.duration} semanas`,
        subjects: formData.subjects,
        duration: formData.duration,
        dailyHours: formData.dailyHours,
        goals: formData.goals ? [formData.goals] : [],
        milestones: result.milestones || [],
        createdAt: new Date(),
      }

      // Salvar no storage
      storageService.saveStudyPlan(studyPlan)

      setGeneratedPlan(result)
    } catch (error) {
      console.error("Error generating study plan:", error)
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Configurações do Plano</CardTitle>
            <CardDescription>Personalize seu plano de estudos baseado em suas necessidades</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Matérias de Interesse</Label>
              <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                {availableSubjects.map((subject) => (
                  <div key={subject} className="flex items-center space-x-2">
                    <Checkbox
                      id={subject}
                      checked={formData.subjects.includes(subject)}
                      onCheckedChange={(checked) => handleSubjectChange(subject, checked as boolean)}
                    />
                    <Label htmlFor={subject} className="text-sm">
                      {subject}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="duration">Duração (semanas)</Label>
                <Select
                  onValueChange={(value) => setFormData((prev) => ({ ...prev, duration: Number.parseInt(value) }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="12 semanas" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="4">4 semanas</SelectItem>
                    <SelectItem value="8">8 semanas</SelectItem>
                    <SelectItem value="12">12 semanas</SelectItem>
                    <SelectItem value="16">16 semanas</SelectItem>
                    <SelectItem value="24">24 semanas</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="dailyHours">Horas por dia</Label>
                <Select
                  onValueChange={(value) => setFormData((prev) => ({ ...prev, dailyHours: Number.parseInt(value) }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="4 horas" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="2">2 horas</SelectItem>
                    <SelectItem value="3">3 horas</SelectItem>
                    <SelectItem value="4">4 horas</SelectItem>
                    <SelectItem value="6">6 horas</SelectItem>
                    <SelectItem value="8">8 horas</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="currentLevel">Nível Atual</Label>
              <Select onValueChange={(value) => setFormData((prev) => ({ ...prev, currentLevel: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione seu nível" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="iniciante">Iniciante</SelectItem>
                  <SelectItem value="intermediario">Intermediário</SelectItem>
                  <SelectItem value="avancado">Avançado</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="examDate">Data da Prova (opcional)</Label>
              <Input
                id="examDate"
                type="date"
                value={formData.examDate}
                onChange={(e) => setFormData((prev) => ({ ...prev, examDate: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="goals">Objetivos Específicos</Label>
              <Textarea
                id="goals"
                placeholder="Ex: Focar em questões de interpretação, melhorar cálculos..."
                value={formData.goals}
                onChange={(e) => setFormData((prev) => ({ ...prev, goals: e.target.value }))}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Resumo do Plano</CardTitle>
            <CardDescription>Visualize as configurações do seu plano personalizado</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Target className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-medium">Matérias Selecionadas:</span>
              </div>
              <div className="flex flex-wrap gap-1">
                {formData.subjects.map((subject) => (
                  <Badge key={subject} variant="secondary" className="text-xs">
                    {subject}
                  </Badge>
                ))}
                {formData.subjects.length === 0 && (
                  <span className="text-sm text-gray-500">Nenhuma matéria selecionada</span>
                )}
              </div>

              <div className="flex items-center space-x-2">
                <Calendar className="h-4 w-4 text-blue-600" />
                <span className="text-sm">
                  <strong>Duração:</strong> {formData.duration} semanas
                </span>
              </div>

              <div className="flex items-center space-x-2">
                <Clock className="h-4 w-4 text-blue-600" />
                <span className="text-sm">
                  <strong>Dedicação:</strong> {formData.dailyHours} horas/dia
                </span>
              </div>

              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-800">
                  <strong>Total de horas:</strong> {formData.duration * 7 * formData.dailyHours} horas
                </p>
                <p className="text-xs text-blue-600 mt-1">
                  Aproximadamente {Math.round((formData.duration * 7 * formData.dailyHours) / formData.subjects.length)}{" "}
                  horas por matéria
                </p>
              </div>
            </div>

            <Button
              onClick={generateStudyPlan}
              disabled={formData.subjects.length === 0 || !formData.currentLevel || isGenerating}
              className="w-full"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Gerando Plano...
                </>
              ) : (
                "Gerar Plano de Estudos"
              )}
            </Button>
          </CardContent>
        </Card>
      </div>

      {generatedPlan && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <span>Plano de Estudos Personalizado</span>
            </CardTitle>
            <CardDescription>Seu plano foi gerado com base nas suas preferências e objetivos</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{formData.duration}</div>
                  <div className="text-sm text-blue-800">Semanas</div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{formData.subjects.length}</div>
                  <div className="text-sm text-green-800">Matérias</div>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">{formData.dailyHours}h</div>
                  <div className="text-sm text-purple-800">Por dia</div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-semibold">Cronograma Semanal (Primeiras 4 semanas)</h4>
                {[1, 2, 3, 4].map((week) => (
                  <div key={week} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h5 className="font-medium">Semana {week}</h5>
                      <Badge variant="outline">{week <= 2 ? "Fundamentação" : "Aprofundamento"}</Badge>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <strong>Foco principal:</strong>
                        <p className="text-gray-600">
                          {week === 1 && "Revisão de conceitos básicos"}
                          {week === 2 && "Exercícios fundamentais"}
                          {week === 3 && "Questões de nível médio"}
                          {week === 4 && "Simulados e revisão"}
                        </p>
                      </div>
                      <div>
                        <strong>Matérias da semana:</strong>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {formData.subjects.slice(0, 3).map((subject) => (
                            <Badge key={subject} variant="secondary" className="text-xs">
                              {subject}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex space-x-2">
                <Button className="flex-1">Baixar Plano Completo</Button>
                <Button variant="outline" className="flex-1">
                  Salvar no Dashboard
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
