# Sprint 0 log

| Step | What | Status |
| --- | --- | --- |
| 1 | Supabase staging project `ascent-ethical-staging` (London, ref `kvbmxxbdunwlgyukogor`). Production is created nearer launch | Done |
| 2 | Schema v1: 26 tables, row-level security, append-only audit log, reference data, staging sample data (`supabase/`) | Done |
| 3 | Typed Supabase clients (`lib/supabase/`), `/status` page and `/api/health` | Done |
| 4 | `staging` branch deployed at ascent-ethical-staging.vercel.app with the Preview keys | Done |
| 5 | GitHub Actions: type check, lint, tests, build on every pull request (`.github/workflows/checks.yml`). `main` and `staging` protected: pull request and passing checks required | Done |
| 6 | Error monitoring (Sentry) and an uptime check on `/api/health` | Moved to Sprint 11. Vercel's logs cover staging until then |
| 7 | Provider accounts: Stripe, GoCardless, Resend, ID check, e-signature | Moved: each opened at least 4 weeks before the sprint that needs it (Resend before Sprint 2, Stripe before Sprint 4, ID check and e-signature before Sprint 7, GoCardless before Sprint 9) |

## Branches
- Each change on its own branch, then a pull request into `staging`.
- `staging` is what the partners review. `main` is the live site and only gets each sprint's work after the demo.

## Known follow-ups
- Two lint rules (`react-hooks/static-components`, `react-hooks/set-state-in-effect`) are warnings, not errors, because 20 prototype screens still break them. Each screen is fixed when it is rebuilt on real data, then the rules go back to errors.
- Migrations in the repo are the source of truth. They were applied to staging through the Supabase connector, so the version numbers Supabase shows differ from the file names.
