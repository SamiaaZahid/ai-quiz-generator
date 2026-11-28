import { NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";
import { createRequire } from "module";

export const runtime = "nodejs";

const MAX_INPUT_CHARS = 12000;
const MIN_QUESTIONS = 5;
const MAX_QUESTIONS = 20;
const MAX_RETRIES = 2;
const ALLOWED_DIFFICULTIES = new Set(["easy", "medium", "hard"]);

const require = createRequire(import.meta.url);

const QUIZ_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    quiz_title: {
      type: Type.STRING,
      description: "A concise, descriptive title for the generated quiz.",
    },
    questions: {
      type: Type.ARRAY,
      description: "List of multiple-choice questions.",
      items: {
        type: Type.OBJECT,
        properties: {
          question: {
            type: Type.STRING,
            description: "The question prompt.",
          },
          options: {
            type: Type.ARRAY,
            description: "Exactly 4 distinct answer choices.",
            items: { type: Type.STRING },
          },
          correct_answer: {
            type: Type.STRING,
            description: "The exact string matching one of the 4 options.",
          },
          explanation: {
            type: Type.STRING,
            description: "A brief explanation of why the correct answer is right.",
          },
        },
        required: ["question", "options", "correct_answer", "explanation"],
      },
    },
  },
  required: ["quiz_title", "questions"],
};

