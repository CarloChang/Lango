create schema leaderboard_private;
revoke all on schema leaderboard_private from public, anon, authenticated, service_role;
grant usage on schema leaderboard_private to authenticated;

-- These are the published activities. Keep this catalog in sync with content/{zh,ru}/course.ts.
-- Progress rows are client-writable, so arbitrary IDs must never contribute to the ranking.
create function leaderboard_private.read_leaderboard(course_lang text)
returns table (
  place integer,
  display_name text,
  is_self boolean,
  lessons_passed integer,
  tests_passed integer,
  points integer
)
language sql
stable
security definer
set search_path = ''
as $$
  with requester as (
    select id
    from public.profiles
    where id = (select auth.uid())
      and course_lang in ('all', 'zh', 'ru')
  ),
  units(lang, unit_id, lesson_count) as (
    values ('zh', 'zh-u1', 9),
           ('ru', 'ru-u1', 2),
           ('ru', 'ru-u2', 2),
           ('ru', 'ru-u3', 5),
           ('ru', 'ru-u4', 5)
  ),
  activities as (
    select lang, unit_id || '-l' || lesson_number::text as id, false as is_test
    from units cross join pg_catalog.generate_series(1, lesson_count) as lesson_number
    union all
    select lang, unit_id || '-test', true
    from units
  ),
  users as (
    select p.id,
      coalesce(nullif(pg_catalog.btrim(p.display_name), ''),
        'Estudiante ' || (pg_catalog.row_number() over (order by p.created_at, p.id))::text) as display_name
    from public.profiles as p
    where exists (select 1 from requester)
  ),
  totals as (
    select p.user_id,
      (count(*) filter (where not a.is_test))::integer as lessons_passed,
      (count(*) filter (where a.is_test))::integer as tests_passed
    from public.lesson_progress as p
    join activities as a on a.id = p.lesson_id and a.lang = p.lang
    where exists (select 1 from requester)
      and p.best_score >= 0.8
      and (course_lang = 'all' or a.lang = course_lang)
    group by p.user_id
  ),
  scoreboard as (
    select u.id, u.display_name, coalesce(t.lessons_passed, 0) as lessons_passed,
      coalesce(t.tests_passed, 0) as tests_passed
    from users as u
    left join totals as t on t.user_id = u.id
  )
  select (pg_catalog.rank() over (order by s.lessons_passed + s.tests_passed desc))::integer as place,
    s.display_name, s.id = (select id from requester) as is_self, s.lessons_passed, s.tests_passed,
    s.lessons_passed + s.tests_passed as points
  from scoreboard as s
  order by place, s.display_name, s.id;
$$;

revoke all on function leaderboard_private.read_leaderboard(text) from public, anon, authenticated, service_role;
grant execute on function leaderboard_private.read_leaderboard(text) to authenticated;

-- The Data API exposes only this invoker and the aggregate fields it returns.
create function public.get_leaderboard(course_lang text)
returns table (
  place integer,
  display_name text,
  is_self boolean,
  lessons_passed integer,
  tests_passed integer,
  points integer
)
language sql
stable
security invoker
set search_path = ''
as $$
  select r.place, r.display_name, r.is_self, r.lessons_passed, r.tests_passed, r.points
  from leaderboard_private.read_leaderboard(course_lang) as r;
$$;

revoke all on function public.get_leaderboard(text) from public, anon, authenticated, service_role;
grant execute on function public.get_leaderboard(text) to authenticated;
