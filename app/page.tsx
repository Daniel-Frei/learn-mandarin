// app/page.tsx
"use client";

import { useMemo, useState } from "react";
import {
  getQuestionsForCategory,
  type QuizCategory,
  type QuizItem,
} from "../data/quiz";

const QUESTIONS_PER_ROUND = 25;

// Proper Fisher–Yates shuffle
function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function sampleRoundQuestions(pool: QuizItem[], count: number): QuizItem[] {
  if (pool.length <= count) {
    return shuffleArray(pool);
  }
  return shuffleArray(pool).slice(0, count);
}

// Build 4 options (1 correct + 3 incorrect) from a *large* pool
function buildOptionsForQuestion(
  question: QuizItem,
  pool: QuizItem[]
): string[] {
  const correct = question.correctAnswer;
  const options = new Set<string>();
  options.add(correct);

  const others = shuffleArray(pool.filter((q) => q.id !== question.id));

  for (const q of others) {
    if (options.size >= 4) break;
    options.add(q.correctAnswer);
  }

  while (options.size < 4) {
    options.add("unknown; placeholder");
  }

  return shuffleArray(Array.from(options));
}

// Dynamic labels per category
const categoryMeta: Record<
  QuizCategory,
  { header: string; helper: string; tagline: string }
> = {
  radicals: {
    header: "Radical",
    helper:
      'Choose the correct meaning in the format "main; nuance", e.g. "mouth; speech".',
    tagline: "Learn Chinese radicals with 25-question rounds.",
  },
  "kids-characters": {
    header: "Character",
    helper:
      'These are common characters kids learn early. Choose the best meaning, e.g. "home; family".',
    tagline: "Practice the core characters kids learn in early primary school.",
  },
  "high-yield-radicals": {
    header: "Radical (semantic group)",
    helper:
      'High-yield radicals grouped by meaning, e.g. "water; liquid" or "hand; action".',
    tagline: "Drill the most frequent radicals grouped by meaning.",
  },
  "high-frequency-words": {
    header: "Word",
    helper:
      'Common high-frequency words built from simple characters, e.g. "朋友; friend, companion".',
    tagline: "Learn high-frequency Mandarin words you’ll see and hear all the time.",
  },
};

