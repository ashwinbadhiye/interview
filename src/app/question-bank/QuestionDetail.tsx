"use client";

import { useState, useTransition } from "react";
import { Pill } from "@/components/ui/Pill";
import type { Difficulty, QuestionType } from "@/lib/types";
import { toggleReviewed } from "./actions";

const DIFFICULTY_TONE: Record<Difficulty, "success" | "warning" | "danger"> = {
  easy: "success",
  medium: "warning",
  hard: "danger",
};

const TYPE_LABEL: Record<QuestionType, string> = {
  coding: "Coding",
  technical: "Technical",
  behavioral: "Behavioral",
  "system-design": "System design",
};

export interface DetailQuestion {
  id: string;
  topic: string;
  type: QuestionType;
  difficulty: Difficulty;
  prompt: string;
  modelAnswer: string;
  starterCode?: string | null;
}

export function QuestionDetail({
  question,
  initiallyReviewed,
  onReviewedChange,
}: {
  question: DetailQuestion;
  initiallyReviewed: boolean;
  onReviewedChange?: (reviewed: boolean) => void;
}) {
  // Parent renders this with key={question.id}, so a new question selection
  // remounts the component fresh — no reset effect needed.
  const [reviewed, setReviewed] = useState(initiallyReviewed);
  const [copied, setCopied] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleToggleReviewed() {
    const next = !reviewed;
    setReviewed(next);
    onReviewedChange?.(next);
    startTransition(() => toggleReviewed(question.id, next));
  }

  function handleCopy() {
    navigator.clipboard.writeText(`Q: ${question.prompt}\n\nA: ${question.modelAnswer}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="flex h-full flex-col">
      {/* Metadata header bar — tags live here, never inline with the question text */}
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-6 py-4">
        <Pill tone="neutral">{TYPE_LABEL[question.type]}</Pill>
        <Pill tone={DIFFICULTY_TONE[question.difficulty]}>{question.difficulty}</Pill>
        <span className="font-mono text-xs text-muted">{question.topic}</span>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="rounded-full border border-line px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-accent hover:text-accent"
          >
            {copied ? "Copied!" : "Copy"}
          </button>
          <button
            type="button"
            onClick={handleToggleReviewed}
            disabled={isPending}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
              reviewed
                ? "border-success bg-success-bg text-success"
                : "border-line text-muted hover:border-accent hover:text-accent"
            }`}
          >
            {reviewed ? "✓ Reviewed" : "Mark as reviewed"}
          </button>
        </div>
      </div>

      {/* Chat-style exchange: interviewer asks, model answer responds */}
      <div className="flex-1 overflow-y-auto px-6 py-6">
        <div className="flex flex-col gap-6">
          {/* Interviewer turn */}
          <div className="flex gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink font-mono text-xs font-semibold text-paper">
              Q
            </div>
            <div className="flex-1 rounded-2xl rounded-tl-sm border border-line bg-paper-raised px-5 py-4">
              <p className="font-mono text-[10px] font-medium uppercase tracking-wide text-muted">
                Interviewer
              </p>
              <p className="font-display mt-1.5 text-xl leading-snug text-ink">
                {question.prompt}
              </p>
              {question.starterCode && (
                <pre className="mt-4 overflow-x-auto rounded-md bg-ink p-3 font-mono text-xs text-paper">
                  <code>{question.starterCode}</code>
                </pre>
              )}
            </div>
          </div>

          {/* Model answer turn */}
          <div className="flex flex-row-reverse gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent font-mono text-xs font-semibold text-accent-ink">
              A
            </div>
            <div className="flex-1 rounded-2xl rounded-tr-sm border border-accent/25 bg-accent/[0.06] px-5 py-4">
              <p className="font-mono text-[10px] font-medium uppercase tracking-wide text-accent">
                Model answer
              </p>
              <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-ink">
                {question.modelAnswer}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
