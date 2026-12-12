# Ascent Ethical: master context for Claude Code

### 1. What we are building
Two business partners are starting a **Charity Registration Service** for the whole UK. We help founders register new charities with the right regulator. Once a charity is registered, we sell it ongoing operational support.

The product has three parts:
1. **Marketing landing page.** Promotes the service, captures leads and books consultations.
2. **Client portal (responsive web app).** Clients use it to onboard, give the information the regulator needs, upload documents, sign declarations, pay, and track progress. After registration, the same portal is used to manage ongoing services.
3. **Admin / operations app.** Our team uses it to manage cases, compliance, quotes, payments, lead generators and users, with role-based access control.

**Core principle: automate as much of the process as possible.** People should only be needed for judgement calls, compliance sign-off, and submitting to regulator portals (there is no public API for those).

### 1b. Business basics
- **Partners:** one partner runs operations and compliance (registrations, Compliance Manager lead). The other runs the technology, product, marketing and sales.
- **Target clients:** faith organisations; community and diaspora groups; individual founders; existing organisations converting to charitable status (CICs, clubs, unincorporated groups).
- **Indicative registration fee:** £1,500–£3,000, quoted per client.

### 2. Market and regulatory scope
- **Jurisdictions:** England & Wales (Charity Commission), Scotland (OSCR), and Northern Ireland (Charity Commission for Northern Ireland). The app must route each client to the correct regulator and requirements based on where the charity is based and where it operates.
- **Structures supported:**
  - CIO (Foundation and Association models), plus SCIO in Scotland
  - Charitable company limited by guarantee (also needs Companies House incorporation)
  - Charitable trust
  - Unincorporated association
- The intake must help clients **choose the right structure** using a guided decision flow, with a recommendation and the reasoning behind it.
- Registration thresholds, required documents, trustee requirements and regulator processes are different in each jurisdiction and change over time. **Store these rules as configuration or data, not hard-coded logic.** Mark every regulatory fact for checking against current official guidance before launch.
- Compliance: UK GDPR and Data Protection Act 2018, secure document storage, audit trails, data hosted in the UK or EU, and retention policies.

### 3. Users and roles (RBAC)
Permissions must be granular and configurable by the Super Admin. Access to every record is logged.

| Role | Purpose | Key permissions |
|---|---|---|
| **Super Admin / Partner** | Business owners | Everything, including user and role management, pricing, settings, and audit logs |
| **Compliance Manager** | Quality and regulatory gatekeeper | Review and approve applications before submission; sign off client activities under ongoing services; manage the compliance checklist and templates; view all cases |
| **Case Officer** | Works client cases day to day | Assigned cases only: chase information, review documents, update statuses, prepare regulator submissions |
| **Finance** | Money | Quotes, invoices, payments, subscriptions, refunds, lead-generator commission and payouts; read-only access to case status |
| **Client** (multiple users per organisation) | Charity founders and trustees | Their own organisation only. The lead contact manages the application. Each trustee has their own login to complete their declaration and ID check. |
| **Lead Generator** (external) | Third-party referrers | Referral link or code, their referred leads and stages, commission earned and paid. No access to client data beyond basic status. |

**Client team roles (inside one client organisation).** The Owner invites people by email (magic link, no password). Invites last 7 days with one automatic reminder.

| Client role | Who | Can do |
|---|---|---|
| **Owner** | Lead contact, usually the chair. One per organisation, transferable | Everything: approve, pay, see receipts, invite and remove people |
| **Contributor** | Project lead or volunteer coordinator | Answer questions, upload documents, message the case manager. Cannot pay or approve |
| **Trustee** | Every board member | Trustee checklist (details, eligibility, photo ID, typed-signature declaration), follow progress, message |
| **Viewer** | Accountant, funder, adviser | See progress and documents only. Never sees ID or payment details |

### 4. Client journey (registration)
1. Lead captured (landing page, referral link, or entered manually) → consultation booked.
2. Discovery: smart intake questionnaire covering purpose, beneficiaries, area of operation, expected income and trustees, plus a structure recommendation.
3. **Bespoke quote.** An admin builds it in the quote builder. The client views, accepts and pays online.
4. Payment: deposit, then milestone payments (Stripe card or GoCardless Direct Debit).
5. Information and documents gathered through guided forms, uploads and automatic chasers.
6. **Governing document generated** from structure-specific templates. AI helps draft the charitable objects and public benefit statement. The client reviews it, and the Compliance Manager approves it.
7. **Trustee declarations:** each trustee is invited, completes an eligibility ("fit and proper") declaration, passes an ID check, and e-signs.
8. Compliance Manager does final sign-off → Case Officer submits to the regulator (and Companies House where needed). Submission references are recorded.
9. Regulator queries are tracked as tasks with deadlines.
10. Registered → charity number recorded → client moves into the **ongoing services** area of the same portal and is offered upsells.

