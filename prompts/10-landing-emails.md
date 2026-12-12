# 10 · Landing page, booking, sign-in and emails

**Decision needed first:** ask me whether to build landing page V1 (`Main.dc.html`) or V2 (`LandingV2.dc.html`).

1. Landing page, production-ready: SEO metadata, Open Graph, structured data, fast images, "HR coming soon", clear "what we don't do", guarantees, every CTA "Book a consultation". No em dashes in copy.
2. Book a consultation (`BookConsultation`): date and time picker against mock availability (a Cal.com embed can replace it later).
3. Sign in (`ClientSignIn`): magic link and Google/Microsoft buttons (mocked).
4. Emails in `/emails` with React Email, matching `EmailTemplates` and `EmailJourney`: welcome, something needed, submitted, registered, receipt, consultation booked, your quote, check your constitution, Sarah filled in your form, quote reminder, team invite. Add a preview route.

Stop for review.
