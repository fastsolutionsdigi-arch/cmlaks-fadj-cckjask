# Lane Motion Specification

Motion in Lane explains cause and effect: what changed, where it came from, and where it went. Every screen has at most one signature moment; everything else stays calm.

## 1. Design Tokens (`:root` in `assets/css/app.css`)

```css
:root {
  --dur-1: 120ms; /* press, hover */
  --dur-2: 200ms; /* toggles, chips, focus */
  --dur-3: 320ms; /* sheets, modals, drawers, screen change */
  --dur-4: 600ms; /* hero moments (confirmations, counters, car handoffs) */

  --ease-out: cubic-bezier(.2, .8, .2, 1);
  --ease-in-out: cubic-bezier(.65, 0, .35, 1);
  --ease-spring: cubic-bezier(.34, 1.56, .64, 1); /* confirmations only */
}
```

### Global Rules
- **Composited properties only**: Animate `transform` and `opacity`. Exceptions: progress bar fills (`transform: scaleX()` or width where needed in SVG/HTML bars) and conic timer rings (`--p` custom property via `@property` or RAF).
- **No decorative load-in cascades**: Cards do not fade-up on page load.
- **Reduced motion (`@media (prefers-reduced-motion: reduce)`)**:
  - Replace spatial translations/slides/scales with instant switches or short `120ms` opacity fades.
  - Stop all looping animations (pulsing pickup dots, blinking late pins, highway road stripes, hero car loop). Show state with colour and an icon instead.
  - JS-driven animations (`App.drive`, number count-ups, SVG car rotation) check `window.matchMedia('(prefers-reduced-motion: reduce)').matches`: the car on the map jumps cleanly between a few discrete positions (20%, 60%, 100%) instead of gliding, wrong OTP shows a red outline and message without shaking, and count-up numbers render their final value immediately.

---

## 2. Shared Shell & Components

| Moment | Trigger | Motion | Duration & Easing | Reduced Motion |
|---|---|---|---|---|
| **Button press / hover** | Pointer hover / active | Subtle background shift; active `scale(0.98)` | `var(--dur-1)` `var(--ease-out)` | Background shift only, no scale |
| **Toggles, chips, segs** | Click / Space | Background/color crossfade; switch thumb `translateX(18px)` | `var(--dur-2)` `var(--ease-out)` | Instant state swap or opacity fade |
| **Modal open / close** | `[data-open]` / `[data-close]` / `Esc` | Backdrop fades `0 -> 1`; `.modal` scales `0.98 -> 1` and fades `0 -> 1` | `var(--dur-3)` `var(--ease-out)` | Backdrop & modal fade `opacity` in `120ms`, no scale |
| **Drawer slide** | `[data-open]` on `.drawer-wrap` | Backdrop fades in; `.drawer` slides `translateX(100%) -> 0` from right | `var(--dur-3)` `var(--ease-out)` | `opacity` fade `120ms`, no slide |
| **Toast stack & Undo** | `App.toast()` | Enters bottom-right (`translateY(12px)`, `opacity: 0 -> 1`); existing toasts shift smoothly; supports optional Undo action for 6s on reversible actions; exits by sliding/fading | Enter `var(--dur-3)` `var(--ease-out)`, exit `var(--dur-2)` `var(--ease-in-out)` | `opacity` fade `120ms` only |
| **Owner / Admin switch** | `[data-role-btn]` click | Money tiles (`.owner-only`) and locked card (`.admin-only`) sit in a shared grid/slot wrapper and cross-fade (`opacity`) with `pointer-events` toggle so layout height never jumps | `var(--dur-2)` `var(--ease-in-out)` | Instant swap / `120ms` opacity |
| **Command palette highlight** | `ArrowUp` / `ArrowDown` / hover | Highlight pill moves between rows cleanly; modal opens with standard modal motion | `var(--dur-1)` `var(--ease-out)` | Instant highlight |
| **Mobile sidebar drawer** | `[data-nav-toggle]` | Sidebar slides `translateX(-100%) -> 0` with scrim fade | `var(--dur-3)` `var(--ease-out)` | `opacity` fade `120ms` |

---

## 3. Phone Framework (`assets/js/phone.js`)

