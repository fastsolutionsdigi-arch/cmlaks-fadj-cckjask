# Lane — Product Understanding

## What Lane Is
Lane is a static clickable UI prototype for a SaaS platform running **Sea Link Driving School** in Andheri West, Mumbai, from first enquiry to driving licence in hand.

## Core Rule
**A class only counts when the learner's OTP starts it and the learner's rating closes it.**
Driving hours (Form 15), instructor pay and scores, and RTO test eligibility all derive directly from verified class records—never manual entry.

## End-to-End Class Flow
1. **Reminder (1 hr before; 9 pm prior night for pre-7 am classes):** WhatsApp reminder; learner replies `1` to confirm or `2` to reschedule.
2. **Start trip (15 min before):** Instructor taps **Start trip**; learner's live map activates.
3. **Late alert:** If traffic pushes arrival past booked time, learner and admin are notified automatically.
4. **Arrival & OTP:** Instructor arrives within ~150 m of pickup. Learner's phone displays a 4-digit OTP (valid 5 min). The instructor's phone **never** displays the OTP.
5. **Running (30 min):** Instructor enters the OTP; the 30-min timer starts from OTP entry, not booked time. Instructor phone pauses pop-ups/calls.
6. **End:** Instructor slides to end (auto-closes 5 min past end and flags admin if forgotten).
7. **Rating (1–5 stars):** Closes the class. 1–2 stars opens reason chips (*Late*, *Rude*, *Asked for money*, *Car not safe*, *Class cut short*) sent only to owner and admin; instructors never see who rated what.

## Nine-Stage Learner Journey
1. Enquiry → 2. Admitted → 3. LL issued (day 30–180 test window begins) → 4. Training (30 × 30-min classes) → 5. Training complete → 6. In a test batch (requires 30 classes, day 30–180 LL, complete documents including domicile, zero dues) → 7. Test passed (or back to stage 6 with extra-practice package) → 8. Waiting for licence → 9. Licence received.

## Roles & Visibility
| Role | Sees | Never Sees |
|---|---|---|
| **Owner** | Everything across branches: revenue, dues totals, scores, complaints, night WhatsApp summary, rule & price edits | Nothing hidden |
| **Admin** | Daily operations: live map, scheduler, free slots, requests, learners, instructors, cars, test batches, RTO forms, individual learner dues | Revenue totals, monthly trends, profit, incentive payouts |
| **Instructor** | Next class only, Marathi/Hindi/English UI, own day & score, offline punch/OTP sync | Other instructors, learner phone numbers, learner OTP, individual rater identity |
| **Learner & Parent** | Next class, live tracking (15 min before), OTP, progress ring, licence window, UPI payments, read-only parent mirror | Other learners, internal admin flags |

## Screen Map & Connections
- **Start (`index.html`):** Role cards (Owner/Admin/Instructor/Learner), 9-stage journey overview, full screen directory, CTA to `mobile/class-flow.html`.
- **Console (`web/*.html`):**
  - `dashboard.html` ("Today"): Needs you now, live map preview, metrics, owner collections/night summary.
  - `live-board.html`: Full-screen Andheri West map, state filters, duty list, slide-over class detail drawer.
  - `scheduler.html`: Instructor × 30-min grid, drag/move slots, travel buffers, absent/rain/new-class flows.
  - `free-slots.html`: Horizontal day timelines, yellow gaps, ranked waitlist candidates, cascading 15-min offer timer, 5-min "Got it" tracker.
  - `requests.html`: Unified queue (complaints, reschedules, late cancellations, no-shows) with rules in context.
  - `students.html` & `student-profile.html`: 9-stage Kanban + filterable list; individual profile with 9-stage journey road, LL window bar, documents, Form 15 record, and payments.
  - `admission.html`: 6-step admission wizard with OTP rule acceptance.
  - `employees.html` & `cars.html`: Instructor scorecards (40/40/20), selfie attendance, incentives (owner-only); car compliance (insurance/PUC blocking punch-in).
  - `test-batches.html` & `rto-registers.html`: Eligibility gating, batch creation, result entry; auto-built Form 14, Form 15, and Form 5 preview.
  - `billing.html`, `settings.html`, `login.html`: Owner revenue vs. admin dues list; fixed vs. editable rules; phone + OTP sign-in.
- **Phone Apps (`mobile/*.html`):** `student-app.html` (13 screens), `instructor-app.html` (13 screens, EN/HI/MR), and `class-flow.html` (synchronized dual-phone demo + auto-filling class record).
