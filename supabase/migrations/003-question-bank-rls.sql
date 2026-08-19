-- question_bank ended up with RLS enabled by default (Supabase's dashboard/
-- linter enables RLS on new tables regardless of whether schema.sql said
-- "enable row level security"). That's the right default for a table reached
-- via the public anon key, so keep it enabled rather than disabling it —
-- just add the policies it needs: public read (any signed-in user can pull
-- bank questions during generation) and no public write (seeding is done via
-- scripts/seed-question-bank.ts using the anon key from a trusted machine
-- context, not from client code — see note below if that ever changes).

alter table question_bank enable row level security;

create policy "Anyone can read the question bank"
  on question_bank for select
  using (true);
