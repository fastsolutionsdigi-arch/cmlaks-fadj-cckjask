# Lane: master design brief for Antigravity

Paste this into Antigravity: **"Read ANTIGRAVITY-PROMPT.md in this folder and follow it from start to finish."**

---

## 0. Your role and the goal

You are the design lead and a senior front-end engineer for **Lane**, a SaaS that runs driving schools in Mumbai. This folder is a clickable UI prototype: static HTML, CSS and JavaScript, no backend.

Your goal is to make it:

1. **Professional**: calm, trustworthy, consistent, polished in every detail.
2. **Effortless**: every task takes fewer taps, fewer decisions and less reading, for the owner, the admin and above all the instructor.
3. **Alive**: motion that explains what is happening and gives confidence, never decoration.

Do not redesign from zero. Understand what exists, keep its identity, and raise its quality. Spend boldness in one place per screen and keep everything around it quiet.

**Earlier work already in this folder.** A motion pass has already been done: `MOTION.md` exists and the motion tokens (`--dur-1` to `--dur-4`, `--ease-out`, `--ease-spring` and others) are already in `:root` in `app.css`. Read `MOTION.md` and the current code first. Build on that work: update `MOTION.md` instead of replacing it, reuse the existing tokens instead of adding duplicates, and only fix or add what is missing compared with this brief. `Lane UI inspiration and what still needs adding.md` explains where the design ideas came from.

---

## 1. Hard rules (never break these)

- Stay static: plain HTML, CSS and vanilla JS. No frameworks, no build step, no backend, no new heavy libraries. It must run with `python -m http.server 5500` and open at http://localhost:5500.
- Keep Lucide icons (`https://unpkg.com/lucide@0.468.0`) and check every icon name exists in that version. Keep the fonts Geist (Latin) and Hind (Devanagari).
- Put shared changes in `assets/css/app.css`, `assets/js/app.js` and `assets/js/phone.js`. Do not copy the same CSS or JS into every page.
- Do not break these behaviours: `data-open`, `data-close`, `data-close-after`, `data-toast`, `data-icon`, `data-tabs`, `data-tab`, `data-panel`, `data-chips`, `data-toggle`, `data-pop`, `data-palette`, `data-href`, `data-nav-toggle`, `data-go`, `data-screen`, `data-title`, `data-note`, `data-tabbar`, `data-dark`, `data-i` (translations), `.owner-only`, `.admin-only`, `.owner-edit`, `.locked-card`, `App.drive()`, `App.toast()`, `App.open()`, `App.close()`, `App.icons()`, `Phone.show()`, `Phone.countdown()`.
- After adding HTML from JavaScript, call `App.icons()` so icons render.
- Keep all names and numbers fictional. Never add real people, real schools or real phone numbers.
- Every page must load with zero console errors.

---

## 2. Understand the product first

Read every file. Then write **PRODUCT-UNDERSTANDING.md** (one page): who uses it, the core rule, the class flow, every screen and how the screens connect. Do not change any code before this file exists.

### Files

| Path | What it is |
| --- | --- |
| `index.html` | Start page: four logins, the 9-stage journey, links to every screen |
| `assets/css/app.css` | Design system: tokens, components, phone frame, maps, class-flow layout |
| `assets/js/app.js` | Console shell (sidebar, topbar, Owner/Admin switch), modals, drawers, toasts, tabs, popovers, Ctrl+K palette, `App.drive()` car-on-route animation |
| `assets/js/phone.js` | Phone prototype runner: screens, navigation, gallery view, countdowns |
| `assets/img/map.svg` | Stylised map of Andheri West |
| `web/` | Owner/admin console: dashboard, live-board, scheduler, free-slots, requests, students, student-profile, admission, employees, cars, test-batches, rto-registers, billing, settings, login |
| `mobile/student-app.html` | Learner app, 13 screens |
| `mobile/instructor-app.html` | Instructor app, 13 screens, Marathi, Hindi and English |
| `mobile/class-flow.html` | One class shown on both phones with the school's class record in the middle |

