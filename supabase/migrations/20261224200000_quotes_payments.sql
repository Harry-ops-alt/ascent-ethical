-- Sprint 4: quotes, invoices and payments.

create sequence if not exists public.quote_ref_seq start 1001;
create sequence if not exists public.invoice_ref_seq start 1001;
grant usage on sequence public.quote_ref_seq, public.invoice_ref_seq to authenticated;

alter table public.quotes
  add column if not exists ref text unique default 'Q-' || nextval('public.quote_ref_seq')::text,
  add column if not exists note text,
  add column if not exists sent_at timestamptz,
  add column if not exists opened_at timestamptz,
  add column if not exists sent_by uuid references public.profiles (id),
  add column if not exists discount_approved_by uuid references public.profiles (id),
  add column if not exists registration_pence integer,
  add column if not exists total_pence integer,
  add column if not exists accepted_by uuid references public.profiles (id),
  add column if not exists updated_at timestamptz not null default now();

alter table public.quote_lines
  add column if not exists position integer not null default 0,
  add column if not exists registration boolean not null default false;

alter table public.invoices
  add column if not exists ref text unique default 'INV-' || nextval('public.invoice_ref_seq')::text,
  add column if not exists application_id uuid references public.applications (id),
  add column if not exists due_event text check (due_event in ('on_accept', 'compliance_signoff', 'submission', 'registration', 'monthly')),
  add column if not exists position integer not null default 0,
  add column if not exists paid_at timestamptz,
  add column if not exists registration_pence integer not null default 0;

alter table public.payments
  add column if not exists reference text,
  add column if not exists note text,
  add column if not exists received_on date;

create index if not exists invoices_app_idx on public.invoices (application_id);
create index if not exists payments_invoice_idx on public.payments (invoice_id);
create index if not exists quotes_app_idx on public.quotes (application_id);

do $$ begin
  if not exists (select 1 from pg_trigger where tgname = 'touch_quotes') then
    create trigger touch_quotes before update on public.quotes for each row execute function private.touch();
  end if;
end $$;
