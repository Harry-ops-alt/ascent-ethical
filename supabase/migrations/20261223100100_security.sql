-- Row-level security. Every table is locked by default; these policies open exactly what each role needs.
-- Helpers live in a private schema the API does not expose.

create schema if not exists private;

create or replace function private.my_staff_role() returns public.staff_role
language sql stable security definer set search_path = '' as $$
  select role from public.staff_members where user_id = auth.uid() and active
$$;

create or replace function private.is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.staff_members where user_id = auth.uid() and active)
$$;

create or replace function private.has_staff_role(roles public.staff_role[]) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(private.my_staff_role() = any (roles), false)
$$;

-- Staff who can see every organisation (not case officers, who see only their assigned ones).
create or replace function private.sees_all_orgs() returns boolean
language sql stable security definer set search_path = '' as $$
  select private.has_staff_role(array['super_admin', 'compliance', 'finance']::public.staff_role[])
$$;

create or replace function private.manages_org(o uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.applications a where a.org_id = o and a.case_manager_id = auth.uid())
$$;

create or replace function private.staff_can_see_org(o uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select private.sees_all_orgs() or private.manages_org(o)
$$;

create or replace function private.org_role(o uuid) returns public.client_role
language sql stable security definer set search_path = '' as $$
  select role from public.org_members where org_id = o and user_id = auth.uid()
$$;

create or replace function private.is_member(o uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.org_members where org_id = o and user_id = auth.uid())
$$;

create or replace function private.can_edit_org(o uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(private.org_role(o) in ('owner', 'contributor'), false)
$$;

create or replace function private.app_org(app uuid) returns uuid
language sql stable security definer set search_path = '' as $$
  select org_id from public.applications where id = app
$$;

create or replace function private.is_partner_member(p uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.partner_members where partner_id = p and user_id = auth.uid())
$$;

revoke all on schema private from public, anon;
grant usage on schema private to authenticated;
grant execute on all functions in schema private to authenticated;

-- Turn on RLS everywhere.
do $$ declare t text; begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- ---------- People ----------
create policy "own profile" on public.profiles for select to authenticated using (id = auth.uid() or private.is_staff());
create policy "update own profile" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy "see colleagues in my organisation" on public.profiles for select to authenticated
  using (exists (select 1 from public.org_members m1 join public.org_members m2 on m1.org_id = m2.org_id where m1.user_id = auth.uid() and m2.user_id = profiles.id));

create policy "super admin manages staff" on public.staff_members for all to authenticated
  using (private.has_staff_role(array['super_admin']::public.staff_role[])) with check (private.has_staff_role(array['super_admin']::public.staff_role[]));
-- Clients can see who works here, so they can see their case manager's name.
create policy "everyone signed in sees staff" on public.staff_members for select to authenticated using (true);
create policy "staff profiles are visible" on public.profiles for select to authenticated
  using (exists (select 1 from public.staff_members s where s.user_id = profiles.id and s.active));

-- ---------- Partners ----------
create policy "staff see partners" on public.partners for select to authenticated using (private.is_staff() or private.is_partner_member(id));
create policy "finance manages partners" on public.partners for all to authenticated
  using (private.has_staff_role(array['super_admin', 'finance']::public.staff_role[])) with check (private.has_staff_role(array['super_admin', 'finance']::public.staff_role[]));
create policy "partner membership" on public.partner_members for select to authenticated using (user_id = auth.uid() or private.is_staff());
create policy "finance manages partner members" on public.partner_members for all to authenticated
  using (private.has_staff_role(array['super_admin', 'finance']::public.staff_role[])) with check (private.has_staff_role(array['super_admin', 'finance']::public.staff_role[]));

-- ---------- Organisations ----------
create policy "see my organisation" on public.organisations for select to authenticated using (private.is_member(id) or private.staff_can_see_org(id));
create policy "staff create organisations" on public.organisations for insert to authenticated
  with check (private.has_staff_role(array['super_admin', 'compliance', 'case_officer']::public.staff_role[]));
create policy "staff and owners update organisations" on public.organisations for update to authenticated
  using ((private.staff_can_see_org(id) and not private.has_staff_role(array['finance']::public.staff_role[])) or private.org_role(id) = 'owner');

create policy "see team" on public.org_members for select to authenticated using (private.is_member(org_id) or private.staff_can_see_org(org_id));
create policy "owner and staff manage team" on public.org_members for all to authenticated
  using (private.org_role(org_id) = 'owner' or (private.staff_can_see_org(org_id) and not private.has_staff_role(array['finance']::public.staff_role[])))
  with check (private.org_role(org_id) = 'owner' or (private.staff_can_see_org(org_id) and not private.has_staff_role(array['finance']::public.staff_role[])));

create policy "owner and staff manage invites" on public.invites for all to authenticated
  using (private.org_role(org_id) = 'owner' or private.staff_can_see_org(org_id))
  with check (private.org_role(org_id) = 'owner' or private.staff_can_see_org(org_id));

-- ---------- Enquiries ----------
create policy "staff see enquiries" on public.leads for select to authenticated using (private.is_staff() or private.is_partner_member(partner_id));
create policy "staff manage enquiries" on public.leads for all to authenticated
  using (private.has_staff_role(array['super_admin', 'case_officer', 'compliance']::public.staff_role[]))
  with check (private.has_staff_role(array['super_admin', 'case_officer', 'compliance']::public.staff_role[]));

-- ---------- Applications ----------
create policy "see applications" on public.applications for select to authenticated using (private.is_member(org_id) or private.staff_can_see_org(org_id));
create policy "staff manage applications" on public.applications for all to authenticated
  using (private.has_staff_role(array['super_admin', 'compliance']::public.staff_role[]) or case_manager_id = auth.uid())
  with check (private.has_staff_role(array['super_admin', 'compliance', 'case_officer']::public.staff_role[]));

create policy "see answers" on public.intake_answers for select to authenticated
  using (private.is_member(private.app_org(application_id)) or (private.staff_can_see_org(private.app_org(application_id))));
create policy "clients and case managers write answers" on public.intake_answers for all to authenticated
  using (private.can_edit_org(private.app_org(application_id)) or (private.staff_can_see_org(private.app_org(application_id)) and not private.has_staff_role(array['finance']::public.staff_role[])))
  with check (private.can_edit_org(private.app_org(application_id)) or (private.staff_can_see_org(private.app_org(application_id)) and not private.has_staff_role(array['finance']::public.staff_role[])));

create policy "see trustees" on public.trustees for select to authenticated using (private.is_member(org_id) or private.staff_can_see_org(org_id));
create policy "owners and staff manage trustees" on public.trustees for all to authenticated
  using (private.org_role(org_id) = 'owner' or user_id = auth.uid() or (private.staff_can_see_org(org_id) and not private.has_staff_role(array['finance']::public.staff_role[])))
  with check (private.org_role(org_id) = 'owner' or user_id = auth.uid() or (private.staff_can_see_org(org_id) and not private.has_staff_role(array['finance']::public.staff_role[])));

-- Documents: identity documents only for the trustee, their case manager and compliance (never partners, finance or other team members).
create policy "see documents" on public.documents for select to authenticated using (
  case when is_identity then
    uploaded_by = auth.uid() or private.manages_org(org_id) or private.has_staff_role(array['compliance']::public.staff_role[])
  else
    (private.is_member(org_id)) or (private.staff_can_see_org(org_id) and not private.has_staff_role(array['finance']::public.staff_role[]))
  end);
create policy "upload documents" on public.documents for insert to authenticated with check (
  private.can_edit_org(org_id) or private.org_role(org_id) = 'trustee' or (private.staff_can_see_org(org_id) and not private.has_staff_role(array['finance']::public.staff_role[])));
create policy "staff update documents" on public.documents for update to authenticated using (
  private.manages_org(org_id) or private.has_staff_role(array['super_admin', 'compliance']::public.staff_role[]));

create policy "see reviews" on public.compliance_reviews for select to authenticated using (private.staff_can_see_org(private.app_org(application_id)));
create policy "compliance signs off" on public.compliance_reviews for all to authenticated
  using (private.has_staff_role(array['super_admin', 'compliance']::public.staff_role[])) with check (private.has_staff_role(array['super_admin', 'compliance']::public.staff_role[]));

create policy "see submissions" on public.submissions for select to authenticated
  using (private.is_member(private.app_org(application_id)) or private.staff_can_see_org(private.app_org(application_id)));
create policy "staff record submissions" on public.submissions for all to authenticated
  using (private.has_staff_role(array['super_admin', 'compliance']::public.staff_role[]) or private.manages_org(private.app_org(application_id)))
  with check (private.has_staff_role(array['super_admin', 'compliance']::public.staff_role[]) or private.manages_org(private.app_org(application_id)));

-- ---------- Money: owners and staff only. Contributors, trustees and viewers never see payment details. ----------
create policy "see catalogue" on public.catalogue_items for select to authenticated using (true);
create policy "manage catalogue" on public.catalogue_items for all to authenticated
  using (private.has_staff_role(array['super_admin', 'finance']::public.staff_role[])) with check (private.has_staff_role(array['super_admin', 'finance']::public.staff_role[]));

create policy "see quotes" on public.quotes for select to authenticated using (private.org_role(org_id) = 'owner' or private.staff_can_see_org(org_id));
create policy "staff write quotes" on public.quotes for all to authenticated
  using (private.has_staff_role(array['super_admin', 'finance']::public.staff_role[]) or private.manages_org(org_id))
  with check (private.has_staff_role(array['super_admin', 'finance']::public.staff_role[]) or private.manages_org(org_id) or private.has_staff_role(array['case_officer']::public.staff_role[]));
create policy "see quote lines" on public.quote_lines for select to authenticated
  using (exists (select 1 from public.quotes q where q.id = quote_id and (private.org_role(q.org_id) = 'owner' or private.staff_can_see_org(q.org_id))));
create policy "staff write quote lines" on public.quote_lines for all to authenticated
  using (exists (select 1 from public.quotes q where q.id = quote_id and (private.has_staff_role(array['super_admin', 'finance']::public.staff_role[]) or private.manages_org(q.org_id))))
  with check (exists (select 1 from public.quotes q where q.id = quote_id and (private.has_staff_role(array['super_admin', 'finance']::public.staff_role[]) or private.manages_org(q.org_id))));

create policy "see subscriptions" on public.subscriptions for select to authenticated using (private.org_role(org_id) = 'owner' or private.staff_can_see_org(org_id));
create policy "finance manages subscriptions" on public.subscriptions for all to authenticated
  using (private.has_staff_role(array['super_admin', 'finance']::public.staff_role[])) with check (private.has_staff_role(array['super_admin', 'finance']::public.staff_role[]));

create policy "see invoices" on public.invoices for select to authenticated using (private.org_role(org_id) = 'owner' or private.staff_can_see_org(org_id));
create policy "finance manages invoices" on public.invoices for all to authenticated
  using (private.has_staff_role(array['super_admin', 'finance']::public.staff_role[])) with check (private.has_staff_role(array['super_admin', 'finance']::public.staff_role[]));

create policy "see payments" on public.payments for select to authenticated
  using (exists (select 1 from public.invoices i where i.id = invoice_id and (private.org_role(i.org_id) = 'owner' or private.staff_can_see_org(i.org_id))));
create policy "finance records payments" on public.payments for all to authenticated
  using (private.has_staff_role(array['super_admin', 'finance']::public.staff_role[])) with check (private.has_staff_role(array['super_admin', 'finance']::public.staff_role[]));

create policy "see commission" on public.commission_entries for select to authenticated
  using (private.has_staff_role(array['super_admin', 'finance']::public.staff_role[]) or private.is_partner_member(partner_id));
create policy "finance writes commission" on public.commission_entries for insert to authenticated
  with check (private.has_staff_role(array['super_admin', 'finance']::public.staff_role[]));
-- Commission entries are never edited or deleted: corrections are new entries.

-- ---------- Work ----------
create policy "see tasks" on public.tasks for select to authenticated using (owner_id = auth.uid() or private.staff_can_see_org(org_id) or private.is_member(org_id));
create policy "staff manage tasks" on public.tasks for all to authenticated using (private.is_staff()) with check (private.is_staff());

create policy "see messages" on public.messages for select to authenticated using (
  (not internal and private.is_member(private.app_org(application_id)))
  or private.staff_can_see_org(private.app_org(application_id)));
create policy "post messages" on public.messages for insert to authenticated with check (
  author_id = auth.uid() and (
    (not internal and private.org_role(private.app_org(application_id)) in ('owner', 'contributor', 'trustee'))
    or (private.staff_can_see_org(private.app_org(application_id)) and not private.has_staff_role(array['finance']::public.staff_role[]))));
create policy "owner approves regulator replies" on public.messages for update to authenticated
  using (needs_client_approval and private.org_role(private.app_org(application_id)) = 'owner');

-- ---------- Configuration ----------
create policy "read rules" on public.rules for select to authenticated using (true);
create policy "compliance edits rules" on public.rules for all to authenticated
  using (private.has_staff_role(array['super_admin', 'compliance']::public.staff_role[])) with check (private.has_staff_role(array['super_admin', 'compliance']::public.staff_role[]));
create policy "read templates" on public.templates for select to authenticated using (private.is_staff());
create policy "compliance edits templates" on public.templates for all to authenticated
  using (private.has_staff_role(array['super_admin', 'compliance']::public.staff_role[])) with check (private.has_staff_role(array['super_admin', 'compliance']::public.staff_role[]));
create policy "read permissions" on public.role_permissions for select to authenticated using (private.is_staff());
create policy "super admin edits permissions" on public.role_permissions for all to authenticated
  using (private.has_staff_role(array['super_admin']::public.staff_role[])) with check (private.has_staff_role(array['super_admin']::public.staff_role[]));
create policy "staff read settings" on public.settings for select to authenticated using (private.is_staff());
create policy "super admin edits settings" on public.settings for all to authenticated
  using (private.has_staff_role(array['super_admin']::public.staff_role[])) with check (private.has_staff_role(array['super_admin']::public.staff_role[]));
create policy "own prefs" on public.user_prefs for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ---------- Audit log: read by Super Admin and Compliance, written only by triggers, never changed ----------
create policy "read audit log" on public.audit_events for select to authenticated
  using (private.has_staff_role(array['super_admin', 'compliance']::public.staff_role[]));
revoke insert, update, delete, truncate on public.audit_events from anon, authenticated;

create or replace function private.audit() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  rec jsonb := to_jsonb(coalesce(new, old));
begin
  insert into public.audit_events (actor_id, action, entity, entity_id, org_id, before, after)
  values (
    auth.uid(),
    lower(tg_op),
    tg_table_name,
    coalesce(rec ->> 'id', rec ->> 'key', rec ->> 'question_key'),
    case when rec ? 'org_id' then (rec ->> 'org_id')::uuid when tg_table_name = 'organisations' then (rec ->> 'id')::uuid end,
    case when tg_op in ('UPDATE', 'DELETE') then to_jsonb(old) end,
    case when tg_op in ('INSERT', 'UPDATE') then to_jsonb(new) end
  );
  return coalesce(new, old);
end $$;

create or replace function private.block_audit_change() returns trigger
language plpgsql set search_path = '' as $$ begin raise exception 'The audit log cannot be changed'; end $$;
create trigger audit_events_append_only before update or delete on public.audit_events
  for each row execute function private.block_audit_change();

do $$ declare t text; begin
  foreach t in array array['organisations', 'org_members', 'invites', 'applications', 'intake_answers', 'trustees', 'documents',
    'compliance_reviews', 'submissions', 'quotes', 'invoices', 'payments', 'subscriptions', 'commission_entries',
    'partners', 'staff_members', 'rules', 'templates', 'role_permissions', 'settings', 'catalogue_items'] loop
    execute format('create trigger audit_%1$s after insert or update or delete on public.%1$I for each row execute function private.audit()', t);
  end loop;
end $$;

-- New sign-ups get a profile automatically.
create or replace function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function private.handle_new_user();

-- Keep applications.updated_at fresh.
create or replace function private.touch() returns trigger language plpgsql set search_path = '' as $$ begin new.updated_at = now(); return new; end $$;
create trigger applications_touch before update on public.applications for each row execute function private.touch();
