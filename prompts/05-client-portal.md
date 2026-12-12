# 05 · Client portal

Read the client section of `/design/README.md`. Build each screen from its design file, in this order, checking each against its file at 1440px and 390px:

1. Welcome (`ClientWelcome`), Payment received (`ClientPaymentSuccess`)
2. Overview states (`ClientDashboard`, `ClientSubmitted`) as sections inside My desk / application status
3. Application form (`ClientIntake`) as a multi-part form with autosave, then Check answers (`ClientReview`), plus the "Help me write this" helper (`ClientIntakeAssist`, scripted via AssistService)
4. Quote and checkout (`ClientQuote`): add-on toggles, payment method choice, mocked Stripe step
5. Documents (`ClientDocuments`): needed banner, groups, restricted ID files, upload states
6. Messages (`ClientMessages`): conversations, thread, document request cards, "approve Sarah's draft reply" card
7. Constitution review (`ClientConstitution`), Services (`ClientServices`, expandable rows), Payments (`ClientPayments`)
8. Team and invites (`ClientTeam`, `ClientInvite`): roles, pending invites, invite modal with role-specific notes
9. Account (`ClientAccount`), Registered (`ClientRegistered`), Ask Assist (`ClientAssistChat`)
10. Empty, loading and error states (`ClientStates`) applied across the portal

Respect client roles (Owner, Contributor, Trustee, Viewer) everywhere. Stop for review after items 4 and 10.
