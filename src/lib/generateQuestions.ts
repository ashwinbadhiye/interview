import { anthropic, MODEL_GENERATE } from "./anthropic";
import { MOCK_LLM, mockQuestionSet } from "./mockLlm";
import { pickBankQuestions } from "./questionBank";
import type { CandidateProfile, InterviewQuestion, QuestionSet, QuestionType } from "./types";
import type { JobDescriptionSummary } from "./extractProfile";

// Target composition: 15 questions total, always — 4 coding, 7 technical,
// 4 behavioral for non-senior profiles; 4 coding, 6 technical, 3 behavioral,
// 2 system-design once system-design enters the mix at senior+. Scaled up
// from an earlier 8-question set now that the question bank has enough
// breadth (121 questions across 13 topics) to cover a longer interview
// without relying entirely on fresh generation.
function questionSlots(profile: CandidateProfile): { type: QuestionType; count: number }[] {
  const isSeniorPlus = profile.seniority === "senior" || profile.seniority === "staff+";
  return isSeniorPlus
    ? [
        { type: "coding", count: 4 },
        { type: "technical", count: 6 },
        { type: "behavioral", count: 3 },
        { type: "system-design", count: 2 },
      ]
    : [
        { type: "coding", count: 4 },
        { type: "technical", count: 7 },
        { type: "behavioral", count: 4 },
        { type: "system-design", count: 0 },
      ];
}

const QUESTIONS_SCHEMA = {
  type: "object",
  properties: {
    questions: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: { type: "string" },
          type: {
            type: "string",
            enum: ["coding", "technical", "behavioral", "system-design"],
          },
          difficulty: { type: "string", enum: ["easy", "medium", "hard"] },
          prompt: { type: "string" },
          topic: { type: "string" },
          followUpHint: { type: "string" },
          starterCode: { type: "string" },
          language: { type: "string" },
        },
        required: ["id", "type", "difficulty", "prompt", "topic"],
        additionalProperties: false,
      },
    },
  },
  required: ["questions"],
  additionalProperties: false,
} as const;

export async function generateQuestionSet(
  profile: CandidateProfile,
  jd?: JobDescriptionSummary,
): Promise<QuestionSet> {
  const slots = questionSlots(profile);
  const bankQuestions = await pickBankQuestions(profile, slots);

  // Reduce each slot's count by however many the bank already filled for
  // that type, so generation only produces what's left uncovered.
  const bankCountByType = new Map<QuestionType, number>();
  for (const q of bankQuestions) {
    bankCountByType.set(q.type, (bankCountByType.get(q.type) ?? 0) + 1);
  }
  const remainingSlots = slots
    .map((slot) => ({ type: slot.type, count: slot.count - (bankCountByType.get(slot.type) ?? 0) }))
    .filter((slot) => slot.count > 0);

  if (MOCK_LLM) return mockQuestionSet(profile, jd, remainingSlots, bankQuestions);

  if (remainingSlots.length === 0) {
    return { profile, targetRole: jd?.targetRole, questions: bankQuestions };
  }

  const compositionLine = remainingSlots.map((s) => `${s.count} ${s.type}`).join(", ");
  const bankTopicsLine = bankQuestions.length
    ? `\n\nThese topics are already covered by curated questions — do not repeat them: ${bankQuestions.map((q) => q.topic).join(", ")}.`
    : "";

  const context =
    (jd
      ? `Candidate profile:\n${JSON.stringify(profile, null, 2)}\n\nTarget job description:\n${JSON.stringify(jd, null, 2)}\n\nTailor questions to the gap and overlap between the candidate's background and this specific job's requirements.`
      : `Candidate profile:\n${JSON.stringify(profile, null, 2)}\n\nNo specific job description was given — tailor questions to the candidate's own skills and seniority level.`) +
    bankTopicsLine;

  const response = await anthropic.messages.create({
    model: MODEL_GENERATE,
    max_tokens: 4096,
    thinking: { type: "adaptive" },
    output_config: { effort: "medium", format: { type: "json_schema", schema: QUESTIONS_SCHEMA } },
    system:
      "You are an expert technical interviewer. Generate a realistic mock interview question set: " +
      `${compositionLine} — coding questions need clear problem statements suitable for a code editor ` +
      "plus starterCode in a mainstream language matching the candidate's primary skill; technical " +
      "questions specific to the candidate's stated skills/experience; behavioral questions grounded " +
      "in their background; system-design questions appropriate to their seniority. Calibrate " +
      "difficulty to seniority. Each question needs a unique id (e.g. q1, q2).",
    messages: [{ role: "user", content: context }],
  });

  const textBlock = response.content.find((b) => b.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("No structured output returned from model");
  }
  const parsed = JSON.parse(textBlock.text) as { questions: InterviewQuestion[] };

  return {
    profile,
    targetRole: jd?.targetRole,
    questions: [...bankQuestions, ...parsed.questions],
  };
}
