# 01 · Setup

Read `CLAUDE.md`, `/docs/prd.md` and `/design/README.md` first.

Set up the project:

1. Create a Next.js (App Router) + TypeScript + Tailwind app in this repo, with ESLint, Prettier and strict TypeScript. Use pnpm.
2. Fonts: IBM Plex Sans (400, 500, 600) and Plus Jakarta Sans (500, 800, logo only) via `next/font`.
3. Folder structure: `/app` (routes), `/components` (shared UI), `/lib` (types, mock data, services), `/emails` (React Email). Route groups: `(public)`, `(client)` at `/portal`, `(admin)` at `/admin`, `(partner)` at `/partner`, `(invite)` at `/invite`.
4. Supabase: install `@supabase/supabase-js` and `@supabase/ssr`, add `.env.example` with `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and a client helper in `/lib/supabase`. Do not use it yet; the prototype runs on mock data.
5. Vercel: make sure the app builds with zero config. Add a GitHub Action that runs type-check, lint and build on every pull request.
6. Add a simple home page linking to each area so I can check the preview works.

Tell me the commands to run locally, what to add in Vercel (environment variables), and stop for review.
