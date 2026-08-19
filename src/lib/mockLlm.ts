// Dev-only stand-in for real LLM calls, used when ANTHROPIC_API_KEY is unset
// or a placeholder — lets the full product flow (upload -> generate ->
// answer -> feedback -> report) be clicked through with zero API cost.
// Every call here mirrors the shape the real anthropic.messages.create call
// would return, just with canned content instead of model output.

export const MOCK_LLM = !process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY === "placeholder";

import type { CandidateProfile, InterviewQuestion, QuestionSet } from "./types";
import type { JobDescriptionSummary } from "./extractProfile";
import type { AnswerFeedback, SessionReport } from "./evaluateAnswer";

// This is a personal-portfolio deployment: in mock mode (no real
// ANTHROPIC_API_KEY set), every upload — regardless of the actual PDF
// content — returns the repo owner's real profile instead of extracting
// from the file. This is intentional, not a bug: the demo is meant to
// always show this specific person's data. The moment a real API key is
// set, real per-upload extraction resumes for every user (see MOCK_LLM
// above) — this hardcoding only ever applies to the mock-mode demo path.
// Keep in sync with the near-identical profile in scripts/seed-demo-user.ts.
export function mockProfile(): CandidateProfile {
  return {
    name: "Ashwin Badhiye",
    seniority: "mid",
    yearsOfExperience: 2,
    roles: ["AI & Software Engineer", "Full-Stack Developer"],
    skills: [
      "React",
      "Next.js",
      "React Native",
      "Node.js",
      "Python",
      "FastAPI",
      "PostgreSQL",
      "MySQL",
      "Prisma",
      "Tailwind CSS",
      "REST API design",
      "LLM integration",
      "Retrieval-Augmented Generation (RAG)",
      "Vector databases",
      "Multi-agent architecture",
      "Data structures & algorithms",
    ],
    summary:
      "[MOCK] Product-focused engineer who designs, builds, and ships full applications end to " +
      "end, with particular depth in integrating LLMs, RAG pipelines, and vector databases into " +
      "production full-stack products (React/Next.js front ends, Node.js/FastAPI back ends, " +
      "relational databases). Comfortable owning a feature from architecture through release.",
  };
}

export function mockJobDescription(): JobDescriptionSummary {
  return {
    targetRole: "Full-Stack / AI Product Engineer",
    seniority: "mid",
    requiredSkills: ["React", "Next.js", "Node.js", "FastAPI", "LLM integration", "RAG"],
    responsibilities: ["Own features end to end", "Build AI-native product experiences"],
  };
}

