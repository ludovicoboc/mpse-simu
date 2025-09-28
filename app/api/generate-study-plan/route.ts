import { type NextRequest, NextResponse } from "next/server"
import { PerplexityService } from "@/lib/perplexity"

export async function POST(request: NextRequest) {
  try {
    const { subjects, duration, dailyHours, currentLevel } = await request.json()

    // Validação de entrada
    if (!subjects || !duration || !dailyHours || !currentLevel) {
      return NextResponse.json(
        {
          error: "Parâmetros obrigatórios: subjects, duration, dailyHours, currentLevel",
          details: {
            subjects: !!subjects,
            duration: !!duration,
            dailyHours: !!dailyHours,
            currentLevel: !!currentLevel,
          },
        },
        { status: 400 },
      )
    }

    // Verificar se a API key está configurada
    if (!process.env.PERPLEXITY_API_KEY) {
      return NextResponse.json(
        {
          error: "PERPLEXITY_API_KEY não configurada",
          details: "Verifique se a variável de ambiente está definida",
        },
        { status: 500 },
      )
    }

    console.log("Gerando plano de estudos:", { subjects, duration, dailyHours, currentLevel })

    const perplexityService = PerplexityService.getInstance()
    const result = await perplexityService.generateStudyPlan(subjects, duration, dailyHours, currentLevel)

    console.log("Plano de estudos gerado:", result)

    // Se houve erro no parsing mas temos um fallback, ainda retornamos sucesso
    if (result.error) {
      console.warn("Plano gerado com fallback devido a erro:", result.error)
    }

    return NextResponse.json(result)
  } catch (error) {
    console.error("Error in generate-study-plan API:", error)

    // Tratamento específico de erros
    if (error instanceof Error) {
      if (error.message.includes("401")) {
        return NextResponse.json(
          {
            error: "API Key inválida",
            details: "Verifique se a PERPLEXITY_API_KEY está correta",
          },
          { status: 401 },
        )
      }

      if (error.message.includes("429")) {
        return NextResponse.json(
          {
            error: "Limite de requisições excedido",
            details: "Aguarde alguns minutos antes de tentar novamente",
          },
          { status: 429 },
        )
      }

      if (error.message.includes("insufficient_quota")) {
        return NextResponse.json(
          {
            error: "Cota insuficiente",
            details: "Verifique seus créditos na conta Perplexity",
          },
          { status: 402 },
        )
      }
    }

    // Retornar plano básico como fallback em caso de erro total
    return NextResponse.json({
      title: "Plano de Estudos Básico",
      description: "Plano gerado automaticamente devido a erro na API",
      weeks: [
        {
          week: 1,
          focus: "Revisão de conceitos fundamentais",
          subjects: subjects || ["Matéria Geral"],
          goals: ["Estudar conceitos básicos", "Resolver exercícios"],
          simulados: ["Simulado introdutório"],
        },
        {
          week: 2,
          focus: "Aprofundamento teórico",
          subjects: subjects || ["Matéria Geral"],
          goals: ["Aprofundar conhecimentos", "Praticar questões"],
          simulados: ["Simulado intermediário"],
        },
      ],
      milestones: [
        {
          week: 2,
          title: "Primeira avaliação",
          description: "Realizar simulado para medir progresso",
        },
      ],
      fallback: true,
      originalError: error instanceof Error ? error.message : "Erro desconhecido",
    })
  }
}
