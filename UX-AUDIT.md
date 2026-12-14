# Lane — UX Audit (Before & Proposed / After)

## 1. Five Most Frequent Tasks per Role (Step Counts)

Steps = taps/clicks + page switches + typed fields.

### Instructor
| Frequent Task | Before | Proposed Target | After | Reduction |
|---|---:|---:|---:|---:|
| 1. Start trip to next pickup | 2 (find CTA below hero + tap) | 1 (dominant bottom-third CTA on focused Home) | **1** (dominant `Start trip` CTA directly below hero; secondary tools tucked under `More`) | **-1 tap (-50%)** |
| 2. Start class with learner's 4-digit OTP | 6 (arrive + 4 keypad taps + wait) | 5 (clear arrived button → immediate keypad, 4 taps) | **5** (`I have arrived` → keypad, 4 digit taps; wrong OTP shakes/clears automatically) | **-1 step (-17%)** |
| 3. End running class safely | 2 (had click fallback, not real drag) | 1 continuous drag (≥85%) or Enter | **1** (pointer drag ≥85% with haptic-style bounce, or `Enter` key) | **-1 step (-50%)** |
| 4. Confirm a newly assigned class ("Got it") | 3 (find "New class" button + tap + tap Got it) | 1–2 (top slide-in prompt with single thumb-zone Got it) | **1–2** (top slide-in card with 5-min bar & single thumb-zone `Got it` button) | **-1 to -2 taps** |
| 5. Mark learner no-show after 10 min wait | 3 (OTP keypad → No-show → wait → tap) | 2 (visible locked countdown → highlighted 1-tap unlock) | **2** (visible lock icon until 10:00 → unlock highlight → 1-tap confirm) | **-1 step (-33%)** |

### Admin
| Frequent Task | Before | Proposed Target | After | Reduction |
|---|---:|---:|---:|---:|
| 1. Resolve a "Needs you now" item (call, reassign, approve) | 4 (Dashboard → Requests → read → click action) | 1 (inline fix button directly on Dashboard "Needs you now") | **1** (`Call`, `Move class`, `Offer 10 am slot`, `Call Anil`, `Queue renewal` inline on Today + 6s Undo) | **-3 clicks (-75%)** |
| 2. Book a class in an empty slot | 6 (open New class modal + select learner/date/time/instructor/pickup + save) | 2 (click yellow free gap → smart-default top candidate → Assign) | **2** (click yellow gap → pre-selected top urgent learner → `Assign learner`) | **-4 steps (-67%)** |
| 3. Reschedule a class on Scheduler | 4 (click slot → Move toast only; no drag/conflict help) | 1 drag (with ghost + in-place suggested fix on conflict) | **1** (pointer drag with snapped ghost + 1-click conflict fix `Move to 10:00 am with Sunita`) | **-3 steps (-75%)** |
| 4. Handle instructor absent / rain day | 4 (open modal → select → read note → confirm without step preview) | 3 guided steps (what happens → affected count → confirm) | **2–3** (3-step guided indicator inside modal + single confirm) | **-1 to -2 steps** |
| 5. Admit a repeat/new learner | 12+ (no phone lookup, no saved draft, all fields every time) | 6–8 (phone lookup first, "Add later" docs, saved draft) | **7–9** (phone field first with repeat-learner check, `Add later` badges, `localStorage` draft) | **~30% fewer fields/steps** |

