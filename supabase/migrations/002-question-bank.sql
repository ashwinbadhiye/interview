-- Additive migration: adds the question_bank table.
-- Run this in the Supabase SQL editor if you already applied schema.sql once
-- (schema.sql's full contents also include this now, for fresh setups).

create table if not exists question_bank (
  id uuid primary key default gen_random_uuid(),
  topic text not null,
  skill_keywords text[] not null,
  type text not null check (type in ('coding', 'technical', 'behavioral', 'system-design')),
  difficulty text not null check (difficulty in ('easy', 'medium', 'hard')),
  prompt text not null,
  model_answer text not null,
  starter_code text,
  language text,
  created_at timestamptz not null default now()
);

create index if not exists question_bank_skill_keywords_idx on question_bank using gin (skill_keywords);
