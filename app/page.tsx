import QuizApp from "@/components/quiz-app"

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 bg-gray-50 dark:bg-gray-900">
      <div className="w-full max-w-2xl">
        <h1 className="text-3xl font-bold text-center mb-8 text-gray-800 dark:text-gray-100">Dynamic Quiz App</h1>
        <QuizApp />
      </div>
    </main>
  )
}
