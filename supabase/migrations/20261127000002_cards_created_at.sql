-- When a card was first studied; used to cap new cards per day across devices.
alter table public.cards add column if not exists created_at timestamptz not null default now();

create index if not exists cards_user_lang_created_idx on public.cards (user_id, lang, created_at);
