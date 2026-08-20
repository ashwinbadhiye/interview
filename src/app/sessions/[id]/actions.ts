"use server";

import { revalidatePath } from "next/cache";
import { verifySession } from "@/lib/dal";
import { evaluateAnswer, generateSessionReport, type AnswerFeedback } from "@/lib/evaluateAnswer";
import { createClient } from "@/lib/supabase/server";
import { questionRowToQuestion, type InterviewQuestionRow } from "@/lib/supabase/types";

export interface AnswerState {
  error?: string;
}

// A genuinely thorough written answer to an interview question is a few
// hundred to a couple thousand characters. This caps well above that while
// bounding worst-case LLM cost/latency per submission and closing off an
// unlimited-length injection surface — the only length limit before this
// was the browser's default (none).
const MAX_ANSWER_CHARS = 8_000;

export async function submitAnswer(
  sessionId: string,
  questionId: string,
  _state: AnswerState,
  formData: FormData,
): Promise<AnswerState> {
  const { userId } = await verifySession();
  const answerText = String(formData.get("answerText") ?? "").trim();

  if (!answerText) {
    return { error: "Please write an answer before submitting." };
  }
  if (answerText.length > MAX_ANSWER_CHARS) {
    return {
      error: `Your answer is too long (${answerText.length.toLocaleString()} characters, max ${MAX_ANSWER_CHARS.toLocaleString()}). Please shorten it.`,
    };
  }

  const supabase = await createClient();

  // Ownership check: only act on a question belonging to a session owned by this user.
  const { data: question, error: questionError } = await supabase
    .from("interview_questions")
    .select("*, interview_sessions!inner(user_id)")
    .eq("id", questionId)
    .eq("session_id", sessionId)
    .eq("interview_sessions.user_id", userId)
    .single<InterviewQuestionRow>();

  if (questionError || !question) {
    return { error: "Question not found." };
  }

  try {
    const feedback = await evaluateAnswer(questionRowToQuestion(question), answerText);

    const { error: upsertError } = await supabase
      .from("question_answers")
      .upsert(
        { question_id: questionId, answer_text: answerText, feedback },
        { onConflict: "question_id" },
      );

    if (upsertError) throw upsertError;
  } catch (err) {
    console.error("submitAnswer failed:", err);
    return { error: "Failed to evaluate your answer. Please try again." };
  }

  revalidatePath(`/sessions/${sessionId}`);
  return {};
}

export async function completeSession(sessionId: string) {
  const { userId } = await verifySession();
  const supabase = await createClient();

  const { data: questions } = await supabase
    .from("interview_questions")
    .select("*, question_answers(*)")
    .eq("session_id", sessionId)
    .order("position");

  const { data: session } = await supabase
    .from("interview_sessions")
    .select("id")
    .eq("id", sessionId)
    .eq("user_id", userId)
    .single();

  if (!session || !questions) return;

  type RowWithAnswer = InterviewQuestionRow & {
    question_answers: { answer_text: string; feedback: AnswerFeedback | null } | null;
  };

  const results = (questions as RowWithAnswer[])
    .filter((q): q is RowWithAnswer & {
      question_answers: { answer_text: string; feedback: AnswerFeedback };
    } => !!q.question_answers?.feedback)
    .map((q) => ({
      question: questionRowToQuestion(q),
      answerText: q.question_answers.answer_text,
      feedback: q.question_answers.feedback,
    }));

  if (results.length === 0) return;

  const report = await generateSessionReport(results);

  await supabase
    .from("interview_sessions")
    .update({ status: "completed", report })
    .eq("id", sessionId);

  revalidatePath(`/sessions/${sessionId}`);
}