### The core rule

**A class only counts when the learner's OTP starts it and the learner's rating closes it.** Hours, pay, scores and RTO forms all come from this. Every screen must protect and show this rule.

### The class flow

1. Reminder 1 hour before on WhatsApp (9 pm the night before for classes before 7 am). Learner replies 1 to confirm or 2 to reschedule.
2. Instructor taps Start trip. The learner's live map opens 15 minutes before the class.
3. If arrival will be late, the learner and admin get a running-late message on their own.
4. Instructor arrives. The learner's phone shows a 4-digit OTP, valid 5 minutes, accepted only within about 150 m of the pickup. The OTP is shown **only on the learner's phone**, never on the instructor's.
5. Instructor types the OTP. The 30-minute timer starts now, not at the booked time.
6. Class runs. No pop-ups, offers or calls on the instructor's phone.
7. Instructor ends the class. If nobody ends it, it closes 5 minutes after time and is flagged.
8. Learner rates 1 to 5. 1 or 2 stars asks for reasons (late, rude, asked for money, car not safe, class cut short) and goes to the owner and admin only. The instructor never sees who rated what.

### The learner's journey (9 stages)

Enquiry, Admitted, LL issued, Training (30 classes of 30 minutes), Training complete, In a test batch, Test passed, Waiting for licence, Licence received. A failed test goes back to "In a test batch" with an extra-practice package.

### Roles

| Role | Sees | Never sees |
| --- | --- | --- |
| Owner | Everything, all branches, money, scores, night summary | Nothing hidden |
| Admin | Runs the day: scheduling, learners, instructors, cars, requests, each learner's own dues | Revenue totals, trends, profit, incentives |
| Instructor | Own next class, own day, own score | Other instructors, learner phone numbers, the OTP, who rated them |
| Learner and parent | Own classes, progress, licence, payments | Anything about other learners |

### Other rules the UI must show

- No-show only after a 10-minute wait at the pickup (location recorded).
- Cancel or reschedule 3 hours or more before: class returned. Later: class counts as used.
- Free-slot offers go to learners one by one; each gets 15 minutes before it moves on.
- Instructor must tap "Got it" within 5 minutes for a newly added class, or the admin is alerted.
- Breaks of 30 or 60 minutes, with a warning if a class falls inside.
- A car with expired insurance or PUC cannot be picked at punch-in.
- Test eligibility: all 30 classes, LL between day 30 and day 180, documents complete (including domicile), fees paid.
- Instructor score: 40% on time, 40% stars, 20% classes completed.
- Forms 14, 15 and 5 are built from admissions and OTP class records, never typed by hand.
- Situations: instructor absent (move all classes), car breakdown (swap car), rain or holiday (cancel the day and add a day), fees unpaid (blocks test batch).

---

## 3. The people and their context

Design for the real situation, not for an ideal user.

| Person | Where and how | What they need | What hurts them |
| --- | --- | --- | --- |
| **Instructor** | In a car all day, phone in one hand at a signal or pickup, sun glare, poor network, medium phone skills, reads Marathi or Hindi more easily | Know the one next thing to do in under 2 seconds | Reading, typing, small buttons, pop-ups, English-only words, losing data offline |
| **Admin** | Office laptop, constant calls and walk-ins | Spot the next problem and fix it in one or two clicks, then get back | Jumping between pages, re-typing, unclear rules, surprises |
| **Owner** | Checks in a few times a day, often on the phone | Know if today is fine in 10 seconds; act only where only the owner can | Busy dashboards, numbers without meaning, being pulled into routine work |
| **Learner** | Personal phone, often a low-end Android, may open from a WhatsApp link | Know when the car comes, start the class, see progress to the licence | Uncertainty, waiting without information, hidden rules |
| **Parent** | Follows a young learner | Peace of mind: where, when, how it went, what is due | Too much detail, needing to ask the school |

---

## 4. Creative direction (keep it, refine it)

### Brand idea

**Lane.** Learning to drive is a road with clear lanes. The product keeps everyone in their lane: calm, guided, on time. The road is the visual metaphor, used with restraint.

