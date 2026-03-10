"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { AlertCircle, CheckCircle } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

interface Question {
  id: string
  question: string
  options: string[]
  correctAnswer: number
  explanation: string
}

export default function QuizApp() {
  const [questions, setQuestions] = useState<Question[]>([])
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null)
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null)
  const [score, setScore] = useState(0)
  const [totalAnswered, setTotalAnswered] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const response = await fetch("/api/questions")
        const data = await response.json()
        setQuestions(data)
        selectRandomQuestion(data)
        setLoading(false)
      } catch (error) {
        console.error("Error fetching questions:", error)
        setLoading(false)
      }
    }

    fetchQuestions()
  }, [])

  const selectRandomQuestion = (questionList: Question[]) => {
    if (questionList.length === 0) return
    const randomIndex = Math.floor(Math.random() * questionList.length)
    setCurrentQuestion(questionList[randomIndex])
    setSelectedAnswer(null)
    setIsCorrect(null)
  }

  const handleAnswerSelect = (value: string) => {
    setSelectedAnswer(value)
  }

  const handleSubmit = () => {
    if (!currentQuestion || selectedAnswer === null) return

    const answerIndex = Number.parseInt(selectedAnswer)
    const correct = answerIndex === currentQuestion.correctAnswer

    setIsCorrect(correct)
    setTotalAnswered((prev) => prev + 1)

    if (correct) {
      setScore((prev) => prev + 1)
    }
  }

  const handleNextQuestion = () => {
    selectRandomQuestion(questions)
  }

  if (loading) {
    return (
      <Card className="w-full">
        <CardContent className="pt-6">
          <div className="flex justify-center items-center h-40">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full shadow-lg">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-center">
          <span className="text-xs text-gray-500 dark:text-gray-400">Question ID: {currentQuestion?.id}</span>
          <span className="font-medium text-sm">
            Score: {score}/{totalAnswered}
          </span>
        </div>
        <h2 className="text-xl font-semibold mt-2">{currentQuestion?.question}</h2>
      </CardHeader>
      <CardContent>
        <RadioGroup value={selectedAnswer || ""} onValueChange={handleAnswerSelect} className="space-y-3">
          {currentQuestion?.options.map((option, index) => (
            <div
              key={index}
              className={`flex items-center space-x-2 rounded-md border p-3 transition-colors ${
                isCorrect !== null && index === currentQuestion.correctAnswer
                  ? "bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800"
                  : isCorrect === false && index === Number.parseInt(selectedAnswer || "")
                    ? "bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800"
                    : "hover:bg-gray-100 dark:hover:bg-gray-800"
              }`}
            >
              <RadioGroupItem value={index.toString()} id={`option-${index}`} disabled={isCorrect !== null} />
              <Label htmlFor={`option-${index}`} className="flex-grow cursor-pointer font-medium">
                {option}
              </Label>
              {isCorrect !== null && index === currentQuestion.correctAnswer && (
                <CheckCircle className="h-5 w-5 text-green-500" />
              )}
              {isCorrect === false && index === Number.parseInt(selectedAnswer || "") && (
                <AlertCircle className="h-5 w-5 text-red-500" />
              )}
            </div>
          ))}
        </RadioGroup>

        {isCorrect !== null && (
          <Alert
            className={`mt-4 ${isCorrect ? "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800" : "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800"}`}
          >
            <AlertTitle className={isCorrect ? "text-green-700 dark:text-green-300" : "text-red-700 dark:text-red-300"}>
              {isCorrect ? "Correct!" : "Incorrect!"}
            </AlertTitle>
            <AlertDescription className="text-sm mt-1">{currentQuestion?.explanation}</AlertDescription>
          </Alert>
        )}
      </CardContent>
      <CardFooter className="flex justify-end gap-2">
        {isCorrect === null ? (
          <Button onClick={handleSubmit} disabled={selectedAnswer === null}>
            Check Answer
          </Button>
        ) : (
          <Button onClick={handleNextQuestion}>Next Question</Button>
        )}
      </CardFooter>
    </Card>
  )
}
