"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, ChevronLeft, ChevronRight, Check } from "lucide-react";
import {
  loadActiveQuiz,
  saveLatestResult,
  appendToHistory,
} from "@/lib/storage";

const TACTILE_SPRING = { type: "spring", stiffness: 450, damping: 26 };

function formatTime(totalSeconds) {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function QuizPage() {
  const router = useRouter();
  const [quiz, setQuiz] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(null);
  const submittedRef = useRef(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const active = loadActiveQuiz();
      if (active && Array.isArray(active.questions) && active.questions.length > 0) {
        setQuiz(active);
        if (active.timerConfig?.mode === "whole") {
          setTimeLeft(active.timerConfig.totalSeconds);
        } else if (active.timerConfig?.mode === "per_question") {
          setTimeLeft(active.timerConfig.secondsPerQuestion);
        }
      }
      setLoaded(true);
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const handleSubmit = useCallback(
    (finalAnswers) => {
      if (!quiz || submittedRef.current) return;
      submittedRef.current = true;

      const usedAnswers = finalAnswers || answers;
      let correctCount = 0;

      const review = quiz.questions.map((q, idx) => {
        const selected = usedAnswers[idx] || null;
        const isCorrect = selected === q.correct_answer;
        if (isCorrect) correctCount += 1;
        return {
          question: q.question,
          options: q.options,
          correct_answer: q.correct_answer,
          selected_answer: selected,
          is_correct: isCorrect,
          explanation: q.explanation,
        };
      });

      const total = quiz.questions.length;
      const percentage = Math.round((correctCount / total) * 100);

      const resultPayload = {
        id: `res_${Date.now()}`,
        quiz_id: quiz.id,
        quiz_title: quiz.quiz_title,
        difficulty: quiz.difficulty,
        total_questions: total,
        correct_count: correctCount,
        wrong_count: total - correctCount,
        percentage,
        completed_at: new Date().toISOString(),
        timerConfig: quiz.timerConfig || { mode: "off" },
        questions: quiz.questions,
        review,
      };

      saveLatestResult(resultPayload);
      appendToHistory(resultPayload);
      router.push("/result");
    },
    [quiz, answers, router]
  );

  // Countdown timer effect
  useEffect(() => {
    if (!quiz || timeLeft === null) return;
    const mode = quiz.timerConfig?.mode;
    if (mode !== "whole" && mode !== "per_question") return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          if (mode === "whole") {
            queueMicrotask(() => handleSubmit());
            return 0;
          }
          if (mode === "per_question") {
            if (currentIndex < quiz.questions.length - 1) {
              queueMicrotask(() => {
                setCurrentIndex((idx) => idx + 1);
              });
              return quiz.timerConfig.secondsPerQuestion;
            }
            queueMicrotask(() => handleSubmit());
            return 0;
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [quiz, timeLeft, currentIndex, handleSubmit]);

  const selectOption = useCallback(
    (optionText) => {
      setAnswers((prev) => ({
        ...prev,
        [currentIndex]: optionText,
      }));
    },
    [currentIndex]
  );

  // Keyboard shortcuts 1-4
  useEffect(() => {
    if (!quiz) return;
    const currentQ = quiz.questions[currentIndex];
    if (!currentQ) return;

    function onKeyDown(e) {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") {
        return;
      }
      const num = Number(e.key);
      if (num >= 1 && num <= 4) {
        const opt = currentQ.options[num - 1];
        if (opt) {
          selectOption(opt);
        }
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [quiz, currentIndex, selectOption]);

  function handleNext() {
    if (!quiz) return;
    if (currentIndex < quiz.questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      if (quiz.timerConfig?.mode === "per_question") {
        setTimeLeft(quiz.timerConfig.secondsPerQuestion);
      }
    } else {
      handleSubmit();
    }
  }

  function handlePrev() {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
      if (quiz?.timerConfig?.mode === "per_question") {
        setTimeLeft(quiz.timerConfig.secondsPerQuestion);
      }
    }
  }

  if (!loaded) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
        <div className="h-4 bg-[#F2F2F2] w-1/3 mb-6 animate-pulse" />
        <div className="h-40 bg-[#F2F2F2] w-full animate-pulse" />
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-20 text-center">
        <h1 className="text-2xl font-bold text-[#000000]">No Active Quiz</h1>
        <p className="mt-3 text-sm text-[#6B6B6B]">
          Create a new quiz first to start answering questions.
        </p>
        <div className="mt-8">
          <Link
            href="/create"
            className="btn-primary px-6 py-3 text-xs uppercase tracking-wider"
          >
            Create New Quiz
          </Link>
        </div>
      </div>
    );
  }

  const totalQuestions = quiz.questions.length;
  const currentQuestion = quiz.questions[currentIndex];
  const selectedAnswer = answers[currentIndex];
  const progressPercent = ((currentIndex + 1) / totalQuestions) * 100;
  const isLast = currentIndex === totalQuestions - 1;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      {/* Header & Meta */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#6B6B6B]">
            {quiz.difficulty} · Question {currentIndex + 1} of {totalQuestions}
          </p>
          <h1 className="text-lg sm:text-xl font-bold text-[#000000] mt-1">
            {quiz.quiz_title}
          </h1>
        </div>

        {timeLeft !== null && (
          <div className="flex items-center gap-2 border border-[#000000] bg-[#F2F2F2] px-3.5 py-2 text-sm font-mono font-semibold text-[#000000] shadow-[3px_3px_0px_#000000]">
            <Clock className="w-4 h-4" />
            <span>{formatTime(timeLeft)}</span>
          </div>
        )}
      </div>

      {/* Progress Bar */}
      <div className="w-full h-2 bg-[#F2F2F2] border border-[#D9D9D9] mb-8 overflow-hidden">
        <motion.div
          className="h-full bg-[#000000]"
          initial={false}
          animate={{ width: `${progressPercent}%` }}
          transition={{ duration: 0.25, ease: "easeOut" }}
        />
      </div>

      {/* Question Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -10 }}
          transition={{ duration: 0.2 }}
          className="border border-[#D9D9D9] bg-[#FFFFFF] p-6 sm:p-8"
        >
          <h2 className="text-lg sm:text-xl font-semibold text-[#000000] leading-snug mb-6">
            {currentQuestion.question}
          </h2>

          <div className="space-y-3">
            {currentQuestion.options.map((option, idx) => {
              const isSelected = selectedAnswer === option;
              return (
                <motion.button
                  key={`${currentIndex}-${idx}`}
                  type="button"
                  onClick={() => selectOption(option)}
                  whileHover={{
                    scale: 1.015,
                    y: -3,
                    boxShadow: "4px 4px 0px #000000",
                  }}
                  whileTap={{
                    scale: 0.99,
                    y: 0,
                    boxShadow: "1px 1px 0px #000000",
                  }}
                  transition={TACTILE_SPRING}
                  className={`w-full text-left p-4 border transition-colors flex items-center justify-between gap-4 cursor-pointer ${
                    isSelected
                      ? "bg-[#000000] text-[#FFFFFF] border-[#000000] shadow-[4px_4px_0px_#6B6B6B]"
                      : "bg-[#F2F2F2] text-[#1A1A1A] border-[#D9D9D9] hover:border-[#000000] hover:bg-[#FFFFFF]"
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <span
                      className={`inline-flex items-center justify-center w-6 h-6 text-xs font-bold border shrink-0 mt-0.5 ${
                        isSelected
                          ? "bg-[#FFFFFF] text-[#000000] border-[#FFFFFF]"
                          : "bg-[#FFFFFF] text-[#000000] border-[#000000]"
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <span className="text-sm sm:text-base leading-relaxed">
                      {option}
                    </span>
                  </div>
                  {isSelected && <Check className="w-4 h-4 shrink-0" />}
                </motion.button>
              );
            })}
          </div>

          <p className="mt-5 text-xs text-[#6B6B6B]">
            Tip: Press keys{" "}
            <kbd className="px-1.5 py-0.5 border border-[#D9D9D9] text-[#000000]">
              1
            </kbd>
            –
            <kbd className="px-1.5 py-0.5 border border-[#D9D9D9] text-[#000000]">
              4
            </kbd>{" "}
            to select an answer.
          </p>
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <div className="mt-6 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={handlePrev}
          disabled={currentIndex === 0}
          className="btn-secondary px-5 py-3 text-xs uppercase tracking-wider"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Previous</span>
        </button>

        <button
          type="button"
          onClick={handleNext}
          className="btn-primary px-6 py-3 text-xs uppercase tracking-wider"
        >
          <span>{isLast ? "Submit Quiz" : "Next"}</span>
          {!isLast && <ChevronRight className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}
