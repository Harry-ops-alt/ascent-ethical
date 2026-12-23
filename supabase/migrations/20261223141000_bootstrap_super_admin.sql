-- First Super Admin. When someone whose email is listed in settings.bootstrap_super_admins gets an account,
-- they become a Super Admin, but only while the business has no Super Admin yet. After that, staff are invited in the app.
-- The email list is data (set per environment), never committed to the repo.
create or replace function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)));

  if not exists (select 1 from public.staff_members where role = 'super_admin')
     and exists (
       select 1 from public.settings s, jsonb_array_elements_text(s.value) e
       where s.key = 'bootstrap_super_admins' and lower(e) = lower(new.email)
     ) then
    insert into public.staff_members (user_id, role, job_title) values (new.id, 'super_admin', 'Partner');
  end if;
  return new;
end $$;
