/** Email templates (CLAUDE.md §4: automatic emails at every stage). Edited in Settings → Email templates. */
export type EmailTemplate = {
  key: string;
  group: "Getting started" | "During the application" | "Money" | "Outcome";
  trigger: string;
  subject: string;
  preview: string;
  heading: string;
  body: string[];
  highlight?: string;
  button: string;
  receipt?: [string, string][];
  on: boolean;
  sms?: boolean;
};

export const emailTemplates: EmailTemplate[] = [
  { key: "consult", group: "Getting started", trigger: "Consultation booked", subject: "Your consultation is booked for Tuesday 1 December", preview: "11:30 by video. Here’s your link.", heading: "See you on Tuesday, Hannah", body: ["Your free consultation with Sarah is booked for Tuesday 1 December at 11:30 by video.", "It helps to have to hand: what your group does, roughly what money comes in, and who might be a trustee. Don’t worry if you’re not sure. That’s what the call is for."], button: "Add to calendar", on: true, sms: true },
  { key: "quote", group: "Getting started", trigger: "Quote sent (with portal invite)", subject: "Your quote to register Kirkstall Youth Trust", preview: "£2,150 fixed. Your portal is ready.", heading: "Your quote is ready, Hannah", body: ["Thanks for talking to me today. Here’s your fixed price to register Kirkstall Youth Trust as a CIO.", "This link signs you straight into your own portal. No password needed."], button: "View quote and get started", on: true },
  { key: "quote-reminder", group: "Getting started", trigger: "Quote not opened after 3 days", subject: "Kirkstall Youth Trust: a quick reminder", preview: "Your quote is waiting. Any questions?", heading: "Any questions about your quote?", body: ["Just checking you got your quote. If your treasurer or committee want to talk it through, I’m happy to join a call.", "Your fixed price is held until 10 December."], button: "View your quote", on: true },
  { key: "welcome", group: "Getting started", trigger: "Deposit paid", subject: "Welcome to Ascent Ethical, Amina", preview: "Here’s what happens next, and who’s looking after you.", heading: "Welcome aboard, Amina", body: ["Thank you for choosing us to register Hope Kitchen Leeds. I’m Sarah, and I’ll be with you all the way to your charity number.", "Your first step takes about 10 minutes: tell us about your charity, invite your trustees and upload photo ID."], button: "Start your application", on: true },
  { key: "filled", group: "Getting started", trigger: "Staff filled in the form for the client", subject: "Sarah has filled in your form", preview: "Please check and confirm 3 answers.", heading: "Can you check what I’ve written?", body: ["Thanks for the chat, Hannah. I’ve filled in the first part of your form from what you told me.", "Please check it and confirm it’s right. Change anything you like."], button: "Check my answers", on: true },
  { key: "question", group: "During the application", trigger: "Case manager asks the client something", subject: "Sarah needs one thing from you", preview: "A quick answer keeps your application moving.", heading: "One quick question", body: ["To finish your application, I need to know when Hope Kitchen is open to the public.", "It takes a minute to answer, and your application can move on as soon as you do."], button: "Answer now", on: true, sms: true },
  { key: "constitution", group: "During the application", trigger: "Governing document ready to check", subject: "Please check your constitution", preview: "It takes about 10 minutes to read.", heading: "Your constitution is ready to check", body: ["I’ve written Northside’s constitution from your answers. It’s your charity’s rulebook, so please read it and approve it, or tell me what to change.", "I’ve added plain-English notes to the important parts."], button: "Read and approve", on: true },
  { key: "submitted", group: "During the application", trigger: "Submitted to the regulator", subject: "Your application is with the Charity Commission", preview: "Submitted today. Here’s what to expect.", heading: "Submitted. Well done!", body: ["Hope Kitchen Leeds has been submitted to the Charity Commission. They usually reply within 45 working days.", "If they have questions, we’ll answer them for you and only ask you when we must. We don’t stop until you’re registered."], button: "Track your application", on: true },
  { key: "payment", group: "Money", trigger: "Payment received", subject: "Payment received: £466.67", preview: "Thank you. Your receipt is inside.", heading: "Thanks for your payment", body: ["We’ve received your payment. You can download a full receipt any time from your portal."], button: "View receipt", receipt: [["Gold package, instalment 1 of 3", "£466.67"], ["Paid by Visa ending 4242", ""], ["Total paid", "£466.67"]], on: true },
  { key: "payment-failed", group: "Money", trigger: "Direct Debit failed", subject: "Your payment didn’t go through", preview: "We’ll try again on 23 November.", heading: "Your payment didn’t go through", body: ["We tried to take £700 by Direct Debit on 16 November. We’ll try again on 23 November, or you can pay by card now."], button: "Pay now", on: true, sms: true },
  { key: "registered", group: "Outcome", trigger: "Outcome recorded: Registered", subject: "You’re a registered charity!", preview: "Charity number 1209876. Time to celebrate.", heading: "Congratulations, you’re registered!", body: ["Hope Kitchen Leeds is now registered charity number 1209876. This is a huge moment, and you made it happen.", "As a client, you get 25% off our services for the next 12 months."], highlight: "1209876", button: "See what’s next", on: true },
];