Every stage has a status in the pipeline, plus automatic email notifications (optionally SMS) to the client and staff, and SLA timers.

### 5. Services catalogue (sold as upsells after registration)
**Set-up services (one-off):**
- Gift Aid set-up (HMRC charity recognition)
- Making the first Gift Aid claim
- Bank account set-up, including opening multiple accounts
- Setting up Microsoft 365, SharePoint and email
- Expense Plus set-up (finance tool) **[TBD: in-house or third-party; design an integration point and do not assume an API]**
- Setting up website automations that run through Expense Plus
- Writing all policies (from a policy template library)

**Ongoing services (subscription):**
- Managing all finances
- Programmes Officer services
- Compliance checks on all activities (approval workflow run by the Compliance Manager)
- Creating the fundraising matrix and handling documents
- Managing all Charity Commission / regulator correspondence and submissions (including annual returns and deadline reminders)
- All operational services **except** fundraising and marketing

**Could provide:** HR activities. Show this as **"Coming soon"** on the landing page; it is not sold in the app yet.

**Will NOT provide:** fundraising activities or marketing activities. State this clearly on the site and in the terms.

### 6. Pricing and payments
- **No fixed public prices.** Each client gets a bespoke quote. The landing page says "tailored pricing" and has a "Book a free consultation" call to action.
- The in-app **quote builder** uses catalogue items with editable prices, discounts, a payment schedule and an expiry date. The client accepts it online, and acceptance creates the invoices and schedule.
- **Deposit + milestone** payments for registration work.
- **Monthly subscriptions** for ongoing services.
- Payment providers: **Stripe** (cards, invoices, subscriptions) and **GoCardless** (Direct Debit). Payment status flows back through webhooks.

### 7. Lead generators and commission
- External partners earn commission **on registration jobs only** (not on upsells).
- Commission is **earned pro-rata as each client payment clears** (deposit and each milestone).
- Default commission is a **percentage of the registration fee**, configurable for each lead generator.
- Typical lead generators: accountants and solicitors, community and faith leaders, marketing and lead agencies, charity consultants and umbrella bodies.
- Leads are attributed through a referral link or code, or assigned manually by an admin. There is a rule for duplicate or competing referrals.
- The Lead Generator portal shows referred leads, their stage, and commission (pending, earned, paid).
- Payouts are recorded by Finance. Payouts are manual for the MVP; automated payouts can come later.
- If a client is refunded, the related commission is **clawed back in full** and deducted from the lead generator's future payouts.

### 8. Technical direction (confirmed: GitHub, Vercel, Supabase)
- Next.js (App Router) + TypeScript + Tailwind, responsive and accessible (WCAG 2.2 AA)
- Postgres via Supabase (Auth, Row-Level Security for multi-tenant isolation, Storage), hosted in the UK or EU region
- Stripe (Billing, Invoicing, webhooks) and GoCardless
- E-signature provider (e.g. Dropbox Sign or Documenso) and ID verification provider (e.g. Yoti or Onfido). Recommend options with UK suitability and cost.
- Generating documents (DOCX/PDF) from templates
- Transactional email (e.g. Resend or Postmark); SMS optional
- Companies House API for name checks and company data
- LLM-assisted drafting of objects and public benefit statements, always reviewed by a person
- Full audit log, encrypted document storage, backups, environment separation (dev/staging/prod)

### 8b. Confirmed PRD decisions
- The MVP covers **all three jurisdictions** and includes the lead-generator portal, ongoing services, trustee ID checks with e-signature, and AI drafting.
- Sign-in: clients, trustees and partners use an email magic link (15 minutes) or Microsoft/Google SSO, with no passwords. Staff also use SSO or magic link, and **2FA is required for all staff.**
- In-app message threads for each case, plus email notifications.
- Consultations are booked through an embedded Cal.com or Calendly widget.
- Documents are stored encrypted inside the app.
- The MVP is in English only.
- The full PRD is the project doc "Charity Registration Service — PRD". Treat it as the source of truth.

### 8c. Brand (chosen: D2 · Ascent Ethical — corporate)
- Working name: **Ascent Ethical**. Before launch, check the name with Companies House, the trade mark register and domain availability, because an "Ascent Ethical Ltd" (financial advisers, Oldham) appears to exist.
- Logo: an indigo rounded square containing a white "A" or mountain-peak shape, with a coral tick as its crossbar. The wordmark is "Ascent" in Plus Jakarta Sans 800, with "ETHICAL" spaced out underneath.
- Colours: Indigo #1E1850 (logo square #231B5C), Slate #4B5065, Rule grey #D9DCE5, Mist #F4F5F8, White, and Coral #EE6A4C as a signal colour only (under 5% of any page).
- Type: IBM Plex Sans for headings and body; Plus Jakarta Sans for the logo only.
- Product UI style (updated in design, Stripe-like): cards with 12px corners, 1px #E6E8EF borders and a faint shadow on a #F7F8FA page; 8 to 10px corners on buttons and inputs; near-black #1B1D2A headings with tight letter spacing; status chips (green ok, amber waiting, red overdue, purple in review). Marketing pages keep the original D2 look.
- Source of truth: the "Brand Directions" design canvas (board D2) for the brand, and the "Ascent Ethical — Product Design" canvas for every product screen.

