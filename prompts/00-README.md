# How to run these prompts

1. Put this whole folder in the root of your GitHub repo (`CLAUDE.md` at the top level).
2. Open the repo in Claude Code.
3. Paste the prompts **one at a time, in order**. Each ends by asking Claude to stop for your review.
4. After each prompt: open the Vercel preview link on your laptop and phone, click through, and reply with changes before moving on.

| # | Prompt | What you get |
|---|---|---|
| 01 | Setup | Next.js app on Vercel, Supabase project linked, folder structure, CI |
| 02 | Foundations | Design tokens, shared components, app shells, `/styleguide` |
| 03 | Mock data and roles | Sample data, service interfaces, role switcher |
| 04 | My desk | Desk for every role |
| 05 | Client portal | All client screens |
| 06 | Invited people | Accept invite, trustee checklist |
| 07 | Admin app | Applications, journey screens, all tabs, finance, settings |
| 08 | Assist | Side panel, ⌘K, workspace (chat + canvas), confirm and receipt |
| 09 | Partner portal | Partner dashboard and sign-up |
| 10 | Landing page and emails | Public site, consultation booking, React Email templates |
| 11 | Polish and QA | Accessibility, phone checks, demo script |

Supabase is linked in step 01 but the prototype runs on mock data. Real data, auth and payments come in Phase 5 (back end).
