"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  FileText,
  SlidersHorizontal,
  CheckSquare,
  Check,
  X,
  RotateCcw,
} from "lucide-react";

const TACTILE_SPRING = { type: "spring", stiffness: 420, damping: 26 };

const STEPS = [
  {
    number: "01",
    title: "Provide Material",
    description:
      "Enter any topic, paste study notes, or upload a PDF, TXT, or Markdown document up to 12,000 characters.",
    icon: FileText,
  },
  {
    number: "02",
    title: "Configure Parameters",
    description:
      "Choose 5 to 20 questions, set difficulty (Easy, Medium, Hard), and optionally enable a whole-quiz or per-question timer.",
    icon: SlidersHorizontal,
  },
  {
    number: "03",
    title: "Test & Review",
    description:
      "Answer one question at a time with keyboard shortcuts (1–4), then review your score, explanations, and saved history.",
    icon: CheckSquare,
  },
];

const STATS = [
  { label: "5–20 MCQs", detail: "Configurable length" },
  { label: "JSON Validated", detail: "Auto-retry schema check" },
  { label: "PDF & Notes Support", detail: "PDF, TXT, MD & text" },
  { label: "Instant Explanations", detail: "Per-question rationale" },
];

const SAMPLE_QUESTION = {
  topic: "Computer Science · Sample Preview",
  question:
    "Which data structure operates strictly on a Last-In, First-Out (LIFO) principle?",
  options: ["Queue", "Stack", "Binary Heap", "Hash Table"],
  correct_answer: "Stack",
  explanation:
    "A Stack pushes and pops elements from the same end (the top), making the most recently added item the first to be removed.",
};

