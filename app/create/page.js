"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Upload,
  FileText,
  X,
  AlertCircle,
  Loader2,
  Clock,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { saveActiveQuiz } from "@/lib/storage";

const MAX_CHARS = 12000;
const TACTILE_SPRING = { type: "spring", stiffness: 420, damping: 26 };

const TOPIC_CHIPS = [
  "Data Structures",
  "World History",
  "JavaScript ES6",
  "Human Anatomy",
  "Operating Systems",
  "Macroeconomics",
];

const DIFFICULTIES = [
  { value: "easy", label: "Easy" },
  { value: "medium", label: "Medium" },
  { value: "hard", label: "Hard" },
];

const TIMER_MODES = [
  { value: "off", label: "Off" },
  { value: "whole", label: "Whole Quiz" },
  { value: "per_question", label: "Per Question" },
];

export default function CreateQuizPage() {
  const router = useRouter();
  const fileInputRef = useRef(null);

  const [content, setContent] = useState("");
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const [numQuestions, setNumQuestions] = useState(10);
  const [difficulty, setDifficulty] = useState("medium");

  const [timerMode, setTimerMode] = useState("off");
  const [wholeMinutes, setWholeMinutes] = useState(5);
  const [perQuestionSeconds, setPerQuestionSeconds] = useState(30);

  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState("");

  function handleFileSelect(selected) {
    if (!selected) return;
    const name = selected.name.toLowerCase();
    const valid =
      name.endsWith(".pdf") || name.endsWith(".txt") || name.endsWith(".md");
    if (!valid) {
      setError(
        "Unsupported file type. Please upload a .pdf, .txt, or .md file."
      );
      return;
    }
    setError("");
    setFile(selected);
  }

  function handleDrop(e) {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer?.files?.[0];
    if (dropped) {
      handleFileSelect(dropped);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!content.trim() && !file) {
      setError(
        "Please enter a topic or study text, or upload a PDF/TXT/MD document."
      );
      return;
    }

    setIsGenerating(true);

    try {
      const formData = new FormData();
      formData.append("content", content.trim());
      formData.append("numQuestions", String(numQuestions));
      formData.append("difficulty", difficulty);
      if (file) {
        formData.append("file", file);
      }

      const res = await fetch("/api/generate-quiz", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Failed to generate quiz. Please try again.");
        setIsGenerating(false);
        return;
      }

      const timerConfig =
        timerMode === "whole"
          ? {
              mode: "whole",
              totalSeconds: Math.max(1, Number(wholeMinutes) || 5) * 60,
            }
          : timerMode === "per_question"
          ? {
              mode: "per_question",
              secondsPerQuestion: Math.max(
                10,
                Number(perQuestionSeconds) || 30
              ),
            }
          : { mode: "off" };

      saveActiveQuiz({
        id: `quiz_${Date.now()}`,
        quiz_title: data.quiz_title,
        difficulty: data.difficulty,
        questions: data.questions,
        truncated: Boolean(data.truncated),
        timerConfig,
        createdAt: new Date().toISOString(),
      });

      router.push("/quiz");
    } catch {
      setError(
        "Network error while contacting the server. Please check your connection and try again."
      );
      setIsGenerating(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <p className="text-xs uppercase tracking-[0.2em] text-[#6B6B6B] mb-2">
          Step 1 — Configure Assessment
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#000000] tracking-tight">
          Create a New Quiz
        </h1>
        <p className="mt-2 text-sm text-[#6B6B6B]">
          Enter a topic, paste study notes, or upload a document. Maximum
          12,000 characters processed per quiz.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-6 border border-[#000000] bg-[#F2F2F2] p-4 flex items-start gap-3 text-sm text-[#000000]"
          >
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {isGenerating ? (
          <div className="mt-8 border border-[#000000] bg-[#F2F2F2] p-8 sm:p-12 text-center shadow-[4px_4px_0px_#000000]">
            <Loader2 className="w-8 h-8 animate-spin mx-auto text-[#000000] mb-4" />
            <h2 className="text-lg font-semibold text-[#000000]">
              Generating {numQuestions} {difficulty} questions…
            </h2>
            <p className="mt-2 text-sm text-[#6B6B6B]">
              Analyzing your material and validating answer choices. This
              usually takes 5–12 seconds.
            </p>
            <div className="mt-8 space-y-3 max-w-md mx-auto">
              <div className="h-3 bg-[#D9D9D9] animate-pulse w-full" />
              <div className="h-3 bg-[#D9D9D9] animate-pulse w-5/6 mx-auto" />
              <div className="h-3 bg-[#D9D9D9] animate-pulse w-2/3 mx-auto" />
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 space-y-8">
            {/* Quick-Select Topic Chips */}
            <div>
              <div className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#6B6B6B] mb-2.5">
                <Sparkles className="w-3.5 h-3.5 text-[#000000]" />
                <span>Quick-Select Topics</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {TOPIC_CHIPS.map((topic) => {
                  const isActive = content.trim() === topic;
                  return (
                    <motion.button
                      key={topic}
                      type="button"
                      onClick={() => setContent(topic)}
                      whileHover={{
                        scale: 1.03,
                        y: -2,
                        boxShadow: "3px 3px 0px #000000",
                      }}
                      whileTap={{ scale: 0.98, y: 0 }}
                      transition={TACTILE_SPRING}
                      className={`px-3 py-1.5 text-xs font-medium border cursor-pointer transition-colors ${
                        isActive
                          ? "bg-[#000000] text-[#FFFFFF] border-[#000000]"
                          : "bg-[#F2F2F2] text-[#1A1A1A] border-[#D9D9D9] hover:border-[#000000] hover:bg-[#FFFFFF]"
                      }`}
                    >
                      {topic}
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Topic / Study Text */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="quiz-content"
                  className="text-sm font-semibold text-[#000000]"
                >
                  Topic or Study Material
                </label>
                <span className="text-xs text-[#6B6B6B]">
                  {content.length.toLocaleString()} /{" "}
                  {MAX_CHARS.toLocaleString()} chars
                </span>
              </div>
              <textarea
                id="quiz-content"
                rows={6}
                maxLength={MAX_CHARS}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="e.g., Operating Systems: CPU Scheduling, Deadlocks, and Virtual Memory — or paste your lecture notes here..."
                className="w-full border border-[#D9D9D9] focus:border-[#000000] focus:outline-none bg-[#FFFFFF] p-4 text-sm text-[#1A1A1A] placeholder:text-[#6B6B6B] resize-y transition-colors"
              />
            </div>

            {/* Drag and Drop File Upload */}
            <div>
              <span className="block text-sm font-semibold text-[#000000] mb-2">
                Optional Document Upload (.PDF, .TXT, .MD)
              </span>

              {file ? (
                <motion.div
                  whileHover={{ y: -2, boxShadow: "4px 4px 0px #000000" }}
                  transition={TACTILE_SPRING}
                  className="border border-[#000000] bg-[#F2F2F2] p-4 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <FileText className="w-5 h-5 text-[#000000] shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#000000] truncate">
                        {file.name}
                      </p>
                      <p className="text-xs text-[#6B6B6B]">
                        {(file.size / 1024).toFixed(1)} KB
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setFile(null);
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
                    className="p-1.5 border border-[#D9D9D9] bg-[#FFFFFF] hover:border-[#000000] text-[#000000] cursor-pointer"
                    aria-label="Remove uploaded file"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  whileHover={{
                    scale: 1.01,
                    y: -3,
                    boxShadow: "4px 4px 0px #000000",
                  }}
                  whileTap={{ scale: 0.99 }}
                  transition={TACTILE_SPRING}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  className={`border border-dashed p-8 text-center cursor-pointer transition-colors ${
                    isDragging
                      ? "border-[#000000] bg-[#F2F2F2]"
                      : "border-[#D9D9D9] bg-[#FFFFFF] hover:border-[#000000] hover:bg-[#F2F2F2]/50"
                  }`}
                >
                  <Upload className="w-6 h-6 mx-auto text-[#000000] mb-3" />
                  <p className="text-sm font-medium text-[#000000]">
                    Drag &amp; drop a file here, or click to browse
                  </p>
                  <p className="mt-1 text-xs text-[#6B6B6B]">
                    Supports PDF, TXT, and MD files
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.txt,.md,application/pdf,text/plain,text/markdown"
                    onChange={(e) => handleFileSelect(e.target.files?.[0])}
                    className="hidden"
                  />
                </motion.div>
              )}
            </div>

            {/* Number of Questions & Difficulty */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-[#D9D9D9]">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label
                    htmlFor="num-questions"
                    className="text-sm font-semibold text-[#000000]"
                  >
                    Number of Questions
                  </label>
                  <span className="text-sm font-bold text-[#000000] px-2.5 py-0.5 bg-[#F2F2F2] border border-[#000000]">
                    {numQuestions}
                  </span>
                </div>
                <input
                  id="num-questions"
                  type="range"
                  min={5}
                  max={20}
                  step={1}
                  value={numQuestions}
                  onChange={(e) => setNumQuestions(Number(e.target.value))}
                  className="w-full accent-[#000000] cursor-pointer"
                />
                <div className="flex justify-between text-xs text-[#6B6B6B] mt-1">
                  <span>5</span>
                  <span>10</span>
                  <span>15</span>
                  <span>20</span>
                </div>
              </div>

              <div>
                <span className="block text-sm font-semibold text-[#000000] mb-3">
                  Difficulty Level
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {DIFFICULTIES.map((item) => {
                    const active = difficulty === item.value;
                    return (
                      <motion.button
                        key={item.value}
                        type="button"
                        onClick={() => setDifficulty(item.value)}
                        whileHover={{
                          scale: 1.03,
                          y: -2,
                          boxShadow: "3px 3px 0px #000000",
                        }}
                        whileTap={{ scale: 0.97, y: 0 }}
                        transition={TACTILE_SPRING}
                        className={`py-2.5 text-xs uppercase tracking-wider font-medium border transition-colors cursor-pointer ${
                          active
                            ? "bg-[#000000] text-[#FFFFFF] border-[#000000]"
                            : "bg-[#FFFFFF] text-[#1A1A1A] border-[#D9D9D9] hover:border-[#000000]"
                        }`}
                      >
                        {item.label}
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Timer Configuration */}
            <div className="pt-4 border-t border-[#D9D9D9]">
              <div className="flex items-center gap-2 mb-3">
                <Clock className="w-4 h-4 text-[#000000]" />
                <span className="text-sm font-semibold text-[#000000]">
                  Timer Configuration (Optional)
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {TIMER_MODES.map((mode) => {
                  const active = timerMode === mode.value;
                  return (
                    <motion.button
                      key={mode.value}
                      type="button"
                      onClick={() => setTimerMode(mode.value)}
                      whileHover={{
                        scale: 1.03,
                        y: -2,
                        boxShadow: "3px 3px 0px #000000",
                      }}
                      whileTap={{ scale: 0.97, y: 0 }}
                      transition={TACTILE_SPRING}
                      className={`py-2.5 text-xs uppercase tracking-wider font-medium border transition-colors cursor-pointer ${
                        active
                          ? "bg-[#000000] text-[#FFFFFF] border-[#000000]"
                          : "bg-[#FFFFFF] text-[#1A1A1A] border-[#D9D9D9] hover:border-[#000000]"
                      }`}
                    >
                      {mode.label}
                    </motion.button>
                  );
                })}
              </div>

              {timerMode === "whole" && (
                <div className="mt-4 bg-[#F2F2F2] border border-[#D9D9D9] p-4 flex items-center justify-between gap-4">
                  <label
                    htmlFor="whole-minutes"
                    className="text-sm text-[#1A1A1A]"
                  >
                    Total quiz duration (minutes):
                  </label>
                  <input
                    id="whole-minutes"
                    type="number"
                    min={1}
                    max={120}
                    value={wholeMinutes}
                    onChange={(e) => setWholeMinutes(Number(e.target.value))}
                    className="w-24 border border-[#000000] bg-[#FFFFFF] px-3 py-1.5 text-sm text-[#000000] text-center focus:outline-none"
                  />
                </div>
              )}

              {timerMode === "per_question" && (
                <div className="mt-4 bg-[#F2F2F2] border border-[#D9D9D9] p-4 flex items-center justify-between gap-4">
                  <label
                    htmlFor="per-question-seconds"
                    className="text-sm text-[#1A1A1A]"
                  >
                    Seconds per question:
                  </label>
                  <input
                    id="per-question-seconds"
                    type="number"
                    min={10}
                    max={300}
                    value={perQuestionSeconds}
                    onChange={(e) =>
                      setPerQuestionSeconds(Number(e.target.value))
                    }
                    className="w-24 border border-[#000000] bg-[#FFFFFF] px-3 py-1.5 text-sm text-[#000000] text-center focus:outline-none"
                  />
                </div>
              )}
            </div>

            {/* Submit */}
            <div className="pt-4">
              <button
                type="submit"
                className="btn-primary w-full py-4 text-sm uppercase tracking-wider"
              >
                <span>Generate Quiz</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}
      </motion.div>
    </div>
  );
}
