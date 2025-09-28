import { createOpenAICompatible } from "@ai-sdk/openai-compatible"
import { generateText } from "ai"

const perplexity = createOpenAICompatible({
  name: "perplexity",
  apiKey: process.env.PERPLEXITY_API_KEY!,
  baseURL: "https://api.perplexity.ai/",
})

export class PerplexityService {
  private static instance: PerplexityService

  public static getInstance(): PerplexityService {
    if (!PerplexityService.instance) {
      PerplexityService.instance = new PerplexityService()
    }
    return PerplexityService.instance
  }

  async generateQuestions(
    subject: string,
    difficulty: string,
    questionCount: number,
    documentContent?: string,
  ): Promise<any> {
    const prompt = this.buildQuestionPrompt(subject, difficulty, questionCount, documentContent)

    try {
      const { text } = await generateText({
        model: perplexity("llama-3.1-sonar-large-128k-online"),
        messages: [
          {
            role: "system",
            content: this.getSystemPrompt(),
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        maxTokens: 4000,
        temperature: 0.7,
      })

      return this.parseQuestionsResponse(text)
    } catch (error) {
      console.error("Error calling Perplexity API:", error)
      throw error
    }
  }

  async generateStudyPlan(
    subjects: string[],
    duration: number,
    dailyHours: number,
    currentLevel: string,
  ): Promise<any> {
    const prompt = this.buildStudyPlanPrompt(subjects, duration, dailyHours, currentLevel)

    try {
      const { text } = await generateText({
        model: perplexity("llama-3.1-sonar-large-128k-online"),
        messages: [
          {
            role: "system",
            content: this.getStudyPlanSystemPrompt(),
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        maxTokens: 3000,
        temperature: 0.6,
      })

      return this.parseStudyPlanResponse(text)
    } catch (error) {
      console.error("Error generating study plan:", error)
      throw error
    }
  }

  private getSystemPrompt(): string {
    return `Você é um especialista em concursos públicos brasileiros com vasta experiência na criação de questões de alta qualidade. Sua função é gerar questões precisas, atualizadas e alinhadas com os padrões das principais bancas organizadoras (CESPE, FCC, FGV, VUNESP, etc.).

DIRETRIZES FUNDAMENTAIS:
1. Baseie-se sempre em fontes confiáveis e atualizadas
2. Mantenha rigor técnico e precisão jurídica/conceitual
3. Varie o estilo das questões conforme a banca típica da área
4. Inclua explicações detalhadas e fundamentadas
5. Cite as fontes quando possível

FORMATO DE RESPOSTA OBRIGATÓRIO:
Retorne APENAS um JSON válido, sem texto adicional antes ou depois. Use exatamente esta estrutura:

{
  "questions": [
    {
      "question": "texto da questão",
      "options": ["A) opção 1", "B) opção 2", "C) opção 3", "D) opção 4", "E) opção 5"],
      "correctAnswer": 0,
      "explanation": "explicação detalhada da resposta correta",
      "difficulty": "easy",
      "topic": "tópico específico",
      "source": "fonte ou referência legal"
    }
  ]
}`
  }

  private getStudyPlanSystemPrompt(): string {
    return `Você é um consultor especializado em planejamento de estudos para concursos públicos brasileiros. Crie planos de estudo personalizados, realistas e eficazes baseados nas melhores práticas pedagógicas e na experiência de candidatos aprovados.

PRINCÍPIOS DO PLANO:
1. Distribua o tempo de forma equilibrada entre as matérias
2. Inclua revisões periódicas e simulados
3. Considere a curva de aprendizado e dificuldade
4. Estabeleça metas mensuráveis e marcos de progresso
5. Adapte à disponibilidade de tempo do candidato

FORMATO DE RESPOSTA OBRIGATÓRIO:
Retorne APENAS um JSON válido, sem texto adicional antes ou depois. Use exatamente esta estrutura:

{
  "title": "título do plano",
  "description": "descrição geral do plano",
  "weeks": [
    {
      "week": 1,
      "focus": "foco principal da semana",
      "subjects": ["matéria1", "matéria2"],
      "goals": ["meta1", "meta2"],
      "simulados": ["tipo de simulado recomendado"]
    }
  ],
  "milestones": [
    {
      "week": 4,
      "title": "marco importante",
      "description": "descrição do marco"
    }
  ]
}`
  }

  private buildQuestionPrompt(
    subject: string,
    difficulty: string,
    questionCount: number,
    documentContent?: string,
  ): string {
    let prompt = `Gere ${questionCount} questões de concurso público sobre "${subject}" com nível de dificuldade "${difficulty}".`

    if (documentContent) {
      prompt += `\n\nBaseie-se no seguinte conteúdo fornecido:\n${documentContent.substring(0, 2000)}`
    }

    prompt += `\n\nCritérios específicos:
- Questões no estilo das principais bancas brasileiras
- Alternativas plausíveis e bem elaboradas
- Explicações fundamentadas em legislação/doutrina atual
- Variação nos tipos de questão (conceitual, aplicação, interpretação)
- Foco em temas frequentemente cobrados em concursos

IMPORTANTE: Responda APENAS com o JSON válido, sem texto adicional.`

    return prompt
  }

  private buildStudyPlanPrompt(subjects: string[], duration: number, dailyHours: number, currentLevel: string): string {
    return `Crie um plano de estudos personalizado para concurso público com as seguintes especificações:

MATÉRIAS: ${subjects.join(", ")}
DURAÇÃO: ${duration} semanas
TEMPO DIÁRIO: ${dailyHours} horas
NÍVEL ATUAL: ${currentLevel}

O plano deve incluir:
- Cronograma semanal detalhado
- Distribuição equilibrada das matérias
- Momentos para revisão e simulados
- Marcos de progresso mensuráveis
- Estratégias de otimização do tempo
- Recomendações de materiais de estudo

IMPORTANTE: Responda APENAS com o JSON válido, sem texto adicional.`
  }

  private parseQuestionsResponse(content: string): any {
    try {
      console.log("Raw questions response:", content)

      // Limpar a resposta de forma mais robusta
      const cleanContent = this.cleanJsonResponse(content)

      const parsed = JSON.parse(cleanContent)

      // Validar estrutura
      if (!parsed.questions || !Array.isArray(parsed.questions)) {
        throw new Error("Resposta não contém array de questões válido")
      }

      // Validar cada questão
      parsed.questions.forEach((question: any, index: number) => {
        if (!question.question || !question.options || !Array.isArray(question.options)) {
          throw new Error(`Questão ${index + 1} tem estrutura inválida`)
        }
        if (typeof question.correctAnswer !== "number") {
          throw new Error(`Questão ${index + 1} não tem resposta correta válida`)
        }
      })

      return parsed
    } catch (error) {
      console.error("Error parsing questions response:", error)
      console.error("Content that failed to parse:", content)

      // Fallback: retornar estrutura de erro
      return {
        questions: [],
        error: "Falha ao processar resposta da API",
        rawContent: content.substring(0, 500),
      }
    }
  }

  private parseStudyPlanResponse(content: string): any {
    try {
      console.log("Raw study plan response:", content)

      // Limpar a resposta de forma mais robusta
      const cleanContent = this.cleanJsonResponse(content)

      const parsed = JSON.parse(cleanContent)

      // Validar estrutura básica
      if (!parsed.title) {
        parsed.title = "Plano de Estudos Personalizado"
      }
      if (!parsed.description) {
        parsed.description = "Plano gerado automaticamente"
      }
      if (!parsed.weeks || !Array.isArray(parsed.weeks)) {
        parsed.weeks = []
      }
      if (!parsed.milestones || !Array.isArray(parsed.milestones)) {
        parsed.milestones = []
      }

      return parsed
    } catch (error) {
      console.error("Error parsing study plan response:", error)
      console.error("Content that failed to parse:", content)

      // Fallback: retornar plano básico
      return {
        title: "Plano de Estudos Básico",
        description: "Plano gerado com configurações padrão devido a erro no processamento",
        weeks: [
          {
            week: 1,
            focus: "Revisão de conceitos fundamentais",
            subjects: ["Matéria 1", "Matéria 2"],
            goals: ["Estudar conceitos básicos", "Resolver exercícios"],
            simulados: ["Simulado básico"],
          },
        ],
        milestones: [
          {
            week: 4,
            title: "Primeira avaliação",
            description: "Realizar simulado completo",
          },
        ],
        error: "Resposta da API não pôde ser processada completamente",
        rawContent: content.substring(0, 500),
      }
    }
  }

  private cleanJsonResponse(content: string): string {
    // Remove markdown code blocks
    let cleaned = content.replace(/```json\s*/g, "").replace(/```\s*/g, "")

    // Remove texto antes do primeiro {
    const firstBrace = cleaned.indexOf("{")
    if (firstBrace > 0) {
      cleaned = cleaned.substring(firstBrace)
    }

    // Remove texto após o último }
    const lastBrace = cleaned.lastIndexOf("}")
    if (lastBrace > 0 && lastBrace < cleaned.length - 1) {
      cleaned = cleaned.substring(0, lastBrace + 1)
    }

    // Remove quebras de linha e espaços extras
    cleaned = cleaned.trim()

    // Tentar encontrar JSON válido se ainda houver problemas
    if (!cleaned.startsWith("{")) {
      const jsonMatch = cleaned.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        cleaned = jsonMatch[0]
      }
    }

    return cleaned
  }
}
