-- Unread messages: each person's "read up to" marker per application, and a summary of every conversation they can see.
create table if not exists public.message_reads (
  user_id uuid not null references public.profiles (id) on delete cascade,
  application_id uuid not null references public.applications (id) on delete cascade,
  last_read_at timestamptz not null default now(),
  primary key (user_id, application_id)
);
alter table public.message_reads enable row level security;
do $$ begin
  if not exists (select 1 from pg_policies where tablename = 'message_reads' and policyname = 'own read markers') then
    create policy "own read markers" on public.message_reads for all to authenticated
      using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
  end if;
end $$;

-- Runs as the caller, so row-level security decides which conversations are counted. Internal notes are left out.
create or replace function public.message_summary()
returns table (application_id uuid, unread integer, last_at timestamptz, last_body text, last_author uuid, last_from_staff boolean)
language sql stable security invoker set search_path = ''
as $$
  with visible as (
    select m.application_id, m.body, m.author_id, m.created_at,
           exists (select 1 from public.staff_members s where s.user_id = m.author_id) as from_staff
    from public.messages m
    where not m.internal
  ), latest as (
    select distinct on (application_id) application_id, body, author_id, created_at, from_staff
    from visible order by application_id, created_at desc
  )
  select v.application_id,
         count(*) filter (where v.author_id is distinct from (select auth.uid()) and v.created_at > coalesce(r.last_read_at, '-infinity'::timestamptz))::int,
         l.created_at, left(l.body, 160), l.author_id, l.from_staff
  from visible v
  join latest l on l.application_id = v.application_id
  left join public.message_reads r on r.application_id = v.application_id and r.user_id = (select auth.uid())
  group by v.application_id, l.created_at, l.body, l.author_id, l.from_staff;
$$;
revoke all on function public.message_summary() from public, anon;
grant execute on function public.message_summary() to authenticated;
