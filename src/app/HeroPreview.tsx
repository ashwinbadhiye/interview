"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Pill } from "@/components/ui/Pill";

const STAGES = ["question", "answering", "grading", "result"] as const;
type Stage = (typeof STAGES)[number];

const STAGE_DURATIONS: Record<Stage, number> = {
  question: 1400,
  answering: 1600,
  grading: 1200,
  result: 2600,
};

/**
 * A live animated mock-up of the actual answer -> feedback loop, not a
 * decorative illustration — cycles through the real product states
 * (question shown -> typing -> grading -> score revealed) on a loop.
 */
export function HeroPreview() {
  const [stageIndex, setStageIndex] = useState(0);
  const stage = STAGES[stageIndex];

  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const timer = setTimeout(() => {
      setStageIndex((i) => (i + 1) % STAGES.length);
    }, STAGE_DURATIONS[stage]);
    return () => clearTimeout(timer);
  }, [stage]);

  return (
    <Card className="relative mx-auto w-full max-w-md overflow-hidden p-0 shadow-[0_1px_0_rgba(0,0,0,0.03)]">
      <div className="flex items-center gap-2 border-b border-line px-5 py-3">
        <Pill tone="neutral">Technical</Pill>
        <Pill tone="warning">medium</Pill>
        <span className="ml-auto font-mono text-[10px] text-muted">RAG & Vector Databases</span>
      </div>

      <div className="px-5 py-5">
        <p className="font-display text-lg leading-snug text-ink">
          What is Retrieval-Augmented Generation, and why use it instead of asking the model
          directly?
        </p>

        <div className="mt-4 min-h-[4.5rem] rounded-md border border-line bg-paper px-3 py-2.5 text-sm text-ink">
          {stage === "question" ? (
            <span className="text-muted">Write your answer...</span>
          ) : (
            <span>
              RAG retrieves relevant context from a knowledge base and feeds it to the model
              before it answers
              {stage === "answering" && (
                <span className="ml-0.5 inline-block h-4 w-[2px] animate-pulse bg-accent align-middle" />
              )}
              {stage !== "answering" && ", so the response is grounded in real data instead of guesswork."}
            </span>
          )}
        </div>

        <div
          className={`mt-4 flex items-center justify-between transition-opacity duration-300 ${
            stage === "question" || stage === "answering" ? "opacity-100" : "opacity-0"
          }`}
        >
          <span className="font-mono text-xs text-muted">
            {stage === "grading" || stage === "result" ? "" : "Ready to submit"}
          </span>
          <span
            className={`rounded-full bg-accent px-4 py-2 text-xs font-medium text-accent-ink transition-transform ${
              stage === "grading" ? "scale-95 opacity-70" : ""
            }`}
          >
            {stage === "grading" ? "Grading..." : "Submit answer"}
          </span>
        </div>

        <div
          className={`grid transition-all duration-500 ${
            stage === "result" ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
          }`}
        >
          <div className="overflow-hidden">
            <div className="mt-2 rounded-md border border-accent/25 bg-accent/[0.06] px-4 py-3">
              <div className="flex items-baseline gap-2">
                <span className="font-display text-3xl tabular-nums text-accent-warm">9</span>
                <span className="font-mono text-xs text-muted">/10</span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Strong, structured answer — correctly ties grounding to retrieval, could mention
                the embedding step explicitly.
              </p>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
