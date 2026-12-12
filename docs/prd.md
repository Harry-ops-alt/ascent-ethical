# Charity Registration Service — PRD

Nov 28, 2026 · @Harry

## Overview

We are building one platform that takes a UK charity from first enquiry to registration, then runs its ongoing services. The MVP covers all three UK regulators and four portals: landing page, client, admin and partner.

**Product surfaces:**

1. **Landing page.** Promotes the service, captures leads and books consultations through an embedded Cal.com or Calendly widget.
2. **Client portal.** A responsive web app for founders and trustees, covering intake, documents, declarations, quotes, payments, messages and ongoing services.
3. **Admin app.** Lets staff run cases, compliance, quotes, finance, partners, users and settings.
4. **Partner portal.** Lead generators see their referrals and commission.

**Goals:**

- First-submission approval rate well above the national average of about 53%, because every application is signed off by a Compliance Manager.
- Clients do most of the data entry themselves, guided by the portal. Staff time goes on review, not chasing.
- Each case's status, money and documents are visible to the right people, and only to them.
- Registered clients move straight into paid ongoing services.

**Non-goals:**

- Submitting to regulators through an API. None is available, so submissions stay manual and the platform records the reference numbers.
- Fundraising or marketing services for clients.
- HR services (shown as "coming soon" on the landing page only).
- Native mobile apps, and languages other than English, in the MVP.
- Automated commission payouts in the MVP. Finance records payouts by hand.

## What changed in v2

The design phase (25 to 28 Nov) settled the decisions below. Where they conflict with older wording further down, this table wins.

| Area | Decision |
| --- | --- |
| Brand | Ascent Ethical, corporate direction D2: navy #1E1850, coral #EE6A4C, IBM Plex Sans. Calm, Stripe-like product UI |
| Naming | "Applications", not "cases", everywhere staff and clients look. "Case manager" stays as the staff job title |
| Admin navigation | Light sidebar in three groups. Work: Pipeline, Enquiries, Applications, Inbox, Compliance. Business: Quotes, Finance, Partners. Admin: Users and roles, Settings |
| Application detail | Overview plus tabs: Intake answers, Documents, Trustees, Payments, Messages, Regulator, Audit log |
| Pipeline | Board and list views of the same applications. The list is the default entry point |
| Client portal | A simple CRM-style view: where the application is, what we need, documents, messages. Trustees live inside the application, not in the menu |
| Mobile | App-like on phones: at most 4 bottom tabs (Overview, Application, Documents, Messages); everything else in a burger menu. Admin screens get a slim top bar instead of the sidebar |
| Client team | Four roles: Owner, Contributor, Trustee, Viewer (see Users and roles). Only the Owner invites, for now |
| Staff-led onboarding | Staff can create the client, send the quote and portal invite in one email, take payment by link or record a bank transfer, and fill in the form on the client’s behalf |
| Regulator questions | Staff draft the reply; the client approves it in Messages before it is sent |
| Services | Every service CTA is “Book a consultation”. Silver, Gold and Platinum packages for the first year. Gift Aid and Finance management sit under services on offer |
| Existing clients | 25% off extra services for 12 months after registration |
| Copy | Warm sales voice with guarantees: fixed fee, free resubmission, “we don’t stop until you’re registered”. No refund or money-back wording. No em dashes |
| ID documents | Restricted to the case manager and compliance; every view is logged; deleted 30 days after registration |
| Sign-in | Email magic link, plus Google and Microsoft. No passwords |

## Users and roles

There are seven roles across three portals. Permissions are stored as data, so the Super Admin can adjust them without code changes. Every access to personal data is logged.

| Role | Portal | Who | Sign-in |
| --- | --- | --- | --- |
| Super Admin | Admin | The two partners | Email + password, magic link or Microsoft/Google SSO; 2FA required |
| Compliance Manager | Admin | Operations partner, later senior staff | As above; 2FA required |
| Case Officer | Admin | Delivery staff | As above; 2FA required |
| Finance | Admin | Part-time finance | As above; 2FA required |
| Client Lead | Client | Main contact for the charity | Email + password or magic link; SSO optional |
| Trustee | Client | Each proposed trustee | Magic link (invited by the Client Lead or staff) |
| Lead Generator | Partner | External referrers | Email + password or magic link |

**Permission matrix.** Key: F = full, R = read, A = assigned cases only, O = their own organisation or record only, — = no access.