const CANNED_QUESTIONS: Record<InterviewQuestion["type"], Omit<InterviewQuestion, "id" | "type">[]> = {
  coding: [
    {
      difficulty: "medium",
      prompt:
        "[MOCK] Given a stream of log events with timestamps, implement a function that returns " +
        "the count of events in the last N minutes at query time. Optimize for frequent queries.",
      topic: "Sliding window",
      starterCode: "function countRecentEvents(events: number[], windowMinutes: number): number {\n  \n}",
      language: "typescript",
    },
    {
      difficulty: "medium",
      prompt: "[MOCK] Implement an LRU cache with O(1) get and put operations.",
      topic: "Data structures",
      starterCode: "class LRUCache {\n  constructor(capacity: number) {}\n  get(key: number): number { return -1; }\n  put(key: number, value: number): void {}\n}",
      language: "typescript",
    },
    {
      difficulty: "easy",
      prompt: "[MOCK] Write a function that flattens a nested array of arbitrary depth into a single flat array.",
      topic: "Recursion",
      starterCode: "function flatten(arr: unknown[]): unknown[] {\n  \n}",
      language: "typescript",
    },
    {
      difficulty: "hard",
      prompt: "[MOCK] Given a list of (start, end) meeting time intervals, merge all overlapping intervals and return the result sorted by start time.",
      topic: "Intervals",
      starterCode: "function mergeIntervals(intervals: [number, number][]): [number, number][] {\n  \n}",
      language: "typescript",
    },
    {
      difficulty: "medium",
      prompt: "[MOCK] Implement a debounce function: given a function and a delay in ms, return a wrapped version that only invokes the original after the delay has passed since the last call.",
      topic: "Higher-order functions",
      starterCode: "function debounce<T extends (...args: unknown[]) => void>(fn: T, delayMs: number): T {\n  \n}",
      language: "typescript",
    },
  ],
  technical: [
    {
      difficulty: "medium",
      prompt: "[MOCK] Explain how you'd design a consumer group to guarantee at-least-once processing without duplicating side effects downstream.",
      topic: "Messaging systems",
    },
    {
      difficulty: "medium",
      prompt: "[MOCK] Walk through how you'd debug a service whose p99 latency doubled after a deploy.",
      topic: "Performance debugging",
    },
    {
      difficulty: "easy",
      prompt: "[MOCK] What's the tradeoff between optimistic and pessimistic locking, and when would you choose each?",
      topic: "Concurrency",
    },
    {
      difficulty: "medium",
      prompt: "[MOCK] How would you design an API rate limiter, and what's the tradeoff between a fixed window and a sliding window algorithm?",
      topic: "API design",
    },
    {
      difficulty: "easy",
      prompt: "[MOCK] What's the difference between authentication and authorization, and where should each be enforced in a typical web app?",
      topic: "Security fundamentals",
    },
    {
      difficulty: "hard",
      prompt: "[MOCK] A background job occasionally processes the same message twice. Walk through how you'd make the job idempotent without a global lock.",
      topic: "Distributed systems",
    },
    {
      difficulty: "medium",
      prompt: "[MOCK] What's the difference between a process and a thread, and when would a Node.js service actually benefit from multiple processes?",
      topic: "Concurrency models",
    },
    {
      difficulty: "easy",
      prompt: "[MOCK] What is a database index, and what's the tradeoff of adding one to every column you query?",
      topic: "Database fundamentals",
    },
  ],
  behavioral: [
    {
      difficulty: "medium",
      prompt: "[MOCK] Tell me about a time you had to convince a skeptical team to adopt a technical change you believed in.",
      topic: "Influence without authority",
    },
    {
      difficulty: "medium",
      prompt: "[MOCK] Describe a project that failed. What did you learn?",
      topic: "Resilience",
    },
    {
      difficulty: "easy",
      prompt: "[MOCK] Tell me about a time you disagreed with a technical decision. How did you handle it?",
      topic: "Disagreement & alignment",
    },
    {
      difficulty: "medium",
      prompt: "[MOCK] Describe a time you had to learn a new technology quickly to ship something. How did you approach it?",
      topic: "Learning agility",
    },
    {
      difficulty: "medium",
      prompt: "[MOCK] Tell me about a time you had to make a decision with incomplete information. What did you do?",
      topic: "Judgment under uncertainty",
    },
    {
      difficulty: "hard",
      prompt: "[MOCK] Describe a time you had to give a teammate difficult feedback. How did you handle the conversation?",
      topic: "Giving feedback",
    },
  ],
  "system-design": [
    {
      difficulty: "hard",
      prompt: "[MOCK] Design a payments ledger service that must never double-charge a customer, even under retries and partial failures.",
      topic: "Payments infrastructure",
    },
    {
      difficulty: "medium",
      prompt: "[MOCK] Design a URL shortener service — walk through the data model, the redirect path, and how you'd scale it to handle high read traffic.",
      topic: "URL shortener",
    },
    {
      difficulty: "hard",
      prompt: "[MOCK] Design a notification system that can send a message to a user across email, push, and SMS, with retries and delivery tracking.",
      topic: "Notification systems",
    },
  ],
};

/**
 * Fills remaining question slots (after bank picks) with canned [MOCK] data,
 * mirroring how generateQuestionSet asks the LLM to fill only what the bank
 * didn't cover — so mock mode exercises the same bank-first composition
 * logic as the real path, just without an API call for the fill-in questions.
 * Picks a random subset each call (rather than always the first N) so
 * repeated generations don't show byte-identical questions every time.
 */
export function mockQuestionSet(
  profile: CandidateProfile,
  jd: JobDescriptionSummary | undefined,
  remainingSlots: { type: InterviewQuestion["type"]; count: number }[],
  bankQuestions: InterviewQuestion[] = [],
): QuestionSet {
  let n = 0;
  const filled: InterviewQuestion[] = remainingSlots.flatMap(({ type, count }) => {
    const pool = [...CANNED_QUESTIONS[type]];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, count).map((q) => ({ ...q, id: `mock-${type}-${n++}`, type }));
  });

  return {
    profile,
    targetRole: jd?.targetRole,
    questions: [...bankQuestions, ...filled],
  };
}

export function mockAnswerFeedback(): AnswerFeedback {
  const score = 6 + Math.floor(Math.random() * 4);
  return {
    score,
    strengths: [
      "[MOCK] Clear articulation of the core approach",
      "[MOCK] Correctly identified the key tradeoff",
    ],
    gaps: ["[MOCK] Didn't quantify complexity or scale", "[MOCK] Missed an edge case"],
    feedback:
      `[MOCK FEEDBACK] Solid answer overall (scored ${score}/10). This is placeholder feedback ` +
      "generated without calling the LLM — set a real ANTHROPIC_API_KEY to get actual grading.",
  };
}

export function mockSessionReport(): SessionReport {
  return {
    overallScore: 7,
    strengths: ["[MOCK] Strong system-level reasoning", "[MOCK] Communicates clearly"],
    gaps: ["[MOCK] Light on quantitative estimation", "[MOCK] Complexity analysis often reactive, not proactive"],
    studySuggestions: [
      "[MOCK] Practice back-of-envelope capacity estimation",
      "[MOCK] Review common data structure complexity tradeoffs",
    ],
    summary:
      "[MOCK REPORT] This is placeholder session-report content generated without calling the " +
      "LLM — set a real ANTHROPIC_API_KEY to get an actual performance summary.",
  };
}
