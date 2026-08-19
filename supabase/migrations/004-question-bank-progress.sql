-- Per-user "reviewed" tracking for question_bank entries, so the question
-- bank browser can show progress (e.g. "6 of 11 reviewed" per topic).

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
