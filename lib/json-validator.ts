import type { Simulado, Question } from "@/types"

export interface ValidationError {
  field: string
  message: string
}

export interface ValidationResult {
  isValid: boolean
  errors: ValidationError[]
}

/**
 * Valida um objeto simulado completo
 */
export function validateSimulado(simulado: any): ValidationResult {
  const errors: ValidationError[] = []

  // Validar campos obrigatórios do simulado
  if (!simulado.title || typeof simulado.title !== 'string' || simulado.title.trim() === '') {
    errors.push({ field: 'title', message: 'Título é obrigatório e deve ser uma string não vazia' })
  }

  if (!simulado.subject || typeof simulado.subject !== 'string' || simulado.subject.trim() === '') {
    errors.push({ field: 'subject', message: 'Matéria/Assunto é obrigatório e deve ser uma string não vazia' })
  }

  if (!simulado.difficulty || !['easy', 'medium', 'hard', 'mixed'].includes(simulado.difficulty)) {
    errors.push({ field: 'difficulty', message: 'Dificuldade é obrigatória e deve ser um dos valores: easy, medium, hard, mixed' })
  }

  if (!simulado.timeLimit || typeof simulado.timeLimit !== 'number' || simulado.timeLimit <= 0) {
    errors.push({ field: 'timeLimit', message: 'Tempo limite é obrigatório e deve ser um número maior que zero' })
  }

  // Validar questões
  if (!simulado.questions || !Array.isArray(simulado.questions) || simulado.questions.length === 0) {
    errors.push({ field: 'questions', message: 'Questões são obrigatórias e devem ser um array com pelo menos uma questão' })
  } else {
    // Validar cada questão
    simulado.questions.forEach((question: any, index: number) => {
      const questionErrors = validateQuestion(question)
      questionErrors.forEach(error => {
        errors.push({ 
          field: `questions[${index}].${error.field}`, 
          message: `Questão ${index + 1}: ${error.message}` 
        })
      })
    })
  }

  // Validar descrição (opcional)
  if (simulado.description && (typeof simulado.description !== 'string' || simulado.description.trim() === '')) {
    errors.push({ field: 'description', message: 'Descrição deve ser uma string não vazia, se fornecida' })
  }

  return {
    isValid: errors.length === 0,
    errors
  }
}

/**
 * Valida um objeto questão
 */
export function validateQuestion(question: any): ValidationError[] {
  const errors: ValidationError[] = []

  // Validar campos obrigatórios da questão
  if (!question.question || typeof question.question !== 'string' || question.question.trim() === '') {
    errors.push({ field: 'question', message: 'Texto da questão é obrigatório e deve ser uma string não vazia' })
  }

  if (!question.options || !Array.isArray(question.options) || question.options.length < 2) {
    errors.push({ field: 'options', message: 'Opções são obrigatórias e devem ser um array com pelo menos 2 itens' })
  }

  if (typeof question.correctAnswer !== 'number' || question.correctAnswer < 0 || question.correctAnswer >= question.options.length) {
    errors.push({ field: 'correctAnswer', message: 'Resposta correta é obrigatória e deve ser um número dentro do intervalo de opções' })
  }

  if (!question.difficulty || !['easy', 'medium', 'hard'].includes(question.difficulty)) {
    errors.push({ field: 'difficulty', message: 'Dificuldade é obrigatória e deve ser um dos valores: easy, medium, hard' })
  }

  // Validar campos opcionais
  if (question.explanation && (typeof question.explanation !== 'string' || question.explanation.trim() === '')) {
    errors.push({ field: 'explanation', message: 'Explicação deve ser uma string não vazia, se fornecida' })
  }

  if (question.topic && (typeof question.topic !== 'string' || question.topic.trim() === '')) {
    errors.push({ field: 'topic', message: 'Tópico deve ser uma string não vazia, se fornecido' })
  }

  if (question.source && (typeof question.source !== 'string' || question.source.trim() === '')) {
    errors.push({ field: 'source', message: 'Fonte deve ser uma string não vazia, se fornecida' })
  }

  return errors
}

/**
 * Valida se uma string é um JSON válido
 */
export function validateJsonString(jsonString: string): ValidationResult {
  const errors: ValidationError[] = []

  try {
    JSON.parse(jsonString)
  } catch (error) {
    if (error instanceof Error) {
      errors.push({ field: 'json', message: `JSON malformado: ${error.message}` })
    } else {
      errors.push({ field: 'json', message: 'JSON malformado' })
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  }
}

/**
 * Converte e valida um JSON string para um objeto Simulado
 */
export function parseAndValidateSimuladoJson(jsonString: string): { simulado?: Simulado, result: ValidationResult } {
  // Primeiro validar se é um JSON válido
  const jsonValidation = validateJsonString(jsonString)
  if (!jsonValidation.isValid) {
    return { result: jsonValidation }
  }

  try {
    // Tentar fazer o parse do JSON
    const parsedJson = JSON.parse(jsonString)
    
    // Validar a estrutura do simulado
    const simuladoValidation = validateSimulado(parsedJson)
    
    if (simuladoValidation.isValid) {
      // Adicionar IDs e datas se não existirem
      const simulado: Simulado = {
        id: parsedJson.id || generateId(),
        title: parsedJson.title,
        description: parsedJson.description || '',
        subject: parsedJson.subject,
        difficulty: parsedJson.difficulty,
        timeLimit: parsedJson.timeLimit,
        createdAt: parsedJson.createdAt ? new Date(parsedJson.createdAt) : new Date(),
        questions: parsedJson.questions.map((q: any) => ({
          id: q.id || generateId(),
          question: q.question,
          options: q.options,
          correctAnswer: q.correctAnswer,
          explanation: q.explanation || '',
          difficulty: q.difficulty,
          topic: q.topic || '',
          source: q.source || ''
        }))
      }
      
      return { simulado, result: { isValid: true, errors: [] } }
    } else {
      return { result: simuladoValidation }
    }
  } catch (error) {
    return {
      result: {
        isValid: false,
        errors: [{ field: 'json', message: 'Erro ao processar JSON' }]
      }
    }
  }
}

/**
 * Gera um ID UUID válido no formato esperado pelo PostgreSQL
 */
function generateId(): string {
  // Gerar um UUID v4 válido
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}
