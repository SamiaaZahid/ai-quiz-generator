"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Trash2, ArrowUpRight, Plus } from "lucide-react";
import {
  loadHistory,
  clearHistory,
  saveLatestResult,
} from "@/lib/storage";

const TACTILE_SPRING = { type: "spring", stiffness: 420, damping: 26 };

export default function HistoryPage() {
  const router = useRouter();
  const [history, setHistory] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setHistory(loadHistory());
      setLoaded(true);
    });
    return () => cancelAnimationFrame(id);
  }, []);

  function handleOpenAttempt(attempt) {
    saveLatestResult(attempt);
    router.push("/result");
  }

  function handleClear() {
    clearHistory();
    setHistory([]);
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#D9D9D9] pb-6">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#6B6B6B] mb-2">
              Local Archive
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold text-[#000000] tracking-tight">
              Quiz History
            </h1>
          </div>

          {history.length > 0 && (
            <button
              type="button"
              onClick={handleClear}
              className="btn-secondary px-4 py-2.5 text-xs uppercase tracking-wider"
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear History</span>
            </button>
          )}
        </div>

        {!loaded ? (
          <div className="mt-8 space-y-4">
            <div className="h-20 bg-[#F2F2F2] animate-pulse" />
            <div className="h-20 bg-[#F2F2F2] animate-pulse" />
          </div>
        ) : history.length === 0 ? (
          <motion.div
            whileHover={{
              scale: 1.01,
              y: -3,
              boxShadow: "4px 4px 0px #000000",
            }}
            transition={TACTILE_SPRING}
            className="mt-12 border border-[#D9D9D9] bg-[#F2F2F2] p-10 text-center"
          >
            <h2 className="text-lg font-semibold text-[#000000]">
              No past quizzes yet
            </h2>
            <p className="mt-2 text-sm text-[#6B6B6B]">
              Completed quizzes are automatically saved here in your browser.
            </p>
            <div className="mt-6">
              <Link
                href="/create"
                className="btn-primary px-6 py-3 text-xs uppercase tracking-wider"
              >
                <Plus className="w-4 h-4" />
                <span>Create Your First Quiz</span>
              </Link>
            </div>
          </motion.div>
        ) : (
          <div className="mt-8 space-y-4">
            {history.map((item) => (
              <motion.div
                key={item.id}
                whileHover={{
                  scale: 1.015,
                  y: -4,
                  boxShadow: "4px 4px 0px #000000",
                }}
                transition={TACTILE_SPRING}
                className="border border-[#D9D9D9] bg-[#FFFFFF] hover:border-[#000000] transition-colors p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5 text-xs uppercase tracking-wider text-[#6B6B6B] mb-1.5">
                    <span className="px-2 py-0.5 bg-[#F2F2F2] border border-[#D9D9D9] text-[#000000] font-semibold">
                      {item.difficulty}
                    </span>
                    <span>
                      {new Date(item.completed_at).toLocaleDateString()} ·{" "}
                      {new Date(item.completed_at).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                  <h2 className="text-lg font-semibold text-[#000000] truncate">
                    {item.quiz_title}
                  </h2>
                  <p className="text-sm text-[#1A1A1A] mt-1">
                    Score:{" "}
                    <span className="font-bold">
                      {item.correct_count}/{item.total_questions}
                    </span>{" "}
                    ({item.percentage}%)
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenAttempt(item)}
                  className="btn-primary px-4 py-2.5 text-xs uppercase tracking-wider shrink-0"
                >
                  <span>View Result</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
