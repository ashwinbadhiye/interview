"use client";

import { useActionState } from "react";
import type { InterviewQuestion } from "@/lib/types";
import type { AnswerFeedback } from "@/lib/evaluateAnswer";
import { submitAnswer, type AnswerState } from "./actions";
import { Card } from "@/components/ui/Card";
import { Pill } from "@/components/ui/Pill";
import { Button } from "@/components/ui/Button";

const DIFFICULTY_TONE = {
  easy: "success",
  medium: "warning",
  hard: "danger",
} as const;

export function QuestionCard({
  sessionId,
  question,
  index,
  existingAnswer,
}: {
  sessionId: string;
  question: InterviewQuestion;
  index: number;
  existingAnswer?: { answerText: string; feedback: AnswerFeedback | null };
}) {
  const boundAction = submitAnswer.bind(null, sessionId, question.id);
  const [state, formAction, pending] = useActionState<AnswerState, FormData>(boundAction, {});

  const feedback = existingAnswer?.feedback;

  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-center gap-2">
        <Pill tone="neutral">{question.type}</Pill>
        <Pill tone={DIFFICULTY_TONE[question.difficulty]}>{question.difficulty}</Pill>
        <span className="text-xs text-muted">{question.topic}</span>
      </div>
      <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-ink">
        <span className="font-mono text-xs text-muted">Q{index + 1}.</span> {question.prompt}
      </p>
      {question.starterCode && (
        <pre className="mt-3 overflow-x-auto rounded-md bg-ink p-3 font-mono text-xs text-paper">
          <code>{question.starterCode}</code>
        </pre>
      )}

      {feedback ? (
        <div className="mt-4 rounded-md border border-line bg-paper p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">Your answer</p>
          <p className="mt-1.5 whitespace-pre-wrap text-sm text-ink">
            {existingAnswer!.answerText}
          </p>

          <div className="mt-4 flex items-baseline gap-2 border-t border-line pt-3">
            <span className="font-display text-2xl tabular-nums text-accent-warm">
              {feedback.score}
            </span>
            <span className="font-mono text-xs text-muted">/10</span>
          </div>
          <p className="mt-1 text-sm text-muted">{feedback.feedback}</p>

          {feedback.strengths.length > 0 && (
            <div className="mt-3">
              <p className="text-xs font-medium uppercase tracking-wide text-success">
                Strengths
              </p>
              <ul className="mt-1 list-disc space-y-0.5 pl-4 text-xs text-muted">
                {feedback.strengths.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          )}
          {feedback.gaps.length > 0 && (
            <div className="mt-3">
              <p className="text-xs font-medium uppercase tracking-wide text-warning">Gaps</p>
              <ul className="mt-1 list-disc space-y-0.5 pl-4 text-xs text-muted">
                {feedback.gaps.map((g) => (
                  <li key={g}>{g}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ) : (
        <form action={formAction} className="mt-4 flex flex-col gap-2">
          <textarea
            name="answerText"
            rows={5}
            maxLength={8000}
            placeholder="Write your answer..."
            className="block w-full rounded-md border border-line bg-paper-raised px-3 py-2.5 text-sm text-ink outline-none transition-colors focus:border-accent"
          />
          {state?.error && <p className="text-sm text-danger">{state.error}</p>}
          <Button type="submit" disabled={pending} className="self-start px-4 py-2 text-xs">
            {pending ? "Evaluating..." : "Submit answer"}
          </Button>
        </form>
      )}
    </Card>
  );
}