| Capability | Super Admin | Compliance Mgr | Case Officer | Finance | Client Lead | Trustee | Lead Gen |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Leads and consultations | F | R | A | R | — | — | O (status only) |
| Case details and intake answers | F | F | A | R | O | O (own section) | — |
| Documents and uploads | F | F | A | — | O | O (own) | — |
| Trustee ID and declarations | F | F | A (status; images only when needed) | — | O (status) | O (own) | — |
| Governing document drafts | F | F (approve) | A (edit) | — | O (review) | R | — |
| Compliance sign-off | F | F | — | — | — | — | — |
| Mark as submitted / registered | F | F | A | — | R | R | — |
| Quotes | F | R | R | F | O (accept) | — | — |
| Invoices, payments, subscriptions | F | — | R (status) | F | O | — | — |
| Commission and payouts | F | — | — | F | — | — | O |
| Messages | F | F | A | R | O | O | — |
| Ongoing service requests | F | F (approve activities) | A | R | O | R | — |
| Users, roles, settings, templates | F | Templates and rules only | — | Pricing catalogue only | Invite trustees | — | — |
| Audit log | F | R | — | — | — | — | — |

### Client team roles

A client organisation can bring its whole team into the portal. Each person gets one of four roles; the Owner invites and removes people.

| Role | Who it is for | Can do |
| --- | --- | --- |
| Owner | The lead contact, usually the chair. One per organisation, transferable | Everything: approve the application, pay, see receipts, invite and remove people |
| Contributor | A project lead or volunteer coordinator doing the legwork | Answer questions, upload documents, message the case manager. Cannot pay or approve |
| Trustee | Every board member (legally required) | Complete the trustee checklist (details, eligibility, photo ID, declaration), follow progress, message |
| Viewer | An accountant, funder or adviser | See progress and documents. Never sees anyone’s ID or payment details |

Invites go by email (no account or password needed), last 7 days with one automatic reminder, and can be resent or cancelled. Each person’s ID and eligibility answers are private to them and the case manager. Staff see the client’s full team on the application.

## Registration journey

A case moves through nine stages. Compliance review is the gate: nothing reaches a regulator without sign-off.

&#91;embedded content: registration journey · 9 stages, 1 review loop\]

The portal shows each stage to the client. Milestone invoices are tied to stages (see M10), and each stage's service-level timer runs in the admin app.

### Staff-led journey, enquiry to charity number

Many clients start with a phone call, so staff must be able to run the whole journey for them. The client self-serve path is the same journey with steps 3 to 6 done by the client.

| # | Step | Who acts | What the system does |
| --- | --- | --- | --- |
| 1 | Enquiry arrives (website, phone, partner) | Staff | Logs it in Enquiries with source and partner attribution |
| 2 | Free 30-minute consultation | Client books, staff hold it | Public booking page; consultation notes saved on the enquiry |
| 3 | Create the application | Staff | 4-step wizard: client, charity (regulator, structure), package and quote, team. Duplicate check |
| 4 | Send quote and portal invite | Staff | One email (and optional text) with a magic link; reminder after 3 days; quote valid 14 days |
| 5 | Track the client | Staff | Sent, opened, joined, deposit paid; shows what the client looked at |
| 6 | Deposit paid | Client, or staff by link or recorded bank transfer | Stripe; recorded payments need a second Finance approval |
| 7 | Welcome and first steps | Client | Payment received page, then Welcome with 3 first steps |
| 8 | Application form | Client, or staff on their behalf | Staff-entered answers are marked and the client confirms them |
| 9 | Check answers and send | Client | Review page with two confirmations |
| 10 | Trustees invited and checked | Client invites, trustees act | Trustee checklist: details, eligibility, photo ID, typed signature |
| 11 | Drafting | Staff | Drafting workspace with AI suggestions tied to intake answers, version history |
| 12 | Constitution approval | Client | Plain-English notes on key clauses; approve or ask for a change |
| 13 | Compliance sign-off | Compliance | Checklist; approve locks until every check passes; second payment requested |
| 14 | Submit to the regulator | Staff | Pre-flight checklist, submission pack, reference and date recorded, client told |
| 15 | Regulator questions | Staff draft, client approves | Regulator tab with deadline; reply sent only after client approval (override available) |
| 16 | Outcome recorded | Staff | Charity number and letter saved; celebration page, trustee emails, 25% offer, ID deletion scheduled, commission finalised, review request |

## Functional requirements

There are 13 modules, all in the MVP. Each lists the key user stories and the acceptance criteria Claude Code should build and test against.

### M1. Landing page

- As a prospect, I can understand the service, see what's included and excluded, and book a free consultation.
  - The page has sections for: hero, how it works, structures and jurisdictions, services, "what we don't do", HR coming soon, FAQs and a partner sign-up call to action.
  - The booking widget is an embedded Cal.com or Calendly calendar. A booking creates a Lead with its source and any referral code.
  - The lead form captures name, email, phone, organisation, jurisdiction and a short description of the cause, and sends a confirmation email.
  - A `?ref=CODE` in the URL is stored for 90 days and attributed when the lead is created.
  - SEO metadata, schema markup and a cookie banner that defaults to declining non-essential cookies.

### M2. Authentication and onboarding

- As a user, I can sign in with email and password, a magic link, or Microsoft/Google SSO. Staff must also pass 2FA.
  - All accounts are invite-only, except the landing-page lead form and partner applications.
  - Converting a Lead to a Client sends the Client Lead an invite. The Client Lead or staff invite Trustees by email.
  - Sessions time out; staff sessions after 8 hours idle. Passwords meet NCSC guidance.