**Mood:** airy, calm, confident, practical, Indian. It should feel like a well-run office, not a flashy startup. The visual reference was a light learner app: soft grey background, deep forest green, white rounded cards, big number tiles, list rows with icons and chevrons, a pill-shaped bottom tab bar.

**Inspiration already used:** Rapido and Uber (live tracking, driver card, OTP to start, rating at the end), fleet dispatch consoles (map as the main canvas, floating panels), driving school apps (progress rings, journey stages).

### Colour: one meaning per colour

| Token | Hex | Meaning and use |
| --- | --- | --- |
| Canvas | #F4F4F1 | Page background |
| Paper | #FFFFFF | Cards, sheets, modals |
| Tint | #F7F7F4 | Quiet surfaces, inactive chips |
| Line | #E7E7E2 | Dividers and borders (use sparingly) |
| Ink | #16201B | Main text |
| Muted | #66706B | Secondary text |
| Green | #0F5A3A | Brand, primary action, success, progress, the route |
| Road yellow | #F5C02B | Focus ring, lane markings, "needs attention soon" |
| Red | #D2392E | "Act now", destructive actions, blocked, overdue, complaints. Never decorative |
| Blue | #2463C4 | Information, links, "on the way", the IND strip on plates |
| Violet | #6B4FD3 | Breaks only |
| Asphalt | #1F2623 | Dark in-class screens, roads on maps |

Rules: a screen should be mostly canvas, paper and ink. Green for the one primary action. Red is rare so that it always means something. Contrast must pass WCAG AA: 4.5:1 for text, 3:1 for large text and UI parts. Never use colour as the only signal; pair it with an icon or a word.

### Status system: same everywhere

A class state must look identical in the console, both apps, the map pins and the class record. Check the existing `.st-*` status pills and `.pin` classes and align them to this table.

| State | Colour | Icon | Label |
| --- | --- | --- | --- |
| Scheduled | Grey | calendar | Scheduled |
| On the way | Blue | navigation | On the way |
| Waiting for OTP | Yellow | key-round | At pickup |
| Running | Green, gentle pulse | circle-play | Running |
| On break | Violet | coffee | On break |
| Late | Red, slow blink | clock | Running late |
| Done | Green, solid | circle-check | Done |
| No-show | Red | user-x | No-show |
| Cancelled | Grey, struck | calendar-x | Cancelled |
| Idle / free | Light grey | (none) | Free |

### Typography

- Geist for Latin script, Hind for Devanagari. Switch to Hind when the instructor picks Marathi or Hindi.
- Scale: 12, 13, 14, 16, 18, 22, 28, 36, and 48 to 64 only for hero numbers (times, counts, OTP).
- Weights: 400 body, 500 labels, 600 emphasis, 700 headings and numbers.
- Tabular figures for times, money and counts so they don't jump.
- Line-height 1.5 for body, 1.15 for headings. Lines under 75 characters.
- One H1 per page. Sentence case everywhere.

### Space, shape, elevation

- 4/8 px spacing grid. Space separates groups; lines are a last resort.
- Radius by level: 24 page cards, 20 phone cards, 14 controls, 10 chips, full pill for tab bars and badges.
- Three elevation levels only: flat (page), raised (cards), floating (sheets, modals, popovers, toasts). Shadows are soft and low, and only show layers.

### Icons, maps and imagery

- Lucide, 1.75 stroke, 16 px in text, 20 px in buttons, 24 px in phone actions. Always paired with a word for actions.
- Maps are stylised, not real map tiles: calm colours, the green route, the yellow car marker, state-coloured pins.
- No stock photos. People are shown as initials in coloured circles (avatar colours c1 to c6).

### Signature elements (these make it Lane, keep them)

- The journey road: 9 stages, lane dashes, a car at the current stage.
- Indian number plates with the blue IND strip on every car.
- Map pins shaped and coloured by class state.
- Highway-sign login boards (green and blue).
- The yellow lane-dash line, used sparingly as a divider or progress accent.

