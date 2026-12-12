# Design reference

Every screen from the "Ascent Ethical — Product Design" canvas, as HTML. Build from these screen for screen.

**How to read the files.** Each `.dc.html` is a design-canvas file: plain HTML with inline styles inside `<x-dc>`. `{{ name }}` marks a value supplied by a small script at the bottom (sample data or UI state), `<sc-if>` shows a block conditionally, `<sc-for>` repeats one. `support.js` is the canvas runtime and is not needed. Treat the inline styles as the spec for spacing, colour, type and radius; rebuild them as Tailwind and shared components.

**Phones.** Every screen was designed to work at 390px wide. The rules: layouts collapse to one column (`.g2`), `.hide-m` hides on phones, the client sidebar becomes a 4-tab bottom bar plus a burger sheet, and the admin sidebar becomes a slim top bar with a menu button. On the Assist workspace, phones get a Chat / Canvas switch at the top instead of side-by-side panes.

## Landing page (V1 and V2)

| File | Screen |
|---|---|
| `screens/Main.dc.html` | V1 · Full copy |
| `screens/LandingV2.dc.html` | V2 · Tighter, two audiences |

## Client portal · desktop

| File | Screen |
|---|---|
| `screens/ClientDashboard.dc.html` | Client · Overview |
| `screens/ClientIntake.dc.html` | Client · Your application |
| `screens/ClientTrustees.dc.html` | Trustee · Sign-off from email invite |
| `screens/ClientQuote.dc.html` | Client · Payments (accept quote) |
| `screens/ClientSubmitted.dc.html` | Client · Overview, application with regulator |
| `screens/ClientDocuments.dc.html` | Client · Documents (application submitted) |
| `screens/ClientMessages.dc.html` | Client · Messages |
| `screens/ClientServices.dc.html` | Client · Services |
| `screens/ClientSignIn.dc.html` | Client · Sign in |
| `screens/ClientWelcome.dc.html` | Client · First-time welcome |
| `screens/ClientRegistered.dc.html` | Client · You’re registered! |
| `screens/ClientPayments.dc.html` | Client · Payments |
| `screens/ClientAccount.dc.html` | Client · Your account |
| `screens/ClientStates.dc.html` | Client · Empty, loading and error states |
| `screens/ClientTeam.dc.html` | Client · Team |
| `screens/ClientInvite.dc.html` | Client · Invite people |
| `screens/ClientInviteAccept.dc.html` | Client · Accept invite (invited person) |

## Admin app

| File | Screen |
|---|---|
| `screens/AdminPipeline.dc.html` | Admin · Pipeline (board view) |
| `screens/AdminApplications.dc.html` | Admin · Applications (list) |
| `screens/AdminCase.dc.html` | Admin · Application detail |
| `screens/AdminCompliance.dc.html` | Admin · Compliance review |
| `screens/AdminQuoteBuilder.dc.html` | Admin · Quote builder |
| `screens/AdminUsers.dc.html` | Admin · Users and roles |
| `screens/AdminInbox.dc.html` | Admin · Inbox (staff messages and notes) |
| `screens/AdminFinance.dc.html` | Admin · Finance (invoices, failed payments, commission) |
| `screens/AdminPartners.dc.html` | Admin · Partners |
| `screens/AdminSettings.dc.html` | Admin · Settings (packages, offers, checklists) |

## Application detail · tabs

| File | Screen |
|---|---|
| `screens/AdminAppIntake.dc.html` | Application · Intake answers |
| `screens/AdminAppDocuments.dc.html` | Application · Documents |
| `screens/AdminAppTrustees.dc.html` | Application · Trustees |
| `screens/AdminAppPayments.dc.html` | Application · Payments |
| `screens/AdminAppMessages.dc.html` | Application · Messages |
| `screens/AdminAppAudit.dc.html` | Application · Audit log |

## Partner portal

| File | Screen |
|---|---|
| `screens/PartnerPortal.dc.html` | Partner · Overview |
| `screens/PartnerSignup.dc.html` | Partner · Sign up |

## Emails

| File | Screen |
|---|---|
| `screens/EmailTemplates.dc.html` | Emails · Client templates |
| `screens/EmailJourney.dc.html` | Emails · getting a client started |

## Getting a client in, start to finish · desktop (in order)

| File | Screen |
|---|---|
| `screens/BookConsultation.dc.html` | 1. Public · Book a consultation |
| `screens/AdminEnquiries.dc.html` | 2. Admin · Enquiries |
| `screens/AdminNewApplication.dc.html` | 3. Admin · New application (4 steps, clickable) |
| `screens/AdminSendQuote.dc.html` | 4. Admin · Send quote and invite |
| `screens/AdminAppOnboarding.dc.html` | 5. Admin · Application, awaiting deposit |
| `screens/AdminRecordPayment.dc.html` | 6. Admin · Send payment link / record payment (clickable) |
| `screens/ClientPaymentSuccess.dc.html` | 7. Client · Payment received |
| `screens/AdminFillForClient.dc.html` | 8. Admin · Fill in the form for the client |
| `screens/ClientReview.dc.html` | 9. Client · Check answers and send |
| `screens/TrusteeID.dc.html` | 10. Trustee · Photo ID |
| `screens/TrusteeSign.dc.html` | 11. Trustee · Sign declaration |
| `screens/AdminDrafting.dc.html` | 12. Admin · Drafting workspace (constitution) |
| `screens/ClientConstitution.dc.html` | 13. Client · Review and approve constitution |
| `screens/AdminSubmit.dc.html` | 14. Admin · Submit to the Charity Commission |
| `screens/AdminAppRegulator.dc.html` | 15. Application · Regulator tab |
| `screens/AdminRecordOutcome.dc.html` | 16. Admin · Record outcome and close |

## My desk and Ascent Assist (AI) · desktop

| File | Screen |
|---|---|
| `screens/AdminDesk.dc.html` | My desk · Case Officer |
| `screens/AdminDeskLead.dc.html` | My desk · Super Admin |
| `screens/AdminCommand.dc.html` | Command bar (⌘K) with Assist |
| `screens/AdminAssistPanel.dc.html` | Assist panel on an application |
| `screens/AdminAISettings.dc.html` | Settings · Assist (AI) controls |
| `screens/ClientDesk.dc.html` | Client · My desk (Owner) |
| `screens/ClientDeskTrustee.dc.html` | Client · My desk (Trustee) |
| `screens/ClientIntakeAssist.dc.html` | Client · Help me write this |

## Assist chat and canvas · desktop

| File | Screen |
|---|---|
| `screens/AdminAssistChat.dc.html` | Assist · plan, draft in canvas, confirm |
| `screens/AdminAssistDone.dc.html` | Assist · done, receipt and undo |
| `screens/AdminAssistBulk.dc.html` | Assist · bulk action with per-item approval |
| `screens/ClientAssistChat.dc.html` | Client · Ask Assist (chat with confirm) |
