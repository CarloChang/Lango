-- Per-user profile: display name and last selected language.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  current_lang text not null default 'zh' check (current_lang in ('zh', 'ru', 'de')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles: select own" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);

create policy "profiles: update own" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Create the profile automatically on sign-up.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, new.raw_user_meta_data ->> 'display_name');
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- FSRS state per user and per (entry, exercise type). Fields mirror the ts-fsrs Card.
create table public.cards (
  user_id uuid not null references auth.users (id) on delete cascade,
  entry_id text not null,          -- 'lang:lemma:pos'
  exercise text not null,          -- e.g. 'zh-char-meaning', 'zh-tone', 'ru-case'
  lang text not null check (lang in ('zh', 'ru', 'de')),
  due timestamptz not null default now(),
  stability double precision not null default 0,
  difficulty double precision not null default 0,
  scheduled_days integer not null default 0,
  learning_steps integer not null default 0,
  reps integer not null default 0,
  lapses integer not null default 0,
  state smallint not null default 0, -- 0 New, 1 Learning, 2 Review, 3 Relearning
  last_review timestamptz,
  updated_at timestamptz not null default now(), -- used to sync with IndexedDB
  primary key (user_id, entry_id, exercise)
);

create index cards_user_lang_due_idx on public.cards (user_id, lang, due);

alter table public.cards enable row level security;

create policy "cards: select own" on public.cards
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "cards: insert own" on public.cards
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "cards: update own" on public.cards
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "cards: delete own" on public.cards
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Keep updated_at current.
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger cards_set_updated_at before update on public.cards
  for each row execute function public.set_updated_at();
