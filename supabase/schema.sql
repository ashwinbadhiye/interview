-- InterviewPrepAI schema. Run in the Supabase SQL editor for your project.

-- Curated, reusable questions grouped by technology/topic. Question
-- generation checks here first for a candidate's matched skills before
-- falling back to LLM generation (see src/lib/questionBank.ts). Content-owned
-- (seeded via scripts/seed-question-bank.ts), not user-generated — no RLS
-- needed since it's read-only reference data, same for every user.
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

alter table question_bank enable row level security;

create policy "Anyone can read the question bank"
  on question_bank for select
  using (true);

-- Per-user "reviewed" tracking for question_bank entries (question-bank
-- browser progress indicator).
create table if not exists question_bank_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  question_id uuid not null references question_bank (id) on delete cascade,
  reviewed_at timestamptz not null default now(),
  unique (user_id, question_id)
);

create index if not exists question_bank_progress_user_id_idx on question_bank_progress (user_id);

alter table question_bank_progress enable row level security;

create policy "Users manage their own question-bank progress"
  on question_bank_progress for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table if not exists interview_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  target_role text,
  candidate_profile jsonb not null,
  status text not null default 'in_progress' check (status in ('in_progress', 'completed')),
  report jsonb,
  created_at timestamptz not null default now()
);

create table if not exists interview_questions (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references interview_sessions (id) on delete cascade,
  type text not null check (type in ('coding', 'technical', 'behavioral', 'system-design')),
  difficulty text not null check (difficulty in ('easy', 'medium', 'hard')),
  prompt text not null,
  topic text not null,
  follow_up_hint text,
  starter_code text,
  language text,
  position int not null
);

create table if not exists question_answers (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references interview_questions (id) on delete cascade unique,
  answer_text text not null,
  feedback jsonb,
  submitted_at timestamptz not null default now()
);

create index if not exists interview_sessions_user_id_idx on interview_sessions (user_id);
create index if not exists interview_questions_session_id_idx on interview_questions (session_id);

alter table interview_sessions enable row level security;
alter table interview_questions enable row level security;
alter table question_answers enable row level security;

create policy "Users manage their own sessions"
  on interview_sessions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage questions on their own sessions"
  on interview_questions for all
  using (exists (
    select 1 from interview_sessions
    where interview_sessions.id = interview_questions.session_id
    and interview_sessions.user_id = auth.uid()
  ))
  with check (exists (
    select 1 from interview_sessions
    where interview_sessions.id = interview_questions.session_id
    and interview_sessions.user_id = auth.uid()
  ));

create policy "Users manage answers on their own questions"
  on question_answers for all
  using (exists (
    select 1 from interview_questions
    join interview_sessions on interview_sessions.id = interview_questions.session_id
    where interview_questions.id = question_answers.question_id
    and interview_sessions.user_id = auth.uid()
  ))
  with check (exists (
    select 1 from interview_questions
    join interview_sessions on interview_sessions.id = interview_questions.session_id
    where interview_questions.id = question_answers.question_id
    and interview_sessions.user_id = auth.uid()
  ));
