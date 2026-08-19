import { verifySession } from "@/lib/dal";
import { createClient } from "@/lib/supabase/server";
import { TopNav } from "@/components/TopNav";
import { Card } from "@/components/ui/Card";
import type { QuestionBankRow } from "@/lib/supabase/types";
import { QuestionBankBrowser } from "./QuestionBankBrowser";

export default async function QuestionBankPage() {
  // Auth is enforced server-side here, not just via proxy.ts — required for
  // every protected page per the project's DAL pattern (see AGENTS.md).
  const { userId, email } = await verifySession();
  const supabase = await createClient();

  const { data: bank } = await supabase
    .from("question_bank")
    .select("*")
    .order("topic")
    .order("difficulty")
    .returns<QuestionBankRow[]>();

  // question_bank_progress may not exist yet if migration 004 hasn't been
  // applied — fail soft to an empty reviewed set rather than erroring.
  const { data: progress } = await supabase
    .from("question_bank_progress")
    .select("question_id")
    .eq("user_id", userId);
  const reviewedIds = new Set((progress ?? []).map((p) => p.question_id));

  return (
    <div className="flex min-h-screen flex-col">
      <TopNav email={email} />

      <main id="top" className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h1 className="font-display text-3xl tracking-tight text-ink sm:text-4xl">
              Question bank
            </h1>
            <p className="mt-2 max-w-xl text-sm text-muted">
              Curated, human-written questions grouped by technology. Your interview draws from
              here first whenever your skills match a topic, before generating anything fresh.
            </p>
          </div>
        </div>

        {!bank?.length ? (
          <Card className="mt-8 p-10 text-center">
            <p className="text-sm text-muted">The question bank is empty right now.</p>
          </Card>
        ) : (
          <QuestionBankBrowser rows={bank} reviewedIds={reviewedIds} />
        )}
      </main>
    </div>
  );
}
