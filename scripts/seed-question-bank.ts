import { config } from "dotenv";
config({ path: ".env.local" });

import { createClient } from "@supabase/supabase-js";
import { RAG_VECTOR_DB_QUESTIONS } from "../supabase/seed-data/rag-vector-db";
import { LLM_OPENAI_QUESTIONS } from "../supabase/seed-data/llm-openai";
import { VLM_QUESTIONS } from "../supabase/seed-data/vlm";
import { FASTAPI_PYTHON_QUESTIONS } from "../supabase/seed-data/fastapi-python";
import { REST_APIS_QUESTIONS } from "../supabase/seed-data/rest-apis";
import { FLUTTER_DART_QUESTIONS } from "../supabase/seed-data/flutter-dart";
import { SQL_DATABASES_QUESTIONS } from "../supabase/seed-data/sql-databases";
import { GIT_CICD_DEVOPS_QUESTIONS } from "../supabase/seed-data/git-cicd-devops";
import { CACHING_REDIS_QUEUES_QUESTIONS } from "../supabase/seed-data/caching-redis-queues";
import { SYSTEM_DESIGN_FUNDAMENTALS_QUESTIONS } from "../supabase/seed-data/system-design-fundamentals";
import { DATA_ENGINEERING_ETL_QUESTIONS } from "../supabase/seed-data/data-engineering-etl";
import { REACT_NEXTJS_QUESTIONS } from "../supabase/seed-data/react-nextjs";
import { TYPESCRIPT_DEPTH_QUESTIONS } from "../supabase/seed-data/typescript-depth";

// All seeded topic sets, combined into one insert below. Add new topic
// files here as the bank grows.
const ALL_TOPICS: Omit<
  import("../src/lib/types").QuestionBankEntry,
  "id"
>[][] = [
  RAG_VECTOR_DB_QUESTIONS,
  LLM_OPENAI_QUESTIONS,
  VLM_QUESTIONS,
  FASTAPI_PYTHON_QUESTIONS,
  REST_APIS_QUESTIONS,
  FLUTTER_DART_QUESTIONS,
  SQL_DATABASES_QUESTIONS,
  GIT_CICD_DEVOPS_QUESTIONS,
  CACHING_REDIS_QUEUES_QUESTIONS,
  SYSTEM_DESIGN_FUNDAMENTALS_QUESTIONS,
  DATA_ENGINEERING_ETL_QUESTIONS,
  REACT_NEXTJS_QUESTIONS,
  TYPESCRIPT_DEPTH_QUESTIONS,
];

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  // Seeding writes to question_bank, which has RLS enabled with a read-only
  // public policy (see supabase/migrations/003-question-bank-rls.sql) — the
  // anon key can't write here, so this script needs the service_role key,
  // which bypasses RLS. Only ever use it from trusted server-side/local
  // contexts like this script, never in client code.
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY must be set (.env.local)");
  }

  const supabase = createClient(url, key);

  const rows = ALL_TOPICS.flat().map((q) => ({
    topic: q.topic,
    skill_keywords: q.skillKeywords,
    type: q.type,
    difficulty: q.difficulty,
    prompt: q.prompt,
    model_answer: q.modelAnswer,
    starter_code: q.starterCode ?? null,
    language: q.language ?? null,
  }));

  // This is a one-time content-seeding script, not a repeatable migration —
  // question_bank has no natural unique constraint to upsert against (two
  // rows can legitimately share a prompt across topics/difficulty variants),
  // so a re-run will insert duplicates. Re-running against an already-seeded
  // table is a known risk, not handled automatically.
  const { data, error } = await supabase.from("question_bank").insert(rows).select("id");
  if (error) throw error;

  console.log(`Seeded ${data.length} question_bank rows across ${ALL_TOPICS.length} topics.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
