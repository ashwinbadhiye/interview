import { redirect } from "next/navigation";
import { verifySession } from "@/lib/dal";
import { createClient } from "@/lib/supabase/server";
import { NewSessionForm } from "./NewSessionForm";

export default async function NewSessionPage() {
  const { userId, email } = await verifySession();

  // Only one interview can be in progress at a time — send the user back to
  // it instead of showing a form that would just get rejected on submit.
  const supabase = await createClient();
  const { data: existingInProgress } = await supabase
    .from("interview_sessions")
    .select("id")
    .eq("user_id", userId)
    .eq("status", "in_progress")
    .limit(1)
    .maybeSingle();

  if (existingInProgress) {
    redirect(`/sessions/${existingInProgress.id}`);
  }

  return <NewSessionForm email={email} />;
}