### Avoid (these look like a generic template)

All-caps labels above every heading. "A · B · C" meta strings. "→" appended to buttons. Gradient washes. Every card with the same shadow and radius. Emoji. Acid green on black. A fade-up on every element as the page loads. Decorative illustrations that do not help a decision.

### Voice and microcopy

- Plain, short, active, sentence case, in the school's own words.
- Buttons say exactly what happens, and the result repeats the verb: "Save payment" → toast "Payment saved". "Move to Wed 7:30" → "Moved to Wed 7:30".
- Errors say what happened and how to fix it. No apologies, no blame: "Wrong code. Ask Kavya to read it again." "You're 420 m away. Go closer to the pickup."
- Rules are shown at the moment they apply: "Cancelled 1 h 20 min before the 3 h cutoff, so this class counts as used."
- Empty states invite one action: "No classes moved yet. Pick an absent instructor to start."
- Hindi and Marathi are spoken-style, not official language. A native speaker should review them later; mark them as drafts in CHANGELOG.md.

### Formats

- Money: ₹ with Indian grouping: ₹2,14,600. Lakh shorthand only in charts: ₹6.8L.
- Time: 7:30 am. Durations: 30 min, 1 h 20 min.
- Dates: 14 Dec, or Tue 15 Dec. Year only when it is not this year.
- Phone: +91 98200 43117. Masked: +91 98•••• 4410.
- Plates: MH 02 EK 4471.

---

## 5. UI and UX principles to apply

Apply each principle below and note in UX-AUDIT.md where you used it.

### A. Usability heuristics (Nielsen's 10)

1. **Visibility of system status**: always show the class state, live countdowns (OTP, offers, Got it, no-show wait), sync status when offline, and what is saving.
2. **Match the real world**: driving school and RTO words (LL, DL, PUC, domicile, Form 15), ₹ formatting, local time habits.
3. **User control and freedom**: Back always works. Undo for reversible actions. Nothing traps the user.
4. **Consistency and standards**: same component, same place, same words for the same action on every page. Follow platform habits (bottom tab bar on phone, sidebar on desktop).
5. **Error prevention**: disable impossible choices (expired car, double booking, test batch for an ineligible learner) and say why next to them.
6. **Recognition over recall**: show names with initials and plates, show the rule in context. Never ask anyone to remember an ID.
7. **Flexibility and efficiency**: Ctrl+K search and actions, keyboard shortcuts for admins, saved filter chips, smart defaults.
8. **Aesthetic and minimalist design**: every element must help a decision or it goes.
9. **Help users recover from errors**: plain message, cause, one-tap fix.
10. **Help and documentation**: short first-run cards and inline hints, not manuals.

### B. Psychology and laws of UX

- **Hick's law**: fewer choices per screen. One primary action; the rest secondary or under "More".
- **Fitts's law**: big targets close to the thumb or cursor. Instructor primary actions at least 56 px tall at the bottom of the screen.
- **Jakob's law**: borrow patterns people already know: cab-app tracking and OTP, WhatsApp-style messages, UPI pay sheets.
- **Miller's law and cognitive load**: chunk information (OTP in 4 boxes, phone numbers in groups). At most 4 or 5 key numbers in any summary.
- **Tesler's law (conservation of complexity)**: the system absorbs complexity. It proposes the new plan; the human approves or adjusts.
- **Doherty threshold**: respond within 400 ms. Use optimistic updates and skeletons so nothing feels stuck.
- **Goal-gradient effect**: show progress toward the licence (18 of 30, stage 4 of 9) to keep learners going.
- **Zeigarnik effect**: make unfinished items visible (documents pending, dues, unrated class).
- **Peak-end rule**: make the best moments feel good (OTP accepted, class saved, test passed, licence received) and end every flow with a clear confirmation.
- **Von Restorff (isolation) effect**: only the truly important item stands out.
- **Serial position effect**: most important items first and last in lists and menus.
- **Aesthetic-usability effect**: polish builds trust in a product that handles money and safety.
- **Postel's law**: accept messy input (spaces, +91, commas in amounts); show clean output.
- **Parkinson's law**: show realistic time ("About 2 min") for flows like admission so people finish them.

