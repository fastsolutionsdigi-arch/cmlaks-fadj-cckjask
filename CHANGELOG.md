# Lane Prototype Changelog

## New dashboard and WhatsApp inbox (branch `dashboard-redesign`)

The current dashboard (`web/dashboard.html`) is kept as it was, so the two can be compared.

**New pages**
- `web/dashboard-new.html`: the headline says what needs doing. Urgent list first, then one lane per instructor, key numbers, the day by hour, WhatsApp, common jobs and this month. Every count is worked out from one list of classes, the same day the Scheduler shows (43 classes).
- `web/dashboard-compare.html`: current and new side by side, as owner or admin, on laptop or phone.
- `web/whatsapp.html`: WhatsApp inbox modelled on the Nodexo CRM inbox. Tabs, search, 24-hour reply window, assign, mark done, team notes, quick replies with `/`, approved messages, learner details, connection screen.

**How it behaves**
- A fix changes everything that depends on it: the headline, the lane, the free-slot count, the hour chart and the learner's chat.
- A problem stays on the list until it is solved. "Call Anil" becomes "Waiting for Anil".
- Owner and admin get different lists, as in the notifications table of the product PDF.
- Instructor scores follow the printed formula (40/40/20, 5 stars = 100%). The Instructors page still shows the older scores.
- Learner and instructor replies are simulated after a few seconds. Nothing is sent and nothing is saved.

**Shared files touched**
- `assets/js/app.js`: WhatsApp in the menu, `?open=` links that open a dialog, an `app:role` event, free-slot badge set to 4 to match its board, bell alert corrected to Harsh and Rajesh.
- `web/student-profile.html`: the WhatsApp button opens Kavya's chat.

**To remove the comparison later:** delete `compare.css`, `compare.js`, `dashboard-compare.html` and the two lines that load them in each dashboard.

---

## Summary
Polished the static HTML/CSS/JS prototype for **Lane** (Sea Link Driving School, Andheri West) across design tokens, motion choreography, accessibility, responsive 375 px layouts, and role-specific workflows while preserving every `data-*` hook, Lucide icons (`0.468.0`), and Geist + Hind typography.

---

## Documentation Added / Updated
- **`PRODUCT-UNDERSTANDING.md`** *(new)*: Product overview, core OTP-to-rating rule, 8-step class flow, 9-stage learner journey, role permissions, and full screen map.
- **`UX-AUDIT.md`** *(new)*: Before/target/after step counts for the 5 most frequent tasks per role plus file:line audit of UI, UX, contrast, motion, and responsive issues.
- **`MOTION.md`** *(new/updated)*: Full motion specification covering `:root` duration/easing tokens (`--dur-1`..`--dur-4`, `--ease-out`, `--ease-in-out`, `--ease-spring`), triggers, and `prefers-reduced-motion` behaviour.
- **`CHANGELOG.md`** *(this file)*: Complete summary of changes and rationale.

---

## Changes by Area

### 1. Design Tokens, Visual Polish & Shared Styles (`assets/css/app.css`)
- **Motion tokens**: Added `--dur-1` (`120ms`), `--dur-2` (`200ms`), `--dur-3` (`320ms`), `--dur-4` (`600ms`), `--ease-out`, `--ease-in-out`, `--ease-spring` to `:root`.
- **Contrast (WCAG AA)**: Darkened `--muted` (`#545E59`), `--faint` (`#65706B`), `--yellow-ink` (`#735300`), and `--rose` (`#B83B6E`) so labels and small text meet ≥ 4.5:1 contrast.
- **Consistent radii**: Standardized `--r-xl: 24px` (page cards, modals, popovers), `--r-lg: 20px` (phone cards, Kanban columns, scheduler), `--r-md: 14px` (buttons, inputs, selects, Kanban cards, KPI tiles), and `--r-sm: 10px` (chips, small buttons, timeline segments).
- **Unified status system**: Aligned `.st-*` and `.pin.*` colours (`On the way` = blue, `Waiting for OTP` = yellow, `Running` = green with gentle breathe, `Late` = red with slow blink, `Break` = violet, `Idle/Free` = neutral grey).
- **44 px phone touch targets**: Enlarged `.round-btn`, `.phone .chip`, `.tabbar button`, and `.star-pick button` to ≥ 44×44 px.
- **States & Print**: Added `.skeleton` shimmer / `.skel-map`, `.empty-state`, `.error-state`, and an A4 `@media print` stylesheet for Forms 14, 15, 5 and receipts.
- **Responsive 375 px fixes**: Added `min-width: 0` on `.stack` and `.grid > *`, hid the closed mobile sidebar with `visibility: hidden` below 1100 px (preventing box-shadow peek), and tuned breakpoints at 1280, 1100, 768, and 480 px.
- **Reduced motion**: `@media (prefers-reduced-motion: reduce)` stops all looping animations and replaces spatial slides/scales with short `120ms` opacity fades.

### 2. Shared Shell & Phone Runner (`assets/js/app.js`, `assets/js/phone.js`)
- **`assets/js/app.js`**:
  - Replaced the static sidebar branch toast with an interactive branch switcher (`#branchBtn` / `#branchPop`) featuring **Andheri West**, **Borivali West**, **Thane West**, and **Bandra West**, plus a 1-click **Add demo branch** action (Powai, Dadar West, Goregaon East) persisted via `localStorage`.
  - Added modal/drawer `Tab`/`Shift+Tab` focus trap and automatic focus return on close; `Escape` closes modals, drawers, popovers, and mobile nav.
  - Added `ArrowUp`/`ArrowDown` keyboard selection and scrolling in the `Ctrl+K` command palette, plus quick action entries.
  - Upgraded `App.drive()` to compute path tangent angle and rotate `.route-car` along SVG roads; in reduced motion, steps discretely across 3 positions (`25%`, `65%`, `100%`).
  - Added `App.initCountUps()` using `IntersectionObserver` so KPI numbers count up once on first view (skipped in reduced motion).
  - Enhanced `App.toast()` with slide/stack animations and optional 6-second `Undo` button.
