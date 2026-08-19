import Link from "next/link";
import { verifySession } from "@/lib/dal";
import { createClient } from "@/lib/supabase/server";
import { TopNav } from "@/components/TopNav";
import { Card } from "@/components/ui/Card";
import { Pill } from "@/components/ui/Pill";
import { Button } from "@/components/ui/Button";
import type { InterviewSessionRow, InterviewQuestionRow } from "@/lib/supabase/types";
import type { QuestionType } from "@/lib/types";
import { ResumeCard } from "@/components/ResumeCard";

const TYPE_LABEL: Record<QuestionType, string> = {
  coding: "Coding",
  technical: "Technical",
  behavioral: "Behavioral",
  "system-design": "System design",
};

function questionBreakdown(questions: Pick<InterviewQuestionRow, "type">[]) {
  const counts: Record<QuestionType, number> = {
    coding: 0,
    technical: 0,
    behavioral: 0,
    "system-design": 0,
  };
  for (const q of questions) counts[q.type]++;
  return counts;
}

export default async function DashboardPage() {
  const { userId, email } = await verifySession();
  const supabase = await createClient();

  const { data: sessions } = await supabase
    .from("interview_sessions")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .returns<InterviewSessionRow[]>();

  const { data: questions } = await supabase
    .from("interview_questions")
    .select("id, session_id, type")
    .in("session_id", (sessions ?? []).map((s) => s.id))
    .returns<Pick<InterviewQuestionRow, "id" | "session_id" | "type">[]>();

  const questionsBySession = new Map<string, Pick<InterviewQuestionRow, "type">[]>();
  for (const q of questions ?? []) {
    const list = questionsBySession.get(q.session_id) ?? [];
    list.push(q);
    questionsBySession.set(q.session_id, list);
  }

  const mostRecentWithProfile = sessions?.[0];
  const inProgressSession = sessions?.find((s) => s.status === "in_progress");

  return (
    <div className="flex min-h-screen flex-col">
      <TopNav email={email} />

      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl tracking-tight text-ink sm:text-4xl">
              Your interviews
            </h1>
            <p className="mt-1 text-sm text-muted">
              {sessions?.length ? `${sessions.length} session${sessions.length === 1 ? "" : "s"}` : "No sessions yet"}
            </p>
          </div>
          <Link href={inProgressSession ? `/sessions/${inProgressSession.id}` : "/new"}>
            <Button>
              {inProgressSession ? "Continue interview" : "New mock interview"}
            </Button>
          </Link>
        </div>

        {/* Profile summary card */}
        <section className="mt-8">
          {mostRecentWithProfile ? (
            <ResumeCard profile={mostRecentWithProfile.candidate_profile} />
          ) : (
            <Card className="flex flex-col items-center gap-3 p-10 text-center">
              <p className="font-display text-xl text-ink">No profile yet</p>
              <p className="max-w-sm text-sm text-muted">
                Start your first mock interview and we&apos;ll build your candidate profile from
                your resume automatically.
              </p>
              <Link href="/new" className="mt-2">
                <Button>Start your first interview</Button>
              </Link>
            </Card>
          )}
        </section>

        {/* Session list */}
        <section className="mt-10">
          <h2 className="font-display text-xl text-ink">Sessions</h2>

          {!sessions?.length ? (
            <Card className="mt-4 p-10 text-center">
              <p className="text-sm text-muted">
                No interviews yet. Start one to get tailored questions.
              </p>
            </Card>
          ) : (
            <div className="mt-4 flex flex-col gap-3">
              {sessions.map((s) => {
                const breakdown = questionBreakdown(questionsBySession.get(s.id) ?? []);
                const total = Object.values(breakdown).reduce((a, b) => a + b, 0);

                return (
                  <Link key={s.id} href={`/sessions/${s.id}`}>
                    <Card className="p-5 transition-colors hover:border-accent">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="font-display text-lg text-ink">
                            {s.target_role ?? "General interview"}
                          </span>
                          <Pill tone={s.status === "completed" ? "success" : "neutral"}>
                            {s.status === "completed" ? "Completed" : "In progress"}
                          </Pill>
                        </div>

                        {s.status === "completed" && s.report && (
                          <div className="flex items-baseline gap-1.5">
                            <span className="font-display text-2xl tabular-nums text-accent-warm">
                              {s.report.overallScore}
                            </span>
                            <span className="font-mono text-xs text-muted">/10</span>
                          </div>
                        )}
                      </div>

                      <p className="mt-1 font-mono text-xs text-muted">
                        {new Date(s.created_at).toLocaleDateString(undefined, {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}{" "}
                        · {s.candidate_profile.seniority}
                      </p>

                      {total > 0 && (
                        <div className="mt-4 flex flex-wrap gap-4 border-t border-line pt-3">
                          {(Object.keys(TYPE_LABEL) as QuestionType[])
                            .filter((t) => breakdown[t] > 0)
                            .map((t) => (
                              <div key={t} className="flex items-baseline gap-1.5">
                                <span className="font-mono text-sm tabular-nums text-ink">
                                  {breakdown[t]}
                                </span>
                                <span className="text-xs text-muted">{TYPE_LABEL[t]}</span>
                              </div>
                            ))}
                        </div>
                      )}
                    </Card>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