### C. Gestalt and visual hierarchy

- **Proximity and common region**: related fields and actions sit together inside one card; groups are separated by space.
- **Similarity**: same status = same colour, icon and shape everywhere.
- **Continuity**: the road, timelines and steppers lead the eye along the flow.
- **Figure and ground**: sheets and modals clearly float above a dimmed page.
- **Hierarchy**: page title, then section title, then content. Size, weight and colour do the work, not extra boxes.
- **Scanning**: F-pattern for tables and lists (key information on the left), Z-pattern for summaries and hero cards.

### D. Interaction design

- **Affordances and signifiers**: buttons look pressable, sliders look slidable, disabled items look disabled and say why.
- **Feedback**: a press state within 100 ms, and a visible result for every action (state change, toast, confirmation).
- **Mapping**: controls sit next to what they change; row actions live on the row.
- **Progressive disclosure**: advanced options under "More"; rating reasons only for 1 or 2 stars.
- **Smart defaults**: usual pickup, usual car, the learner's usual instructor and the next free slot are pre-filled.
- **Forgiveness**: Undo toast for 6 seconds on reversible actions. Confirm dialogs only for actions that cannot be reversed, with a button that names the consequence ("Cancel 31 classes").
- **Direct manipulation**: drag classes in the scheduler and learners between stages, always with a keyboard or menu alternative.
- **Resolve in place**: inline editing and side drawers instead of jumping to another page and back.
- **Forms**: one column, labels above fields, the right keyboard (numeric for phone, OTP, amounts), validate on blur not on every key, errors next to the field, keep typed data if something fails.

### E. Principles specific to this kind of software

- **Glanceability for drivers**: an instructor understands any screen in under 2 seconds. Huge numbers, one action, high contrast, nothing to read during a class.
- **One-handed, thumb-zone design** in both phone apps. Primary actions in the bottom third.
- **Calm technology**: normal days are quiet. Notify only on exceptions. Never interrupt a running class.
- **Exception-based management**: the admin and owner dashboards lead with "Needs you now", each item with its fix button inline.
- **Role-based clarity**: each role sees only what it needs. Locked areas show a calm locked card, not a gap or a broken layout.
- **Trust and transparency**: always show why something happened, who sees what ("Only the owner and admin see this"), and that location is tracked only on duty.
- **Privacy by design**: masked calling, instructors never see learner phone numbers, consent screens for location and camera, the OTP never shown on the instructor's phone.
- **Proof, not trust**: show the evidence behind records (OTP time, distance from pickup, selfie time) so disputes settle themselves.
- **Audit trail**: important changes show who did it and when ("Moved by Pooja, 9:12 am").
- **Offline first**: save locally and say so ("Saved on phone, will send when network returns"). Never lose a punch-in or an OTP start.
- **Multilingual and inclusive**: Marathi, Hindi and English; layouts that survive longer words; icons always with words.
- **Indian context**: WhatsApp is the main channel, UPI first for payments, RTO documents and terms, low-end Android phones and patchy data.
- **Data honesty**: charts start at zero, units are labelled, comparisons have a baseline (vs last week), one plain-language line under each chart, and a single number instead of a chart when one number says it.
- **Ethical design**: no dark patterns, no fake urgency. Countdowns are real, cancelling within the rules is easy, fees and rules are shown before anyone agrees.

### F. Accessibility (WCAG 2.2 AA)

- Contrast as in section 4. A visible yellow focus ring on every interactive element.
- Full keyboard use in the console. Modals trap focus and return it on close. Escape closes popovers, drawers and modals.
- Touch targets at least 44 px, and 56 px for instructor primary actions, with 8 px between targets.
- `aria-live` for toasts, countdowns and status changes. Real labels on icon-only buttons. Headings in order.
- Text resizes to 200% without breaking layouts. Nothing relies on colour or hover alone.
- `prefers-reduced-motion` respected everywhere (see section 8).