### M3. Intake and structure recommender

- As a founder, I answer a guided questionnaire, get a recommended structure and jurisdiction with the reasons, and can save my progress.
  - The questions branch on jurisdiction, purpose, beneficiaries, area of operation, expected income, assets, overseas activity and whether this is an existing organisation converting.
  - The recommender's rules come from the regulator rules matrix (data, not code). Its output shows the recommended structure, alternatives and why.
  - Staff can override the recommendation and must record a reason.
  - The portal shows percentage complete. Reminders go out after 3 and 7 days of inactivity.

### M4. Case pipeline

- As staff, I see every case on a kanban board and in a list, with filters by stage, jurisdiction, structure, assignee and partner.
  - Stages: Lead → Consultation → Quoted → Accepted → Intake → Documents → Trustee declarations → Drafting → Compliance review → Ready to submit → Submitted → Regulator query → Registered → Ongoing client. Lost and Withdrawn are exit states.
  - Each stage has entry criteria. For example, a case cannot reach Ready to submit without compliance sign-off.
  - Each stage has a service-level timer; breaches are shown and notify the assignee.
  - Tasks can be added to a case with an owner and a due date.

### M5. Documents and governing document generation

- As a Case Officer, I can generate the governing document from the right template, pre-filled from intake answers.
  - Templates are versioned for each structure and jurisdiction, for example CIO Foundation (England & Wales), SCIO, charitable company articles, trust deed, and association constitution.
  - Output is DOCX and PDF. The client reviews it in the portal and can leave comments.
  - A document checklist is set for each case type. Uploads are virus-scanned and stored encrypted, with versions kept.

### M6. AI drafting assistant

- As a Case Officer, I can ask AI to draft charitable objects and a public benefit statement from intake answers, then edit them.
  - Drafts are labelled "AI draft". They cannot reach the client or the compliance review until a staff member has edited and accepted them.
  - Prompts use the correct charitable purposes for the selected jurisdiction. No client data is used to train models.
  - Every draft, edit and acceptance is logged.

### M7. Trustee declarations, ID checks and e-signature

- As a trustee, I get an invite, confirm my details, complete the eligibility ("fit and proper") declaration for my jurisdiction, pass an ID check and e-sign.
  - The declaration wording is a versioned template for each regulator.
  - The ID check uses a certified UK provider. Only the pass/fail result and a reference are stored; ID images stay with the provider unless a policy says otherwise.
  - Signed PDFs are stored on the case. The Client Lead sees each trustee's status (Invited, In progress, Verified, Signed), not their personal details.
  - Automatic reminders go to trustees at 2, 5 and 10 days, and the Case Officer is alerted after 10 days.

### M8. Compliance review

- As a Compliance Manager, I work through a review queue, check each application against a checklist for its jurisdiction and structure, and approve it or return it with comments.
  - The checklist is configurable data. Every item must be ticked or marked not applicable, with a note.
  - Approval locks the application pack (a snapshot of the governing document and answers). Any later change sends it back for review.
  - Each case's sign-off records who approved it, when, and the checklist version.

### M9. Submission and regulator tracking

- As a Case Officer, I can export a submission pack, record that the case was submitted to the regulator (and to Companies House where needed) with the reference and date, and log regulator queries as tasks with deadlines.
  - The submission pack contains a summary of the answers in the order the regulator's form asks for them, plus all attachments.
  - Recording a charity number moves the case to Registered and triggers onboarding to ongoing services.

### M10. Quotes, payments and subscriptions

- As Finance or Super Admin, I can build a quote from catalogue items with editable prices, discounts, a payment schedule (deposit plus milestones) and an expiry date.
- As a client, I can view, accept and pay online by card (Stripe) or set up a Direct Debit (GoCardless).
  - Accepting the quote creates the invoices and the schedule. Each milestone invoice is released when its linked case stage is reached.
  - Ongoing services are billed as monthly subscriptions, by Direct Debit by default.
  - Payment status updates via provider webhooks. Failed payments trigger retries and notifications.
  - Refunds are recorded against the original payment and trigger commission clawback (M11).
  - The catalogue's VAT handling can be configured \[TBD\].

### M11. Lead generators and commission

- As a lead generator, I can apply, get a referral link and code, see my referred leads and their stage, and track pending, earned and paid commission.
- As Finance, I can set each partner's commission rate, see what is owed, record payouts and apply clawbacks.
  - Commission applies to registration-fee payments only. It is earned pro-rata as each payment clears.
  - A refund creates a negative ledger entry for the full related commission, which is netted against future payouts.
  - Attribution: first valid referral wins; an admin can override it with a reason.
  - Partners never see client contact details or documents.

### M12. Ongoing services

