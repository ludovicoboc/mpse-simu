import type { Simulado } from "@/types"
import { v4 as uuidv4 } from "uuid"

export const createSampleSimulado = (): Simulado => {
  return {
    id: uuidv4(),
    title: "Simulado de Teste - Direito Constitucional",
    description: "Simulado de exemplo para testar a funcionalidade da aplicação",
    timeLimit: 15, // 15 minutos para teste rápido
    createdAt: new Date(),
    subject: "Direito Constitucional",
    difficulty: "medium",
    questions: [
      {
        id: uuidv4(),
        question:
          "Segundo a Constituição Federal de 1988, qual é o fundamento da República Federativa do Brasil que se refere à proteção da pessoa humana?",
        options: [
          "A) Soberania",
          "B) Cidadania",
          "C) Dignidade da pessoa humana",
          "D) Valores sociais do trabalho",
          "E) Pluralismo político",
        ],
        correctAnswer: 2,
        explanation:
          "A dignidade da pessoa humana é um dos fundamentos da República Federativa do Brasil, previsto no art. 1º, III da CF/88. É considerado um princípio fundamental que orienta todo o ordenamento jurídico brasileiro.",
        difficulty: "medium",
        topic: "Princípios Fundamentais",
        source: "CF/88, art. 1º, III",
      },
      {
        id: uuidv4(),
        question:
          "Qual dos direitos abaixo NÃO está expressamente previsto no art. 5º da Constituição Federal como direito fundamental?",
        options: [
          "A) Direito à vida",
          "B) Direito à liberdade",
          "C) Direito à educação",
          "D) Direito à igualdade",
          "E) Direito à segurança",
        ],
        correctAnswer: 2,
        explanation:
          "O direito à educação está previsto no art. 6º da CF/88 como direito social, não no art. 5º que trata dos direitos e deveres individuais e coletivos. Os demais direitos (vida, liberdade, igualdade e segurança) estão expressamente no caput do art. 5º.",
        difficulty: "medium",
        topic: "Direitos Fundamentais",
        source: "CF/88, art. 5º e 6º",
      },
      {
        id: uuidv4(),
        question: "Sobre o princípio da legalidade, é CORRETO afirmar:",
        options: [
          "A) Aplica-se apenas à Administração Pública",
          "B) Permite que particulares façam tudo que não está proibido em lei",
          "C) Exige que a Administração Pública só atue com autorização legal expressa",
          "D) As alternativas B e C estão corretas",
          "E) Todas as alternativas estão incorretas",
        ],
        correctAnswer: 3,
        explanation:
          "O princípio da legalidade tem duas faces: para os particulares (podem fazer tudo que não está proibido) e para a Administração Pública (só pode fazer o que a lei autoriza). Ambas as afirmações B e C estão corretas.",
        difficulty: "hard",
        topic: "Princípio da Legalidade",
        source: "CF/88, art. 5º, II e art. 37",
      },
      {
        id: uuidv4(),
        question: "O habeas corpus é o remédio constitucional adequado para proteger:",
        options: [
          "A) Qualquer direito líquido e certo",
          "B) O direito de locomoção",
          "C) O direito à informação",
          "D) Os direitos políticos",
          "E) O direito de petição",
        ],
        correctAnswer: 1,
        explanation:
          "O habeas corpus é o remédio constitucional específico para proteger o direito de locomoção (ir, vir e permanecer), quando alguém sofre ou se acha ameaçado de sofrer violência ou coação em sua liberdade de locomoção.",
        difficulty: "easy",
        topic: "Remédios Constitucionais",
        source: "CF/88, art. 5º, LXVIII",
      },
      {
        id: uuidv4(),
        question: "Segundo a Constituição Federal, o prazo para propositura de ação popular é de:",
        options: ["A) 120 dias", "B) 5 anos", "C) 3 anos", "D) Não há prazo específico", "E) 1 ano"],
        correctAnswer: 3,
        explanation:
          "A Constituição Federal não estabelece prazo específico para a propositura de ação popular. O prazo é regulamentado pela Lei 4.717/65, que estabelece o prazo de 5 anos, mas este não está previsto constitucionalmente.",
        difficulty: "hard",
        topic: "Ação Popular",
        source: "CF/88, art. 5º, LXXIII",
      },
    ],
  }
}
