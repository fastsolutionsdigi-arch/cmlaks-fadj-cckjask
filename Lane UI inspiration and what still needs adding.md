# Lane UI: inspiration and what still needs adding

Dec 14, 2026 · @Fast Solutions

## Where the inspiration came from

The look came from your reference image. The class flow came from Rapido and Uber. The layouts came from three Pinterest searches. Your product PDF set every rule the screens follow.

| Source | What it is | What it gave the design |
| --- | --- | --- |
| Your reference image | A driving theory test app: light grey background, deep forest green, soft white rounded cards | The whole visual style: airy grey canvas, one strong green, big number tiles, list rows with icons and chevrons, pill-shaped bottom tab bar |
| Rapido and Uber | Ride-hailing apps with live tracking and an OTP to start the ride | The class flow: car moving on a map, arrival countdown, driver card with name, rating and number plate, 4-digit OTP to start, rating at the end |
| Pinterest: ride tracking app UI with OTP | Ride-app screen concepts | Full-screen map with a bottom sheet, a big driver card, slide-to-confirm buttons, a trip-complete summary |
| Pinterest: fleet dispatch dashboard with live map | Fleet and logistics consoles | Map as the main canvas on the owner's live board, floating stat panels on the map, a side list of vehicles with status colours |
| Pinterest: driving school app UI | Driving school and learner app concepts | Progress rings for classes done, lesson lists, a learner journey shown as stages |
| Your product PDF | Driving School Management Software, Mumbai | Every rule and screen: 4 logins, 9 learner stages, OTP start and rating close, cancel cutoffs, test eligibility, Forms 14, 15 and 5 |

## Where each idea shows up

Every borrowed idea was bent to fit a driving school. Below is the idea, the screen it lives on, and the change made for this product.

| Idea | Taken from | Screen | Changed for a driving school |
| --- | --- | --- | --- |
| Car moving on a map with a countdown | Rapido, Uber | Student app: Driver on the way | The map opens only 15 minutes before class and hides once the OTP is used |
| OTP to start the trip | Rapido, Uber | Student app: Share your OTP; Instructor app: Enter the OTP | 4 digits, 5 minutes, only within about 150 m of the pickup. The 30-minute timer starts at the OTP, not the booked time |
| Rate the driver | Rapido, Uber | Student app: Rate the class | 1 or 2 stars asks for a reason (late, rude, asked for money, car not safe, cut short) and goes to the owner and admin only |
| Slide to confirm | Pinterest ride apps | Instructor app: end class, punch out | Prevents ending a class by accident while driving |
| Map as the main canvas | Pinterest fleet consoles | Web: Live board, Dashboard | Pins show class state: running, on the way, break, late, idle |
| Big number tiles and list rows | Your reference image | Every web page and both apps | Used for classes left, dues, scores and today's numbers |
| Pill bottom tab bar | Your reference image | Both phone apps | Instructor app keeps only 3 tabs so it stays simple on the road |
| Progress ring | Pinterest driving school apps | Student app: Home, Progress; Learner profile | Counts real classes started by OTP, for example 18 of 30 |
| Driver card with number plate | Uber | Student app, class demo | Shows an Indian number plate with the blue IND strip |

One thing was added that none of the sources had: the class demo page shows both phones and the school's class record side by side, so anyone can watch one class go from reminder to rating.

## The design system that came out of it

The product is called Lane. It has one green, one road yellow for focus, and red only for alerts. All of it lives in one shared stylesheet, so every screen matches.

| Token | Value | Used for |
| --- | --- | --- |
| Canvas | #F4F4F1 | Page background, the airy grey from your reference |
| Paper | #FFFFFF | Cards and sheets |
| Ink | #16201B | Text |
| Green | #0F5A3A | Brand, main buttons, progress, the road on maps |
| Road yellow | #F5C02B | Lane markings, the car marker, keyboard focus ring |
| Red | #D2392E | L-plate, complaints, blocked cars, overdue fees |
| Asphalt | #1F2623 | Dark class-running screens, roads |

Type is Geist for English and Hind for Marathi and Hindi, so the instructor app reads well in all three languages.

Signature elements, all taken from the road:

- **The journey road**: a learner's 9 stages drawn as a road with lane dashes and a car at the current stage
- **Indian number plates**: every car shows its plate with the blue IND strip
- **Map pins by class state**: running, on the way, on break, late, idle
- **Highway-sign login boards**: the four ways in look like green and blue road signs

## What the prototype covers today

There are 19 clickable pages, built as UI only with no backend. Every name and number in them is made up. Buttons open real modals and toasts, but nothing is saved.

| Area | Pages | Highlights |
| --- | --- | --- |
| Hub | 1 | Four login boards, the 9-stage journey, an index of every screen |
| Owner and admin console | 15 | Dashboard, live board, scheduler, free-slot board, requests, learners, learner profile, admission, instructors, cars, test batches, Form 14, 15 and 5, billing, settings, sign-in. An Owner/Admin switch hides money from the admin |
| Student app | 1 page, 13 screens | Sign in, accept rules by OTP, home, live tracking, OTP, class timer, rating, progress, licence tracker, UPI pay, reschedule, same-day offer, help and parent view |
| Instructor app | 1 page, 13 screens | Marathi, Hindi and English; car pick with expired-PUC block; selfie punch-in; next class; OTP keypad; no-show after 10 minutes; Got it popup; break; score; punch out |
| Class demo | 1 | Both phones and the class record side by side; play, step, type the OTP, try 1 or 2 stars |

To open it, run `python -m http.server 5500` in the project folder, then go to http://localhost:5500.

## What still needs to be added

The screens are ready to show. To become a working product, Lane needs a backend, real phone features, and a few checks with the RTO and the first school.

| Area | What to add | Why it matters |
| --- | --- | --- |
| Backend and database | Accounts, learners, classes, cars, payments, all four roles | Nothing is saved today |
| SMS OTP | A real SMS provider for sign-in codes, with auto-read on Android | Everyone signs in with a phone, no passwords |
| Class OTP and location | 4-digit codes made per class, checked against the instructor's GPS within about 150 m | This is the core rule: no OTP, no class |
| Live maps | A real map provider, driver location every few seconds, arrival time from traffic | The learner's tracking screen and the owner's live board |
| WhatsApp | WhatsApp Business messages for reminders, bills, offers and the night summary | Most learners and parents live on WhatsApp |
| UPI payments | A payment gateway with UPI links and receipts | Fees, dues and the test-batch fee block |
| Instructor app on the phone | A real Android app: camera for selfies, background location only on duty, offline saving | Instructors work in poor network areas |
| Push notifications | Reminders, Got it popups, running-late alerts | Must stay off during a class |
| RTO forms | Confirm the current Mumbai RTO formats for Forms 14, 15 and 5 and the domicile rule | The prototype uses a sample layout |
| Translations | A native speaker checks every Marathi and Hindi string | The current strings are a first draft |
| Privacy | Masked calling, consent for location and photos, data retention rules | Learners and instructors share phone numbers and locations |
| Testing with one school | Run with one branch for 2 to 4 weeks before selling | Real instructors will show what is too slow or confusing |

Open questions:

- [ ] Which map and SMS providers fit the budget for one branch?
- [ ] Should the student app be a web link first, then an installable app?
- [ ] Who signs Form 5: the owner, or each branch head?
