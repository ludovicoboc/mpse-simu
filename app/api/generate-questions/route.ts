import { type NextRequest, NextResponse } from "next/server"
import { PerplexityService } from "@/lib/perplexity"

export async function POST(request: NextRequest) {
  try {
    const { subject, difficulty, questionCount, documentContent } = await request.json()

    // Validação de entrada
    if (!subject || !difficulty || !questionCount) {
      return NextResponse.json(
        {
          error: "Parâmetros obrigatórios: subject, difficulty, questionCount",
          details: {
            subject: !!subject,
            difficulty: !!difficulty,
            questionCount: !!questionCount,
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

    console.log("Gerando questões:", { subject, difficulty, questionCount })

    const perplexityService = PerplexityService.getInstance()
    const result = await perplexityService.generateQuestions(subject, difficulty, questionCount, documentContent)

    console.log("Questões geradas com sucesso:", result)

    return NextResponse.json(result)
  } catch (error) {
    console.error("Error in generate-questions API:", error)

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

    return NextResponse.json(
      {
        error: "Erro interno do servidor",
        details: error instanceof Error ? error.message : "Erro desconhecido",
      },
      { status: 500 },
    )
  }
}
