-- Staff powers only apply once two-step sign-in is done in this session (Supabase "aal2").
-- A stolen sign-in link alone can never open client data.
create or replace function private.my_staff_role() returns public.staff_role
language sql stable security definer set search_path = '' as $$
  select role from public.staff_members
  where user_id = auth.uid() and active and coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2'
$$;

create or replace function private.is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select private.my_staff_role() is not null
$$;

-- Case officers only manage applications once two-step sign-in is done.
create or replace function private.manages_org(o uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select private.is_staff() and exists (select 1 from public.applications a where a.org_id = o and a.case_manager_id = auth.uid())
$$;

drop policy "staff manage applications" on public.applications;
create policy "staff manage applications" on public.applications for all to authenticated
  using (private.has_staff_role(array['super_admin', 'compliance']::public.staff_role[]) or (private.is_staff() and case_manager_id = auth.uid()))
  with check (private.has_staff_role(array['super_admin', 'compliance', 'case_officer']::public.staff_role[]));
