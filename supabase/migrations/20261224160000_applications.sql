-- Sprint 3: creating applications from enquiries.

-- Application numbers (APP-0164, APP-0165...) carry on from the highest one in use.
create sequence if not exists public.app_ref_seq;
select setval('public.app_ref_seq', greatest(coalesce((select max(substring(ref from '[0-9]+')::int) from public.applications), 0), 163));
grant usage on sequence public.app_ref_seq to authenticated;
alter table public.applications alter column ref set default 'APP-' || lpad(nextval('public.app_ref_seq')::text, 4, '0');

alter table public.applications
  add column if not exists lead_id uuid references public.leads (id),
  add column if not exists priority text not null default 'normal' check (priority in ('normal', 'deadline')),
  add column if not exists deadline_note text,
  add column if not exists stage_changed_at timestamptz not null default now();

-- The main contact, kept on the charity until they have their own sign-in.
alter table public.organisations
  add column if not exists contact_name text,
  add column if not exists contact_email text,
  add column if not exists contact_phone text,
  add column if not exists contact_role text check (contact_role in ('chair', 'trustee', 'not_trustee')),
  add column if not exists income_band text,
  add column if not exists purpose text;

create index if not exists organisations_contact_email_idx on public.organisations (lower(contact_email));
create index if not exists organisations_name_idx on public.organisations (lower(proposed_name));

-- Keep stage_changed_at in step, for the service-level timers.
create or replace function private.stage_changed() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.stage is distinct from old.stage then new.stage_changed_at = now(); end if;
  return new;
end $$;
drop trigger if exists applications_stage_changed on public.applications;
create trigger applications_stage_changed before update on public.applications for each row execute function private.stage_changed();
