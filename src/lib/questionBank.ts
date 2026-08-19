import { createClient } from "@/lib/supabase/server";
import type { CandidateProfile, InterviewQuestion, QuestionType } from "@/lib/types";
import type { QuestionBankRow } from "@/lib/supabase/types";

function bankRowToQuestion(row: QuestionBankRow): InterviewQuestion {
  return {
    id: row.id,
    type: row.type,
    difficulty: row.difficulty,
    prompt: row.prompt,
    topic: row.topic,
    starterCode: row.starter_code ?? undefined,
    language: row.language ?? undefined,
  };
}

/**
 * Picks bank questions matching the candidate's skills for each requested
 * type/count, so generation can fill any remaining slots with fresh LLM
 * output. Matching is keyword-overlap between the candidate's skills and a
 * bank entry's skill_keywords (case-insensitive substring match either way,
 * since resumes phrase skills inconsistently — e.g. "RAG" vs "Retrieval-
 * Augmented Generation").
 */
export async function pickBankQuestions(
  profile: CandidateProfile,
  slots: { type: QuestionType; count: number }[],
): Promise<InterviewQuestion[]> {
  const supabase = await createClient();
  const { data: bank } = await supabase.from("question_bank").select("*").returns<QuestionBankRow[]>();
  if (!bank?.length) return [];

  const skills = profile.skills.map((s) => s.toLowerCase());
  const usedIds = new Set<string>();
  const picked: InterviewQuestion[] = [];

  for (const { type, count } of slots) {
    const candidates = bank
      .filter((row) => row.type === type && !usedIds.has(row.id))
      .filter((row) =>
        row.skill_keywords.some((keyword) =>
          skills.some((skill) => skill.includes(keyword.toLowerCase()) || keyword.toLowerCase().includes(skill)),
        ),
      );

    for (const row of candidates.slice(0, count)) {
      usedIds.add(row.id);
      picked.push(bankRowToQuestion(row));
    }
  }

  return picked;
}
