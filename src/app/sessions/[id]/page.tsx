import Link from "next/link";
import { notFound } from "next/navigation";
import { verifySession } from "@/lib/dal";
import { createClient } from "@/lib/supabase/server";
import { questionRowToQuestion, type InterviewQuestionRow } from "@/lib/supabase/types";
import type { AnswerFeedback } from "@/lib/evaluateAnswer";
import { TopNav } from "@/components/TopNav";
import { ResumeCard } from "@/components/ResumeCard";
import { Card } from "@/components/ui/Card";
import { Pill } from "@/components/ui/Pill";
import { QuestionCard } from "./QuestionCard";
import { CompleteButton } from "./CompleteButton";

type RowWithAnswer = InterviewQuestionRow & {
  question_answers: { answer_text: string; feedback: AnswerFeedback | null } | null;
};

export default async function SessionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { userId, email } = await verifySession();
  const supabase = await createClient();

  const { data: session } = await supabase
    .from("interview_sessions")
    .select("*")
    .eq("id", id)
    .eq("user_id", userId)
    .single();

  if (!session) notFound();

  const { data: questions } = await supabase
    .from("interview_questions")
    .select("*, question_answers(*)")
    .eq("session_id", id)
    .order("position")
    .returns<RowWithAnswer[]>();

  const allAnswered = !!questions?.length && questions.every((q) => !!q.question_answers);

  return (
    <div className="flex min-h-screen flex-col">
      <TopNav email={email} />

      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
        <Link href="/dashboard" className="text-sm text-muted transition-colors hover:text-ink">
          ← Back to dashboard
        </Link>

        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="font-display text-3xl tracking-tight text-ink sm:text-4xl">
            {session.target_role ?? "Mock interview"}
          </h1>
          <Pill tone={session.status === "completed" ? "success" : "neutral"}>
            {session.status === "completed" ? "Completed" : "In progress"}
          </Pill>
        </div>

        <div className="mt-5">
          <ResumeCard profile={session.candidate_profile} compact />
        </div>

        {session.status === "completed" && session.report && (
          <Card className="mt-6 border-accent/40 p-6">
            <div className="flex items-baseline gap-3">
              <h2 className="font-display text-xl text-ink">Session report</h2>
              <span className="font-display text-3xl tabular-nums text-accent-warm">
                {session.report.overallScore}
                <span className="ml-1 font-mono text-sm text-muted">/10</span>
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-ink">{session.report.summary}</p>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-success">
                  Strengths
                </p>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-muted">
                  {session.report.strengths.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-warning">Gaps</p>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-muted">
                  {session.report.gaps.map((g) => (
                    <li key={g}>{g}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="mt-5 border-t border-line pt-4">
              <p className="text-xs font-medium uppercase tracking-wide text-muted">
                Study suggestions
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-muted">
                {session.report.studySuggestions.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          </Card>
        )}

        <div className="mt-8 flex flex-col gap-5">
          {questions?.map((q, i) => (
            <QuestionCard
              key={q.id}
              sessionId={id}
              question={questionRowToQuestion(q)}
              index={i}
              existingAnswer={
                q.question_answers
                  ? {
                      answerText: q.question_answers.answer_text,
                      feedback: q.question_answers.feedback,
                    }
                  : undefined
              }
            />
          ))}
        </div>

        {allAnswered && session.status !== "completed" && (
          <div className="mt-8">
            <CompleteButton sessionId={id} />
          </div>
        )}
      </main>
    </div>
  );
}