- **`assets/js/phone.js`**:
  - Directional phone transitions in `Phone.show()` (forward slides from right, back from left, sheets rise from bottom).
  - Real pointer-event dragging on `.slide-btn` using GPU-composited `translate3d`, snapping back below 85% and completing with a spring bounce at ≥ 85% or `Enter`/`Space`.
  - Star-pick left-to-right hover preview, smooth `[data-low]` slide reveal, and `aria-live="polite"` on `Phone.countdown()`.

### 3. Learner & Parent App (`mobile/student-app.html`)
- Added brief map skeleton on `track`, pulsing pickup pin (`.pickup-pulse`), rotating car (`App.drive`), and rolling minute numbers on `[data-eta]`.
- Preserved driver card position on arrival → `otp` handoff while the 4 OTP digits rise sequentially (`.otp-rise`), surrounded by a 5-minute draining SVG ring that turns yellow in the final 60 seconds.
- Upgraded `running` timer ring to smooth `requestAnimationFrame` conic sweep with milestone pulses at 5:00 and 1:00 left.
- Upgraded `rate` screen with hover fill, smooth `.low-panel` expansion for 1–2 stars, and a spring check-mark confirmation before returning to `home`.

### 4. Instructor App (`mobile/instructor-app.html`)
- Focused `home` on the next class, day's progress bar (`6 / 11 done`), and one dominant bottom-third `Start trip` CTA, moving `Break`, `New class`, and `Later today` under an expandable `More` panel.
- Added 3 skippable first-run tip cards (persisted via `localStorage`) and a simulated `Online / Offline` toggle showing `"Saved on phone, will send when network returns"`.
- Added keypad press feedback, wrong-OTP shake/red/clear, right-OTP green pop, top slide-in `"Got it"` card with draining 5-minute bar, and visibly locked no-show button (`lock` icon until 10:00, then unlock highlight).
- Synced `.lang-pick` with `#langSeg` and adjusted Devanagari button sizing/padding so Marathi and Hindi labels fit without clipping.
- **Draft translations note**: Newly added Hindi and Marathi strings (`online`, `skip`, `offlineSaved`, `dayProg`, `doneWord`, `more`) are spoken-style **drafts** and should be reviewed by a native Marathi/Hindi speaker before production release.

### 5. Owner & Admin Console (`web/*.html`)
- **`web/dashboard.html`**: Added 10-second owner phone-first summary line, inline fix buttons with 6s `Undo` on `Needs you now` (plus empty state), height-locked `.role-swap` crossfades for Owner/Admin switching, once-only KPI count-ups, and map loading skeleton.
- **`web/live-board.html`**: Converted map pins to persistent DOM nodes so pins slide smoothly when updating/filtering; added breathing pulse for running and slow blink for late; wired per-instructor drawer timers and empty-filter state.
- **`web/scheduler.html`**: Added pointer drag-and-drop with snapped `.slot-ghost`, conflict red flash + inline error banner with 1-click suggested fix (`Move to 10:00 am with Sunita`), and 3-step guided indicators in Rain/Absent modals.
- **`web/students.html`**: Added Kanban drag-and-drop across all 9 stages with `.k-placeholder` gap, settle animation, and 6s `Undo`; wired live search, filter chips, instructor dropdown, and empty-state reset.
- **`web/requests.html`**: Wired category tabs (`All`, `Complaints`, `Reschedules`, `Cancellations`, `No-shows`), inline resolution with `Undo`, and empty state.
- **`web/billing.html`**: Added count-up KPIs, height-locked `.role-swap` crossfade, wired `Overdue / Due this week / All` filter, and verified 375 px KPI fit.
- **`web/free-slots.html`**: Replaced the cramped proportional 15-hour bar (which clipped 30-minute class names to 2 letters) with an instructor-column Kanban slot board (`.slot-board` / `.sb-col` / `.sb-item`) showing full readable times, learner names, `All slots` / `Open gaps (4)` filter toggle, and interactive yellow gap selection.
- **`web/settings.html`, `web/admission.html`, `web/cars.html`, `web/student-profile.html`**: Fixed 375 px grid/table horizontal overflows, added live score-weight error state (`#wErr`), repeat-learner phone check & `localStorage` draft saving in Admission, and 3-step breakdown swap flow in Cars.

### 6. Class Flow Demo (`mobile/class-flow.html`)
- Replaced plain step chips with a road progress track and sliding yellow car marker (`#roadCar`).
- Added row-wide highlight sweep on newly filled `.kv` cells, top slide-in log items, rotating map car, keypad tap/shake/success, smooth star rating + low-star drawer, and 375 px mobile scaling fit.

---

## Deliberately Left Out / Environment Notes
- **Git commits**: `git` is not installed/available on PATH in this Windows environment, so edits were verified sequentially by area in the browser rather than committed to git.
- **OS-level `prefers-reduced-motion` emulation**: The built-in webview browser subagent does not expose `page.emulateMedia()`, so reduced-motion CSS media queries and `App.reducedMotion()` branches were verified by code inspection alongside live runtime checks.
- **Static prototype scope**: All data remains local in-page demo data (`localStorage` for role, first-run dismissal, and admission draft) with no backend API calls.
