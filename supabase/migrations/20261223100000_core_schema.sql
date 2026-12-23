-- Ascent Ethical schema v1: core tables.
-- The organisation is the tenant boundary. Money is stored in pence.
-- Regulator rules, templates, catalogue and permissions are data (CLAUDE.md §2, §9).

create extension if not exists pgcrypto;

-- ---------- Types ----------
create type public.staff_role as enum ('super_admin', 'compliance', 'case_officer', 'finance');
create type public.client_role as enum ('owner', 'contributor', 'trustee', 'viewer');
create type public.jurisdiction as enum ('england_wales', 'scotland', 'northern_ireland');
create type public.structure as enum ('cio_foundation', 'cio_association', 'scio', 'clg', 'trust', 'unincorporated');
create type public.app_stage as enum ('quote', 'intake', 'documents', 'trustees', 'drafting', 'compliance', 'submitted', 'registered', 'refused', 'withdrawn');

-- ---------- People ----------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text,
  colour text default '#1E1850',
  phone text,
  created_at timestamptz not null default now()
);

create table public.staff_members (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  role public.staff_role not null,
  job_title text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------- Partners (lead generators) ----------
create table public.partners (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  kind text,
  commission_rate numeric(5,2) not null default 0 check (commission_rate between 0 and 100),
  referral_code text not null unique,
  payout_details jsonb,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.partner_members (
  partner_id uuid not null references public.partners (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  primary key (partner_id, user_id)
);

-- ---------- Client organisations ----------
create table public.organisations (
  id uuid primary key default gen_random_uuid(),
  proposed_name text not null,
  registered_name text,
  structure public.structure,
  jurisdiction public.jurisdiction,
  operates_in public.jurisdiction[] not null default '{}',
  charity_number text,
  company_number text,
  year_end text,
  colour text default '#1E1850',
  created_at timestamptz not null default now()
);

create table public.org_members (
  org_id uuid not null references public.organisations (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role public.client_role not null,
  created_at timestamptz not null default now(),
  primary key (org_id, user_id)
);
-- One Owner per organisation.
create unique index org_members_one_owner on public.org_members (org_id) where role = 'owner';

create table public.invites (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organisations (id) on delete cascade,
  email text not null,
  role public.client_role not null,
  token_hash text not null unique,
  invited_by uuid references public.profiles (id),
  expires_at timestamptz not null default now() + interval '7 days',
  reminded_at timestamptz,
  accepted_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

-- ---------- Enquiries ----------
create table public.leads (
  id uuid primary key default gen_random_uuid(),
  source text not null default 'website',
  referral_code text,
  partner_id uuid references public.partners (id),
  contact_name text not null,
  email text,
  phone text,
  org_name text,
  jurisdiction public.jurisdiction,
  notes text,
  status text not null default 'new' check (status in ('new', 'contacted', 'consultation_booked', 'quoted', 'won', 'lost')),
  organisation_id uuid references public.organisations (id),
  created_at timestamptz not null default now()
);

-- ---------- Applications ----------
create table public.applications (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique,
  org_id uuid not null references public.organisations (id) on delete cascade,
  kind text not null default 'registration' check (kind in ('registration', 'service')),
  stage public.app_stage not null default 'quote',
  case_manager_id uuid references public.staff_members (user_id),
  partner_id uuid references public.partners (id),
  package text,
  fixed_fee_pence integer check (fixed_fee_pence >= 0),
  next_step text,
  sla_due_at timestamptz,
  submitted_at timestamptz,
  registered_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.applications (org_id);
create index on public.applications (case_manager_id);

create table public.intake_answers (
  application_id uuid not null references public.applications (id) on delete cascade,
  question_key text not null,
  answer jsonb,
  version integer not null default 1,
  updated_by uuid references public.profiles (id),
  updated_at timestamptz not null default now(),
  primary key (application_id, question_key)
);

create table public.trustees (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organisations (id) on delete cascade,
  user_id uuid references public.profiles (id),
  full_name text not null,
  email text,
  position text,
  declaration_status text not null default 'not_started' check (declaration_status in ('not_started', 'in_progress', 'signed')),
  id_check_status text not null default 'not_started' check (id_check_status in ('not_started', 'pending', 'passed', 'failed')),
  id_check_ref text,
  signed_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.templates (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('governing_document', 'declaration', 'email', 'policy')),
  name text not null,
  jurisdiction public.jurisdiction,
  structure public.structure,
  version integer not null default 1,
  status text not null default 'draft' check (status in ('draft', 'needs_review', 'approved', 'retired')),
  storage_path text,
  approved_by uuid references public.profiles (id),
  approved_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organisations (id) on delete cascade,
  application_id uuid references public.applications (id) on delete cascade,
  trustee_id uuid references public.trustees (id) on delete cascade,
  kind text not null,
  title text not null,
  version integer not null default 1,
  storage_path text,
  scan_status text not null default 'pending' check (scan_status in ('pending', 'clean', 'infected')),
  review_status text not null default 'received' check (review_status in ('needed', 'received', 'approved', 'rejected')),
  is_identity boolean not null default false,
  template_id uuid references public.templates (id),
  uploaded_by uuid references public.profiles (id),
  delete_after timestamptz,
  created_at timestamptz not null default now()
);
create index on public.documents (org_id);

create table public.compliance_reviews (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications (id) on delete cascade,
  checklist_version integer not null,
  items jsonb not null default '[]',
  outcome text check (outcome in ('approved', 'changes_needed')),
  reviewer_id uuid references public.profiles (id),
  decided_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications (id) on delete cascade,
  regulator text not null check (regulator in ('ccew', 'oscr', 'ccni', 'companies_house')),
  reference text,
  submitted_at timestamptz,
  status text not null default 'preparing' check (status in ('preparing', 'submitted', 'query', 'registered', 'refused')),
  created_at timestamptz not null default now()
);

-- ---------- Money ----------
create table public.catalogue_items (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  kind text not null check (kind in ('registration', 'setup', 'ongoing')),
  default_price_pence integer,
  price_note text,
  vat_code text,
  status text not null default 'live' check (status in ('live', 'coming_soon', 'not_offered')),
  commissionable boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.quotes (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organisations (id) on delete cascade,
  application_id uuid references public.applications (id),
  status text not null default 'draft' check (status in ('draft', 'sent', 'opened', 'accepted', 'expired', 'withdrawn')),
  discount_pence integer not null default 0,
  schedule jsonb not null default '[]',
  expires_at timestamptz,
  created_by uuid references public.profiles (id),
  accepted_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.quote_lines (
  id uuid primary key default gen_random_uuid(),
  quote_id uuid not null references public.quotes (id) on delete cascade,
  catalogue_item_id uuid references public.catalogue_items (id),
  description text not null,
  quantity integer not null default 1 check (quantity > 0),
  unit_price_pence integer not null check (unit_price_pence >= 0)
);

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organisations (id) on delete cascade,
  catalogue_item_id uuid not null references public.catalogue_items (id),
  price_pence integer not null,
  provider text check (provider in ('stripe', 'gocardless')),
  provider_ref text,
  status text not null default 'active' check (status in ('active', 'paused', 'cancelled')),
  started_at timestamptz not null default now()
);

create table public.invoices (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organisations (id) on delete cascade,
  quote_id uuid references public.quotes (id),
  subscription_id uuid references public.subscriptions (id),
  label text not null,
  amount_pence integer not null check (amount_pence >= 0),
  due_at date,
  status text not null default 'open' check (status in ('draft', 'open', 'paid', 'void', 'refunded')),
  provider_ref text,
  created_at timestamptz not null default now()
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices (id),
  amount_pence integer not null,
  provider text not null check (provider in ('stripe', 'gocardless', 'bank_transfer')),
  provider_ref text,
  status text not null default 'pending' check (status in ('pending', 'awaiting_approval', 'cleared', 'failed', 'refunded')),
  recorded_by uuid references public.profiles (id),
  approved_by uuid references public.profiles (id),
  cleared_at timestamptz,
  created_at timestamptz not null default now(),
  -- The person who records a bank transfer can never be the one who approves it.
  constraint payments_two_people check (approved_by is null or recorded_by is null or approved_by <> recorded_by)
);

create table public.commission_entries (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references public.partners (id),
  payment_id uuid references public.payments (id),
  application_id uuid references public.applications (id),
  amount_pence integer not null,
  reason text not null check (reason in ('earned', 'clawback', 'payout')),
  note text,
  created_by uuid references public.profiles (id),
  created_at timestamptz not null default now()
);

-- ---------- Work ----------
create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references public.organisations (id) on delete cascade,
  application_id uuid references public.applications (id) on delete cascade,
  title text not null,
  owner_id uuid references public.profiles (id),
  due_at timestamptz,
  done_at timestamptz,
  source text not null default 'manual',
  created_at timestamptz not null default now()
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications (id) on delete cascade,
  author_id uuid references public.profiles (id),
  body text not null,
  internal boolean not null default false,
  needs_client_approval boolean not null default false,
  approved_by uuid references public.profiles (id),
  approved_at timestamptz,
  created_at timestamptz not null default now()
);
create index on public.messages (application_id, created_at);

-- ---------- Configuration as data ----------
create table public.rules (
  id uuid primary key default gen_random_uuid(),
  jurisdiction public.jurisdiction,
  rule_key text not null,
  value jsonb not null,
  source_url text,
  needs_check boolean not null default true,
  last_checked_at timestamptz,
  checked_by uuid references public.profiles (id),
  unique (jurisdiction, rule_key)
);

create table public.role_permissions (
  role public.staff_role not null,
  area text not null,
  allowed boolean not null default false,
  primary key (role, area)
);

create table public.settings (
  key text primary key,
  value jsonb not null,
  updated_by uuid references public.profiles (id),
  updated_at timestamptz not null default now()
);

create table public.user_prefs (
  user_id uuid not null references public.profiles (id) on delete cascade,
  key text not null,
  value jsonb not null,
  primary key (user_id, key)
);

-- ---------- Audit log (append-only) ----------
create table public.audit_events (
  id bigint generated always as identity primary key,
  actor_id uuid,
  action text not null,
  entity text not null,
  entity_id text,
  org_id uuid,
  before jsonb,
  after jsonb,
  at timestamptz not null default now()
);
create index on public.audit_events (entity, entity_id);
create index on public.audit_events (org_id, at desc);
