import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { messages } = await request.json()

    // Verificar se a API key está configurada
    if (!process.env.PERPLEXITY_API_KEY) {
      return NextResponse.json(
        {
          error: "PERPLEXITY_API_KEY não configurada",
          message: "Verifique se a variável de ambiente está definida",
          fallback: true,
        },
        { status: 500 },
      )
    }

    console.log("Chat request received:", { messageCount: messages.length })

    // Tentar fazer requisição para a API da Perplexity com timeout
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 30000) // 30 segundos timeout

    try {
      const response = await fetch("https://api.perplexity.ai/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.PERPLEXITY_API_KEY}`,
          "Content-Type": "application/json",
          "User-Agent": "SimuCNU/1.0",
        },
        body: JSON.stringify({
          model: "llama-3.1-sonar-large-128k-online",
          messages: [
            {
              role: "system",
              content: `Você é uma assistente especializada em concursos públicos brasileiros. Responda de forma clara e didática sobre:
- Legislação e jurisprudência
- Estratégias de estudo
- Dicas para provas
- Análise de editais
- Metodologias de preparação`,
            },
            ...messages,
          ],
          max_tokens: 1500,
          temperature: 0.7,
          stream: false,
        }),
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        const errorText = await response.text()
        console.error("Perplexity API error:", response.status, errorText)

        // Retornar resposta de fallback baseada no tipo de erro
        return NextResponse.json({
          message: getFallbackResponse(response.status, messages[messages.length - 1]?.content),
          success: true,
          fallback: true,
          originalError: `HTTP ${response.status}`,
        })
      }

      const data = await response.json()
      console.log("Perplexity response received successfully")

      const assistantMessage = data.choices?.[0]?.message?.content || "Desculpe, não consegui gerar uma resposta."

      return NextResponse.json({
        message: assistantMessage,
        success: true,
        fallback: false,
      })
    } catch (fetchError) {
      clearTimeout(timeoutId)
      console.error("Network error calling Perplexity:", fetchError)

      // Se houve erro de rede, usar resposta de fallback
      const userMessage = messages[messages.length - 1]?.content || ""
      const fallbackMessage = getFallbackResponse(0, userMessage)

      return NextResponse.json({
        message: fallbackMessage,
        success: true,
        fallback: true,
        originalError: fetchError instanceof Error ? fetchError.message : "Network error",
      })
    }
  } catch (error) {
    console.error("Error in chat API:", error)

    return NextResponse.json(
      {
        error: "Erro interno do servidor",
        message: "Ocorreu um erro inesperado. Tente novamente.",
        details: error instanceof Error ? error.message : "Erro desconhecido",
      },
      { status: 500 },
    )
  }
}

function getFallbackResponse(statusCode: number, userMessage: string): string {
  // Respostas baseadas em palavras-chave
  const message = userMessage.toLowerCase()

  if (message.includes("legalidade")) {
    return `**Princípio da Legalidade**

O princípio da legalidade é um dos pilares fundamentais do Direito Administrativo brasileiro, previsto no art. 37 da Constituição Federal.

**Para a Administração Pública:**
- Só pode fazer o que a lei autoriza ou determina
- Vinculação estrita à lei
- Não pode agir sem base legal

**Para os particulares:**
- Podem fazer tudo que não está proibido em lei
- Liberdade de ação dentro dos limites legais

**Fontes:** CF/88, art. 5º, II e art. 37, caput

*Nota: Esta é uma resposta de fallback. Para informações mais detalhadas, verifique a configuração da API.*`
  }

  if (message.includes("constitucional") || message.includes("constituição")) {
    return `**Direito Constitucional - Informações Básicas**

O Direito Constitucional estuda a Constituição Federal de 1988, que é a lei suprema do país.

**Principais temas para concursos:**
- Princípios fundamentais (arts. 1º a 4º)
- Direitos e garantias fundamentais (art. 5º)
- Organização do Estado (arts. 18 a 43)
- Organização dos Poderes (arts. 44 a 135)
- Controle de constitucionalidade

**Dica de estudo:** Foque na literalidade da CF/88 e na jurisprudência do STF.

*Nota: Esta é uma resposta de fallback. Para análises mais aprofundadas, verifique a configuração da API.*`
  }

  if (message.includes("estudo") || message.includes("estudar") || message.includes("concurso")) {
    return `**Dicas de Estudo para Concursos Públicos**

**Metodologia eficaz:**
1. **Planejamento:** Crie um cronograma realista
2. **Teoria + Prática:** Alterne entre leitura e exercícios
3. **Revisões:** Use técnicas de revisão espaçada
4. **Simulados:** Pratique regularmente
5. **Foco:** Priorize matérias do edital

**Distribuição do tempo:**
- 60% exercícios e simulados
- 30% teoria e revisão
- 10% atualidades e jurisprudência

**Recursos importantes:**
- Legislação seca
- Questões de bancas anteriores
- Jurisprudência dos tribunais superiores

*Nota: Esta é uma resposta de fallback. Para orientações personalizadas, verifique a configuração da API.*`
  }

  if (message.includes("administrativo")) {
    return `**Direito Administrativo - Conceitos Essenciais**

**Princípios básicos (LIMPE):**
- **L**egalidade
- **I**mpessoalidade  
- **M**oralidade
- **P**ublicidade
- **E**ficiência

**Temas frequentes em concursos:**
- Atos administrativos
- Processo administrativo
- Licitações e contratos
- Serviços públicos
- Responsabilidade civil do Estado
- Controle da Administração

**Legislação importante:**
- CF/88 (arts. 37 a 43)
- Lei 9.784/99 (Processo Administrativo)
- Lei 8.666/93 (Licitações)

*Nota: Esta é uma resposta de fallback. Para análises detalhadas, verifique a configuração da API.*`
  }

  // Resposta genérica
  return `Olá! Sou sua assistente para concursos públicos.

**Como posso ajudar:**
- Esclarecer dúvidas sobre matérias
- Explicar conceitos jurídicos
- Dar dicas de estudo
- Orientar sobre estratégias de preparação

**Matérias que domino:**
- Direito Constitucional
- Direito Administrativo
- Português
- Matemática
- Raciocínio Lógico

**Nota importante:** Estou operando em modo de fallback devido a problemas de conectividade com a API principal. As respostas são baseadas em conhecimento pré-programado.

Para funcionalidade completa, verifique:
1. Configuração da variável PERPLEXITY_API_KEY
2. Conexão com a internet
3. Créditos na conta Perplexity

Como posso ajudá-lo com seus estudos?`
}