| Moment | Trigger | Motion | Duration & Easing | Reduced Motion |
|---|---|---|---|---|
| **Forward navigation** | `Phone.show(phone, nextId)` when target index > current or non-back action | Outgoing slides `0 -> -24%` + fades; incoming slides `translateX(100%) -> 0` | `var(--dur-3)` `var(--ease-out)` | `120ms` opacity crossfade |
| **Back navigation** | `[data-go]` with back button (`.scr-title .round-btn` or target index < current) | Outgoing slides `0 -> 100%`; incoming slides `-24% -> 0` + fades in | `var(--dur-3)` `var(--ease-out)` | `120ms` opacity crossfade |
| **Bottom sheet open** | Entering a map+sheet screen (`track`, `drive`) or opening an in-phone sheet | `.sheet` rises `translateY(100%) -> 0` from the bottom | `var(--dur-3)` `var(--ease-out)` | `120ms` opacity fade |
| **Real slide-to-confirm** | Pointer down + drag on `.slide-btn` (or `Enter` key) | Knob tracks pointer smoothly (`transform: translateX()`). Releasing `< 85%` snaps back with `var(--dur-2) var(--ease-out)`. Reaching `>= 85%` (or pressing `Enter`) snaps knob to end and applies a spring bounce (`scale(1.03) -> 1`) before advancing | Drag `0ms`; snap-back `var(--dur-2)` `var(--ease-out)`; confirm `var(--dur-3)` `var(--ease-spring)` | Instant snap to end + `120ms` fade |

---

## 4. Learner App (`mobile/student-app.html`)

| Moment | Trigger | Motion | Duration & Easing | Reduced Motion |
|---|---|---|---|---|
| **Live car tracking** | Entering `track` screen | `App.drive()` moves car along `.route-path` AND rotates `.route-car` to match path tangent (`atan2`); pickup pin emits a soft expanding pulse ring; ETA number rolls vertically (digit/number roller) when minutes change | Continuous RAF (`12s` route), pulse `2.2s` infinite, ETA roll `var(--dur-3)` `var(--ease-out)` | Car placed near destination / discrete steps without looping pulse; ETA updates cleanly |
| **Arrival → OTP handoff** | `track` finishes or user taps arrival | Driver card (`Rajesh`, `MH 02 EK 4471`) stays visually anchored at matching card position while the 4 OTP digits rise in sequentially (`translateY(14px) -> 0`, `opacity: 0 -> 1`, `60ms` stagger) | `var(--dur-4)` `var(--ease-out)` (`60ms` stagger per digit) | Instant display / `120ms` fade |
| **OTP expiry ring** | Entering `otp` screen | Thin SVG ring around the 4-digit OTP drains smoothly over 300s (`stroke-dashoffset`); stroke turns yellow (`--yellow`) when `<= 60s` remain | Continuous `1s` / RAF update; color transition `var(--dur-2)` | Updates text & ring state without continuous animation |
| **Class timer ring** | Entering `running` screen | Smooth conic sweep (`--p` interpolated smoothly); soft scale/glow pulse at `5:00` and `1:00` marks | Smooth sweep; milestone pulse `var(--dur-4)` `var(--ease-out)` | Ring steps cleanly; no pulse |
| **Rating stars & low-rating panel** | Hovering or tapping `.star-pick button` | Stars 1..n fill left-to-right (`25ms` stagger scale/color). Selecting 1 or 2 stars smoothly expands/slides open the `[data-low]` reasons panel (`grid-template-rows` / transform + opacity). Submitting reveals a spring check-mark confirmation before returning home | Star fill `var(--dur-1)` `var(--ease-out)`; panel `var(--dur-3)` `var(--ease-out)`; checkmark `var(--dur-4)` `var(--ease-spring)` | Instant star fill, panel reveal via opacity, static checkmark |

---

## 5. Instructor App (`mobile/instructor-app.html`)

