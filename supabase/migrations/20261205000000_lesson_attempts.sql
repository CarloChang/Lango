create table public.lesson_attempts (
  user_id uuid not null references auth.users (id) on delete cascade,
  id uuid not null,
  lesson_id text not null,
  lang text not null check (lang in ('zh', 'ru', 'de')),
  score real not null check (score between 0 and 1),
  attempted_at timestamptz not null,
  primary key (user_id, id)
);

alter table public.lesson_attempts enable row level security;

revoke all on public.lesson_attempts from public, anon, authenticated;
grant select, insert on public.lesson_attempts to authenticated;

create policy "lesson_attempts: select own" on public.lesson_attempts
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "lesson_attempts: insert own" on public.lesson_attempts
  for insert to authenticated with check ((select auth.uid()) = user_id);

create function public.record_lesson_attempt()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  insert into public.lesson_progress as progress (
    user_id, lesson_id, lang, best_score, last_score, attempts, completed_at
  ) values (new.user_id, new.lesson_id, new.lang, new.score, new.score, 1, new.attempted_at)
  on conflict (user_id, lesson_id) do update set
    best_score = greatest(progress.best_score, excluded.best_score),
    last_score = excluded.last_score,
    attempts = progress.attempts + 1,
    completed_at = least(progress.completed_at, excluded.completed_at);
  return new;
end;
$$;

create trigger lesson_attempts_record_progress
  after insert on public.lesson_attempts
  for each row execute function public.record_lesson_attempt();

revoke execute on function public.record_lesson_attempt() from public, anon, authenticated;
