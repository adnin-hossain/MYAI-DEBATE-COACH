create table sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users default auth.uid(),
  topic text not null,
  report jsonb not null,
  created_at timestamptz default now()
);
alter table sessions enable row level security;
create policy "own sessions" on sessions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
