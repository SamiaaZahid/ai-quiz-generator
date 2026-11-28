const ACTIVE_QUIZ_KEY = "ai_quiz_active";
const LATEST_RESULT_KEY = "ai_quiz_latest_result";
const HISTORY_KEY = "ai_quiz_history";

export function saveActiveQuiz(quizData) {
  if (typeof window === "undefined") return;
  localStorage.setItem(ACTIVE_QUIZ_KEY, JSON.stringify(quizData));
}

export function loadActiveQuiz() {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(ACTIVE_QUIZ_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveLatestResult(resultData) {
  if (typeof window === "undefined") return;
  localStorage.setItem(LATEST_RESULT_KEY, JSON.stringify(resultData));
}

export function loadLatestResult() {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(LATEST_RESULT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function loadHistory() {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function appendToHistory(attempt) {
  if (typeof window === "undefined") return;
  const current = loadHistory();
  const updated = [attempt, ...current].slice(0, 50);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
}

export function clearHistory() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(HISTORY_KEY);
}
