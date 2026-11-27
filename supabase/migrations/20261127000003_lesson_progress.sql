-- Per-user lesson progress: completion and best practice score.
create table public.lesson_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  lesson_id text not null,          -- e.g. 'zh-u1-l3'
  lang text not null check (lang in ('zh', 'ru', 'de')),
  best_score real not null default 0 check (best_score between 0 and 1),
  last_score real not null default 0 check (last_score between 0 and 1),
  attempts integer not null default 0,
  completed_at timestamptz,         -- first time the practice was finished
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

alter table public.lesson_progress enable row level security;

create policy "lesson_progress: select own" on public.lesson_progress
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "lesson_progress: insert own" on public.lesson_progress
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "lesson_progress: update own" on public.lesson_progress
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create trigger lesson_progress_set_updated_at before insert or update on public.lesson_progress
  for each row execute function public.set_updated_at();
