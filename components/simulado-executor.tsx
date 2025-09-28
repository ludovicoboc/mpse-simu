"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Clock, CheckCircle, XCircle, Eye } from "lucide-react"
import type { Simulado } from "@/types"

interface SimuladoExecutorProps {
  simulado: Simulado
  onComplete: (score: number, answers: number[]) => void
  onExit: () => void
}

export function SimuladoExecutor({ simulado, onComplete, onExit }: SimuladoExecutorProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<number[]>(new Array(simulado.questions.length).fill(-1))
  const [timeLeft, setTimeLeft] = useState(simulado.timeLimit * 60) // em segundos
  const [isFinished, setIsFinished] = useState(false)
  const [showResults, setShowResults] = useState(false)

  // Timer
  useEffect(() => {
    if (timeLeft > 0 && !isFinished) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000)
      return () => clearTimeout(timer)
    } else if (timeLeft === 0 && !isFinished) {
      finishSimulado()
    }
  }, [timeLeft, isFinished])

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const handleAnswerChange = (questionIndex: number, answerIndex: number) => {
    const newAnswers = [...answers]
    newAnswers[questionIndex] = answerIndex
    setAnswers(newAnswers)
  }

  const nextQuestion = () => {
    if (currentQuestion < simulado.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
    }
  }

  const prevQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1)
    }
  }

  const finishSimulado = () => {
    setIsFinished(true)
    const score = calculateScore()
    onComplete(score, answers)
    setShowResults(true)
  }

  const calculateScore = () => {
    let correct = 0
    simulado.questions.forEach((question, index) => {
      if (answers[index] === question.correctAnswer) {
        correct++
      }
    })
    return Math.round((correct / simulado.questions.length) * 100)
  }

  const getAnsweredCount = () => {
    return answers.filter((answer) => answer !== -1).length
  }

  if (showResults) {
    const score = calculateScore()
    const correct = simulado.questions.filter((q, i) => answers[i] === q.correctAnswer).length

    return (
      <div className="space-y-6">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Simulado Concluído!</CardTitle>
            <CardDescription>Confira seu desempenho</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center">
              <div className="text-6xl font-bold text-blue-600 mb-2">{score}%</div>
              <p className="text-lg text-gray-600">
                {correct} de {simulado.questions.length} questões corretas
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{correct}</div>
                <div className="text-sm text-green-800">Acertos</div>
              </div>
              <div className="p-4 bg-red-50 rounded-lg">
                <div className="text-2xl font-bold text-red-600">{simulado.questions.length - correct}</div>
                <div className="text-sm text-red-800">Erros</div>
              </div>
              <div className="p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{formatTime(simulado.timeLimit * 60 - timeLeft)}</div>
                <div className="text-sm text-blue-800">Tempo Usado</div>
              </div>
            </div>

            <div className="flex space-x-2">
              <Button onClick={() => setShowResults(false)} className="flex-1">
                <Eye className="h-4 w-4 mr-2" />
                Ver Gabarito
              </Button>
              <Button variant="outline" onClick={onExit} className="flex-1">
                Voltar ao Dashboard
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!showResults && isFinished) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Gabarito Detalhado</CardTitle>
            <CardDescription>Revise suas respostas e aprenda com os erros</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {simulado.questions.map((question, index) => {
              const userAnswer = answers[index]
              const isCorrect = userAnswer === question.correctAnswer

              return (
                <div key={index} className="p-4 border rounded-lg">
                  <div className="flex items-start justify-between mb-3">
                    <h4 className="font-medium">Questão {index + 1}</h4>
                    {isCorrect ? (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-600" />
                    )}
                  </div>

                  <p className="text-sm text-gray-700 mb-3">{question.question}</p>

                  <div className="space-y-2">
                    {question.options.map((option, optIndex) => {
                      let className = "text-sm p-2 rounded"

                      if (optIndex === question.correctAnswer) {
                        className += " bg-green-100 text-green-800 font-medium"
                      } else if (optIndex === userAnswer && !isCorrect) {
                        className += " bg-red-100 text-red-800"
                      } else {
                        className += " text-gray-600"
                      }

                      return (
                        <div key={optIndex} className={className}>
                          {option}
                        </div>
                      )
                    })}
                  </div>

                  {question.explanation && (
                    <div className="mt-3 p-3 bg-blue-50 rounded">
                      <p className="text-sm text-blue-800">
                        <strong>Explicação:</strong> {question.explanation}
                      </p>
                    </div>
                  )}
                </div>
              )
            })}

            <Button onClick={() => setShowResults(true)} className="w-full">
              Ver Resumo dos Resultados
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const question = simulado.questions[currentQuestion]
  const progress = ((currentQuestion + 1) / simulado.questions.length) * 100

  return (
    <div className="space-y-6">
      {/* Header com informações */}
      <Card>
        <CardContent className="p-4">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-lg font-semibold">{simulado.title}</h2>
              <p className="text-sm text-gray-600">
                Questão {currentQuestion + 1} de {simulado.questions.length}
              </p>
            </div>
            <div className="text-right">
              <div className="flex items-center space-x-2 text-lg font-mono">
                <Clock className="h-4 w-4" />
                <span className={timeLeft < 300 ? "text-red-600" : "text-gray-700"}>{formatTime(timeLeft)}</span>
              </div>
              <p className="text-sm text-gray-600">
                {getAnsweredCount()}/{simulado.questions.length} respondidas
              </p>
            </div>
          </div>
          <Progress value={progress} className="mt-3" />
        </CardContent>
      </Card>

      {/* Questão atual */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <CardTitle className="text-lg">Questão {currentQuestion + 1}</CardTitle>
            <div className="flex space-x-2">
              <Badge variant="outline">{question.topic}</Badge>
              <Badge variant={question.difficulty === "hard" ? "destructive" : "secondary"}>
                {question.difficulty}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-gray-700 leading-relaxed">{question.question}</p>

          <RadioGroup
            value={answers[currentQuestion]?.toString() || ""}
            onValueChange={(value) => handleAnswerChange(currentQuestion, Number.parseInt(value))}
          >
            {question.options.map((option, index) => (
              <div key={index} className="flex items-center space-x-2 p-3 border rounded hover:bg-gray-50">
                <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                  {option}
                </Label>
              </div>
            ))}
          </RadioGroup>
        </CardContent>
      </Card>

      {/* Navegação */}
      <div className="flex justify-between items-center">
        <Button variant="outline" onClick={prevQuestion} disabled={currentQuestion === 0}>
          Anterior
        </Button>

        <div className="flex space-x-2">
          <Button variant="outline" onClick={onExit}>
            Sair
          </Button>
          <Button variant="destructive" onClick={finishSimulado}>
            Finalizar
          </Button>
        </div>

        {currentQuestion < simulado.questions.length - 1 ? (
          <Button onClick={nextQuestion}>Próxima</Button>
        ) : (
          <Button onClick={finishSimulado} className="bg-green-600 hover:bg-green-700">
            Finalizar
          </Button>
        )}
      </div>

      {/* Mapa de questões */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Mapa de Questões</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-10 gap-2">
            {simulado.questions.map((_, index) => (
              <Button
                key={index}
                variant={currentQuestion === index ? "default" : "outline"}
                size="sm"
                className={`h-8 w-8 p-0 ${answers[index] !== -1 ? "bg-green-100 border-green-300" : ""}`}
                onClick={() => setCurrentQuestion(index)}
              >
                {index + 1}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
