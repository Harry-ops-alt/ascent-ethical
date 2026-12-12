# Ascent Ethical: clickable prototype

Front-end prototype for partner review. **Sample data only**: nothing is saved, sent or charged.

Use the round people button (bottom right) to view the app as any role: Super Admin, Case Officer, Compliance, Finance, client Owner, Contributor, Trustee, Viewer or Partner.

## Run locally
```
npm install
npm run dev
```

## Where things are
- `app/` routes: `/` landing page, `/portal` client portal, `/admin` staff app, `/partner` partner portal, `/invite` invited people
- `components/` shared UI, `lib/` sample data and the service layer (swapped for Supabase in the back-end phase)
- `docs/demo-script.md` a 10-minute tour for reviewers
- `design/` the original screen designs, `docs/prd.md` the product requirements
