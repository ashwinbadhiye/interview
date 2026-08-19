"use client";

import { useMemo, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Pill } from "@/components/ui/Pill";
import type { QuestionBankRow } from "@/lib/supabase/types";
import type { Difficulty, QuestionType } from "@/lib/types";
import { QuestionDetail } from "./QuestionDetail";
import { QuestionListItem } from "./QuestionListItem";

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

export function QuestionBankBrowser({
  rows,
  reviewedIds: initialReviewedIds,
}: {
  rows: QuestionBankRow[];
  reviewedIds: Set<string>;
}) {
  const [query, setQuery] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState<Difficulty | "all">("all");
  const [typeFilter, setTypeFilter] = useState<QuestionType | "all">("all");
  const [activeTopic, setActiveTopic] = useState<string>(rows[0]?.topic ?? "");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reviewedIds, setReviewedIds] = useState(initialReviewedIds);

  function handleReviewedChange(questionId: string, reviewed: boolean) {
    setReviewedIds((prev) => {
      const next = new Set(prev);
      if (reviewed) next.add(questionId);
      else next.delete(questionId);
      return next;
    });
  }

  const byTopic = useMemo(() => {
    const map = new Map<string, QuestionBankRow[]>();
    for (const row of rows) {
      const list = map.get(row.topic) ?? [];
      list.push(row);
      map.set(row.topic, list);
    }
    return [...map.entries()];
  }, [rows]);

  const totalQuestions = rows.length;
  const totalReviewed = rows.filter((r) => reviewedIds.has(r.id)).length;
  const difficultyCounts = { easy: 0, medium: 0, hard: 0 } as Record<Difficulty, number>;
  const typeCounts: Record<QuestionType, number> = {
    coding: 0,
    technical: 0,
    behavioral: 0,
    "system-design": 0,
  };
  for (const row of rows) {
    difficultyCounts[row.difficulty]++;
    typeCounts[row.type]++;
  }

  const q = query.trim().toLowerCase();
  const isSearching = q !== "" || difficultyFilter !== "all" || typeFilter !== "all";

  const visibleRows = useMemo(() => {
    return rows.filter((row) => {
      if (!isSearching && row.topic !== activeTopic) return false;
      if (difficultyFilter !== "all" && row.difficulty !== difficultyFilter) return false;
      if (typeFilter !== "all" && row.type !== typeFilter) return false;
      if (q && !row.prompt.toLowerCase().includes(q) && !row.topic.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [rows, activeTopic, difficultyFilter, typeFilter, q, isSearching]);

  // Derive the effective selection rather than syncing it via an effect: if
  // the stored selectedId isn't in the current visible set (topic/filter
  // changed), fall back to the first visible row instead of stale state.
  const effectiveSelectedId = visibleRows.some((r) => r.id === selectedId)
    ? selectedId
    : (visibleRows[0]?.id ?? null);

  const selected = rows.find((r) => r.id === effectiveSelectedId) ?? null;

  return (
    <>
      <div className="mt-8 flex flex-wrap items-start justify-between gap-6">
        <dl className="flex gap-6 font-mono text-xs text-muted">
          <div>
            <dt className="uppercase tracking-wide">Topics</dt>
            <dd className="font-display mt-1 text-2xl tabular-nums text-ink">{byTopic.length}</dd>
          </div>
          <div>
            <dt className="uppercase tracking-wide">Questions</dt>
            <dd className="font-display mt-1 text-2xl tabular-nums text-ink">
              {totalQuestions}
            </dd>
          </div>
          <div>
            <dt className="uppercase tracking-wide">Reviewed</dt>
            <dd className="font-display mt-1 text-2xl tabular-nums text-accent">
              {totalReviewed}
              <span className="text-sm text-muted">/{totalQuestions}</span>
            </dd>
          </div>
        </dl>
      </div>

      <div className="mt-6 flex flex-col gap-3 border-y border-line py-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium uppercase tracking-wide text-muted">
            By difficulty
          </span>
          {(["easy", "medium", "hard"] as const).map((d) => (
            <Pill key={d} tone={DIFFICULTY_TONE[d]}>
              {d} · {difficultyCounts[d]}
            </Pill>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium uppercase tracking-wide text-muted">By type</span>
          {(Object.keys(TYPE_LABEL) as QuestionType[])
            .filter((t) => typeCounts[t] > 0)
            .map((t) => (
              <Pill key={t} tone="neutral">
                {TYPE_LABEL[t]} · {typeCounts[t]}
              </Pill>
            ))}
        </div>
      </div>

      {/* Topic tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {byTopic.map(([topic, topicRows]) => {
          const topicReviewed = topicRows.filter((r) => reviewedIds.has(r.id)).length;
          const isActive = !isSearching && activeTopic === topic;
          return (
            <button
              key={topic}
              type="button"
              onClick={() => {
                setActiveTopic(topic);
                setQuery("");
                setDifficultyFilter("all");
                setTypeFilter("all");
              }}
              className={`rounded-full border px-4 py-2 text-left text-xs font-medium transition-colors ${
                isActive
                  ? "border-accent bg-accent text-accent-ink"
                  : "border-line bg-paper-raised text-ink hover:border-accent"
              }`}
            >
              {topic}
              <span className={isActive ? "ml-1.5 opacity-75" : "ml-1.5 text-muted"}>
                {topicReviewed}/{topicRows.length}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search + filters */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search all topics..."
          className="w-full rounded-md border border-line bg-paper-raised px-3 py-2.5 text-sm text-ink outline-none transition-colors focus:border-accent sm:max-w-sm"
        />
        <div className="flex flex-wrap gap-2">
          <select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value as Difficulty | "all")}
            className="rounded-md border border-line bg-paper-raised px-3 py-2 text-xs font-medium text-ink outline-none transition-colors focus:border-accent"
          >
            <option value="all">All difficulties</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as QuestionType | "all")}
            className="rounded-md border border-line bg-paper-raised px-3 py-2 text-xs font-medium text-ink outline-none transition-colors focus:border-accent"
          >
            <option value="all">All types</option>
            {(Object.keys(TYPE_LABEL) as QuestionType[]).map((t) => (
              <option key={t} value={t}>
                {TYPE_LABEL[t]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Split view: list + detail */}
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-[340px_1fr]">
        <Card className="flex max-h-[70vh] flex-col overflow-hidden p-0 lg:max-h-[calc(100vh-22rem)]">
          <div className="border-b border-line px-4 py-3">
            <p className="font-mono text-xs uppercase tracking-wide text-muted">
              {isSearching ? `${visibleRows.length} result${visibleRows.length === 1 ? "" : "s"}` : activeTopic}
            </p>
          </div>
          <div className="flex-1 overflow-y-auto p-2">
            {visibleRows.length === 0 ? (
              <p className="p-4 text-center text-sm text-muted">No questions match.</p>
            ) : (
              <div className="flex flex-col gap-1">
                {visibleRows.map((row) => (
                  <QuestionListItem
                    key={row.id}
                    prompt={row.prompt}
                    type={row.type}
                    difficulty={row.difficulty}
                    reviewed={reviewedIds.has(row.id)}
                    active={row.id === effectiveSelectedId}
                    onClick={() => setSelectedId(row.id)}
                  />
                ))}
              </div>
            )}
          </div>
        </Card>

        <Card className="max-h-[70vh] overflow-hidden p-0 lg:max-h-[calc(100vh-22rem)]">
          {selected ? (
            <QuestionDetail
              key={selected.id}
              question={{
                id: selected.id,
                topic: selected.topic,
                type: selected.type,
                difficulty: selected.difficulty,
                prompt: selected.prompt,
                modelAnswer: selected.model_answer,
                starterCode: selected.starter_code,
              }}
              initiallyReviewed={reviewedIds.has(selected.id)}
              onReviewedChange={(reviewed) => handleReviewedChange(selected.id, reviewed)}
            />
          ) : (
            <div className="flex h-full items-center justify-center p-10">
              <p className="text-sm text-muted">Select a question to see the model answer.</p>
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
