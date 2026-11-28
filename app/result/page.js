"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Check, X, RotateCcw, Plus, Printer } from "lucide-react";
import { loadLatestResult, saveActiveQuiz } from "@/lib/storage";

const TACTILE_SPRING = { type: "spring", stiffness: 420, damping: 26 };

export default function ResultPage() {
  const router = useRouter();
  const [result, setResult] = useState(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setResult(loadLatestResult());
      setLoaded(true);
    });
    return () => cancelAnimationFrame(id);
  }, []);

  function handleRetrySameQuiz() {
    if (!result) return;
    saveActiveQuiz({
      id: result.quiz_id || `quiz_${Date.now()}`,
      quiz_title: result.quiz_title,
      difficulty: result.difficulty,
      questions:
        result.questions ||
        result.review.map((r) => ({
          question: r.question,
          options: r.options,
          correct_answer: r.correct_answer,
          explanation: r.explanation,
        })),
      timerConfig: result.timerConfig || { mode: "off" },
      createdAt: new Date().toISOString(),
    });
    router.push("/quiz");
  }

  if (!loaded) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16">
        <div className="h-32 bg-[#F2F2F2] animate-pulse" />
      </div>
    );
  }

  if (!result) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-20 text-center">
        <h1 className="text-2xl font-bold text-[#000000]">No Quiz Result Found</h1>
        <p className="mt-3 text-sm text-[#6B6B6B]">
          Complete a quiz or open a past attempt from History to view results.
        </p>
        <div className="mt-8 flex items-center justify-center gap-4">
          <Link
            href="/create"
            className="btn-primary px-6 py-3 text-xs uppercase tracking-wider"
          >
            Create New Quiz
          </Link>
          <Link
            href="/history"
            className="btn-secondary px-6 py-3 text-xs uppercase tracking-wider"
          >
            View History
          </Link>
        </div>
      </div>
    );
  }

  const summaryCards = [
    {
      label: "Final Score",
      value: `${result.percentage}%`,
      inverted: true,
    },
    {
      label: "Score Ratio",
      value: `${result.correct_count}/${result.total_questions}`,
      inverted: false,
    },
    {
      label: "Correct",
      value: String(result.correct_count),
      inverted: false,
    },
    {
      label: "Incorrect",
      value: String(result.wrong_count),
      inverted: false,
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {/* Title */}
        <div className="border-b border-[#D9D9D9] pb-6">
          <p className="text-xs uppercase tracking-[0.2em] text-[#6B6B6B]">
            Assessment Report · {result.difficulty}
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#000000] mt-2 tracking-tight">
            {result.quiz_title}
          </h1>
          <p className="text-xs text-[#6B6B6B] mt-2">
            Completed on {new Date(result.completed_at).toLocaleString()}
          </p>
        </div>

        {/* Summary Cards */}
        <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
          {summaryCards.map((card) => (
            <motion.div
              key={card.label}
              whileHover={{
                scale: 1.02,
                y: -4,
                boxShadow: "4px 4px 0px #000000",
              }}
              transition={TACTILE_SPRING}
              className={`p-5 border ${
                card.inverted
                  ? "bg-[#000000] text-[#FFFFFF] border-[#000000]"
                  : "bg-[#F2F2F2] text-[#000000] border-[#D9D9D9] hover:border-[#000000]"
              }`}
            >
              <p
                className={`text-xs uppercase tracking-wider ${
                  card.inverted ? "text-[#D9D9D9]" : "text-[#6B6B6B]"
                }`}
              >
                {card.label}
              </p>
              <p className="mt-2 text-3xl font-bold">{card.value}</p>
            </motion.div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex flex-wrap items-center gap-3 no-print">
          <button
            type="button"
            onClick={handleRetrySameQuiz}
            className="btn-primary px-5 py-3 text-xs uppercase tracking-wider"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Retry Same Quiz</span>
          </button>
          <Link
            href="/create"
            className="btn-secondary px-5 py-3 text-xs uppercase tracking-wider"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Quiz</span>
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-secondary px-5 py-3 text-xs uppercase tracking-wider"
          >
            <Printer className="w-4 h-4" />
            <span>Print / Save PDF</span>
          </button>
        </div>

        {/* Question-by-Question Review */}
        <div className="mt-12">
          <h2 className="text-xl font-bold text-[#000000] mb-6">
            Question-by-Question Review
          </h2>

          <div className="space-y-6">
            {result.review.map((item, idx) => (
              <motion.div
                key={idx}
                whileHover={{
                  scale: 1.01,
                  y: -4,
                  boxShadow: "4px 4px 0px #000000",
                }}
                transition={TACTILE_SPRING}
                className="border border-[#D9D9D9] hover:border-[#000000] bg-[#FFFFFF] p-6 print-break-avoid transition-colors"
              >
                <div className="flex items-start justify-between gap-4 mb-4">
                  <span className="text-xs font-bold uppercase tracking-widest text-[#6B6B6B]">
                    Question {idx + 1}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider border ${
                      item.is_correct
                        ? "bg-[#000000] text-[#FFFFFF] border-[#000000]"
                        : "bg-[#FFFFFF] text-[#000000] border-[#000000]"
                    }`}
                  >
                    {item.is_correct ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Correct</span>
                      </>
                    ) : (
                      <>
                        <X className="w-3.5 h-3.5" />
                        <span>Incorrect</span>
                      </>
                    )}
                  </span>
                </div>

                <h3 className="text-base sm:text-lg font-semibold text-[#000000] mb-4">
                  {item.question}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div className="bg-[#F2F2F2] border border-[#D9D9D9] p-3.5">
                    <p className="text-xs uppercase tracking-wider text-[#6B6B6B] mb-1">
                      Your Answer
                    </p>
                    <p
                      className={`font-medium ${
                        item.is_correct
                          ? "text-[#000000]"
                          : "text-[#1A1A1A] line-through"
                      }`}
                    >
                      {item.selected_answer || "Not answered"}
                    </p>
                  </div>

                  <div className="bg-[#F2F2F2] border border-[#000000] p-3.5">
                    <p className="text-xs uppercase tracking-wider text-[#6B6B6B] mb-1">
                      Correct Answer
                    </p>
                    <p className="font-semibold text-[#000000]">
                      {item.correct_answer}
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-[#D9D9D9] text-sm text-[#1A1A1A] leading-relaxed">
                  <span className="font-semibold text-[#000000]">
                    Explanation:{" "}
                  </span>
                  {item.explanation}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
