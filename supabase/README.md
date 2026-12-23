# Database

Supabase (Postgres) in London. Staging: `ascent-ethical-staging` (ref `kvbmxxbdunwlgyukogor`). Production is created nearer launch.

- `migrations/` the schema, in order: core tables, row-level security and audit, reference data (permissions, catalogue, regulator rules, settings).
- `seed.sql` staging sample data only. Never run it on production.
- `tests/rls_smoke.sql` signs in as each kind of user and counts what they can see. It rolls back, so it is safe to run on staging.

Rules that matter:
- Every table has row-level security on. The organisation is the tenant boundary.
- Case officers only see organisations they manage. Finance never sees documents. Identity documents are visible only to the person who uploaded them, their case manager and Compliance.
- The audit log is written by triggers and can never be edited or deleted.
- Every regulator rule starts with `needs_check = true` until Compliance confirms it.
