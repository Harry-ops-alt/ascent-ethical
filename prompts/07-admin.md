# 07 · Admin app

Read the admin, application detail and journey sections of `/design/README.md`. Build in this order, stopping for review after each group:

**A. Applications**
- Applications list (`AdminApplications`) with tabs, filters, bulk select; Pipeline board (`AdminPipeline`) with board/list switch
- Application detail (`AdminCase`) and its tabs: Intake answers, Documents, Trustees, Payments, Messages, Regulator, Audit log (`AdminApp*` files)

**B. Getting a client in** (the numbered journey on the canvas)
- Enquiries (`AdminEnquiries`), New application wizard (`AdminNewApplication`), Send quote and invite (`AdminSendQuote`), Awaiting deposit (`AdminAppOnboarding`), Take a payment modal (`AdminRecordPayment`), Fill in for client (`AdminFillForClient`)

**C. Doing the work**
- Drafting workspace (`AdminDrafting`), Compliance review (`AdminCompliance`), Submit (`AdminSubmit`), Record outcome modal (`AdminRecordOutcome`), Quote builder (`AdminQuoteBuilder`)

**D. Running the business**
- Inbox (`AdminInbox`), Finance (`AdminFinance`), Partners (`AdminPartners`), Users and roles (`AdminUsers`), Settings (`AdminSettings`)

Staff roles must change what is visible and what is enabled (for example, refunds only for Super Admin, approve-and-lock only when every compliance check passes, recorded payments need a second Finance approval).
