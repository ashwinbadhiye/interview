import Anthropic from "@anthropic-ai/sdk";

export const anthropic = new Anthropic();

// Cheap/fast model for structured extraction (resume/JD parsing).
export const MODEL_EXTRACT = "claude-haiku-4-5";

// Stronger model for question generation and answer evaluation,
// where quality directly affects product value.
export const MODEL_GENERATE = "claude-sonnet-5";
