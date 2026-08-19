"use server";

import { revalidatePath } from "next/cache";
import { verifySession } from "@/lib/dal";
import { createClient } from "@/lib/supabase/server";

export async function toggleReviewed(questionId: string, reviewed: boolean) {
  const { userId } = await verifySession();
  const supabase = await createClient();

  if (reviewed) {
    const { error } = await supabase
      .from("question_bank_progress")
      .upsert({ user_id: userId, question_id: questionId }, { onConflict: "user_id,question_id" });
    if (error) throw error;
  } else {
    const { error } = await supabase
      .from("question_bank_progress")
      .delete()
      .eq("user_id", userId)
      .eq("question_id", questionId);
    if (error) throw error;
  }

  revalidatePath("/question-bank");
}
