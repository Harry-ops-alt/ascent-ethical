-- Reference data the app reads: permissions, services catalogue, regulator rules, settings.
-- Every regulator rule starts with needs_check = true until Compliance confirms it against official guidance.

insert into public.role_permissions (role, area, allowed)
select r::public.staff_role, a, true from (values
  ('super_admin', array['desk','assist','pipeline','enquiries','applications','inbox','compliance','quotes','finance','partners','users','settings','assist_settings']),
  ('case_officer', array['desk','assist','pipeline','enquiries','applications','inbox','quotes','settings']),
  ('compliance', array['desk','assist','pipeline','applications','inbox','compliance','settings']),
  ('finance', array['desk','assist','applications','quotes','finance','partners','settings'])
) v(r, areas), unnest(areas) a;

insert into public.catalogue_items (name, kind, default_price_pence, price_note, status, commissionable) values
  ('Charity registration (any UK regulator)', 'registration', null, '£1,500 to £3,000, quoted', 'live', true),
  ('Companies House incorporation', 'registration', 15000, 'Charitable companies only', 'live', true),
  ('Gift Aid set-up (HMRC recognition)', 'setup', 22100, null, 'live', false),
  ('First Gift Aid claim', 'setup', 9500, null, 'live', false),
  ('Bank account set-up (one or more accounts)', 'setup', 15000, null, 'live', false),
  ('Microsoft 365, SharePoint and email', 'setup', 29500, null, 'live', false),
  ('Expense Plus set-up', 'setup', null, 'TBD: in-house or third-party', 'live', false),
  ('Website automations through Expense Plus', 'setup', null, 'TBD', 'live', false),
  ('Full policy set (from our template library)', 'setup', 35000, null, 'live', false),
  ('Finance management', 'ongoing', 6000, 'per month', 'live', false),
  ('Programmes Officer services', 'ongoing', 12000, 'per month', 'live', false),
  ('Compliance checks on all activities', 'ongoing', 4500, 'per month', 'live', false),
  ('Fundraising matrix and document handling', 'ongoing', 4000, 'per month', 'live', false),
  ('Regulator correspondence and annual returns', 'ongoing', 3500, 'per month', 'live', false),
  ('HR activities', 'ongoing', null, null, 'coming_soon', false),
  ('Fundraising activities', 'ongoing', null, 'We do not provide this', 'not_offered', false),
  ('Marketing activities', 'ongoing', null, 'We do not provide this', 'not_offered', false);

insert into public.rules (jurisdiction, rule_key, value, source_url) values
  ('england_wales', 'regulator', '{"name": "Charity Commission for England and Wales", "short": "Charity Commission"}', 'https://www.gov.uk/setting-up-charity'),
  ('england_wales', 'who_must_register', '{"text": "CIOs register whatever their income. Most other charities register once income is over £5,000 a year.", "income_threshold_pence": 500000}', 'https://gov.uk/how-to-register-your-charity-cc21b'),
  ('england_wales', 'structures', '["cio_foundation", "cio_association", "clg", "trust", "unincorporated"]', 'https://www.gov.uk/setting-up-charity'),
  ('scotland', 'regulator', '{"name": "Scottish Charity Regulator (OSCR)", "short": "OSCR"}', 'https://www.oscr.org.uk/becoming-a-charity/'),
  ('scotland', 'who_must_register', '{"text": "Any organisation wanting charitable status in Scotland applies to OSCR and must pass the charity test."}', 'https://www.oscr.org.uk/becoming-a-charity/what-is-a-charity/'),
  ('scotland', 'structures', '["scio", "clg", "trust", "unincorporated"]', 'https://www.oscr.org.uk/managing-a-charity/responsibilities-of-scios-and-other-legal-forms/scios-a-guide/3-setting-up-a-new-scio/'),
  ('northern_ireland', 'regulator', '{"name": "Charity Commission for Northern Ireland", "short": "CCNI"}', 'https://www.charitycommissionni.org.uk/start-up-a-charity/'),
  ('northern_ireland', 'who_must_register', '{"text": "All charities operating in Northern Ireland must register with CCNI, whatever their size or income."}', 'https://www.charitycommissionni.org.uk/start-up-a-charity/'),
  ('northern_ireland', 'structures', '["clg", "trust", "unincorporated"]', 'https://www.charitycommissionni.org.uk/start-up-a-charity/'),
  ('northern_ireland', 'cio_available', '{"value": false, "note": "To check: whether Northern Ireland CIOs are available yet."}', null),
  (null, 'min_trustees_recommended', '{"value": 3}', null);

insert into public.settings (key, value) values
  ('quote_defaults', '{"valid_days": 14, "reminder_after_days": 3, "deposit_percent": 30, "proposed": true}'),
  ('commission_defaults', '{"rate_percent": 15, "registration_only": true, "earned": "pro_rata_on_clearance", "clawback": "full", "proposed": ["rate_percent"]}'),
  ('approvals', '{"bank_transfer": "second_finance", "refund": "super_admin"}'),
  ('client_offer', '{"percent": 25, "months": 12}'),
  ('retention', '{"identity_documents_days_after_registration": 30, "accounting_records_years": 6}'),
  ('invites', '{"valid_days": 7, "reminders": 1}'),
  ('sign_in', '{"magic_link_minutes": 15, "staff_two_step": true}');