export default function Home() {
  const [category, setCategory] = useState<QuizCategory>("radicals");

  const allQuestions = useMemo(
    () => getQuestionsForCategory(category),
    [category]
  );

  const [roundQuestions, setRoundQuestions] = useState<QuizItem[]>(
    () => sampleRoundQuestions(allQuestions, QUESTIONS_PER_ROUND)
  );

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [roundFinished, setRoundFinished] = useState(false);

  const currentQuestion = roundQuestions[currentIndex];

  const options = useMemo(
    () => buildOptionsForQuestion(currentQuestion, allQuestions),
    [currentQuestion, allQuestions]
  );

  const handleSelectAnswer = (answer: string) => {
    if (selectedAnswer !== null) return;

    setSelectedAnswer(answer);
    const correct = answer === currentQuestion.correctAnswer;
    setIsCorrect(correct);
    if (correct) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    if (currentIndex + 1 >= roundQuestions.length) {
      setRoundFinished(true);
      return;
    }
    setCurrentIndex((prev) => prev + 1);
    setSelectedAnswer(null);
    setIsCorrect(null);
  };

  const handleStartNewRound = (newCategory: QuizCategory | null = null) => {
    const cat = newCategory ?? category;
    setCategory(cat);

    const pool = getQuestionsForCategory(cat);
    const nextRound = sampleRoundQuestions(pool, QUESTIONS_PER_ROUND);

    setRoundQuestions(nextRound);
    setCurrentIndex(0);
    setSelectedAnswer(null);
    setIsCorrect(null);
    setScore(0);
    setRoundFinished(false);
  };

  const totalQuestions = roundQuestions.length;
  const perfectScore = roundFinished && score === totalQuestions;

  const meta = categoryMeta[category];

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950 text-zinc-50">
      <main className="w-full max-w-3xl rounded-2xl bg-zinc-900/70 p-6 sm:p-10 shadow-xl border border-zinc-800">
        {/* Header */}
        <header className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
              Mandarin Quiz
            </h1>
            <p className="mt-1 text-sm text-zinc-400">{meta.tagline}</p>
          </div>

          {/* Category selector */}
          <div className="flex flex-col items-start gap-2 sm:items-end">
            <label className="text-xs uppercase tracking-wide text-zinc-500">
              Category
            </label>
              <select
                value={category}
                onChange={(e) =>
                  handleStartNewRound(e.target.value as QuizCategory)
                }
                className="rounded-lg bg-zinc-900 border border-zinc-700 px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="radicals">Radicals (部首)</option>
                <option value="kids-characters">Kids&apos; characters (小学)</option>
                <option value="high-yield-radicals">
                  High-yield radicals (semantic groups)
                </option>
                <option value="high-frequency-words">
                  High-frequency words (常用词)
                </option>
              </select>
          </div>
        </header>

        {/* Stats */}
        <section className="mb-6 flex flex-wrap items-center gap-4 text-sm text-zinc-300">
          <div>
            Question{" "}
            <span className="font-semibold">
              {currentIndex + 1} / {totalQuestions}
            </span>
          </div>
          <div>
            Score:{" "}
            <span className="font-semibold">
              {score} / {totalQuestions}
            </span>
          </div>
        </section>

        {/* Question */}
        <section className="mb-6">
          <div className="mb-4 text-xs uppercase tracking-widest text-zinc-500">
            {meta.header}
          </div>
          <div className="flex items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-900/70 py-8">
            <span className="text-6xl sm:text-7xl font-semibold">
              {currentQuestion.prompt}
            </span>
          </div>
          <p className="mt-3 text-xs text-zinc-500">{meta.helper}</p>
        </section>

        {/* Options */}
        <section className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {options.map((option) => {
            const isSelected = selectedAnswer === option;
            const isOptionCorrect = option === currentQuestion.correctAnswer;

            const baseClasses =
              "w-full rounded-xl border px-4 py-3 text-sm text-left transition focus:outline-none";
            let colorClasses =
              "border-zinc-700 bg-zinc-900 hover:bg-zinc-800/80";

            if (selectedAnswer !== null) {
              if (isOptionCorrect) {
                colorClasses =
                  "border-emerald-500 bg-emerald-500/10 text-emerald-200";
              } else if (isSelected && !isOptionCorrect) {
                colorClasses =
                  "border-red-500 bg-red-500/10 text-red-200 line-through";
              } else {
                colorClasses = "border-zinc-800 bg-zinc-900/70 text-zinc-400";
              }
            } else if (isSelected) {
              colorClasses =
                "border-emerald-400 bg-emerald-500/20 text-emerald-100";
            }

            return (
              <button
                key={option}
                type="button"
                onClick={() => handleSelectAnswer(option)}
                className={`${baseClasses} ${colorClasses}`}
                disabled={selectedAnswer !== null}
              >
                {option}
              </button>
            );
          })}
        </section>

        {/* Feedback + Controls */}
        <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-h-6 text-sm">
            {selectedAnswer !== null && isCorrect === true && (
              <span className="text-emerald-400">Correct!</span>
            )}
            {selectedAnswer !== null && isCorrect === false && (
              <span className="text-red-400">
                Incorrect. Correct answer:{" "}
                <span className="font-mono">
                  {currentQuestion.correctAnswer}
                </span>
              </span>
            )}
          </div>

          <div className="flex gap-3 justify-end">
            {roundFinished ? (
              <button
                type="button"
                onClick={() => handleStartNewRound()}
                className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-medium text-emerald-950 shadow hover:bg-emerald-400 transition"
              >
                Start new round
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNextQuestion}
                disabled={selectedAnswer === null}
                className="rounded-xl bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-900 disabled:bg-zinc-700 disabled:text-zinc-400"
              >
                {currentIndex + 1 >= totalQuestions
                  ? "Finish round"
                  : "Next question"}
              </button>
            )}
          </div>
        </section>

        {/* Round summary */}
        {roundFinished && (
          <section className="mt-6">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4">
              <p className="text-sm text-zinc-200">
                Round finished:{" "}
                <span className="font-semibold">
                  {score} / {totalQuestions}
                </span>
              </p>

              {perfectScore && (
                <div className="mt-4 flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-emerald-500/90 flex items-center justify-center animate-bounce shadow-lg shadow-emerald-500/40">
                    <span className="text-2xl">✨</span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-emerald-300">
                      Perfect round!
                    </p>
                    <p className="text-xs text-emerald-200/80">
                      25 / 25 — your Mandarin brain is leveling up.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