- As a registered client, I can see my active services, request a new service, submit activities for compliance checks, and track deadlines such as annual returns.
- As staff, I manage service requests as tasks, and Compliance Managers approve or reject activities with comments.
  - The upsell catalogue appears in the portal with a "request a quote" button.
  - The deadline calendar is generated from the charity's year-end and regulator. Reminders go out at 60, 30 and 7 days before each deadline.

### M13. Messaging, notifications and admin

- Each case has a message thread between the client and staff, with email notifications and attachments. Internal notes are visible to staff only.
- Email notification templates for every automation (see the automation inventory) can be edited in settings.
- In settings, the Super Admin manages users and roles, the rules matrix, templates, the checklist, the catalogue and branding.
- Dashboards show the pipeline by stage, approval rate, service-level breaches, revenue, monthly recurring revenue and partner performance.
- The audit log records every view and change of personal data, sign-off, payment and permission change. It can be exported.

### M14. Enquiries and consultations

- Enquiry list with status filters (open, consultation booked, quote sent, closed), source and partner attribution, first-reply time.
- Public consultation booking page: date and time picker, video or phone, confirmation and reminder emails.
- Consultation notes and tags on the enquiry; “Convert to application” carries everything across.

### M15. Staff-led onboarding

- New application wizard (client, charity, package and quote, team) with duplicate check and case manager workload shown.
- Send quote and portal invite in one email with preview; optional text, partner copy, auto-reminder.
- Early-state application view: invite sent, opened, joined, deposit paid; what the client viewed; nudge and resend.
- Take a payment: send a Stripe payment link, or record an offline payment (needs a second Finance approval).
- Fill in for the client: answers marked as staff-entered; client confirms by text and email.

### M16. Client team

- Team page grouped into Trustees, Team and Waiting to join, with check status per trustee.
- Invite flow: several emails at once, role picker with explanations, personal note, email preview.
- Invite acceptance page for the invited person; decline option; ownership transfer.

### M17. Drafting workspace

- Clause list coloured by state (edited, needs review, model wording).
- Editor with AI suggestions linked to the intake answers and regulator guidance; accept, partly accept or dismiss.
- Versions with compare; “Send to client to approve” opens the client’s constitution review.

### M18. Regulator correspondence

- Regulator tab per application: reference, caseworker, working-day count, timeline.
- Each question logged with its deadline, staff draft reply, client approval status and nudge.

### M19. Outcome and close

- Record registered or refused, charity number, date and letter.
- On save: client celebration page, trustee emails, 25% offer starts, ID deletion scheduled for 30 days, partner commission finalised, review request after 7 days.
- Refusal starts a free resubmission or appeal.

### M20. My desk

Every person who signs in lands on **My desk**: the first item in the left nav (and the first mobile tab), showing only what that person needs to do, in the order they should do it. It answers three questions in five seconds: what needs me now, what’s coming, and what am I waiting on.

**Why “My desk”.** It is personal, plain English and works for staff and clients alike. Alternatives considered: Home (vague), Inbox (sounds like email only), Today (hides upcoming work), Workspace (corporate).

**Building blocks (every desk is made of these, filtered by role):**

| Block | What it shows | Rules |
| --- | --- | --- |
| Daily brief | 2 to 3 sentences from Assist: what changed since you last looked, what to do first | Regenerated at sign-in and 08:00; links to each item |
| Do now | Your tasks ranked by urgency: overdue, due today, blocking someone else, at risk of missing a service level | Each row: what, which application, why it’s ranked here, one-click action. Max 7 shown, rest behind “See all” |
| Ready for you | Work Assist has already prepared: drafted replies, checked documents, filled gaps | Approve, edit or dismiss; nothing goes to a client or regulator without a person |
| Waiting on others | Things you’re blocked on: client answers, trustee signatures, compliance, regulator | Days waiting; nudge in one click; auto-nudge after the agreed delay |
| Coming up | Next 7 days: calls, deadlines, payments due | From tasks, consultations and regulator deadlines |
| Mentions and replies | Comments and messages that name you | Clears when read or answered |
| My numbers | 3 to 4 personal numbers (e.g. on-time rate, applications owned) | Shown to staff only; never a league table |

**Per role:**

| Person | Their desk leads with | Also shows |
| --- | --- | --- |
| Case Officer | Do now across their applications; Ready for you | Waiting on clients and trustees, today’s consultations, new enquiries assigned |
| Compliance Manager | Reviews waiting, oldest first, with service-level clock | Returned items that came back fixed, AI pre-check results |
| Finance | Failed payments, recorded payments to approve, payouts due | Overdue invoices, refunds needing Super Admin |
| Super Admin | Approvals only they can give; applications at risk; today’s business numbers | Team workload, stuck enquiries |
| Client Owner | What we need from you (with time estimates); where the application is | What the team and trustees still owe; messages; next payment |
| Contributor | Their assigned questions and uploads | Application progress |
| Trustee | Their checklist only (details, eligibility, ID, sign) | Progress once done |
| Viewer | Progress and recent updates (read-only) | Documents |
| Partner | Referrals needing a nudge; next payout | Earnings, referral link |

