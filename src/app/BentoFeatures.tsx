import { Card } from "@/components/ui/Card";
import { Pill } from "@/components/ui/Pill";

export function BentoFeatures() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {/* Tailored generation — wide cell */}
      <Card className="p-6 sm:col-span-2">
        <p className="font-mono text-xs uppercase tracking-wide text-accent-warm">Generation</p>
        <h3 className="font-display mt-2 text-2xl text-ink">
          Every question set is built for you, not recycled.
        </h3>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
          Your resume and target role decide the mix — coding, technical, behavioral, and system
          design for senior roles — calibrated to your actual seniority.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          {["2 Coding", "3 Technical", "2 Behavioral", "1 System design"].map((label) => (
            <span
              key={label}
              className="rounded-full border border-line bg-paper px-3 py-1 font-mono text-[11px] text-muted"
            >
              {label}
            </span>
          ))}
        </div>
      </Card>

      {/* Question bank — tall cell */}
      <Card className="row-span-2 overflow-hidden p-6">
        <p className="font-mono text-xs uppercase tracking-wide text-accent-warm">Question bank</p>
        <h3 className="font-display mt-2 text-2xl text-ink">
          Curated questions, ready before generation even runs.
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          A growing library of human-written questions and model answers across real engineering
          topics — generation fills only what the bank doesn&apos;t already cover.
        </p>
        <div className="mt-5 flex flex-col gap-2">
          {[
            { topic: "RAG & Vector Databases", diff: "medium" as const },
            { topic: "System Design Fundamentals", diff: "hard" as const },
            { topic: "React / Next.js", diff: "easy" as const },
          ].map((row) => (
            <div
              key={row.topic}
              className="flex items-center justify-between rounded-md border border-line bg-paper px-3 py-2"
            >
              <span className="text-xs text-ink">{row.topic}</span>
              <Pill
                tone={row.diff === "hard" ? "danger" : row.diff === "medium" ? "warning" : "success"}
              >
                {row.diff}
              </Pill>
            </div>
          ))}
        </div>
      </Card>

      {/* AI feedback */}
      <Card className="p-6">
        <p className="font-mono text-xs uppercase tracking-wide text-accent-warm">Feedback</p>
        <h3 className="font-display mt-2 text-xl text-ink">Graded the moment you answer.</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Score, strengths, and gaps land immediately — no waiting for a report to know how you
          did on a question.
        </p>
        <div className="mt-5 flex items-baseline gap-2">
          <span className="font-display text-4xl tabular-nums text-accent-warm">8</span>
          <span className="font-mono text-xs text-muted">/10</span>
        </div>
      </Card>

      {/* Session report */}
      <Card className="p-6">
        <p className="font-mono text-xs uppercase tracking-wide text-accent-warm">Report</p>
        <h3 className="font-display mt-2 text-xl text-ink">A cross-cutting read, at the end.</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Once every question is answered, get the pattern across all of them — what&apos;s
          strong, what&apos;s shaky, and what to study next.
        </p>
      </Card>
    </div>
  );
}
