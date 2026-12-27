# CBC Holiday Challenge: prototype

A mobile-first, accessible prototype of the Claude Builders Club Holiday Challenge for University of Ghana students. Built with React, TypeScript and Vite. It uses local demo data only: no backend, no external APIs and no real authentication.

## Run it

```bash
npm install
npm run dev          # http://localhost:5173
```

| Command | What it does |
| --- | --- |
| `npm run build` | Type-checks, then builds to `dist/` |
| `npm run preview` | Serves the production build |
| `npm test` | Unit tests for validation, schedule, status and countdown logic (Vitest) |
| `npm run test:e2e` | End-to-end flows on mobile (Pixel 7) and desktop viewports (Playwright) |
| `npm run audit:ui` | Fails if any emoji character or CSS/SVG gradient appears in source or build |

The end-to-end tests use the Microsoft Edge already installed on Windows (`channel: 'msedge'` in `playwright.config.ts`). On macOS or Linux, change it to `'chrome'`, or run `npx playwright install chromium` and remove the `channel` line.

For a static host, serve `dist/` with a single-page-app fallback to `index.html`. On Vercel this is automatic for Vite projects.

## Trying it as a reviewer

Open **Demo controls** (footer, or "Explore demo mode" on the home and sign-in pages). You get a fictional student with one saved entry and one missed challenge. From the same page you can:

- move the **demo clock** (forward one hour or one day, to 15 seconds before a deadline, to just before the next challenge opens, or past the final challenge to see the no-open-challenge state);
- **simulate a failed save** to check error handling;
- **reset** all demo data, with a confirmation step.

A teal banner says when demo mode or a shifted demo clock is active.

## Pages

