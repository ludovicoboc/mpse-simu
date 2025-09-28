import { 
  validateSimulado, 
  validateQuestion, 
  validateJsonString, 
  parseAndValidateSimuladoJson,
  type ValidationError,
  type ValidationResult 
} from "@/lib/json-validator"

describe("JSON Validator", () => {
  describe("validateJsonString", () => {
    it("deve validar JSON string válido", () => {
      const validJson = '{"title": "Teste", "subject": "Matéria"}'
      const result: ValidationResult = validateJsonString(validJson)
      
      expect(result.isValid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it("deve rejeitar JSON string malformado", () => {
      const invalidJson = '{"title": "Teste", "subject": "Matéria"'
      const result: ValidationResult = validateJsonString(invalidJson)
      
      expect(result.isValid).toBe(false)
      expect(result.errors).toHaveLength(1)
      expect(result.errors[0].field).toBe("json")
      expect(result.errors[0].message).toContain("JSON malformado")
    })
  })

  describe("validateQuestion", () => {
    it("deve validar questão completa e válida", () => {
      const validQuestion = {
        question: "Qual é a capital do Brasil?",
        options: ["São Paulo", "Rio de Janeiro", "Brasília", "Salvador"],
        correctAnswer: 2,
        difficulty: "easy",
        explanation: "Brasília é a capital do Brasil desde 1960.",
        topic: "Geografia",
        source: "Livro de Geografia"
      }

      const errors: ValidationError[] = validateQuestion(validQuestion)
      
      expect(errors).toHaveLength(0)
    })

    it("deve rejeitar questão sem texto", () => {
      const invalidQuestion = {
        question: "",
        options: ["A", "B"],
        correctAnswer: 0,
        difficulty: "easy"
      }

      const errors: ValidationError[] = validateQuestion(invalidQuestion)
      
      expect(errors.length).toBeGreaterThan(0)
      expect(errors.some(e => e.field === "question")).toBe(true)
    })

    it("deve rejeitar questão com menos de 2 opções", () => {
      const invalidQuestion = {
        question: "Qual é a capital do Brasil?",
        options: ["Brasília"],
        correctAnswer: 0,
        difficulty: "easy"
      }

      const errors: ValidationError[] = validateQuestion(invalidQuestion)
      
      expect(errors.length).toBeGreaterThan(0)
      expect(errors.some(e => e.field === "options")).toBe(true)
    })

    it("deve rejeitar questão com correctAnswer fora do intervalo", () => {
      const invalidQuestion = {
        question: "Qual é a capital do Brasil?",
        options: ["A", "B", "C"],
        correctAnswer: 5,
        difficulty: "easy"
      }

      const errors: ValidationError[] = validateQuestion(invalidQuestion)
      
      expect(errors.length).toBeGreaterThan(0)
      expect(errors.some(e => e.field === "correctAnswer")).toBe(true)
    })

    it("deve rejeitar questão com dificuldade inválida", () => {
      const invalidQuestion = {
        question: "Qual é a capital do Brasil?",
        options: ["A", "B"],
        correctAnswer: 0,
        difficulty: "invalid"
      }

      const errors: ValidationError[] = validateQuestion(invalidQuestion)
      
      expect(errors.length).toBeGreaterThan(0)
      expect(errors.some(e => e.field === "difficulty")).toBe(true)
    })
  })

  describe("validateSimulado", () => {
    it("deve validar simulado completo e válido", () => {
      const validSimulado = {
        title: "Simulado de Teste",
        description: "Descrição do simulado",
        subject: "Matéria de Teste",
        difficulty: "medium",
        timeLimit: 60,
        questions: [
          {
            question: "Questão 1?",
            options: ["A", "B", "C", "D"],
            correctAnswer: 0,
            difficulty: "easy"
          }
        ]
      }

      const result: ValidationResult = validateSimulado(validSimulado)
      
      expect(result.isValid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it("deve rejeitar simulado sem título", () => {
      const invalidSimulado = {
        title: "",
        subject: "Matéria",
        difficulty: "medium",
        timeLimit: 60,
        questions: []
      }

      const result: ValidationResult = validateSimulado(invalidSimulado)
      
      expect(result.isValid).toBe(false)
      expect(result.errors.some(e => e.field === "title")).toBe(true)
    })

    it("deve rejeitar simulado com dificuldade inválida", () => {
      const invalidSimulado = {
        title: "Teste",
        subject: "Matéria",
        difficulty: "invalid",
        timeLimit: 60,
        questions: []
      }

      const result: ValidationResult = validateSimulado(invalidSimulado)
      
      expect(result.isValid).toBe(false)
      expect(result.errors.some(e => e.field === "difficulty")).toBe(true)
    })

    it("deve rejeitar simulado sem questões", () => {
      const invalidSimulado = {
        title: "Teste",
        subject: "Matéria",
        difficulty: "medium",
        timeLimit: 60,
        questions: []
      }

      const result: ValidationResult = validateSimulado(invalidSimulado)
      
      expect(result.isValid).toBe(false)
      expect(result.errors.some(e => e.field === "questions")).toBe(true)
    })

    it("deve validar questões dentro do simulado", () => {
      const invalidSimulado = {
        title: "Teste",
        subject: "Matéria",
        difficulty: "medium",
        timeLimit: 60,
        questions: [
          {
            question: "",
            options: ["A"],
            correctAnswer: 0,
            difficulty: "easy"
          }
        ]
      }

      const result: ValidationResult = validateSimulado(invalidSimulado)
      
      expect(result.isValid).toBe(false)
      expect(result.errors.some(e => e.field.includes("questions[0]"))).toBe(true)
    })
  })

  describe("parseAndValidateSimuladoJson", () => {
    it("deve fazer parse e validar JSON válido", () => {
      const validJson = {
        title: "Simulado de Teste",
        subject: "Matéria",
        difficulty: "medium",
        timeLimit: 60,
        questions: [
          {
            question: "Questão 1?",
            options: ["A", "B", "C", "D"],
            correctAnswer: 0,
            difficulty: "easy"
          }
        ]
      }

      const jsonString = JSON.stringify(validJson)
      const result = parseAndValidateSimuladoJson(jsonString)
      
      expect(result.result.isValid).toBe(true)
      expect(result.simulado).toBeDefined()
      expect(result.simulado?.title).toBe("Simulado de Teste")
      expect(result.simulado?.questions).toHaveLength(1)
    })

    it("deve rejeitar JSON malformado", () => {
      const malformedJson = '{"title": "Teste", "subject": "Matéria"'
      const result = parseAndValidateSimuladoJson(malformedJson)
      
      expect(result.result.isValid).toBe(false)
      expect(result.simulado).toBeUndefined()
      expect(result.result.errors.some(e => e.field === "json")).toBe(true)
    })

    it("deve rejeitar JSON com estrutura inválida", () => {
      const invalidStructureJson = {
        title: "",
        subject: "Matéria",
        difficulty: "medium",
        timeLimit: 60,
        questions: []
      }

      const jsonString = JSON.stringify(invalidStructureJson)
      const result = parseAndValidateSimuladoJson(jsonString)
      
      expect(result.result.isValid).toBe(false)
      expect(result.simulado).toBeUndefined()
      expect(result.result.errors.some(e => e.field === "title")).toBe(true)
    })

    it("deve gerar IDs automaticamente quando não fornecidos", () => {
      const jsonWithoutIds = {
        title: "Simulado de Teste",
        subject: "Matéria",
        difficulty: "medium",
        timeLimit: 60,
        questions: [
          {
            question: "Questão 1?",
            options: ["A", "B", "C", "D"],
            correctAnswer: 0,
            difficulty: "easy"
          }
        ]
      }

      const jsonString = JSON.stringify(jsonWithoutIds)
      const result = parseAndValidateSimuladoJson(jsonString)
      
      expect(result.result.isValid).toBe(true)
      expect(result.simulado).toBeDefined()
      expect(result.simulado?.id).toBeDefined()
      expect(result.simulado?.questions[0].id).toBeDefined()
      expect(typeof result.simulado?.id).toBe("string")
      expect(typeof result.simulado?.questions[0].id).toBe("string")
    })

    it("deve usar IDs fornecidos quando existentes", () => {
      const jsonWithIds = {
        id: "custom-id-123",
        title: "Simulado de Teste",
        subject: "Matéria",
        difficulty: "medium",
        timeLimit: 60,
        questions: [
          {
            id: "question-id-456",
            question: "Questão 1?",
            options: ["A", "B", "C", "D"],
            correctAnswer: 0,
            difficulty: "easy"
          }
        ]
      }

      const jsonString = JSON.stringify(jsonWithIds)
      const result = parseAndValidateSimuladoJson(jsonString)
      
      expect(result.result.isValid).toBe(true)
      expect(result.simulado).toBeDefined()
      expect(result.simulado?.id).toBe("custom-id-123")
      expect(result.simulado?.questions[0].id).toBe("question-id-456")
    })

    it("deve preencher campos opcionais com valores padrão", () => {
      const minimalJson = {
        title: "Simulado de Teste",
        subject: "Matéria",
        difficulty: "medium",
        timeLimit: 60,
        questions: [
          {
            question: "Questão 1?",
            options: ["A", "B", "C", "D"],
            correctAnswer: 0,
            difficulty: "easy"
          }
        ]
      }

      const jsonString = JSON.stringify(minimalJson)
      const result = parseAndValidateSimuladoJson(jsonString)
      
      expect(result.result.isValid).toBe(true)
      expect(result.simulado).toBeDefined()
      expect(result.simulado?.description).toBe("")
      expect(result.simulado?.questions[0].explanation).toBe("")
      expect(result.simulado?.questions[0].topic).toBe("")
      expect(result.simulado?.questions[0].source).toBe("")
    })
  })
})
