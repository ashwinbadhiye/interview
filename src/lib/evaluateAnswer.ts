import { anthropic, MODEL_GENERATE } from "./anthropic";
import { MOCK_LLM, mockAnswerFeedback, mockSessionReport } from "./mockLlm";
import type { InterviewQuestion } from "./types";

const FEEDBACK_SCHEMA = {
  type: "object",
  properties: {
    score: { type: "number", description: "0-10 rating of the answer" },
    strengths: { type: "array", items: { type: "string" } },
    gaps: { type: "array", items: { type: "string" } },
    feedback: { type: "string", description: "2-4 sentence critique, direct and actionable" },
  },
  required: ["score", "strengths", "gaps", "feedback"],
  additionalProperties: false,
} as const;

export interface AnswerFeedback {
  score: number;
  strengths: string[];
  gaps: string[];
  feedback: string;
}

export async function evaluateAnswer(
  question: InterviewQuestion,
  answerText: string,
): Promise<AnswerFeedback> {
  if (MOCK_LLM) return mockAnswerFeedback();

  const response = await anthropic.messages.create({
    model: MODEL_GENERATE,
    max_tokens: 1024,
    system:
      "You are an expert technical interviewer grading a candidate's answer. " +
      "Be direct and specific — cite what the answer got right and what it missed. " +
      "Score on a 0-10 scale calibrated to the question's stated difficulty.",
    messages: [
      {
        role: "user",
        content:
          `Question (${question.type}, ${question.difficulty}, topic: ${question.topic}):\n${question.prompt}\n\n` +
          `Candidate's answer:\n${answerText}`,
      },
    ],
    output_config: {
      format: { type: "json_schema", schema: FEEDBACK_SCHEMA },
    },
  });

  const textBlock = response.content.find((b) => b.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("No structured output returned from model");
  }
  return JSON.parse(textBlock.text) as AnswerFeedback;
}

const REPORT_SCHEMA = {
  type: "object",
  properties: {
    overallScore: { type: "number", description: "0-10 average, weighted by difficulty" },
    strengths: { type: "array", items: { type: "string" } },
    gaps: { type: "array", items: { type: "string" } },
    studySuggestions: { type: "array", items: { type: "string" } },
    summary: { type: "string" },
  },
  required: ["overallScore", "strengths", "gaps", "studySuggestions", "summary"],
  additionalProperties: false,
} as const;

export interface SessionReport {
  overallScore: number;
  strengths: string[];
  gaps: string[];
  studySuggestions: string[];
  summary: string;
}

export async function generateSessionReport(
  results: { question: InterviewQuestion; answerText: string; feedback: AnswerFeedback }[],
): Promise<SessionReport> {
  if (MOCK_LLM) return mockSessionReport();

  const context = results
    .map(
      (r, i) =>
        `Q${i + 1} (${r.question.type}/${r.question.topic}, score ${r.feedback.score}/10):\n` +
        `${r.question.prompt}\nAnswer: ${r.answerText}\nFeedback: ${r.feedback.feedback}`,
    )
    .join("\n\n");

  const response = await anthropic.messages.create({
    model: MODEL_GENERATE,
    max_tokens: 1536,
    system:
      "You are an expert technical interview coach. Summarize the candidate's overall performance " +
      "across this mock interview: cross-cutting strengths, cross-cutting gaps, and concrete study " +
      "suggestions (specific topics/resources, not generic advice).",
    messages: [{ role: "user", content: context }],
    output_config: {
      format: { type: "json_schema", schema: REPORT_SCHEMA },
    },
  });

  const textBlock = response.content.find((b) => b.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("No structured output returned from model");
  }
  return JSON.parse(textBlock.text) as SessionReport;
}