| Route | Page |
| --- | --- |
| `/` | Home: identity, Join / Sign in (replaced by Today's challenge and Profile after sign-in), today's challenge, six-step journey |
| `/challenges` | Today's shortcut, progress tracker, All / Open / Upcoming / Past filters, six cards |
| `/challenges/:id` | Brief, requirements, deadline, live countdown, Submit (open), opening time (upcoming), read-only (past) |
| `/challenges/:id/submit` | Entry form with validation, duplicate protection and deadline handling |
| `/challenges/:id/submitted` | Success confirmation, shown only after a real save |
| `/me/submissions`, `/me/submissions/:id` | My entries with Submitted / Pending / Missed, plus a read-only entry view |
| `/profile` | Name, GitHub and LinkedIn with inline HTTPS and domain validation |
| `/sign-in`, `/join` | Separate forms, password visibility toggle, return destination, demo entry |
| `/rankings`, `/community` | Illustrative content with fictional people |
| `/demo` | Demo controls |

## File structure

```
src/
  main.tsx, App.tsx          entry and routes
  styles/tokens.css          colour, type, spacing and radius tokens
  styles/global.css          all component styles
  state/storage.ts           localStorage schema and demo seed (no passwords ever stored)
  state/AppState.tsx         app context: clock, session, entries, profile, demo actions
  data/challenges.ts         six illustrative challenges and the schedule builder
  data/community.ts          fictional rankings and posts
  lib/time.ts                GMT formatting and countdown maths
  lib/status.ts              Open / Upcoming / Past and Submitted / Pending / Missed rules
  lib/validation.ts          email, password, URL (GitHub, LinkedIn, HTTPS) and form validators
  components/                Layout (header, mobile nav, pause control), cards, countdown,
                             badges, progress tracker, form fields, outline icon set
  pages/                     one file per page
scripts/audit-ui.mjs         emoji and gradient audit
tests/e2e/flows.spec.ts      Playwright flows
```

## Design rationale

**Next action first.** Students arrive on a phone between activities, so every page answers "what should I do now?" The open challenge appears as the first block on Home and Challenges, with one primary button that goes straight to it. If nothing is open, the same block says when the next challenge opens, or links to final rankings.

**Palette.** White and orange are primary. The orange `#F47732` is used for fills, the progress bar, the wordmark tile and accents. Buttons with white text use the darker `#B7460C` (5.4:1), because white on the brand orange fails contrast. Teal `#087F82` is the secondary accent for info, demo mode and the "Submitted" state. Navy `#17233D` carries text and structure. All colours are flat; the audit script enforces "no gradients".

**Status system.** Open cards are light green, Upcoming light red, and Past charcoal with white text (15.9:1). Colour is never the only signal. Every status has a text label and an outline icon (clock, calendar, lock), and every entry state has its own icon (check, hourglass, cross). Links and the focus ring switch to light orange on charcoal so focus stays visible.

**Typography.** Body text is Atkinson Hyperlegible, designed for legibility, with Bricolage Grotesque for headings and the wordmark. Both are bundled locally, with no font CDN. The base size is 17px, and all controls are at least 44px tall.

**Wordmark.** An orange "CBC" tile with a small teal "9am sun" dot. It works at favicon size and does not copy the existing site's branding.

**Deadlines you can trust.** All times are shown in GMT. Countdowns use the real deadline and stop at zero. Status flips the second a challenge closes. If the deadline passes while a student is mid-form, the form stays on screen with their text, shows a closed notice and disables submission. The save function also re-checks the deadline. For screen readers the ticking digits are hidden. Instead there is a static sentence with the exact deadline and one polite announcement when time runs out.

**Honest saving.** An entry is written to storage before the success page can show, and the success page redirects away if no saved entry exists. A failed save (real or simulated) shows "Your entry was not saved" and keeps every field. The submit button locks while saving, so a double tap cannot create a duplicate. There is one entry per challenge, editable until the deadline.

**Forms.** Labels are visible above fields, with hints and examples (`https://github.com/your-username`). Errors appear inline next to the field and in a focused summary at the top. Once a field shows an error, it re-checks as you type, so the error clears when fixed and the layout does not jump under your next tap.

**URL safety.** Profile and repository links must use `https://`. The hostname must match exactly (`github.com` / `www.github.com`; `linkedin.com`, `www.` or a two-letter country subdomain), so `github.com.evil.io`, `evilgithub.com`, `user@host` tricks, custom ports and non-ASCII look-alike letters are all rejected, each with a specific message.

**Navigation.** On phones a sticky bottom bar holds Challenges, Rankings, Entries and Profile. The Pause / Resume control sits at its right end as a distinct navy segment, so it is bottom-right and labelled but can never cover content or nav items. On desktop it floats bottom-right, and the content column keeps a reserved right gutter so the button never covers anything. Page padding means the end of every page scrolls clear of fixed controls. On route change, focus moves to the new page's heading, and a skip link is the first tab stop.

**Motion.** Decorative motion is limited to the open-status pulse, the slowly turning sun rays, card hover lift, the progress fill and the success tick. Pause stops all of these. It defaults to paused when the system asks for reduced motion. It never affects countdowns, navigation or saving.

**No repeated choices.** On Home the hero offers Join and Sign in, so the header does not repeat them. After sign-in they are replaced by Today's challenge and Your profile.

## Verification performed

- `tsc` strict type-check: passes.
- 32 unit tests: URL validation including look-alike domains, schedule and status boundaries, the no-open-challenge state, entry states, and the countdown stopping at zero.
- 26 Playwright tests in Edge, on Pixel 7 and 1366px desktop viewports: home, filters and charcoal contrast, protected-route return after joining, the full submission flow with invalid then valid input and a double-click submit, the honest failed save, profile URL validation, live countdown expiry mid-form, the no-open-challenge state, demo reset, pause control, skip link and heading focus, no emoji in visible text on 12 pages, mobile nav and pause segment layout, 44px touch targets, and desktop pause overlap at 1024, 1280, 1366 and 1920px widths.
- `npm run audit:ui`: no emojis and no gradients in source or build.
- Full-page screenshots reviewed by eye on mobile and desktop. These caught and fixed unreadable titles on Past cards, low-contrast date labels on the past header, the desktop pause overlap, and a below-the-fold Submit button on phones.

## Limitations

- **Protected reference screens were not inspected.** The public homepage was read. `/challenges` shows a sign-in page to anonymous visitors, so the challenge, entries and profile screens here are design proposals, not reproductions.
- **Prototype data only.** Accounts, entries and profiles live in this browser's localStorage. Join does not create a real account, and any password is accepted at sign-in for an account that exists in this browser. Passwords are never stored or sent. There is no password reset.
- **Illustrative content.** Challenge titles and briefs, rankings, points and community posts are invented. Schedule dates are generated from the day you first open the prototype (challenge 3 opens at 09:00 GMT that day) and stay fixed until you reset the demo.
- **Not automated.** There is no audit with a real screen reader (NVDA, VoiceOver or TalkBack). Semantics, live regions and focus order were built for it and checked structurally. Only Edge (Chromium) was tested, not Safari or Firefox.
