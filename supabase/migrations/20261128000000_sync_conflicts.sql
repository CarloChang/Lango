-- Sync safety for devices that were offline or hold stale copies. Only adds triggers.

-- 1. Stamp cards.updated_at with the server clock on insert too (it was update-only), so a card
--    first uploaded late, or from a device with a wrong clock, is still seen by incremental pulls.
create trigger cards_set_updated_at_on_insert before insert on public.cards
  for each row execute function public.set_updated_at();

-- 2. A stale copy must not overwrite newer progress.
--    Triggers run in name order: these "keep"/"merge" ones run before *_set_updated_at, so a
--    rejected write still bumps updated_at and the sending device pulls the winning row back.

create function public.cards_keep_latest_review()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if coalesce(new.last_review, '-infinity'::timestamptz) < coalesce(old.last_review, '-infinity'::timestamptz) then
    return old;
  end if;
  new.created_at := least(new.created_at, old.created_at);
  return new;
end;
$$;

create trigger cards_keep_latest_review before update on public.cards
  for each row execute function public.cards_keep_latest_review();

create function public.lesson_progress_merge()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.best_score := greatest(new.best_score, old.best_score);
  new.completed_at := least(new.completed_at, old.completed_at); -- least() ignores nulls
  new.attempts := greatest(new.attempts, old.attempts);
  return new;
end;
$$;

create trigger lesson_progress_merge before update on public.lesson_progress
  for each row execute function public.lesson_progress_merge();

revoke execute on function public.cards_keep_latest_review() from public, anon, authenticated;
revoke execute on function public.lesson_progress_merge() from public, anon, authenticated;