### G. Notifications: the right level for each message

| Level | Use for | Example |
| --- | --- | --- |
| Inline state change | The result of what the user just did | A row turns "Done" |
| Toast (with Undo when possible) | Confirmations | "Moved to Wed 7:30. Undo" |
| Banner on the page | Something affecting this whole page | "Rain day: 31 classes cancelled" |
| Badge on navigation | Items waiting for this person | Requests 5 |
| Push or WhatsApp | Time-critical, outside the app | Reminder, running late, 2-star complaint |
| Modal | Only a decision that cannot be undone | "Cancel the whole day?" |

Never use a modal for information. Never send a push during a running class.

---

## 6. Component rules

- **Buttons:** one primary (green) per view. Secondary is outline, tertiary is ghost, destructive is red and never the default. Verb-first labels.
- **Modal vs drawer vs sheet vs page:** modal for a short decision, drawer (right side) for details and editing while keeping context, bottom sheet on phones, a new page only for a whole task (admission).
- **Cards:** group one topic. Header with title and at most one action. Don't nest cards inside cards.
- **Tables:** sensible default sort, sticky header, key column on the left, numbers right-aligned, row actions on hover (always visible on touch), horizontal scroll inside the card on small screens, saved filter chips (Overdue, Starting this week, Test ready), bulk actions only where used.
- **Forms:** as in section 5D. Steppers for multi-step tasks with progress saved.
- **Chips and badges:** chips are choices you can tap; badges show status and cannot be tapped. Don't mix them.
- **States for every view:** loading (skeleton shaped like the content), empty (one sentence and one action), error (what happened and a retry), offline (what is saved), no permission (calm locked card).
- **Navigation and search:** sidebar grouped by job (Today, Plan the day, People and cars, RTO, Money and rules). Ctrl+K finds learners, instructors, cars and plates and runs actions ("Move Kavya's class").

---

## 7. Role-by-role requirements

### Instructor app (highest priority)

