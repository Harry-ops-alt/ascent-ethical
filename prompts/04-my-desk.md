# 04 · My desk (every role)

Read PRD module M20 and open `design/screens/AdminDesk.dc.html`, `AdminDeskLead.dc.html`, `ClientDesk.dc.html`, `ClientDeskTrustee.dc.html`.

Build My desk as one page per area (`/admin`, `/portal`, `/partner`) composed of shared blocks: DailyBrief, DoNow, ReadyForYou, WaitingOnOthers, ComingUp, Mentions, MyNumbers. `DeskService.getDesk(user)` returns which blocks and items each role sees, following the per-role table in M20:
- Case Officer, Compliance Manager, Finance, Super Admin (approvals, risk, team workload)
- Client Owner, Contributor, Trustee (checklist only, reduced nav), Viewer (read-only)
- Partner

Rules: Do now ranked by urgency with a reason on each row and one action; max 7 then "See all"; Ready for you items have Approve / Edit / Dismiss and nothing is sent without approval; nudge buttons; empty states that celebrate ("You're all clear"); on phones Do now and Ready for you come first.

Stop for review.
