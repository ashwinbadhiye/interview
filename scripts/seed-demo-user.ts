import { config } from "dotenv";
config({ path: ".env.local" });

import { createClient } from "@supabase/supabase-js";
import type { CandidateProfile, InterviewQuestion } from "../src/lib/types";
import type { AnswerFeedback, SessionReport } from "../src/lib/evaluateAnswer";

// Seeds one demo auth user plus a single fully-completed mock interview
// session, so the app can be clicked through (dashboard, question-bank,
// session report) without running the real upload -> LLM pipeline first.
// Pattern-matched to scripts/seed-question-bank.ts: dotenv-loaded env,
// service_role admin client, fail loudly if config is missing.
//
// Candidate-profile facts below are real (name, skills, roles, years of
// experience) pulled from the repo owner's resume, same as any user's resume
// would populate `candidate_profile` after a real upload. Question/answer
// content is written fresh for this seed, generalized in the same spirit as
// supabase/seed-data/rag-vector-db.ts — no employer names, no client names,
// no comp/salary figures, no first-person project narrative. Portfolio-safe,
// generic technical content only.

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY must be set (.env.local)");
  }

  const supabase = createClient(url, key);

  const demoEmail = process.env.DEMO_USER_EMAIL ?? "demo@interviewprepai.dev";
  // No hardcoded fallback — this repo is public, so a predictable default
  // password here would let anyone log into whichever Supabase project a
  // reader points this script at.
  const demoPassword = process.env.DEMO_USER_PASSWORD;
  if (!demoPassword) {
    throw new Error("DEMO_USER_PASSWORD must be set (.env.local) — no default is provided.");
  }

  // Create (or reuse) the demo auth user. Admin API bypasses email
  // confirmation, which is fine for a local/demo account.
  const { data: created, error: createError } = await supabase.auth.admin.createUser({
    email: demoEmail,
    password: demoPassword,
    email_confirm: true,
  });

  let userId: string;
  if (createError) {
    // Most likely cause: script has been run before and the user already
    // exists. Look it up instead of failing the whole seed.
    const { data: list, error: listError } = await supabase.auth.admin.listUsers();
    if (listError) throw listError;
    const existing = list.users.find((u) => u.email === demoEmail);
    if (!existing) throw createError;
    userId = existing.id;
    console.log(`Demo user already exists (${demoEmail}), reusing it.`);
  } else {
    userId = created.user.id;
    console.log(`Created demo user (${demoEmail}).`);
  }

  const candidateProfile: CandidateProfile = {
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
      "Product-focused engineer who designs, builds, and ships full applications end to end, " +
      "with particular depth in integrating LLMs, RAG pipelines, and vector databases into " +
      "production full-stack products (React/Next.js front ends, Node.js/FastAPI back ends, " +
      "relational databases). Comfortable owning a feature from architecture through release.",
  };

  const questions: (Omit<InterviewQuestion, "id"> & {
    answerText: string;
    feedback: AnswerFeedback;
  })[] = [
    {
      type: "coding",
      difficulty: "medium",
      topic: "Caching & data structures",
      prompt:
        "Design and implement a simple in-memory cache with a time-to-live (TTL) per entry: " +
        "get(key), set(key, value, ttlSeconds), and expired entries should never be returned by get.",
      starterCode:
        "class TtlCache {\n  set(key: string, value: unknown, ttlSeconds: number): void {}\n  get(key: string): unknown | undefined { return undefined; }\n}",
      language: "typescript",
      answerText:
        "I'd store each entry as { value, expiresAt } in a Map. On set, compute expiresAt = " +
        "Date.now() + ttlSeconds * 1000. On get, look up the entry; if it's missing, return " +
        "undefined; if Date.now() > expiresAt, delete it and return undefined (lazy expiry) " +
        "rather than sweeping on a timer, since that keeps get O(1) and avoids background work " +
        "for a cache that might not even be hit again. If memory pressure mattered I'd add an " +
        "LRU eviction on top once the cache hits a max size.",
      feedback: {
        score: 8,
        strengths: [
          "Correct lazy-expiry approach with O(1) get/set",
          "Reasoned about the tradeoff vs. active sweeping instead of just picking one",
        ],
        gaps: [
          "Didn't mention thread-safety/concurrency considerations for concurrent writers",
          "Could have discussed eviction policy (LRU) in more concrete detail",
        ],
        feedback:
          "Solid, pragmatic design — lazy expiry is the right default here and the reasoning " +
          "for it was clear. Next time, briefly address what happens under concurrent access " +
          "and sketch the eviction policy rather than just naming it.",
      },
    },
    {
      type: "coding",
      difficulty: "medium",
      topic: "String/array manipulation",
      prompt:
        "Given a list of API request timestamps (in milliseconds), write a function that returns " +
        "how many requests occurred in the last N seconds relative to 'now', optimized for being " +
        "called frequently.",
      starterCode:
        "function countRecentRequests(timestampsMs: number[], windowSeconds: number, nowMs: number): number {\n  return 0;\n}",
      language: "typescript",
      answerText:
        "If timestamps arrive in order, I'd keep them in a sorted array/deque and binary search " +
        "for the cutoff (now - windowSeconds*1000), then return array length minus that index. " +
        "For frequent calls with a sliding window, a deque that evicts from the front as time " +
        "passes avoids re-scanning: push new timestamps to the back, pop from the front while " +
        "they're older than the cutoff, and the deque's length at any time is the answer.",
      feedback: {
        score: 7,
        strengths: [
          "Identified binary search as an improvement over linear scan",
          "Correctly proposed a sliding-window deque for the frequent-calls case",
        ],
        gaps: [
          "Didn't explicitly state complexity (O(log n) per query vs O(1) amortized for the deque)",
          "Assumed sorted input without checking — should ask or handle unsorted timestamps",
        ],
        feedback:
          "Good instinct moving from binary search to an amortized deque approach once 'called " +
          "frequently' was in the prompt. State Big-O explicitly and confirm input ordering " +
          "assumptions before coding — that's the kind of thing interviewers listen for.",
      },
    },
    {
      type: "technical",
      difficulty: "medium",
      topic: "RAG & vector databases",
      prompt:
        "Walk through how you'd design a Retrieval-Augmented Generation pipeline for answering " +
        "questions over a company's internal documents, including how you'd choose a vector " +
        "database and chunking strategy.",
      answerText:
        "Two phases: indexing (offline) and querying (online). Indexing: split documents into " +
        "chunks (roughly a few hundred tokens, overlapping ~10-20%, split on natural boundaries " +
        "like headings or paragraphs rather than blind character counts), embed each chunk with " +
        "a sentence-embedding model, and store vector + text + metadata (source, section) in a " +
        "vector database. Querying: embed the incoming question, retrieve the top-k nearest " +
        "chunks, optionally re-rank with a cross-encoder for a smaller, higher-quality set, then " +
        "feed those chunks to the LLM as context with instructions to answer only from what's " +
        "given. For vector DB choice: something embedded/lightweight (pgvector if already on " +
        "Postgres, or Chroma/FAISS) for smaller scale, moving to a managed service like Pinecone " +
        "or Weaviate once query volume and corpus size grow past what a single-process store " +
        "handles comfortably.",
      feedback: {
        score: 9,
        strengths: [
          "Clean separation of indexing vs. query-time phases",
          "Concrete, defensible chunking guidance instead of vague 'chunk it up'",
          "Named the right scaling lever (embedded store -> managed service) with a clear trigger",
        ],
        gaps: ["Didn't mention how you'd evaluate retrieval quality against a test set"],
        feedback:
          "Strong, structured answer — this is exactly the level of specificity interviewers " +
          "want on RAG questions. Add a sentence on evaluation (a labeled question set, checking " +
          "retrieval and generation separately) to make it airtight.",
      },
    },
    {
      type: "technical",
      difficulty: "medium",
      topic: "System reliability",
      prompt:
        "A production API's p99 latency has doubled since your last deploy. Walk through how " +
        "you'd debug it.",
      answerText:
        "First check whether it's actually the deploy: compare latency graphs before/after the " +
        "deploy timestamp, and check what changed in that diff. Then narrow down where the time " +
        "is going — application-level tracing/APM to see if it's a specific endpoint or all of " +
        "them, and within a slow endpoint, whether it's CPU-bound app code, a slow downstream " +
        "call (DB query, external API), or queueing/contention (e.g., connection pool " +
        "exhaustion). Check for an N+1 query introduced by the change, a new synchronous call " +
        "added to a hot path, or a cache that stopped being hit. If it's isolated to one " +
        "instance or region, that points to infra rather than code. I'd also check whether p50 " +
        "moved too, or just p99 — p99-only usually means a subset of requests hit a slow path " +
        "(cold cache, GC pause, retry storm) rather than every request being uniformly slower.",
      feedback: {
        score: 8,
        strengths: [
          "Methodical, ruled things in/out in a sensible order",
          "Good distinction between p50 vs p99-only regression as a diagnostic signal",
        ],
        gaps: ["Could mention rolling back as an immediate mitigation while investigating"],
        feedback:
          "Well-organized debugging approach with good instincts on isolating cause via tracing " +
          "and the p50/p99 distinction. Lead with 'roll back first, investigate second' when the " +
          "cause is a recent deploy — restoring service comes before root-causing it.",
      },
    },
    {
      type: "technical",
      difficulty: "easy",
      topic: "REST API design",
      prompt: "What makes a REST API well-designed, and how do you handle versioning?",
      answerText:
        "Resource-based URLs with the right HTTP verbs (GET/POST/PUT-PATCH/DELETE), consistent " +
        "and meaningful status codes, stateless requests, pagination on list endpoints, and a " +
        "consistent error response shape across the whole API. For versioning, I prefer a " +
        "version in the URL path (e.g. /v1/...) since it's the most visible and cache-friendly " +
        "option, and I only bump the version for breaking changes — additive changes (new " +
        "optional fields) don't need a new version.",
      feedback: {
        score: 7,
        strengths: ["Covered the core REST design tenets concisely", "Clear versioning strategy with a stated rule"],
        gaps: ["Didn't mention authentication/authorization as part of API design"],
        feedback:
          "Good baseline answer. Round it out by mentioning how you'd secure the API (auth " +
          "scheme, least-privilege access) since that's usually part of what 'well-designed' " +
          "means in an interview context.",
      },
    },
    {
      type: "behavioral",
      difficulty: "medium",
      topic: "Ownership & ambiguity",
      prompt:
        "Tell me about a time you had to make a significant technical decision with incomplete " +
        "information. How did you approach it?",
      answerText:
        "On a project integrating a third-party data provider, the documented authentication " +
        "flow didn't match what the API actually required in practice. Rather than block on " +
        "getting perfect documentation, I built the integration behind an interface so the rest " +
        "of the system didn't depend on provider-specific details, shipped against a simpler " +
        "provider that worked out of the box to keep the project moving, and left the more " +
        "complex integration ready to swap in once credentials/access cleared up. I made the " +
        "tradeoff explicit to stakeholders rather than silently picking one path — here's what " +
        "we have now, here's what's blocked and why, here's the plan once it's unblocked.",
      feedback: {
        score: 8,
        strengths: [
          "Concrete example with a clear decision and reasoning",
          "Designed for reversibility (interface boundary) instead of a one-way door",
          "Communicated tradeoffs to stakeholders rather than deciding silently",
        ],
        gaps: ["Could quantify the impact (time saved, what shipped on schedule as a result)"],
        feedback:
          "Strong structure — decision, reasoning, and how you kept the door open for the better " +
          "long-term solution. Add a concrete outcome/impact statement to make the story land " +
          "even harder.",
      },
    },
    {
      type: "behavioral",
      difficulty: "medium",
      topic: "Learning from failure",
      prompt: "Describe a project or decision that didn't go the way you expected. What did you learn?",
      answerText:
        "Early on I underestimated how much a caching strategy mattered for a feature reading " +
        "the same external data repeatedly — the first version called the external API on every " +
        "request, which worked fine in testing but became a real cost and latency problem once " +
        "usage grew. I had to redesign it around caching by a shared key so many callers could " +
        "share one fetch. The lesson was to think about the access pattern and cost curve up " +
        "front, not just correctness — 'does this work' and 'does this scale' are different " +
        "questions and I now ask both before calling something done.",
      feedback: {
        score: 8,
        strengths: [
          "Honest, specific example rather than a generic non-answer",
          "Clear, generalizable lesson stated explicitly at the end",
        ],
        gaps: ["Could describe how the fix was validated (metrics before/after)"],
        feedback:
          "Good self-awareness and a lesson that's clearly internalized, not just recited. " +
          "Adding a concrete before/after metric would make the impact of the fix more " +
          "convincing.",
      },
    },
  ];

  const targetRole = "Full-Stack / AI Product Engineer";

  const { data: existingSession } = await supabase
    .from("interview_sessions")
    .select("id")
    .eq("user_id", userId)
    .eq("target_role", targetRole)
    .maybeSingle();

  if (existingSession) {
    console.log("Demo session already exists, skipping (delete it in Supabase to reseed).");
    console.log(`\nLogin: ${demoEmail} / ${demoPassword}`);
    return;
  }

  const { data: session, error: sessionError } = await supabase
    .from("interview_sessions")
    .insert({
      user_id: userId,
      target_role: targetRole,
      candidate_profile: candidateProfile,
      status: "completed",
    })
    .select("id")
    .single();

  if (sessionError || !session) throw sessionError ?? new Error("Failed to create demo session");

  const { data: insertedQuestions, error: questionsError } = await supabase
    .from("interview_questions")
    .insert(
      questions.map((q, i) => ({
        session_id: session.id,
        type: q.type,
        difficulty: q.difficulty,
        prompt: q.prompt,
        topic: q.topic,
        starter_code: q.starterCode ?? null,
        language: q.language ?? null,
        position: i,
      })),
    )
    .select("id, position");

  if (questionsError || !insertedQuestions) throw questionsError ?? new Error("Failed to insert demo questions");

  const byPosition = new Map(insertedQuestions.map((q) => [q.position, q.id]));

  const { error: answersError } = await supabase.from("question_answers").insert(
    questions.map((q, i) => ({
      question_id: byPosition.get(i)!,
      answer_text: q.answerText,
      feedback: q.feedback,
    })),
  );

  if (answersError) throw answersError;

  const report: SessionReport = {
    overallScore: 8,
    strengths: [
      "Explains technical decisions with clear, structured reasoning",
      "Strong grasp of RAG/vector-database concepts and system design tradeoffs",
      "Communicates tradeoffs and ambiguity to stakeholders rather than deciding silently",
    ],
    gaps: [
      "Complexity/impact analysis is often implicit rather than stated explicitly",
      "Could quantify outcomes (metrics, before/after) more consistently across answers",
    ],
    studySuggestions: [
      "Practice stating Big-O complexity explicitly when walking through a coding solution",
      "Prepare 2-3 STAR-format stories with concrete, quantified outcomes for behavioral rounds",
      "Review RAG evaluation methodology (retrieval vs. generation quality, labeled test sets)",
    ],
    summary:
      "A well-rounded mid-level candidate with genuine depth in LLM/RAG system design and clear, " +
      "structured communication. Coding answers are correct and reasonably optimized; the main " +
      "growth area is being more explicit about complexity and quantified impact, both in code " +
      "walkthroughs and behavioral stories.",
  };

  const { error: reportError } = await supabase
    .from("interview_sessions")
    .update({ report })
    .eq("id", session.id);

  if (reportError) throw reportError;

  console.log(`Seeded 1 completed demo interview session (${questions.length} questions) for ${demoEmail}.`);
  console.log("");
  console.log("Demo login credentials:");
  console.log(`  email:    ${demoEmail}`);
  console.log(`  password: ${demoPassword}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
