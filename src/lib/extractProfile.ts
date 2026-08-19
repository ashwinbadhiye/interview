import { anthropic, MODEL_EXTRACT } from "./anthropic";
import { MOCK_LLM, mockProfile, mockJobDescription } from "./mockLlm";
import type { CandidateProfile } from "./types";

const PROFILE_SCHEMA = {
  type: "object",
  properties: {
    name: { type: "string" },
    seniority: {
      type: "string",
      enum: ["intern", "junior", "mid", "senior", "staff+"],
    },
    skills: { type: "array", items: { type: "string" } },
    yearsOfExperience: { type: "number" },
    roles: { type: "array", items: { type: "string" } },
    summary: { type: "string" },
  },
  required: ["seniority", "skills", "yearsOfExperience", "roles", "summary"],
  additionalProperties: false,
} as const;

export async function extractProfileFromResume(resumeText: string): Promise<CandidateProfile> {
  if (MOCK_LLM) return mockProfile();

  const response = await anthropic.messages.create({
    model: MODEL_EXTRACT,
    max_tokens: 1024,
    system:
      "Extract a structured candidate profile from the resume text. " +
      "Infer seniority from years of experience and role titles. " +
      "List concrete technical skills only (languages, frameworks, tools) — not soft skills.",
    messages: [{ role: "user", content: resumeText }],
    output_config: {
      format: { type: "json_schema", schema: PROFILE_SCHEMA },
    },
  });

  const textBlock = response.content.find((b) => b.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("No structured output returned from model");
  }
  return JSON.parse(textBlock.text) as CandidateProfile;
}

const JD_SCHEMA = {
  type: "object",
  properties: {
    targetRole: { type: "string" },
    seniority: {
      type: "string",
      enum: ["intern", "junior", "mid", "senior", "staff+"],
    },
    requiredSkills: { type: "array", items: { type: "string" } },
    responsibilities: { type: "array", items: { type: "string" } },
  },
  required: ["targetRole", "seniority", "requiredSkills", "responsibilities"],
  additionalProperties: false,
} as const;

export interface JobDescriptionSummary {
  targetRole: string;
  seniority: CandidateProfile["seniority"];
  requiredSkills: string[];
  responsibilities: string[];
}

export async function extractJobDescription(jdText: string): Promise<JobDescriptionSummary> {
  if (MOCK_LLM) return mockJobDescription();

  const response = await anthropic.messages.create({
    model: MODEL_EXTRACT,
    max_tokens: 1024,
    system:
      "Extract a structured summary from this job description: target role title, " +
      "seniority level, required technical skills, and key responsibilities.",
    messages: [{ role: "user", content: jdText }],
    output_config: {
      format: { type: "json_schema", schema: JD_SCHEMA },
    },
  });

  const textBlock = response.content.find((b) => b.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("No structured output returned from model");
  }
  return JSON.parse(textBlock.text) as JobDescriptionSummary;
}
