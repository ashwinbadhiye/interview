"use server";

import { redirect } from "next/navigation";
import { verifySession } from "@/lib/dal";
import { extractProfileFromResume, extractJobDescription } from "@/lib/extractProfile";
import { generateQuestionSet } from "@/lib/generateQuestions";
import { extractTextFromPdf } from "@/lib/parseResume";
import { createClient } from "@/lib/supabase/server";

export interface NewSessionState {
  error?: string;
}

export async function createInterviewSession(
  _state: NewSessionState,
  formData: FormData,
): Promise<NewSessionState> {
  const { userId } = await verifySession();

  // Only one interview can be in progress at a time — check before doing any
  // resume parsing/generation work so we don't waste an LLM call on a
  // request we're about to reject.
  const supabaseCheck = await createClient();
  const { data: existingInProgress } = await supabaseCheck
    .from("interview_sessions")
    .select("id")
    .eq("user_id", userId)
    .eq("status", "in_progress")
    .limit(1)
    .maybeSingle();

  if (existingInProgress) {
    redirect(`/sessions/${existingInProgress.id}`);
  }

  const resumeFile = formData.get("resume");
  const jdText = formData.get("jdText");

  // Real resumes are a few hundred KB at most (even PDFs with formatting) —
  // reject oversized uploads before spending any CPU/memory parsing them,
  // rather than only catching it downstream after the file is already
  // fully read into memory.
  const MAX_RESUME_BYTES = 5 * 1024 * 1024;
  if (resumeFile instanceof File && resumeFile.size > MAX_RESUME_BYTES) {
    return { error: "Resume file is too large (max 5MB)." };
  }
  if (typeof jdText === "string" && jdText.length > 20_000) {
    return { error: "Job description is too long (max 20,000 characters)." };
  }

  let resumeContent: string;
  if (resumeFile instanceof File && resumeFile.size > 0) {
    if (resumeFile.type === "application/pdf") {
      const buffer = Buffer.from(await resumeFile.arrayBuffer());
      resumeContent = await extractTextFromPdf(buffer);
    } else {
      resumeContent = await resumeFile.text();
    }
  } else {
    return { error: "Please upload a resume file (PDF or text)." };
  }

  let sessionId: string;
  try {
    const profile = await extractProfileFromResume(resumeContent);

    const jd =
      typeof jdText === "string" && jdText.trim()
        ? await extractJobDescription(jdText)
        : undefined;

    const questionSet = await generateQuestionSet(profile, jd);

    const supabase = await createClient();

    const { data: session, error: sessionError } = await supabase
      .from("interview_sessions")
      .insert({
        user_id: userId,
        target_role: questionSet.targetRole ?? null,
        candidate_profile: questionSet.profile,
      })
      .select("id")
      .single();

    if (sessionError || !session) {
      throw sessionError ?? new Error("Failed to create session");
    }

    const { error: questionsError } = await supabase.from("interview_questions").insert(
      questionSet.questions.map((q, i) => ({
        session_id: session.id,
        type: q.type,
        difficulty: q.difficulty,
        prompt: q.prompt,
        topic: q.topic,
        follow_up_hint: q.followUpHint ?? null,
        starter_code: q.starterCode ?? null,
        language: q.language ?? null,
        position: i,
      })),
    );

    if (questionsError) throw questionsError;

    sessionId = session.id;
  } catch (err) {
    console.error("createInterviewSession failed:", err);
    return { error: "Failed to generate your interview. Please try again." };
  }

  redirect(`/sessions/${sessionId}`);
}