export default function HomePage() {
  const [selectedSample, setSelectedSample] = useState(null);

  const isCorrect = selectedSample === SAMPLE_QUESTION.correct_answer;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
      {/* 2-Column Split Hero Section with Architectural Grid-Dot Framing */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="bg-grid-dots border border-[#D9D9D9] p-6 sm:p-10 lg:p-12"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-center">
          {/* Left Column: Headline, Subtitle, Dual CTAs */}
          <div className="lg:col-span-7">
            <p className="inline-block px-2.5 py-1 bg-[#FFFFFF] border border-[#D9D9D9] text-[11px] uppercase tracking-[0.2em] text-[#6B6B6B] mb-5">
              Swiss-Editorial Assessment Tool · Gemini 2.5 Flash
            </p>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-[#000000] leading-[1.08]">
              Turn any topic or document into a focused quiz.
            </h1>
            <p className="mt-5 text-base text-[#1A1A1A] max-w-xl leading-relaxed bg-[#FFFFFF]/90">
              AI Quiz Generator distills your lecture notes, PDFs, or study
              topics into structured multiple-choice assessments with instant
              explanations and distraction-free monochrome clarity.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/create"
                className="btn-primary px-7 py-3.5 text-xs uppercase tracking-wider"
              >
                <span>Start Quiz</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/about"
                className="btn-secondary px-6 py-3.5 text-xs uppercase tracking-wider"
              >
                How It Works
              </Link>
            </div>
          </div>

          {/* Right Column: Interactive Live Sample Quiz Card */}
          <div className="lg:col-span-5">
            <motion.div
              whileHover={{ y: -3, boxShadow: "4px 4px 0px #000000" }}
              transition={TACTILE_SPRING}
              className="bg-[#F2F2F2] border border-[#D9D9D9] p-5 sm:p-6"
            >
              <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-[#D9D9D9]">
                <span className="text-[11px] font-semibold uppercase tracking-widest text-[#6B6B6B]">
                  {SAMPLE_QUESTION.topic}
                </span>
                {selectedSample && (
                  <button
                    type="button"
                    onClick={() => setSelectedSample(null)}
                    className="inline-flex items-center gap-1 text-[11px] uppercase tracking-wider text-[#000000] hover:underline cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset</span>
                  </button>
                )}
              </div>

              <h2 className="text-sm sm:text-base font-semibold text-[#000000] leading-snug mb-4">
                {SAMPLE_QUESTION.question}
              </h2>

              <div className="space-y-2">
                {SAMPLE_QUESTION.options.map((opt, idx) => {
                  const isPicked = selectedSample === opt;
                  const isRightOption = opt === SAMPLE_QUESTION.correct_answer;

                  return (
                    <motion.button
                      key={opt}
                      type="button"
                      onClick={() => setSelectedSample(opt)}
                      whileHover={{
                        scale: 1.02,
                        y: -2,
                        boxShadow: "3px 3px 0px #000000",
                      }}
                      whileTap={{ scale: 0.98, y: 0 }}
                      transition={TACTILE_SPRING}
                      className={`w-full text-left px-3.5 py-2.5 border text-xs sm:text-sm flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                        isPicked
                          ? "bg-[#000000] text-[#FFFFFF] border-[#000000]"
                          : "bg-[#FFFFFF] text-[#1A1A1A] border-[#D9D9D9] hover:border-[#000000]"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span
                          className={`inline-flex items-center justify-center w-5 h-5 text-[11px] font-bold border shrink-0 ${
                            isPicked
                              ? "bg-[#FFFFFF] text-[#000000] border-[#FFFFFF]"
                              : "bg-[#F2F2F2] text-[#000000] border-[#000000]"
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <span className="font-medium">{opt}</span>
                      </span>

                      {selectedSample && isPicked && (
                        isRightOption ? (
                          <Check className="w-4 h-4 shrink-0" />
                        ) : (
                          <X className="w-4 h-4 shrink-0" />
                        )
                      )}
                    </motion.button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait">
                {selectedSample ? (
                  <motion.div
                    key={selectedSample}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.18 }}
                    className="mt-4 pt-3 border-t border-[#D9D9D9] text-xs leading-relaxed text-[#1A1A1A]"
                  >
                    <p className="font-semibold text-[#000000] mb-1 flex items-center gap-1.5">
                      {isCorrect ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Correct — Stack</span>
                        </>
                      ) : (
                        <>
                          <X className="w-3.5 h-3.5" />
                          <span>
                            Incorrect — Answer is {SAMPLE_QUESTION.correct_answer}
                          </span>
                        </>
                      )}
                    </p>
                    <p className="text-[#6B6B6B]">{SAMPLE_QUESTION.explanation}</p>
                  </motion.div>
                ) : (
                  <p className="mt-4 pt-3 border-t border-[#D9D9D9] text-[11px] text-[#6B6B6B]">
                    Click an option above to preview instant monochrome feedback.
                  </p>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* Compact Stats Strip */}
      <section className="mt-6 grid grid-cols-2 lg:grid-cols-4 border border-[#D9D9D9] bg-[#FFFFFF] divide-y sm:divide-y-0 sm:divide-x divide-[#D9D9D9]">
        {STATS.map((stat) => (
          <motion.div
            key={stat.label}
            whileHover={{ y: -2, backgroundColor: "#F2F2F2" }}
            transition={TACTILE_SPRING}
            className="p-4 sm:p-5 transition-colors"
          >
            <p className="text-sm font-bold text-[#000000]">{stat.label}</p>
            <p className="text-xs text-[#6B6B6B] mt-0.5">{stat.detail}</p>
          </motion.div>
        ))}
      </section>

      {/* 3-Step Visual Breakdown */}
      <section className="pt-14 sm:pt-20">
        <div className="flex items-baseline justify-between mb-8 pb-3 border-b border-[#D9D9D9]">
          <h2 className="text-xl sm:text-2xl font-bold text-[#000000] tracking-tight">
            How It Works
          </h2>
          <span className="text-xs uppercase tracking-widest text-[#6B6B6B]">
            3 Simple Steps
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.08 * index }}
                whileHover={{
                  scale: 1.02,
                  y: -4,
                  boxShadow: "4px 4px 0px #000000",
                }}
                className="group bg-[#F2F2F2] border border-[#D9D9D9] hover:border-[#000000] p-6 flex flex-col justify-between transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="text-xs font-bold tracking-widest text-[#6B6B6B] group-hover:text-[#000000] transition-colors">
                      STEP {step.number}
                    </span>
                    <span className="w-9 h-9 border border-[#000000] bg-[#FFFFFF] group-hover:bg-[#000000] group-hover:text-[#FFFFFF] flex items-center justify-center text-[#000000] transition-colors">
                      <Icon className="w-4 h-4" />
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-[#000000] mb-2">
                    {step.title}
                  </h3>
                  <p className="text-sm text-[#1A1A1A] leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
