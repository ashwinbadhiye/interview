import { anthropic, MODEL_GENERATE } from "./anthropic";
import type { CandidateProfile, InterviewQuestion, QuestionSet } from "./types";
import type { JobDescriptionSummary } from "./extractProfile";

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
  const context = jd
    ? `Candidate profile:\n${JSON.stringify(profile, null, 2)}\n\nTarget job description:\n${JSON.stringify(jd, null, 2)}\n\nTailor questions to the gap and overlap between the candidate's background and this specific job's requirements.`
    : `Candidate profile:\n${JSON.stringify(profile, null, 2)}\n\nNo specific job description was given — tailor questions to the candidate's own skills and seniority level.`;

  const response = await anthropic.messages.create({
    model: MODEL_GENERATE,
    max_tokens: 4096,
    thinking: { type: "adaptive" },
    output_config: { effort: "medium", format: { type: "json_schema", schema: QUESTIONS_SCHEMA } },
    system:
      "You are an expert technical interviewer. Generate a realistic mock interview question set: " +
      "2 coding questions (with clear problem statements suitable for a code editor, and starterCode " +
      "in a mainstream language matching the candidate's primary skill), 3 technical questions " +
      "specific to the candidate's stated skills/experience, 2 behavioral questions grounded in their " +
      "background, and 1 system-design question appropriate to their seniority (omit system-design for " +
      "junior/intern level). Calibrate difficulty to seniority. Each question needs a unique id (e.g. q1, q2).",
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
    questions: parsed.questions,
  };
}