**Rules.** Empty states celebrate (“You’re all clear”) and suggest the next useful thing. Every item links to the exact screen and field. Tasks never duplicate across blocks. On phones, Do now and Ready for you come first; the rest collapses.

### M21. Ascent Assist (AI)

**Ascent Assist** is the AI layer that does the routine work before it reaches anyone’s desk, and helps with the rest. Principle: Assist prepares, people decide. Anything that leaves the building (to a client, trustee, regulator or partner) needs a person to approve it, unless an admin has switched that specific automation to automatic.

**Where it shows up:**

- **Daily brief** on My desk.
- **Ready for you** cards: finished drafts waiting for approval.
- **Assist panel**: a side panel on any application, aware of that application’s answers, documents, messages and rules. Ask it anything; it cites where each answer came from.
- **Command bar** (⌘K): search plus actions in plain English (“chase everyone waiting more than 5 days”).
- **Inline help** for clients and trustees: “Help me write this” on form questions, a plain-English explainer on legal text, a photo check before ID upload.

**What it does, by job:**

| Job | Assist does | Default autonomy |
| --- | --- | --- |
| Enquiries | Summarises the enquiry, suggests structure and package, drafts the first reply | Suggest |
| Consultation | Turns call notes into a structured summary and a draft quote | Suggest |
| Intake | Spots gaps and vague answers; drafts follow-up questions; helps clients word answers | Suggest |
| Documents | Reads uploads: type, expiry, name match, readability; extracts data into the record | Automatic check, person approves |
| Trustees | Runs register checks; flags issues with evidence | Automatic check, person decides |
| Chasing | Drafts and schedules reminders to clients and trustees | Automatic after admin opt-in |
| Drafting | Drafts objects, public benefit and constitution edits from answers and Commission guidance | Suggest |
| Compliance | Pre-checks the compliance checklist and links evidence; highlights mismatches (e.g. income vs projections) | Suggest |
| Regulator questions | Reads the question, drafts a reply from the record, sends it to the client to approve | Suggest |
| Finance | Matches bank transfers to invoices; flags failed payments and drafts the message | Suggest |
| Forecasting | Predicts each application’s finish date and risk of missing a service level | Automatic (internal only) |

**Autonomy levels** (set per job in Settings, by Super Admin): Off · Suggest (prepares, person approves) · Automatic (does it, person can undo; only for internal steps and opted-in chasers).

**Guardrails:**

- Shows its sources and a confidence level on every draft; low confidence says so plainly.
- Never promises approval or gives legal advice to clients; hands over to the case manager.
- ID documents are checked by the verification provider, not sent to the language model.
- UK or EU data processing, no training on client data, prompts and outputs kept in the audit log.
- Every AI action is labelled “Prepared by Assist” and shows who approved it.
- Usage and cost per month visible to Super Admin, with a monthly cap.

**Assist workspace (chat and canvas).** A full page in the admin menu (“Assist”, under My desk) where staff get work done by asking, and a lighter “Ask Assist” chat for clients.

- **Three panes:** conversation history; the chat, where Assist shows its plan as a live checklist (done, running, waiting for you); and a canvas where the work appears (email drafts, quotes, records, lists of reminders) and can be edited directly or by asking (“make it warmer”).
- **Headless actions:** anything Assist can do from a screen it can do from chat, across many records at once (“chase everyone waiting more than 5 days”). Bulk actions show each item with its own tick box, and Assist explains anything it left out.
- **Confirm before acting:** every action that creates, changes or sends something shows a confirmation card listing each action, what can be undone and what can’t. Options: confirm, edit first, cancel, or schedule.
- **Receipts:** after confirming, a summary of what was done, delivery status, links to each record, an undo window (24 hours for records; emails can’t be unsent) and follow-ups Assist will watch for.
- **Clients:** Ask Assist explains things in plain English and can do small jobs for the client (such as reminding a team member) after they confirm. It never changes the application, takes payment or contacts the regulator.
- Every message, plan, confirmation and result is stored in the audit log against the person who confirmed it.

**Measures of success:** hours saved per application, share of drafts approved without edits, time from enquiry to quote, overdue tasks per case officer, client satisfaction.

## Regulator rules matrix

The three regulators decide who must register in different ways. The app stores these rules as editable, versioned data, so the recommender, checklists and templates follow whichever version applies. Each rule records its source and the date it was last checked.

