import { GoogleGenAI } from "@google/genai";

export const gemini = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Cheap/fast tier for structured extraction (resume/JD parsing) — highest
// free-tier request quota of the current model lineup (2.5 Flash-Lite:
// 15 RPM / 1,000 RPD as of writing).
export const MODEL_EXTRACT = "gemini-2.5-flash-lite";

// Stronger tier for question generation and answer evaluation, where
// quality directly affects product value (2.5 Flash: 10 RPM / 250 RPD).
export const MODEL_GENERATE = "gemini-2.5-flash";
