-- Finance can change quote and commission defaults; Compliance can change retention periods.
-- Everything else in settings stays Super Admin only.
create or replace function private.can_edit_setting(k text) returns boolean
language sql stable security definer set search_path = '' as $$
  select private.has_staff_role(array['super_admin']::public.staff_role[])
      or (private.has_staff_role(array['finance']::public.staff_role[]) and k in ('quote_defaults', 'commission_defaults'))
      or (private.has_staff_role(array['compliance']::public.staff_role[]) and k in ('retention'))
$$;
grant execute on function private.can_edit_setting(text) to authenticated;

drop policy "super admin edits settings" on public.settings;
create policy "editors change settings" on public.settings for all to authenticated
  using (private.can_edit_setting(key)) with check (private.can_edit_setting(key) and key <> 'bootstrap_super_admins');