### 8d. Client guarantees (public promises — the app and terms must honour them)
1. A dedicated, named case manager for each client, from first chat to registration.
2. A fixed registration fee that never increases, however long the registration takes.
3. All regulator questions answered at no extra cost.
4. If an application we submitted is refused, we revise and resubmit it at no further charge.
- Do not mention refunds or money-back offers in marketing. Never promise approval.
- Landing page copy: warm, personal and benefit-led ("We don't stop until your charity is registered").

### 8e. Product design decisions (v2, 28 Nov 2026)
- **Naming:** "Applications", never "cases", in any screen staff or clients see. "Case manager" stays as the staff job title.
- **Admin menu:** Work (Pipeline, Enquiries, Applications, Inbox, Compliance), Business (Quotes, Finance, Partners), Admin (Users and roles, Settings).
- **Application detail tabs:** Overview, Intake answers, Documents, Trustees, Payments, Messages, Regulator, Audit log.
- **Client portal:** a simple CRM view of where the application is, what we need, documents and messages. Trustees sit inside the application and the Team page, not in the main menu.
- **Mobile:** app-like. At most 4 bottom tabs (Overview, Application, Documents, Messages); Services, Payments, Team, Account and Help sit in a burger menu. Admin on phones uses a slim top bar with a menu button.
- **Staff-led onboarding** is a first-class path: enquiry → consultation → new application wizard → one email with quote and portal invite → track sent/opened/joined/paid → payment link or recorded bank transfer (second Finance approval) → staff can fill in the form for the client, who confirms.
- **Regulator questions:** staff draft the reply; the client approves it in Messages before it is sent.
- **Outcome:** recording "Registered" triggers the client celebration page, trustee emails, the 25% offer, ID deletion in 30 days, final partner commission and a review request.
- **Services:** every CTA is "Book a consultation". Silver, Gold and Platinum first-year packages; single services in expandable rows. Existing clients get 25% off for 12 months.
- **ID documents:** visible only to the case manager and compliance, every view logged, deleted 30 days after registration.
- **Copy:** no em dashes; green ticks on lists of benefits; warm, plain English.
- Placeholder prices, stats and testimonials on the designs must be replaced with real ones before launch.

### 9. Working rules for Claude
- Work **one phase at a time**. Write outputs to `/docs` (or `/design`, `/app`) and stop for review at the end of each phase.
- Ask clarifying questions before starting a phase if anything **[TBD]** affects it.
- Never invent regulatory facts. Cite the official source, or flag the fact to be checked.
- Keep the services catalogue, regulator rules, document templates and commission rules **data-driven**, so admins can change them without code changes.
- Use UK English and UK conventions (GBP, DD/MM/YYYY).

### 9b. My desk and Ascent Assist (added 28 Nov 2026)
- **My desk** is the first item in every menu and the screen everyone lands on after sign-in. It is built from shared blocks filtered by role: Daily brief, Do now (ranked, max 7, each with a reason and one action), Ready for you (AI-prepared work awaiting approval), Waiting on others (with nudge), Coming up (7 days), Mentions, My numbers (staff only). Full per-role table: PRD module M20.
- **Ascent Assist** is the AI layer. Principle: Assist prepares, people decide. It appears as the daily brief, Ready for you cards, a side panel on any application, a ⌘K command bar, inline "Help me write this" for clients, and a full **Assist workspace** (history · chat with a live plan checklist · canvas where drafts are edited).
- Anything that creates, changes or sends something shows a **confirmation card** first (confirm / edit first / cancel / schedule), then a **receipt** with undo where possible. Autonomy per job is Off, Suggest or Automatic, set in Settings → Assist. Regulator replies always need a person. Full spec: PRD module M21.
- In the prototype, Assist responses are scripted mock data behind an `AssistService` interface so a real model can be plugged in later.

### 10. Repo layout and references
- `/docs/prd.md`: the PRD (source of truth for behaviour).
- `/design/README.md` and `/design/screens/*.dc.html`: every designed screen (source of truth for look and layout). Read the matching file before building any screen.
- `/prompts/`: the build prompts, run in order.
- App code lives in `/app` (Next.js App Router), shared UI in `/components`, mock data and service interfaces in `/lib`.
