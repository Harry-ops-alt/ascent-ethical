-- Staging sample data only. Never run on production.
-- People (staff, clients) are added in step 3 when test sign-ins are created.
insert into public.partners (id, name, kind, commission_rate, referral_code) values
  ('00000000-0000-4000-8000-000000000101', 'Leeds Community Accountants', 'Accountant', 15, 'LCA15'),
  ('00000000-0000-4000-8000-000000000102', 'Masjid Al-Huda', 'Faith leader', 10, 'HUDA10');

insert into public.organisations (id, proposed_name, structure, jurisdiction, operates_in, colour) values
  ('00000000-0000-4000-8000-000000000142', 'Northside Community Food Bank', 'cio_foundation', 'england_wales', '{england_wales}', '#1E1850'),
  ('00000000-0000-4000-8000-000000000139', 'Highland Hospice Friends', 'scio', 'scotland', '{scotland}', '#2F6FDB'),
  ('00000000-0000-4000-8000-000000000147', 'Kinship Carers Network', 'clg', 'england_wales', '{england_wales}', '#6D5BD0'),
  ('00000000-0000-4000-8000-000000000151', 'Glasgow Refugee Aid', 'scio', 'scotland', '{scotland}', '#B42318'),
  ('00000000-0000-4000-8000-000000000153', 'Belfast Men''s Shed', 'unincorporated', 'northern_ireland', '{northern_ireland}', '#1E7A4F'),
  ('00000000-0000-4000-8000-000000000149', 'Riverside Gurdwara', 'cio_foundation', 'england_wales', '{england_wales}', '#C2410C'),
  ('00000000-0000-4000-8000-000000000158', 'Al-Noor Education Trust', 'trust', 'england_wales', '{england_wales}', '#4B3BB0'),
  ('00000000-0000-4000-8000-000000000160', 'Hope Street Youth Club', 'cio_foundation', 'england_wales', '{england_wales}', '#0F766E'),
  ('00000000-0000-4000-8000-000000000131', 'Hope Kitchen Leeds', 'cio_foundation', 'england_wales', '{england_wales}', '#9333EA'),
  ('00000000-0000-4000-8000-000000000118', 'St Mark''s Food Pantry', 'cio_foundation', 'england_wales', '{england_wales}', '#1E7A4F'),
  ('00000000-0000-4000-8000-000000000163', 'Kirkstall Youth Trust', 'cio_foundation', 'england_wales', '{england_wales}', '#0F766E');

insert into public.applications (ref, org_id, stage, package, fixed_fee_pence, next_step, partner_id) values
  ('APP-0142', '00000000-0000-4000-8000-000000000142', 'compliance', 'Gold', 200000, 'Compliance sign-off', '00000000-0000-4000-8000-000000000101'),
  ('APP-0139', '00000000-0000-4000-8000-000000000139', 'compliance', 'Platinum', 240000, 'Fix financial projections', null),
  ('APP-0147', '00000000-0000-4000-8000-000000000147', 'drafting', 'Gold', 140000, 'Approve AI draft', null),
  ('APP-0151', '00000000-0000-4000-8000-000000000151', 'documents', 'Gold', 140000, 'Chase trustee ID', null),
  ('APP-0153', '00000000-0000-4000-8000-000000000153', 'trustees', 'Silver', 65000, '4 declarations to sign', null),
  ('APP-0149', '00000000-0000-4000-8000-000000000149', 'trustees', 'Platinum', 240000, 'Verify last trustee', '00000000-0000-4000-8000-000000000102'),
  ('APP-0158', '00000000-0000-4000-8000-000000000158', 'intake', 'Gold', 140000, 'Waiting on client answers', null),
  ('APP-0160', '00000000-0000-4000-8000-000000000160', 'intake', 'Silver', 65000, 'Book welcome call', null),
  ('APP-0131', '00000000-0000-4000-8000-000000000131', 'submitted', 'Gold', 140000, 'With regulator', null),
  ('APP-0118', '00000000-0000-4000-8000-000000000118', 'registered', 'Silver', 65000, 'Offer website and Gift Aid', null),
  ('APP-0163', '00000000-0000-4000-8000-000000000163', 'quote', 'Silver', 215000, 'Awaiting deposit', null);

insert into public.leads (source, referral_code, partner_id, contact_name, email, org_name, jurisdiction, status) values
  ('website', null, null, 'Fatima Begum', 'fatima@example.org', 'Bradford Sisters Network', 'england_wales', 'new'),
  ('referral', 'LCA15', '00000000-0000-4000-8000-000000000101', 'Owen Price', 'owen@example.org', 'Cardiff Bike Kitchen', 'england_wales', 'consultation_booked'),
  ('referral', 'HUDA10', '00000000-0000-4000-8000-000000000102', 'Yusuf Ahmed', 'yusuf@example.org', 'Al-Huda Youth', 'england_wales', 'contacted');
