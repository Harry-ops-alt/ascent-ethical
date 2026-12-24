-- Sprint 2: enquiries from the website, referral links and booking details.

alter table public.leads
  add column if not exists about text,
  add column if not exists contact_preference text check (contact_preference in ('video', 'phone')),
  add column if not exists consultation_at timestamptz,
  add column if not exists booking_ref text unique,
  add column if not exists staff_notes text,
  add column if not exists assigned_to uuid references public.profiles (id),
  add column if not exists lost_reason text,
  add column if not exists updated_at timestamptz not null default now(),
  add column if not exists created_by uuid references public.profiles (id);

create index if not exists leads_email_idx on public.leads (lower(email));
create index if not exists leads_partner_idx on public.leads (partner_id);

drop trigger if exists touch_leads on public.leads;
create trigger touch_leads before update on public.leads for each row execute function private.touch();

-- Partners only see a referral's charity name, stage and date: never contact details or notes.
drop policy if exists "staff see enquiries" on public.leads;
create policy "staff see enquiries" on public.leads for select to authenticated using (private.is_staff());

-- Partners read their referrals on the server (charity name, stage and date only), so no database function is exposed.

-- Referral codes are matched without caring about case or spaces.
create unique index if not exists partners_code_upper_idx on public.partners (upper(referral_code));

-- Every enquiry change goes in the audit log, like the other tables.
drop trigger if exists audit_leads on public.leads;
create trigger audit_leads after insert or update or delete on public.leads for each row execute function private.audit();