| Moment | Trigger | Motion | Duration & Easing | Reduced Motion |
|---|---|---|---|---|
| **Keypad tap** | Pointer/key press on `[data-keypad] button` | Key presses down (`scale(0.94)`) and rebounds on release | `var(--dur-1)` `var(--ease-out)` | Background highlight only |
| **OTP validation** | 4th digit entered | **Wrong code**: boxes shake horizontally (`-6px, +6px, -4px, +4px, 0`) and turn red (`--red-soft` / `--red`), then clear cleanly. **Right code (`4827`)**: boxes turn green (`--green-soft` / `--green`) with a subtle scale pop before transitioning to `running` | Shake `var(--dur-3)` `var(--ease-in-out)`; success pop `var(--dur-2)` `var(--ease-spring)` | Color change + message only, no shake/pop |
| **Slide to end / Slide to punch out** | Pointer drag `>= 85%` or `Enter` | Real pointer drag tracking, snap-back below 85%, haptic-style bounce on completion | Drag live; snap `var(--dur-2)`; confirm `var(--dur-3)` `var(--ease-spring)` | Instant state completion on click/`Enter` |
| **"Got it" popup** | Entering `gotit` screen | Card slides in from the top (`translateY(-28px) -> 0`, `opacity: 0 -> 1`) with a draining 5-minute countdown progress bar underneath | Slide-in `var(--dur-3)` `var(--ease-out)`; bar drains smoothly | `120ms` opacity fade; bar steps quietly |
| **No-show unlock** | Timer reaches `10:00` on `noshow` screen | Locked button transitions from muted/disabled state with lock icon to active red state with a brief yellow/red unlock highlight ring | `var(--dur-3)` `var(--ease-out)` | Instant enable + badge state |

---

## 6. Owner / Admin Console (`web/*.html`)

| Moment | Trigger | Motion | Duration & Easing | Reduced Motion |
|---|---|---|---|---|
| **Live board pins** | Load & filter/position updates (`live-board.html`, `dashboard.html`) | Running pins emit a gentle breathing pulse (`2.4s`); late pins slow-blink (`1.8s`); when positions update or filter changes, pins slide smoothly via CSS `left`/`top` or `transform` transitions | Breathing `2.4s` infinite; blink `1.8s` infinite; move `var(--dur-4)` `var(--ease-out)` | Static status rings; instant move |
| **Scheduler slot lift, ghost & conflict** | Hover / pointer drag on `.slot` (`scheduler.html`) | Hover lifts slot (`translateY(-2px)`, `shadow-2`). Dragging creates a dashed ghost at target cell; dropping on an occupied/travel-conflict slot flashes the conflict red briefly (`var(--dur-4)`) and snaps back | Hover `var(--dur-1)` `var(--ease-out)`; conflict flash `var(--dur-4)` `var(--ease-in-out)` | No hover lift; static red border flash on conflict |
| **Kanban drag & drop** | Dragging `.kcard` between `.kcol` (`students.html`) | Dragged card tilts/lifts slightly; target column opens a dashed placeholder gap; on drop, card settles into place cleanly | Placeholder/settle `var(--dur-2)` `var(--ease-out)` | Instant move without tilt |
| **Count-up numbers** | First intersection into viewport (`IntersectionObserver`, once only) on `dashboard.html` & `billing.html` | Stat values count from `0` to target value (preserving `₹` Indian grouping and decimals) | `var(--dur-4)` `var(--ease-out)` | Render final number immediately |

---

## 7. Class Flow Demo (`mobile/class-flow.html`)

| Moment | Trigger | Motion | Duration & Easing | Reduced Motion |
|---|---|---|---|---|
| **Road step progress** | Step change (`0..6`) | Step pills sit along an asphalt/green road track with a small yellow car marker that glides smoothly to the active step | `var(--dur-3)` `var(--ease-out)` | Instant car position jump |
| **Class record field fill** | New field populates on step change | Highlight sweep across the updated `.kv` row once (`var(--yellow-soft)` -> transparent) | `var(--dur-4)` `var(--ease-out)` | Static bold value without flash |
| **System log entry** | New log item prepended | Item slides down from top (`translateY(-10px) -> 0`, `opacity: 0 -> 1`) | `var(--dur-2)` `var(--ease-out)` | Instant appear |
| **Synced map & OTP/rating** | Steps `1, 3, 6` | Shares `App.drive()` car rotation, keypad tap/shake/success, and star rating reveal | Same as Learner & Instructor specs | Same reduced-motion rules |
