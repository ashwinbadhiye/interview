"use client";

import type { Difficulty, QuestionType } from "@/lib/types";

const DIFFICULTY_DOT: Record<Difficulty, string> = {
  easy: "bg-success",
  medium: "bg-warning",
  hard: "bg-danger",
};

const TYPE_LABEL: Record<QuestionType, string> = {
  coding: "Coding",
  technical: "Technical",
  behavioral: "Behavioral",
  "system-design": "System design",
};

export function QuestionListItem({
  prompt,
  type,
  difficulty,
  reviewed,
  active,
  onClick,
}: {
  prompt: string;
  type: QuestionType;
  difficulty: Difficulty;
  reviewed: boolean;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-start gap-3 rounded-md border px-3 py-3 text-left transition-colors ${
        active
          ? "border-accent bg-accent/[0.06]"
          : "border-transparent hover:border-line hover:bg-paper-raised"
      }`}
    >
      <span
        className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${DIFFICULTY_DOT[difficulty]}`}
        aria-hidden
      />
      <span className="min-w-0 flex-1">
        <span
          className={`block truncate text-sm ${active ? "font-medium text-ink" : "text-ink/80"}`}
        >
          {prompt}
        </span>
        <span className="mt-0.5 block font-mono text-[10px] uppercase tracking-wide text-muted">
          {TYPE_LABEL[type]}
        </span>
      </span>
      {reviewed && <span className="mt-1 shrink-0 text-xs text-success">✓</span>}
    </button>
  );
}