async function extractTextFromFile(file) {
  const fileName = (file.name || "").toLowerCase();
  const mimeType = (file.type || "").toLowerCase();

  const isPdf = mimeType === "application/pdf" || fileName.endsWith(".pdf");
  const isText =
    mimeType.startsWith("text/") ||
    fileName.endsWith(".txt") ||
    fileName.endsWith(".md");

  if (!isPdf && !isText) {
    throw new Error(
      "Unsupported file format. Please upload a PDF (.pdf), plain text (.txt), or Markdown (.md) file."
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (buffer.length === 0) {
    throw new Error("The uploaded file is empty.");
  }

  if (isPdf) {
    try {
      const pdfParse = require("pdf-parse/lib/pdf-parse.js");
      const parsed = await pdfParse(buffer);
      return (parsed?.text || "").trim();
    } catch {
      throw new Error(
        "Failed to parse the PDF file. Please ensure it is a valid, non-encrypted PDF with selectable text."
      );
    }
  }

  return new TextDecoder("utf-8", { fatal: false }).decode(buffer).trim();
}

function validateQuizPayload(payload, expectedCount) {
  if (!payload || typeof payload !== "object") {
    return { valid: false, reason: "Response is not a JSON object." };
  }

  if (typeof payload.quiz_title !== "string" || !payload.quiz_title.trim()) {
    return { valid: false, reason: "Missing or empty quiz_title." };
  }

  if (!Array.isArray(payload.questions) || payload.questions.length === 0) {
    return { valid: false, reason: "Questions array is missing or empty." };
  }

  if (payload.questions.length !== expectedCount) {
    return {
      valid: false,
      reason: `Expected ${expectedCount} questions, received ${payload.questions.length}.`,
    };
  }

  for (let i = 0; i < payload.questions.length; i += 1) {
    const q = payload.questions[i];
    if (!q || typeof q !== "object") {
      return { valid: false, reason: `Question ${i + 1} is invalid.` };
    }
    if (typeof q.question !== "string" || !q.question.trim()) {
      return { valid: false, reason: `Question ${i + 1} text is empty.` };
    }
    if (!Array.isArray(q.options) || q.options.length !== 4) {
      return {
        valid: false,
        reason: `Question ${i + 1} must have exactly 4 options.`,
      };
    }
    const cleanOptions = q.options.map((opt) =>
      typeof opt === "string" ? opt.trim() : ""
    );
    if (cleanOptions.some((opt) => !opt)) {
      return {
        valid: false,
        reason: `Question ${i + 1} contains an empty option.`,
      };
    }
    const correct =
      typeof q.correct_answer === "string" ? q.correct_answer.trim() : "";
    if (!correct || !cleanOptions.includes(correct)) {
      return {
        valid: false,
        reason: `Question ${i + 1} correct_answer does not match any of the 4 options.`,
      };
    }
    if (typeof q.explanation !== "string" || !q.explanation.trim()) {
      return {
        valid: false,
        reason: `Question ${i + 1} explanation is empty.`,
      };
    }
  }

  return { valid: true };
}

function buildPrompt({ sourceText, numQuestions, difficulty, retryNote }) {
  return [
    `You are an expert educator and assessment designer.`,
    `Generate a ${difficulty}-difficulty multiple-choice quiz with exactly ${numQuestions} questions based on the following topic or study material.`,
    `Requirements:`,
    `1. Produce exactly ${numQuestions} questions.`,
    `2. Each question must have exactly 4 distinct options.`,
    `3. "correct_answer" must be the EXACT string of one of the 4 options.`,
    `4. Provide a clear, concise "explanation" for why the correct answer is right.`,
    `5. Do not include option prefixes like "A) " or "1. " inside the option strings.`,
    retryNote ? `Previous attempt failed validation (${retryNote}). Fix this strictly.` : "",
    ``,
    `--- SOURCE MATERIAL START ---`,
    sourceText,
    `--- SOURCE MATERIAL END ---`,
  ]
    .filter(Boolean)
    .join("\n");
}

function isRateLimitError(err) {
  const status = err?.status || err?.code;
  const message = String(err?.message || "").toLowerCase();
  return (
    status === 429 ||
    message.includes("429") ||
    message.includes("rate limit") ||
    message.includes("resource_exhausted") ||
    message.includes("quota")
  );
}

export async function POST(request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "your_api_key_here") {
      return NextResponse.json(
        {
          error:
            "GEMINI_API_KEY is not configured. Add a valid Google Gemini API key to .env.local and restart the server.",
        },
        { status: 500 }
      );
    }

    const formData = await request.formData();
    const rawContent = String(formData.get("content") || "").trim();
    const rawNumQuestions = Number(formData.get("numQuestions") || 10);
    const rawDifficulty = String(formData.get("difficulty") || "medium")
      .trim()
      .toLowerCase();
    const uploadedFile = formData.get("file");

    const numQuestions = Math.round(rawNumQuestions);
    if (
      Number.isNaN(numQuestions) ||
      numQuestions < MIN_QUESTIONS ||
      numQuestions > MAX_QUESTIONS
    ) {
      return NextResponse.json(
        {
          error: `Number of questions must be an integer between ${MIN_QUESTIONS} and ${MAX_QUESTIONS}.`,
        },
        { status: 400 }
      );
    }

    if (!ALLOWED_DIFFICULTIES.has(rawDifficulty)) {
      return NextResponse.json(
        { error: "Difficulty must be easy, medium, or hard." },
        { status: 400 }
      );
    }

    let extractedFileText = "";
    if (uploadedFile && typeof uploadedFile === "object" && uploadedFile.size > 0) {
      try {
        extractedFileText = await extractTextFromFile(uploadedFile);
      } catch (fileErr) {
        return NextResponse.json(
          { error: fileErr.message || "Invalid uploaded file." },
          { status: 400 }
        );
      }
    }

    const combinedParts = [rawContent, extractedFileText].filter(Boolean);
    const combinedText = combinedParts.join("\n\n").trim();

    if (!combinedText) {
      return NextResponse.json(
        {
          error:
            "Please provide a topic, paste study text, or upload a PDF/TXT/MD file with readable text.",
        },
        { status: 400 }
      );
    }

    const wasTruncated = combinedText.length > MAX_INPUT_CHARS;
    const boundedText = combinedText.slice(0, MAX_INPUT_CHARS);

    const ai = new GoogleGenAI({ apiKey, apiVersion: "v1beta" });

    let lastFailureReason = "";
    for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
      const prompt = buildPrompt({
        sourceText: boundedText,
        numQuestions,
        difficulty: rawDifficulty,
        retryNote: attempt > 0 ? lastFailureReason : "",
      });

      let response;
      try {
        response = await ai.models.generateContent({
          model: "gemini-2.5-flash",
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: QUIZ_RESPONSE_SCHEMA,
            temperature: 0.4,
          },
        });
      } catch (apiErr) {
        if (isRateLimitError(apiErr)) {
          return NextResponse.json(
            {
              error:
                "Gemini API free-tier rate limit reached (429). Please wait a minute and try again.",
            },
            { status: 429 }
          );
        }
        throw apiErr;
      }

      const rawText = response?.text;
      if (!rawText) {
        lastFailureReason = "Empty response from Gemini model.";
        continue;
      }

      let parsed;
      try {
        parsed = JSON.parse(rawText);
      } catch {
        lastFailureReason = "Model output was not valid JSON.";
        continue;
      }

      const validation = validateQuizPayload(parsed, numQuestions);
      if (validation.valid) {
        const normalizedQuestions = parsed.questions.map((q) => ({
          question: q.question.trim(),
          options: q.options.map((opt) => opt.trim()),
          correct_answer: q.correct_answer.trim(),
          explanation: q.explanation.trim(),
        }));

        return NextResponse.json({
          quiz_title: parsed.quiz_title.trim(),
          difficulty: rawDifficulty,
          num_questions: normalizedQuestions.length,
          truncated: wasTruncated,
          questions: normalizedQuestions,
        });
      }

      lastFailureReason = validation.reason;
    }

    return NextResponse.json(
      {
        error: `Failed to generate a valid quiz after multiple attempts (${lastFailureReason || "validation error"}). Please try again.`,
      },
      { status: 502 }
    );
  } catch (err) {
    console.error("Quiz generation error:", err);
    return NextResponse.json(
      {
        error:
          "An unexpected error occurred while generating the quiz. Please try again.",
      },
      { status: 500 }
    );
  }
}