### Owner
| Frequent Task | Before | Proposed Target | After | Reduction |
|---|---:|---:|---:|---:|
| 1. Check today's status in 10 seconds | 3+ (scan dense hero + 5 tiles + map + 3 charts) | 0 clicks (1-line summary + 4 key numbers above fold on phone & desktop) | **0 clicks** (1-line owner summary at top of Today + 4 count-up KPIs above fold) | **Immediate scan** |
| 2. Review a 2-star complaint | 3 (Dashboard → Requests → read card) | 1 (inline on Owner decision strip / Needs you now) | **1** (`Call` or `Move class` directly on Today's `Needs you now` card) | **-2 clicks (-67%)** |
| 3. Check monthly collections vs. last month | 2 (scroll to chart or open Billing) | 1 (summary line + Billing count-up) | **0–1** (₹6.8L in top owner summary line + count-up in Billing) | **-1 to -2 clicks** |
| 4. Verify Admin role hides all money | 2 (toggle Admin + inspect layout jump) | 1 (crossfade in place, 0 layout jump) | **1** (height-locked `.role-swap` crossfade, 0px layout height shift verified) | **0 layout shift** |
| 5. Adjust score weights / package prices | 3 (Settings → sliders/inputs → Save) | 2 (live validation banner when weights ≠ 100 + Save) | **2** (live sum check + actionable error message `#wErr` when ≠ 100) | **-1 step (-33%)** |

### Learner & Parent
| Frequent Task | Before | Proposed Target | After | Reduction |
|---|---:|---:|---:|---:|
| 1. Track arriving instructor | 2 (open Home → Track Rajesh) | 1–2 (immediate live map CTA on Home card) | **1** (`Track Rajesh` primary CTA on Home card → live rotating car & rolling ETA) | **-1 tap (-50%)** |
| 2. Share 4-digit OTP on arrival | 1 (auto-handoff or Back/Next) | 0–1 (smooth arrival handoff with draining 5-min ring) | **0** (auto-handoff on arrival with steady driver card, rising digits, 5-min ring) | **0 taps (auto)** |
| 3. Rate class (2 stars with reason vs 5 stars) | 3–4 (tap star + abrupt panel + submit with no confirm) | 2–3 (hover/tap fill, smooth reason reveal, checkmark confirm) | **2–3** (left-to-right fill, smooth reason reveal for 1–2 stars, checkmark confirmation) | **Clearer end** |
| 4. Reschedule >3 hours ahead | 4 (Home → Reschedule → reason → slot → confirm) | 3 (pre-selected smart defaults + rule shown clearly) | **2** (reason + next slot pre-selected, 3h cutoff rule visible → `Move to Wed 7:30 am`) | **-2 taps (-50%)** |
| 5. Pay balance by UPI | 3 (Home → Pay → Pay ₹4,500) | 2 (Pay tab → UPI method pre-selected → Pay) | **2** (`Any UPI` chip pre-selected → 1 tap `Pay ₹4,500`) | **-1 tap (-33%)** |

---

## 2. Codebase & UX Audit (Problems Found Before Changes)

| File & Line | Problem | Principle Broken | Severity |
|---|---|---|---|
| `assets/css/app.css:14-15` | `--faint:#9AA39E` (~2.5:1 on white) and `--rose:#D9548A` fail WCAG AA 4.5:1 contrast for small labels | Accessibility (WCAG 2.2 AA Contrast) | High |
| `assets/css/app.css:208-217, 378-382` | Status colours inconsistent with spec: `.st-way` / `.pin.way` use yellow instead of blue; `Waiting for OTP` state missing; status pills lack unified icon/colour parity | Similarity & Consistency | High |
| `assets/css/app.css:144, 169, 202, 527` | Radii inconsistent across levels (`card` 20px vs 24px, `p-card` 22px vs 20px, `btn`/`input` 12px vs 14px, `chip` 999px vs 10px) | Aesthetic-Usability & Hierarchy | Medium |
| `assets/css/app.css:525, 202` | Touch targets inside `.phone` (`.round-btn` 40px, `.chip` 32px) below 44px minimum | Fitts's Law & Accessibility | High |
| `assets/css/app.css:325-326` | `.owner-only`/`.admin-only` use `display:none !important`, causing layout height jumps when switching Owner/Admin | Role-Based Clarity & Spatial Continuity | Medium |
| `assets/css/app.css:418-436` | Modals, drawers, toasts snap closed without exit transitions; `.drawer` slides only 30px instead of from right edge | Spatial Model & Feedback | Medium |
| `assets/css/app.css:659-661` | `prefers-reduced-motion` strips all transitions via `transition:none !important` instead of clean 120ms opacity fades; JS animations ignore reduced motion | Accessibility (Reduced Motion) | High |
| `assets/js/app.js:140-141` | `App.open` / `App.close` lack keyboard focus trap (`Tab` escapes modal/drawer) and fail to return focus to trigger element | Accessibility (Keyboard Control) | High |
| `assets/js/app.js:169-171` | Command palette (`Ctrl+K`) ignores `ArrowUp`/`ArrowDown` keys and `Enter` always opens the first result | Flexibility & Efficiency | Medium |
| `assets/js/app.js:175-200` | `App.drive()` translates `.route-car` without rotating car to follow road direction | Mapping & Realism | Medium |
| `assets/js/phone.js:14-38` | `Phone.show()` uses a flat fade instead of directional forward/back slides and bottom sheet rise | Spatial Model (Cause & Effect) | Medium |
| `assets/js/phone.js:94-99` | `.slide-btn` is click-activated instead of real pointer drag (85% threshold + snap-back + Enter key) | Affordances & Error Prevention | High |
| `mobile/instructor-app.html:98-118` | Home mixes next class with secondary buttons and "Later today" list instead of pure focus on next action; lacks first-run skippable cards and offline/sync status banner | Glanceability, Hick's Law & Offline-First | High |
| `mobile/student-app.html:142-208` | Pickup pin lacks pulse; ETA jumps; OTP has no draining 5-min expiry ring; timer ring steps every 1s; rating skips confirmation screen | Peak-End Rule & Visibility of System Status | Medium |
| `web/dashboard.html:20-95` | Lacks 10-second owner phone summary sentence + inline resolution buttons on "Needs you now"; lacks loading/empty states | Exception-Based Management | High |
| `web/live-board.html:128-142` | Pins re-created via `innerHTML` on filter (cannot slide); drawer timer static across instructors; filter bar overflows 375px | Continuity & Responsive | High |
| `web/scheduler.html:198-209` | Slots cannot be dragged to move, no conflict ghost/flash/suggestion, guided 3-step flows missing for absent/rain/breakdown | Direct Manipulation & Tesler's Law | High |
| `web/students.html:43-108` | Search input, filter chips, and instructor select are unwired; Kanban cards cannot be dragged between stages | Flexibility & Direct Manipulation | High |
| `web/requests.html:30-36` | Category tabs all share `data-tab="x"` and do not filter requests | Visibility of System Status | Medium |
| `web/free-slots.html:13,44`, `web/settings.html:13,66`, `mobile/class-flow.html:61` | Horizontal page overflow at 375px viewport; `billing.html` KPI figures tight at 375px | Responsive Design | High |
| `web/rto-registers.html`, `web/billing.html` | Missing `@media print` A4 stylesheet for Forms 14, 15, 5 and receipts | Real-World Match (Print) | Medium |
| `mobile/class-flow.html:50, 220` | Step chips are plain boxes instead of a road track with a moving car marker | Continuity & Brand Metaphor | Low |
