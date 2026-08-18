<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# InterviewPrepAI

AI-powered interview prep platform. Candidates upload a resume and/or paste a job description; the app generates a tailored mock interview (coding questions in an in-browser editor, technical questions matched to their skills, behavioral questions, system design for senior+). Goal: production-quality product, monetized (not a side project/demo).

## Product loop

1. User uploads resume (PDF/text) or pastes a JD (or both)
2. Extract structured profile (skills, seniority, years, roles) from resume; structured summary (role, required skills, responsibilities) from JD
3. Generate a tailored question set: 2 coding, 3 technical, 2 behavioral, 1 system-design (senior+ only)
4. (Not yet built) Coding questions run in an in-browser code editor with actual execution — not just text
5. (Not yet built) LLM evaluates answers, gives feedback/score, can ask follow-ups
6. (Not yet built) Session report: strengths/gaps, study suggestions

## Architecture decisions and why

**LLM strategy — mixed model tiers, API-based (not self-hosted):**
- Self-hosting local LLMs (Ollama, GPU box) was considered for cost savings but rejected for now — at low/early volume, paying for GPU uptime 24/7 costs more than pay-per-token API calls. Only worth revisiting once there's consistent high volume; even then, try serverless open-weight (Together/Fireworks/Groq) before running own GPUs.
- Cheap model (`claude-haiku-4-5`) for resume/JD parsing — cost-sensitive, low-complexity extraction task. See `src/lib/anthropic.ts` (`MODEL_EXTRACT`).
- Stronger model (`claude-sonnet-5`) for question generation — quality here directly affects product value, worth the extra cost. See `src/lib/anthropic.ts` (`MODEL_GENERATE`).
- Both use `output_config.format` (JSON schema structured outputs) rather than prompting for JSON and hand-parsing — see `src/lib/extractProfile.ts` and `src/lib/generateQuestions.ts`.
- Cache aggressively where possible (same JD → same question templates, prompt caching for repeated system prompts) — not yet implemented, worth doing before scale.

**Code execution sandbox (not yet built):** Needs isolated, resource-limited, ephemeral containers for running untrusted candidate code safely. Don't build from scratch — use an existing OSS engine (Judge0, Piston) or a service (E2B, Modal sandboxes). This is the hardest infra piece, not the LLM piece.

**Resume/JD parsing:** `src/lib/parseResume.ts` uses `pdf-parse` v2's class-based API (`PDFParse`, not the old default-export function — the npm README for v1 is outdated for this repo's installed version). LLM only does semantic structuring; consider moving deterministic bits (emails, dates) to regex if extraction quality needs tightening.

## Revenue model options (discussed, not yet decided)

- Freemium: N free mock interviews/month, paid tier for unlimited + detailed feedback + coding interviews
- Per-JD "interview pack" one-time purchase tied to a specific job application
- B2B: white-label to bootcamps/universities/career services
- B2B2C: partner with recruiters/agencies for candidate pre-screening

## Current state (as of initial scaffold)

Built: resume/JD upload UI (`src/app/page.tsx`), parsing + question generation API route (`src/app/api/generate-questions/route.ts`), the extraction and generation lib modules above.

Not built yet: auth, payments, code editor + execution sandbox, answer evaluation/feedback, session persistence/database, behavioral question follow-ups.

Stack: Next.js (App Router) + TypeScript + Tailwind, `@anthropic-ai/sdk`, `pdf-parse`, `zod` (installed, not yet used — earmarked for request validation).

## Env

Copy `.env.local.example` to `.env.local` and set `ANTHROPIC_API_KEY`.