- Home shows only three things: the next class (time, learner name, area, distance), **one huge button for the next step**, and the day's progress (6 of 11 done). Everything else goes behind "More".
- The main button always shows the one next step of the flow: Start trip, then I have arrived, then Enter OTP, then Slide to end, then Go to next class. The instructor never has to look for it.
- Tap targets 56 px or more, text 17 px or more, key actions in the bottom third.
- Every action is an icon with a word, in the instructor's language.
- During a class: a dark screen with only the timer and Slide to end. No notifications, offers or calls.
- Slide to end and slide to punch out are real drags that snap back unless they pass about 85%; Enter works for keyboard users.
- The no-show button stays visibly locked until the 10-minute wait is over, with the wait time shown.
- Errors in plain words with a fix. Offline shown calmly, never as a scary error.
- First run: three skippable cards (pick car, selfie punch-in, start a class with the learner's OTP). They never come back.
- Remove any screen or field an instructor does not truly need.

### Admin console

- Dashboard becomes **"Today"** with three zones: **Needs you now** (a short ranked list, each item with its fix button inline: Call, Move class, Approve), **Running now** (live map summary), **Later today**. Everything else folds away.
- Every alert and request can be resolved where it is shown (inline buttons or a side drawer).
- Scheduler: click an empty slot for a quick-add with smart defaults, saved in two clicks. Double booking is blocked in place with a suggested fix ("Move to 11:30 with Sunita?"). Travel time between pickups is visible.
- Big situations (instructor absent, car broke down, rain day) become guided three-step flows: what happens, who is affected (with a count), confirm. The system proposes the plan; the admin approves or adjusts.
- Free-slot board: the best-fit learner is suggested first, with the reason.
- Admission: short, progress saved, phone search first to catch repeat learners, documents that can wait are marked "Add later".
- Test batches: only eligible learners can be picked; blocked ones say exactly what is missing.
- Money areas show a calm locked card for the admin, without layout jumps when switching roles.

### Owner

- Owner home readable in 10 seconds, phone first: one plain sentence at the top ("Good day. 46 classes, 2 issues need you, ₹6.8L collected this month"), then at most four numbers, then the one to three decisions only the owner can make (2-star complaints, price and rule changes, staff issues).
- Trends are small, compared with last week or last month, each with one plain-language line.
- The night summary page looks exactly like the WhatsApp message the owner receives.
- Settings show clearly which rules the owner can change and which are fixed, with a short reason for fixed ones.

### Learner and parent app

- Feels like a cab app people already know: the car on the map, arrival time, driver card with name, rating and number plate, OTP, rating.
- Progress toward the licence is always visible (class count, journey stage, test window).
- Rules are shown before confirming any change, in plain words.
- Light and fast for low-end Android and slow data; works as a link opened from WhatsApp.
- Parent view: the same home, progress and payments, read-only, switched on by the learner.

### Class demo (`mobile/class-flow.html`)

- Keep it as the main product demo: both phones and the class record side by side.
- When a record value fills in, highlight that row once. New log items slide in at the top. The step chips look like a road with a small car on the current step.
- It must work with Play, step by step, typing the OTP (wrong and right) and choosing 2 or 5 stars.

---

## 8. Motion and UX

**MOTION.md** already exists. Compare it with this section, add anything missing (every animated moment, its trigger, duration, easing, and its reduced-motion version), and keep it in sync with the code. The tokens below are already in `app.css`; check they match and do not add them twice.

### Principles

- Motion explains change: where something came from, where it went, and what caused it.
- At most one signature moment per screen; everything else stays subtle.
- Motion answers the user's action. Avoid motion that plays on its own, except live status (pins, timers).
- Animate only `transform` and `opacity`, plus progress fills and conic rings. Keep 60 fps.
- Never block the user: anything over 320 ms must not delay the next tap.

### Tokens (already in `:root` in app.css; keep these values)

```
--dur-1: 120ms;   /* press, hover */
--dur-2: 200ms;   /* toggles, chips, small state changes */
--dur-3: 320ms;   /* sheets, modals, drawers, screen changes */
--dur-4: 600ms;   /* hero moments only */
--ease-out: cubic-bezier(.2,.8,.2,1);
--ease-in-out: cubic-bezier(.65,0,.35,1);
--ease-spring: cubic-bezier(.34,1.56,.64,1);  /* confirmations only */
```

### Spatial model

- Phone screens: going forward slides in from the right, going back from the left, sheets rise from the bottom. `phone.js` decides the direction.
- Console: drawers from the right, modals scale from 0.98 with the backdrop fading in, toasts stack bottom-right and slide.

### Moments to build

**Learner app**
- Tracking: the car glides along the road and turns to face it, the arrival time rolls down instead of jumping, the pickup pin pulses softly.
- Arrival: the driver card stays still while the OTP digits rise in one by one. A thin ring around the OTP drains over 5 minutes and turns yellow in the last minute.
- Class timer: smooth ring sweep with a soft pulse at 5 minutes and 1 minute left.
- Rating: stars fill left to right, reasons slide open for 1 or 2 stars, then a check-mark confirmation.

**Instructor app**
- Keys press down on tap. A wrong OTP shakes the boxes, turns them red and clears them. The right OTP turns them green, then the screen moves on.
- Slide controls follow the finger and snap back or complete with a small spring.
- The "Got it" card slides in from the top with a draining 5-minute bar.
- The no-show button unlocks with a short highlight when the wait reaches 10 minutes.

**Console**
- Live pins breathe when running, blink slowly when late, and slide when they move.
- Scheduler slots lift slightly on hover; moving a class shows a ghost of the slot; a conflict flashes red once.
- Kanban cards drag with a placeholder gap and settle when dropped.
- Key numbers count up once the first time they appear, never on every scroll.
- The Owner/Admin switch cross-fades money tiles into the locked card without the layout jumping.
- The command palette highlight moves with the arrow keys.

**Class demo**
- Record rows highlight once when filled; log items slide in; a small car moves along the step chips.

### Reduced motion (`prefers-reduced-motion: reduce`)

- Replace slides, scales and springs with an instant change or a fade of 120 ms or less.
- Stop looping animations (pin pulse, blinking, lane dashes, hero car). Show the state with colour and an icon instead.
- The car on the map jumps between a few positions instead of gliding. Countdown numbers still update every second.
- No shake on a wrong OTP: show a red outline and the message.
- Count-up numbers show their final value at once.

---

## 9. Responsive, performance, print and offline

- **Breakpoints to test:** 1440, 1280, 1024, 768 and 375 px. The sidebar becomes a drawer below 1100 px. Stat tiles go to two columns on phones. Tables scroll inside their card. Phone prototypes stay centred.
- **Owner home and both apps** are designed phone-first; the console is designed desktop-first but must work on a tablet.
- **Performance:** no new libraries over a few KB. Test with CPU throttled 4x: animations stay smooth and pages are usable within 1 second on localhost. Use SVG for graphics.
- **Print:** Forms 14, 15 and 5 and payment receipts get a print stylesheet: A4, no sidebar or topbar, black text, page breaks between records.
- **Offline (simulated):** show the offline state on the instructor app and how saved items sync.

---

## 10. How to work

1. **Understand:** write PRODUCT-UNDERSTANDING.md (section 2).
2. **Audit:** write UX-AUDIT.md with:
   - for each role, the 5 most frequent tasks and how many taps or clicks, page changes and typed fields each takes now ("before" column);
   - every problem you see, with file and line, the principle it breaks (section 5) and a severity (high, medium, low).
3. **Plan:** update the existing MOTION.md against section 8, and add a "proposed flow" with a target step count for each frequent task to UX-AUDIT.md.
4. **Build, in this order, testing after each:**
   1. Tokens and shared components (app.css, app.js, phone.js), including the status system and motion tokens.
   2. Instructor app.
   3. Admin console.
   4. Owner views.
   5. Learner and parent app.
   6. Class demo.
   7. Start page and sign-in.
5. **Test each area in the browser** at http://localhost:5500 (keep `python -m http.server 5500` running):
   - screenshots before and after at 1440 px and 375 px;
   - every button, modal, drawer, tab and flow clicked;
   - the browser console has zero errors and every icon renders;
   - keyboard only (Tab, Enter, Escape, arrow keys);
   - reduced motion switched on;
   - the instructor app in Marathi and Hindi, checking nothing overflows;
   - the Owner/Admin switch on every console page.
6. **Report:** fill the "after" column in UX-AUDIT.md with the reduction for each task, and write CHANGELOG.md: what changed, why, which files, and anything you chose not to do and why.

### Self-check for every screen (the 5-second test)

Look at the screen for 5 seconds, then ask:

- Who is this screen for, and what is the one thing they should do next?
- Is that action the most obvious thing on the screen?
- Can anything be removed, merged or defaulted?
- Does every colour mean something, and does red appear only for "act now"?
- Is the status of the class or learner clear without reading paragraphs?
- Does it still work at 375 px, with the keyboard, with reduced motion, and in Marathi?

---

## 11. Done means

- PRODUCT-UNDERSTANDING.md, UX-AUDIT.md (before and after), MOTION.md and CHANGELOG.md exist in the folder.
- Every page loads with zero console errors and every icon renders.
- The full class flow works in both apps and in the class demo: reminder, tracking, arrival, OTP (wrong and right), timer, end, rating at 2 stars and at 5 stars.
- An instructor can run a full class by pressing the one big button on each screen, without reading anything else.
- The admin can handle every "Needs you now" item without leaving the dashboard.
- The owner gets today's status from the top of the home screen on a phone, without scrolling.
- The Owner/Admin switch still hides all money totals from the admin on every page.
- Class states look the same in the console, both apps, the map pins and the class record.
- Every frequent task takes fewer steps than before, with the numbers in UX-AUDIT.md.
- Reduced motion, keyboard use, 375 px and Marathi/Hindi have all been checked.
- It still looks like the same product, Lane, only calmer, clearer and more polished. It must not look like a new template.
