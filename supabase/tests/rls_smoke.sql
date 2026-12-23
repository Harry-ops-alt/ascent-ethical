-- Row-level security smoke test. Runs inside a transaction and rolls back, so it leaves nothing behind.
-- Expected (staging sample data):
--   owner        apps 1  orgs 1  invoices 1  docs 2  id docs 1  leads 0  audit 0  settings 0
--   viewer       apps 1  orgs 1  invoices 0  docs 1  id docs 0  leads 0  audit 0  settings 0
--   case officer apps 2  orgs 2  invoices 1  docs 2  id docs 1  leads 3  audit 0  settings 7
--   finance      apps 11 orgs 11 invoices 2  docs 0  id docs 0  leads 3  audit 0  settings 7
--   partner      apps 0  orgs 0  invoices 0  docs 0  id docs 0  leads 1  audit 0  settings 0
begin;
insert into auth.users (id, email, aud, role, raw_user_meta_data) values
 ('10000000-0000-4000-8000-000000000001','owner@test.dev','authenticated','authenticated','{"full_name":"Amina Khan"}'),
 ('10000000-0000-4000-8000-000000000002','officer@test.dev','authenticated','authenticated','{"full_name":"Sarah Ahmed"}'),
 ('10000000-0000-4000-8000-000000000003','finance@test.dev','authenticated','authenticated','{}'),
 ('10000000-0000-4000-8000-000000000004','viewer@test.dev','authenticated','authenticated','{}'),
 ('10000000-0000-4000-8000-000000000005','partner@test.dev','authenticated','authenticated','{}');
insert into public.staff_members (user_id, role) values ('10000000-0000-4000-8000-000000000002','case_officer'),('10000000-0000-4000-8000-000000000003','finance');
update public.applications set case_manager_id='10000000-0000-4000-8000-000000000002' where ref in ('APP-0142','APP-0147');
insert into public.org_members values ('00000000-0000-4000-8000-000000000142','10000000-0000-4000-8000-000000000001','owner',now()),('00000000-0000-4000-8000-000000000142','10000000-0000-4000-8000-000000000004','viewer',now());
insert into public.partner_members values ('00000000-0000-4000-8000-000000000101','10000000-0000-4000-8000-000000000005');
insert into public.invoices (org_id,label,amount_pence) values ('00000000-0000-4000-8000-000000000142','Deposit',60000),('00000000-0000-4000-8000-000000000139','Deposit',72000);
insert into public.documents (org_id, kind, title, is_identity, uploaded_by) values ('00000000-0000-4000-8000-000000000142','photo_id','Amina passport',true,'10000000-0000-4000-8000-000000000001'),('00000000-0000-4000-8000-000000000142','proof','Bank letter',false,null);
create temp table r(who text, apps int, orgs int, invoices int, docs int, iddocs int, leads int, audit int, settings int) on commit drop;
grant all on r to authenticated;
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000001","role":"authenticated"}',true);
insert into r select 'owner',(select count(*) from applications),(select count(*) from organisations),(select count(*) from invoices),(select count(*) from documents),(select count(*) from documents where is_identity),(select count(*) from leads),(select count(*) from audit_events),(select count(*) from settings);
select set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000004","role":"authenticated"}',true);
insert into r select 'viewer',(select count(*) from applications),(select count(*) from organisations),(select count(*) from invoices),(select count(*) from documents),(select count(*) from documents where is_identity),(select count(*) from leads),(select count(*) from audit_events),(select count(*) from settings);
select set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000002","role":"authenticated"}',true);
insert into r select 'case_officer',(select count(*) from applications),(select count(*) from organisations),(select count(*) from invoices),(select count(*) from documents),(select count(*) from documents where is_identity),(select count(*) from leads),(select count(*) from audit_events),(select count(*) from settings);
select set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000003","role":"authenticated"}',true);
insert into r select 'finance',(select count(*) from applications),(select count(*) from organisations),(select count(*) from invoices),(select count(*) from documents),(select count(*) from documents where is_identity),(select count(*) from leads),(select count(*) from audit_events),(select count(*) from settings);
select set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000005","role":"authenticated"}',true);
insert into r select 'partner',(select count(*) from applications),(select count(*) from organisations),(select count(*) from invoices),(select count(*) from documents),(select count(*) from documents where is_identity),(select count(*) from leads),(select count(*) from audit_events),(select count(*) from settings);
reset role;
select * from r;
rollback;