| Rule | England & Wales (Charity Commission) | Scotland (OSCR) | Northern Ireland (CCNI) |
| --- | --- | --- | --- |
| Who must register | CIOs at any income; other structures once income exceeds £5,000 ([CC21b](https://gov.uk/how-to-register-your-charity-cc21b)) | Any organisation wanting charitable status applies and must pass the charity test ([OSCR](https://www.oscr.org.uk/becoming-a-charity/what-is-a-charity/)) | All charities, whatever their size or income ([CCNI](https://niopa.qub.ac.uk/bitstream/NIOPA/17404/1/20231005-registering-your-charity-in-northern-ireland-v20.pdf)) |
| Incorporated structure | CIO (Foundation or Association) | SCIO: principal office must be in Scotland; at least 2 individuals apply as first members ([OSCR SCIO guide](https://www.oscr.org.uk/managing-a-charity/responsibilities-of-scios-and-other-legal-forms/scios-a-guide/3-setting-up-a-new-scio/)) | Charitable company; CIO availability to be checked |
| Charitable company | Companies House, then the Commission; a CIO name must not need Companies House approval | Companies House, then OSCR | Companies House, then CCNI |
| Trust / unincorporated association | Register once over £5,000 income | Apply to OSCR | Apply to CCNI |
| Application channel | Online "Apply to register a charity" service; available in Welsh | OSCR online application form | CCNI online service (to be checked) |
| Trustee declarations | Commission declaration form (to be checked) | Signed Trustee Declaration forms required with the application ([OSCR FAQs](https://www.oscr.org.uk/managing-a-charity/faqs/)) | CCNI declaration (to be checked) |
| Excepted / exempt cases | Some excepted charities (e.g. certain church denominations) register only above £100,000 | n/a (to be checked) | Some exempted charities (to be checked) |

Everything marked "to be checked" must be confirmed against current guidance from each regulator before launch. The Compliance Manager owns a quarterly review of all three.

## Automation inventory

Each automation is an event-driven rule with an editable template. "Full" automations need no staff action. "Assisted" automations prepare the work for a person to finish.

| # | Trigger | Action | Type |
| --- | --- | --- | --- |
| A1 | Lead form or booking submitted | Create Lead, attribute referral, confirmation email, alert staff | Full |
| A2 | Consultation completed | Create a draft quote from the intake summary | Assisted |
| A3 | Quote accepted | Create invoices and payment schedule, convert Lead to Client, invite Client Lead, start intake | Full |
| A4 | Intake inactive 3 or 7 days | Reminder email to the Client Lead | Full |
| A5 | Intake complete | Run the structure recommender, generate the document checklist, generate the governing document draft | Assisted |
| A6 | Trustee added | Send invite with declaration, ID check and e-signature steps | Full |
| A7 | Trustee step pending 2, 5 or 10 days | Reminder; alert Case Officer at 10 days | Full |
| A8 | All trustees signed and all documents received | Move to Drafting; request AI draft of objects | Assisted |
| A9 | Draft accepted by staff and client | Add to the compliance review queue; notify the Compliance Manager | Full |
| A10 | Compliance approved | Lock the pack, export the submission pack, move to Ready to submit | Full |
| A11 | Case reaches a milestone stage | Release the milestone invoice and collect payment | Full |
| A12 | Payment cleared | Update the invoice; post the pro-rata commission to the partner's ledger | Full |
| A13 | Refund issued | Post a full commission clawback | Full |
| A14 | Stage service level breached | Notify the assignee and Super Admin | Full |
| A15 | Charity number recorded | Move to Registered, welcome email, offer ongoing services, generate the deadline calendar | Full |
| A16 | Deadline approaching (60, 30, 7 days) | Remind the client and assigned staff | Full |
| A17 | Failed payment | Retry, notify the client and Finance, pause the subscription after the final retry | Full |

## Data model

The Organisation is the tenant boundary. Every client-side record belongs to one Organisation, and database row-level security enforces this.

| Entity | Key fields | Relationships |
| --- | --- | --- |
| User | email, name, auth methods, 2FA status | has many Memberships |
| Membership | role, scope (all / assigned / own) | links User ↔ Organisation or Partner |
| Organisation | proposed name, structure, jurisdiction(s), charity number, year-end | has Cases, Trustees, Subscriptions |
| Lead | source, referral code, contact, status | becomes Organisation; belongs to Partner (optional) |
| Case | type (registration / service), stage, assignee, service-level due date | belongs to Organisation; has Tasks, Documents, Messages, Reviews |
| IntakeResponse | question key, answer, version | belongs to Case |
| Trustee | name, email, role, declaration status, ID check reference | belongs to Organisation; linked to User |
| Document | type, version, storage key, virus-scan status, generated-from template | belongs to Case |
| Template | kind (governing document / declaration / email), jurisdiction, structure, version | used by Document, Notification |
| RuleSet | jurisdiction, rule key, value, source URL, last-checked date | read by recommender and checklists |
| ComplianceReview | checklist version, items, outcome, reviewer, timestamp | belongs to Case |
| Submission | regulator, reference, date, status | belongs to Case |
| Quote | line items, discount, schedule, expiry, status | belongs to Organisation; creates Invoices |
| Invoice / Payment | amount, provider (Stripe / GoCardless), status, linked stage | belongs to Quote or Subscription |
| Subscription | catalogue item, price, provider mandate, status | belongs to Organisation |
| CatalogueItem | name, category (core / set-up / ongoing), default price, VAT code | used by Quote, Subscription |
| Partner | name, type, commission rate, referral code, payout details | has Leads, CommissionEntries |
| CommissionEntry | amount (+/−), reason (earned / clawback / payout), payment reference | belongs to Partner |
| Task / Deadline | title, owner, due date, source automation | belongs to Case or Organisation |
| Message | thread, body, attachments, internal flag | belongs to Case |
| AuditEvent | actor, action, entity, before/after, IP, timestamp | append-only |

## Integrations and tech stack

The recommended stack keeps us on one TypeScript codebase with managed services, with data hosted in the UK or EU.

| Layer | Choice | Why |
| --- | --- | --- |
| Front end | Next.js (App Router), TypeScript, Tailwind | One codebase for the landing page and all three portals; good SEO for the landing page |
| Database, auth, storage | Supabase (Postgres, Auth, Storage, row-level security), EU/UK region | Row-level security for tenant isolation; built-in magic links, Microsoft/Google SSO and 2FA |
| Hosting | Vercel, with functions in the London region | Simple deploys and preview environments |
| Background jobs | Supabase cron and queues, or Inngest | Reminders, service-level timers and webhook processing |
| Card payments and subscriptions | Stripe (Invoicing, Billing, webhooks) | Quotes become invoices; card payments |
| Direct Debit | GoCardless | UK Direct Debit for milestones and subscriptions |
| E-signature | Documenso or Dropbox Sign | API-driven signing for trustee declarations \[choose one\] |
| ID verification | Yoti or Onfido (UK certified provider) | Trustee identity checks \[choose one\] |
| Documents | DOCX templating (docxtemplater) + PDF conversion | Governing documents and declarations |
| Email | Resend or Postmark | Transactional notifications |
| Booking | Cal.com or Calendly embed | Consultation booking without building our own |
| Company data | Companies House API | Name checks and company details |
| AI | Claude API | Drafting objects and public benefit statements, always reviewed by a person |
| Virus scanning | ClamAV or a provider scan on upload | Keeps uploads safe |
| Monitoring | Sentry + uptime monitoring | Errors and alerting |

## Non-functional requirements

The platform holds trustees' identity and personal data, so security and data protection are launch blockers, not later improvements.

- **Security:** 2FA required for all staff; role-based access plus row-level security; encryption in transit (TLS 1.2+) and at rest; least-privilege service keys; secrets in environment variables; rate limiting on auth and forms; OWASP Top 10 checks; a penetration test before launch.
- **UK GDPR:** register with the ICO; a lawful basis for each kind of data; privacy notice; data processing agreements with every processor; data protection impact assessment for ID checks; process for subject access and deletion requests; retention schedule (for example, ID check results kept for a fixed period after registration \[TBD\]).
- **Audit:** append-only audit log of personal data access, sign-offs, payments and permission changes; exportable for the ICO or regulators.
- **Accessibility:** WCAG 2.2 AA across all portals; keyboard navigation; plain-English content written for first-time founders.
- **Performance:** pages interactive in under 2.5 seconds on a mid-range phone over 4G; document generation in under 10 seconds.
- **Reliability:** 99.5% uptime target; daily backups with point-in-time recovery; separate dev, staging and production environments.
- **Maintainability:** rules, templates, checklists, the catalogue and commission rates editable by admins without a deploy; typed API; automated tests for permissions, payments and commission maths.
- **Localisation:** English only in the MVP; the copy is structured so Welsh and community languages can be added later.

## MVP scope and release plan

The MVP is deliberately broad: all three jurisdictions and all 13 modules. To keep it achievable, it is built in increments, each shippable to staff for internal testing before the next begins.

| In MVP | Phase 2 |
| --- | --- |
| England & Wales, Scotland and Northern Ireland | Welsh and community-language portals |
| All four structures, including conversions | Native mobile apps |
| Lead-generator portal; manual payouts | Automated payouts (Stripe Connect) |
| Trustee ID checks + e-signature | HR services module |
| AI drafting with human review | Expense Plus integration (once confirmed) |
| Ongoing services, deadlines and compliance checks | Microsoft 365 / SharePoint provisioning automation |
| In-app messages + email | SMS / WhatsApp notifications |
| Stripe + GoCardless, quotes, milestones, subscriptions | Client self-serve upgrades and downgrades of services |

**Screen inventory.** Every screen below is designed, desktop and phone, on the [product design canvas](https://claude.ai/artifact/3WRPSAMTZm9DRoDH62Yz5n). Build from the canvas, not from older descriptions here.

| Area | Screens |
| --- | --- |
| Public | Landing page (V1, V2), Book a consultation, Sign in, Partner sign-up |
| Client portal | Welcome, Overview (to-dos), Overview (submitted), Application form, Check answers, Quote and checkout, Payment received, Documents, Messages, Constitution review, Services, Payments, Team, Invite people, Account, Registered, Empty/loading/error states |
| Invited people | Accept invite, Trustee checklist (eligibility, photo ID, sign declaration) |
| Admin | Pipeline (board), Enquiries, Applications (list), New application, Send quote and invite, Application awaiting deposit, Take a payment, Fill in for client, Drafting workspace, Compliance review, Submit to regulator, Record outcome, Quote builder, Inbox, Finance, Partners, Users and roles, Settings |
| Application detail tabs | Overview, Intake answers, Documents, Trustees, Payments, Messages, Regulator, Audit log |
| Partner portal | Dashboard (earnings, referral link, funnel, referrals, commission activity) |
| Emails | Welcome, Sarah needs one thing, Submitted, Registered, Payment receipt, Consultation booked, Your quote, Check your constitution, Sarah filled in your form, Quote reminder |

**Build increments (each ends with a review):**

1. Foundations: auth, roles, row-level security, organisations, audit log, settings, rule and template stores.
2. Landing page, leads, booking, referral attribution.
3. Intake, recommender, case pipeline, tasks, messaging.
4. Documents, governing document generation, AI drafting.
5. Trustee declarations, ID checks, e-signature.
6. Compliance review, submission pack, regulator tracking.
7. Quotes, Stripe, GoCardless, invoices, subscriptions.
8. Partner portal, commission ledger, clawbacks, payouts.
9. Ongoing services, deadline calendar, dashboards.
10. Hardening: penetration test, accessibility audit, data protection impact assessment, load test, launch.

## Analytics and success metrics

The events below feed the KPIs in the business plan. They are tracked server-side and contain no personal data.

| Event | Properties | Feeds metric |
| --- | --- | --- |
| lead\_created | source, referral partner, jurisdiction | Leads per month, partner share |
| consultation\_booked / completed | lead id | Consultation conversion |
| quote\_sent / accepted / expired | value, structure, jurisdiction | Quote conversion, average fee |
| intake\_completed | days since acceptance | Time to intake |
| trustee\_verified / signed | days since invite | Trustee friction |
| compliance\_approved / returned | checklist items failed | Quality hotspots |
| case\_submitted | regulator, days since acceptance | Time to submission |
| regulator\_query\_logged | regulator, topic | Query rate |
| case\_registered / refused | regulator, structure | Approval rate (headline) |
| payment\_cleared / failed / refunded | provider, amount | Revenue, failure rate |
| subscription\_started / cancelled | catalogue item | Monthly recurring revenue, churn |
| commission\_earned / clawed\_back / paid | partner, amount | Partner economics |
| sla\_breached | stage | Delivery health |

**MVP success, measured after the first 10 registrations:** approval rate above 53%; a median time from quote acceptance to submission that we set as the baseline; at least one in five registered clients on a subscription; and no data protection incidents.

## Open questions

- [ ] Choose providers: e-signature (Documenso or Dropbox Sign) and ID verification (Yoti or Onfido), comparing cost per check
- [ ] Retention periods for ID check results, declarations and closed-case documents
- [ ] VAT treatment of fees and how prices are shown on quotes
- [ ] Default commission rate and minimum payout amount
- [ ] Milestone schedule template (for example 30% deposit, 35% at compliance sign-off, 35% at submission)
- [ ] Refund policy if a regulator refuses an application
- [ ] Expense Plus: in-house or third-party, and whether it has an API
- [ ] Confirm every "to be checked" item in the regulator rules matrix, including CIO availability and the online channels in Northern Ireland
- [ ] Governing document templates: write our own, or license model documents (check copyright and permission)
- [ ] Name check for Ascent Ethical: trademark, Companies House and domain
- [ ] Real prices: registration fee, Silver, Gold and Platinum packages, and add-ons (screens use placeholders)
- [ ] Terms of the 25% existing-client offer: which services, how long, any cap
- [ ] Partner rules: commission rate, 14-day reversal window, £50 minimum payout
- [ ] Payment plans offered: instalments, Direct Debit, or both
- [ ] Where ID documents are stored, and confirm the 30-day deletion rule
- [ ] Landing page: V1 or V2
- [ ] Can Contributors invite people, or only the Owner?
- [ ] Replace placeholder stats and testimonial on the sign-in page with real ones before launch

## Sources

- [Charity Commission: How to register a charity (CC21b)](https://gov.uk/how-to-register-your-charity-cc21b)
- [OSCR: What is a charity](https://www.oscr.org.uk/becoming-a-charity/what-is-a-charity/), [Setting up a new SCIO](https://www.oscr.org.uk/managing-a-charity/responsibilities-of-scios-and-other-legal-forms/scios-a-guide/3-setting-up-a-new-scio/), [FAQs](https://www.oscr.org.uk/managing-a-charity/faqs/)
- [CCNI: Registering your charity in Northern Ireland](https://niopa.qub.ac.uk/bitstream/NIOPA/17404/1/20231005-registering-your-charity-in-northern-ireland-v20.pdf)
- Business plan: Charity Registration Service — Business Plan (in this project)
