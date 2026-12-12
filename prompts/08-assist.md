# 08 · Ascent Assist (prototype)

Read PRD module M21 including "Assist workspace". Open `AdminAssistPanel`, `AdminCommand`, `AdminAssistChat`, `AdminAssistDone`, `AdminAssistBulk`, `AdminAISettings`, `ClientAssistChat`.

All responses are **scripted** in `MockAssistService` (no real model yet), but the UI and data flow must be real:

1. **Side panel** on any application: context label, suggested prompts, answers with source links.
2. **⌘K command bar** everywhere in admin: search plus natural-language actions that open in the workspace.
3. **Assist workspace** at `/admin/assist`: history list · chat with a live plan checklist (done / running / waiting) · canvas with tabs showing the work (email draft editable inline, quote, record, bulk list with per-item checkboxes).
4. **Confirmation cards** before any action that creates, changes or sends: lists each action, says what can and can't be undone, Confirm / Edit first / Cancel / Schedule.
5. **Receipts** after confirming: each action with status and link, undo window, follow-ups Assist will watch.
6. **Settings → Assist**: Off / Suggest / Automatic per job (regulator replies locked to need a person), usage, hours saved, cost cap, activity log.
7. Every Assist step writes an AuditEvent.
8. On phones the workspace uses a Chat / Canvas switch instead of side-by-side panes.

Design `AssistService` so a real LLM with tool calls can replace the mock in Phase 5 without UI changes. Stop for review.
