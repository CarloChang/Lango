-- Rename RLS policies created with Spanish names. No-op on a fresh database,
-- where the previous migration already creates them with English names.
do $$
declare
  r record;
begin
  for r in
    select * from (values
      ('profiles', 'profiles: ver el propio', 'profiles: select own'),
      ('profiles', 'profiles: editar el propio', 'profiles: update own'),
      ('cards', 'cards: ver las propias', 'cards: select own'),
      ('cards', 'cards: crear las propias', 'cards: insert own'),
      ('cards', 'cards: editar las propias', 'cards: update own'),
      ('cards', 'cards: borrar las propias', 'cards: delete own')
    ) as t (tbl, old_name, new_name)
  loop
    if exists (
      select 1 from pg_policies
      where schemaname = 'public' and tablename = r.tbl and policyname = r.old_name
    ) then
      execute format('alter policy %I on public.%I rename to %I', r.old_name, r.tbl, r.new_name);
    end if;
  end loop;
end;
$$;
