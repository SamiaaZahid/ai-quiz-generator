"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ArrowRight } from "lucide-react";

const TACTILE_SPRING = { type: "spring", stiffness: 420, damping: 26 };

const SPECS = [
  { label: "Question Range", value: "5 – 20 MCQs" },
  { label: "Supported Files", value: "PDF, TXT, MD" },
  { label: "Input Cap", value: "12,000 Chars" },
];

const FAQ_ITEMS = [
  {
    q: "What does AI Quiz Generator do?",
    a: "It uses Google Gemini (gemini-2.5-flash) to convert any topic, pasted study notes, or uploaded PDF/TXT/MD document into a structured multiple-choice quiz with 4 options per question, verified answer keys, and concise explanations.",
  },
  {
    q: "Which file formats are supported?",
    a: "You can upload PDF (.pdf), plain text (.txt), or Markdown (.md) files. PDFs must contain selectable text (scanned image-only PDFs without OCR cannot be parsed). You can also combine a file upload with additional topic instructions.",
  },
  {
    q: "How do keyboard shortcuts and timers work?",
    a: "During a quiz, press keys 1, 2, 3, or 4 to select an option quickly. If you enable a Whole Quiz Timer, the quiz auto-submits when time expires. If you enable a Per-Question Timer, the quiz automatically advances to the next question (or submits on the final question) when the countdown reaches zero.",
  },
  {
    q: "What are the free-tier tips & input limits?",
    a: "Input text is capped at 12,000 characters to stay safely within Gemini API free-tier token limits. If you receive a 429 rate-limit message, wait 30–60 seconds before generating another quiz. Your quiz history is stored locally in your browser via localStorage.",
  },
];

export default function AboutPage() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <p className="text-xs uppercase tracking-[0.2em] text-[#6B6B6B] mb-2">
          Documentation &amp; Guide
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#000000] tracking-tight">
          About &amp; Help
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#1A1A1A] leading-relaxed">
          AI Quiz Generator is built with a strict Swiss-editorial monochrome
          interface to keep your focus entirely on comprehension and recall.
        </p>

        {/* Quick Specs */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {SPECS.map((spec) => (
            <motion.div
              key={spec.label}
              whileHover={{
                scale: 1.02,
                y: -4,
                boxShadow: "4px 4px 0px #000000",
              }}
              transition={TACTILE_SPRING}
              className="bg-[#F2F2F2] border border-[#D9D9D9] hover:border-[#000000] p-5 transition-colors"
            >
              <p className="text-xs uppercase tracking-wider text-[#6B6B6B]">
                {spec.label}
              </p>
              <p className="mt-1 text-xl font-bold text-[#000000]">
                {spec.value}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Tactile Accordion Cards */}
        <div className="mt-10 space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <motion.div
                key={item.q}
                whileHover={{
                  scale: 1.01,
                  y: -2,
                  boxShadow: "4px 4px 0px #000000",
                }}
                transition={TACTILE_SPRING}
                className={`border transition-colors ${
                  isOpen
                    ? "border-[#000000] bg-[#F2F2F2]"
                    : "border-[#D9D9D9] bg-[#FFFFFF] hover:border-[#000000]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="text-base font-semibold text-[#000000]">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#000000] shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-5 text-sm text-[#1A1A1A] leading-relaxed border-t border-[#D9D9D9] pt-4">
                        {item.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-10">
          <Link
            href="/create"
            className="btn-primary px-6 py-3.5 text-sm uppercase tracking-wider"
          >
            <span>Create a Quiz Now</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
