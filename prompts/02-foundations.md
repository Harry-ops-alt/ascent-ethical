# 02 · Foundations: design tokens, components and app shells

Read `CLAUDE.md` sections 8c, 8e and 9b, then open these design files to extract exact values: `design/screens/AdminDesk.dc.html`, `ClientDesk.dc.html`, `AdminApplications.dc.html`, `ClientQuote.dc.html`, `AdminAssistChat.dc.html`.

1. **Tokens** in `tailwind.config`: colours (navy #1E1850, ink #1B1D2A, slate #4B5065, faint #8A8FA3, border #E6E8EF, page #F7F8FA, coral #EE6A4C, green #1E7A4F, amber #8A5A00/#FFF4DB, red #B42318/#FDECEA, purple #4B3BB0/#EDEBFA), radii (card 12, control 8 to 10), the card shadow, type scale (30/38 page title, 18 section, 15 body, 13 meta).
2. **Components** (in `/components/ui`, typed, accessible, with variants): Button (primary, secondary, small), Card (with header and action), Chip (ok, warn, bad, info, mute, with dot), Avatar (initials, colour), ProgressBar, Stepper (done, current, upcoming with sub-labels), Tabs (underline and segmented), Table, Modal, Drawer (right side panel), ChoiceTile (radio and checkbox), Toggle, Field (input, select, textarea with label and help), FileDropzone, EmptyState, Skeleton, Alert, KeyValue list, Timeline, StatStrip.
3. **App shells:**
   - Client shell: left sidebar (logo, nav, case manager help card, user); on phones, a bottom bar with at most 4 tabs (My desk, Your application, Documents, Messages) and a burger sheet for the rest.
   - Admin shell: light sidebar with groups You (My desk, Assist), Work, Business, Admin; badges; signed-in user at the bottom. On phones, a slim top bar with a menu button opening the nav as a sheet.
   - Partner shell: top header nav.
   - Public shell: header and footer.
4. A `/styleguide` page showing every component and state.

Quality bar: WCAG 2.2 AA, visible focus, keyboard support for tabs, modals and drawers, no layout break from 360px to 1440px. Stop for review.
