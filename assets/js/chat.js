/* Lane: WhatsApp chats (UI prototype, no backend, nothing is really sent)
   One set of chats, shared by the WhatsApp page and the chat drawer on the new dashboard. */
(function () {
  const NOW = 10 * 60 + 23, DAY = 24 * 60, CLOCK = '10:23 am';
  const icon = n => `<i data-lucide="${n}"></i>`;
  const esc = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const rich = s => esc(s).replace(/\*([^*\n]+)\*/g, '<b>$1</b>').replace(/\n/g, '<br>'); // WhatsApp *bold* and line breaks
  const first = n => n.split(' ')[0];
  const me = () => document.body.classList.contains('role-admin') ? 'Pooja' : 'Mahesh';

  /* ---------- Chats ---------- */
  const day = t => ({ k: 'day', t });
  const them = (at, t) => ({ k: 'in', at, t });
  const auto = (at, name, t, more) => ({ k: 'out', at, by: 'auto', name, t, st: 'read', ...more });
  const staff = (at, by, t, more) => ({ k: 'out', at, by, t, st: 'read', ...more });
  const ev = (at, t) => ({ k: 'ev', at, t });

  // inAt: minutes past midnight today of their last message (yesterday is negative, null means the 24 hours are over)
  const CHATS = [
    { id: 'enquiry', name: 'New enquiry', ini: '?', c: 'c4', phone: '+91 97•••• 6021', tag: 'Enquiry', who: null, unread: 2, wait: 619, inAt: 620, items: [
      day('Today'), them('10:19 am', 'Hello, what are the fees for car classes?'), them('10:20 am', 'Any lady instructor near Versova? It is for my wife')],
      facts: [['Stage', 'Enquiry, 1 of 9'], ['Asked about', 'Car classes, woman instructor'], ['Came from', 'WhatsApp']], links: [['user-plus', 'Admit this learner', 'admission.html']],
      script: 'Ok good. Can she start on Monday? We are near Yari Road.' },
    { id: 'rahul', name: 'Rahul Bhosale', ini: 'RB', c: 'c3', phone: '+91 98•••• 3307', tag: 'Learner', who: 'Pooja', unread: 0, inAt: 616, items: [
      day('Today'), auto('9:15 am', 'Class reminder', 'Hi Rahul, your class is today at *10:15 am* with Anil, car MH 02 CV 3321. Pickup: Andheri W, station road.\nReply 1 to confirm, 2 to move it.'), them('9:20 am', '1'),
      auto('10:00 am', 'Live map link', 'Anil is on the way. You can watch the car until your class starts.', { chip: ['map-pin', 'Live map'] }),
      auto('10:14 am', 'Running late', 'Anil is running *8 minutes late*. New arrival time: 10:23 am. You still get the full 30 minutes.'), them('10:16 am', 'Ok, I am at the gate')],
      classes: [11, 30], facts: [['Next class', 'Today, 10:15 am'], ['Instructor', 'Anil Yadav'], ['Fees due', 'None']] },
    { id: 'lakshmi', name: 'Lakshmi Iyer', ini: 'LI', c: 'c5', phone: '+91 98•••• 4418', tag: 'Parent', who: 'Pooja', unread: 0, inAt: 614, items: [
      day('Today'), auto('10:12 am', 'Class started', 'Kavya’s class has started with Rajesh. It ends around 10:42 am.'), them('10:14 am', 'Thank you')],
      facts: [['Parent of', 'Kavya Iyer'], ['Gets', 'Class start and end, bills'], ['Next class', 'Tue, 7:30 am']], links: [['user', 'Open Kavya’s profile', 'student-profile.html']] },
    { id: 'imran', name: 'Imran Shaikh', ini: 'IS', c: 'c6', phone: '+91 98•••• 5190', tag: 'Learner', who: 'Mahesh', unread: 1, wait: 611, inAt: 611, items: [
      day('Today'), auto('6:00 am', 'Class reminder', 'Hi Imran, your class is today at *7:00 am* with Anil, car MH 02 CV 3321. Pickup: Andheri E, station gate.\nReply 1 to confirm, 2 to move it.'), them('6:12 am', '1'),
      ev('7:04 am', 'Class started with Imran’s OTP'), ev('7:34 am', 'Class ended'),
      auto('7:35 am', 'Rating', 'How was your class with Anil? Reply with 1 to 5 stars.'), them('10:10 am', '2'),
      auto('10:10 am', 'Rating', 'Sorry to hear that. What went wrong?', { btn: ['Late', 'Rude', 'Asked for money', 'Car not safe', 'Class cut short'] }), them('10:11 am', 'Asked for money, Rude'), them('10:11 am', 'He said give ₹500 for the test or you will fail.'),
      auto('10:11 am', 'Rating', 'Thank you for telling us. Only the owner and the office can see this. We will call you today.')],
      req: { icon: 'message-square-warning', sev: 'red', title: '2-star class with Anil', text: 'Anil can’t see who rated him.', acts: [['Change instructor', 'change', 'arrow-left-right'], ['Call Imran', 'call', 'phone']] },
      classes: [30, 30], facts: [['Test', 'Thu 17 Dec, 10:30 am, Andheri RTO'], ['Instructor', 'Anil Yadav'], ['Fees due', 'None']] },
    { id: 'kavya', name: 'Kavya Iyer', ini: 'KI', c: 'c1', phone: '+91 98•••• 4410', tag: 'Learner', who: 'Pooja', unread: 0, inAt: 552, items: [
      day('Today'), auto('9:10 am', 'Class reminder', 'Hi Kavya, your class 19 is today at *10:10 am* with Rajesh, car MH 02 EK 4471. Pickup: Lokhandwala Back Road, garden gate.\nReply 1 to confirm, 2 to move it.'), them('9:12 am', '1'),
      auto('9:55 am', 'Live map link', 'Rajesh is on the way. You can watch the car until your class starts.', { chip: ['map-pin', 'Live map'] }),
      auto('10:09 am', 'Class OTP', 'Rajesh has arrived. Give him this OTP to start your class: *••••*', { foot: 'Only Kavya can see the code' }), ev('10:12 am', 'Class started with Kavya’s OTP, 38 m from the pickup')],
      classes: [18, 30], facts: [['Now', 'In class 19 with Rajesh'], ['Test window', 'Day 48 of 180'], ['Fees due', '₹4,500 by 20 Dec']], links: [['user', 'Open profile', 'student-profile.html']] },
    { id: 'diya', name: 'Diya Sen', ini: 'DS', c: 'c2', phone: '+91 99•••• 1286', tag: 'Learner', who: 'Pooja', unread: 0, inAt: 595, items: [
      day('Today'), auto('9:52 am', 'Bill and receipt', 'Welcome to Sea Link, Diya. We received *₹9,500* by UPI. Your bill is attached.', { chip: ['file-text', 'Bill SL-2793.pdf'] }), them('9:55 am', 'Thank you! When is my first class?'),
      staff('9:58 am', 'Pooja', 'Tomorrow at 8:00 am with Meena. You will get a reminder one hour before.')],
      classes: [0, 30], facts: [['Stage', 'LL issued, 3 of 9'], ['Next class', 'Tue, 8:00 am'], ['Fees due', 'None']] },
    { id: 'sneha', name: 'Sneha Patil', ini: 'SP', c: 'c1', phone: '+91 98•••• 8842', tag: 'Learner', who: 'Pooja', unread: 1, wait: 582, inAt: 582, items: [
      day('Today'), auto('9:00 am', 'Fee reminder', 'Hi Sneha, *₹3,000* is due since 5 Dec. Please pay by UPI so we can book your driving test.', { btn: ['Pay ₹3,000'] }), them('9:42 am', 'I will pay tonight. Can I still go for the Thursday test?')],
      classes: [30, 30], facts: [['Test', 'Blocked until fees are paid'], ['Test window', 'Day 88 of 180'], ['Fees due', '₹3,000 since 5 Dec']], script: 'Ok, I will pay before 5 pm today.' },
    { id: 'harsh', name: 'Harsh Gupta', ini: 'HG', c: 'c3', phone: '+91 98•••• 0973', tag: 'Learner', who: 'Pooja', unread: 0, inAt: 580, status: 'done', items: [
      day('Today'), them('9:39 am', 'Not feeling well, need to cancel today 11 am'), auto('9:39 am', 'Cancel rule', 'This is after the 3-hour cutoff, so today’s class counts as used. Cancel it anyway?', { btn: ['Cancel class', 'Keep it'] }), them('9:40 am', 'Cancel class'),
      auto('9:40 am', 'Class cancelled', 'Cancelled. Get well soon, Harsh. Your next class is tomorrow at 11:00 am.')],
      classes: [6, 30], facts: [['Next class', 'Tue, 11:00 am'], ['Instructor', 'Rajesh Pawar'], ['Fees due', 'None']] },
    { id: 'siddharth', name: 'Siddharth Desai', ini: 'SD', c: 'c4', phone: '+91 97•••• 7735', tag: 'Learner', who: null, unread: 0, inAt: 570, items: [
      day('Today'), auto('9:11 am', 'No-show', 'We missed you at 9:00 am. Rajesh waited 10 minutes at Andheri W, so this class counts as used.'), them('9:30 am', 'Sorry, I overslept')],
      facts: [['Next class', 'Tue, 9:00 am'], ['Instructor', 'Rajesh Pawar'], ['Fees due', 'None']] },
    { id: 'neha', name: 'Neha D’Souza', ini: 'ND', c: 'c1', phone: '+91 98•••• 7714', tag: 'Learner', who: 'Pooja', unread: 1, wait: 472, inAt: 472, items: [
      day('Today'), them('7:50 am', 'Can I move today’s 11 am class? Something came up at work'), auto('7:50 am', 'Move a class', 'Sure, Neha. You asked more than 3 hours before, so you keep this class. When would you like it?'), them('7:52 am', 'Tomorrow 6:30 pm, with Sunita if possible'),
      auto('7:52 am', 'Move a class', 'Thanks. The school will confirm soon.')],
      req: { icon: 'calendar-clock', sev: 'yellow', title: 'Move 11:00 am to tomorrow, 6:30 pm', text: 'Inside the 3-hour rule. Sunita is free then.', acts: [['Approve', 'approve', 'check']] },
      classes: [14, 30], facts: [['Next class', 'Today, 11:00 am'], ['Instructor', 'Sunita More'], ['Test window', 'Day 90 of 180'], ['Fees due', 'None']] },
    { id: 'rohan', name: 'Rohan Kulkarni', ini: 'RK', c: 'c4', phone: '+91 98•••• 2659', tag: 'Learner', who: 'Pooja', unread: 0, inAt: 1145 - DAY, when: 'Yesterday', items: [
      day('Yesterday'), auto('6:40 pm', 'Test window', 'Hi Rohan, your test window closes on *25 Dec* and you have 9 classes left. Want extra classes this week?', { btn: ['Yes, offer me slots', 'No thanks'] }), them('7:05 pm', 'Yes please, any time in the morning'),
      auto('7:05 pm', 'Waitlist', 'Done. We will message you as soon as a slot opens.')],
      classes: [21, 30], facts: [['Next class', 'Today, 4:30 pm'], ['Instructor', 'Rajesh Pawar'], ['Test window', 'Closes in 11 days'], ['Fees due', 'None']] },
    { id: 'ananya', name: 'Ananya Rao', ini: 'AR', c: 'c5', phone: '+91 99•••• 6348', tag: 'Learner', who: 'Pooja', unread: 0, inAt: 1040 - DAY, when: 'Yesterday', status: 'pending', items: [
      day('Yesterday'), them('5:18 pm', 'Can I get one extra class before my test? Any morning is fine'), staff('5:20 pm', 'Pooja', 'Yes Ananya, you are on the list. I will send you the first morning slot that opens.')],
      classes: [30, 30], facts: [['Test', 'Sat 19 Dec, 9:00 am, Tardeo RTO'], ['Next class', 'Today, 4:00 pm'], ['Fees due', 'None']] },
    { id: 'ishaan', name: 'Ishaan Bose', ini: 'IB', c: 'c2', phone: '+91 98•••• 4076', tag: 'Learner', who: 'Pooja', unread: 0, inAt: null, when: 'Yesterday', status: 'pending', items: [
      day('Fri 11 Dec'), them('4:20 pm', 'Will pay by Sunday'), staff('4:25 pm', 'Pooja', 'Ok Ishaan, noted.'), day('Yesterday'),
      auto('10:00 am', 'Fee reminder', 'Hi Ishaan, *₹4,000* is due since 8 Dec. Please pay by UPI.', { btn: ['Pay ₹4,000'], st: 'delivered' }), { k: 'note', at: '10:40 am', by: 'Pooja', t: 'Domicile certificate is also pending. Ask for both when he replies.' }],
      classes: [0, 30], facts: [['Stage', 'Admitted, 2 of 9'], ['Documents', 'Domicile pending'], ['Fees due', '₹4,000 since 8 Dec']] }
  ];
  const PEOPLE = [ // learners who have no open chat yet
    { id: 'vikram', name: 'Vikram Joshi', ini: 'VJ', c: 'c3', phone: '+91 98•••• 9120', facts: [['Asked for', 'An earlier class'], ['Fees due', 'None']] },
    { id: 'mira', name: 'Mira Chawla', ini: 'MC', c: 'c5', phone: '+91 99•••• 2254', facts: [['Package', 'Car, automatic'], ['Fees due', '₹2,500 by 22 Dec']] },
    { id: 'priya', name: 'Priya Nair', ini: 'PN', c: 'c2', phone: '+91 98•••• 6671', facts: [['Stage', 'Training complete, 5 of 9'], ['Fees due', 'None']] }
  ];

  const QUICK = [
    ['fees', 'Fees', 'Our manual car course is ₹9,500 for 30 classes of 30 minutes. Automatic is ₹8,200 for 21 classes. Pickup from home is included.'],
    ['women', 'Woman instructor', 'Yes, we have women instructors: Sunita, Meena and Farah. You can ask for one when you join.'],
    ['docs', 'Documents', 'Please bring your Aadhaar card, 2 passport photos and your domicile certificate.'],
    ['test', 'Test rules', 'You can take the test once all your classes are done, your documents are complete and your fees are paid.'],
    ['pay', 'UPI link', 'You can pay by UPI from the link in our last message. The receipt comes here as soon as you pay.']
  ];
  const TEMPLATES = [
    ['Say hello', 'Hi {name}, this is Sea Link Driving School. We have a question about your classes. Can you reply here?'],
    ['Fee reminder', 'Hi {name}, your fees are due. Please pay by UPI so we can book your driving test.'],
    ['Test day details', 'Hi {name}, your driving test is on Thu 17 Dec at 10:30 am, Andheri RTO. Please bring your learner’s licence, Aadhaar and 2 photos.']
  ];

  /* ---------- Store ---------- */
  const subs = new Set();
  const emit = id => { subs.forEach(f => f(id)); };
  const get = id => CHATS.find(c => c.id === id);
  const status = c => c.status || 'open';
  const waiting = () => CHATS.filter(c => c.wait != null && status(c) !== 'done').sort((a, b) => a.wait - b.wait);
  const lastMsg = c => [...c.items].reverse().find(i => i.k === 'in' || i.k === 'out');
  const windowLeft = c => c.inAt == null ? 0 : Math.max(0, c.inAt + DAY - NOW);
  const mins = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 && m < 240 ? ` ${m % 60} min` : ''}`;
  const push = (id, item) => {
    const c = get(id); if (!c) return null;
    const days = c.items.filter(i => i.k === 'day');
    if (!days.length || days[days.length - 1].t !== 'Today') c.items.push(day('Today'));
    const it = { at: CLOCK, fresh: 1, ...item };
    c.items.push(it); c.when = null;
    if (it.k === 'in') { c.inAt = NOW; c.bump = Date.now(); if (c.status === 'done') { c.status = 'open'; c.items.splice(-1, 0, ev(CLOCK, 'Wrote again, so this chat is open')); } }
    if (it.k === 'out') c.bump = Date.now();
    emit(id); return it;
  };
  // Clock, one tick, two ticks, blue ticks
  const deliver = (id, it) => { it.st = 'wait'; emit(id); [['sent', 500], ['delivered', 1100], ['read', 2200]].forEach(([s, ms]) => setTimeout(() => { it.st = s; emit(id); }, ms)); };
  const sendAuto = (id, name, t, more) => { const it = push(id, { k: 'out', by: 'auto', name, t, ...more }); if (it) deliver(id, it); };
  const answered = c => { c.wait = null; c.unread = 0; };

  // What a decision does inside a chat. Pages can also call these when the decision is made elsewhere.
  const ACTS = {
    approve(id) { const c = get(id); c.req = null; answered(c); c.facts = c.facts.map(f => f[0] === 'Next class' ? ['Next class', 'Tue, 6:30 pm'] : f); push(id, ev(CLOCK, `${me()} approved the move`)); sendAuto(id, 'Move a class', 'Done, Neha. Your class is now *tomorrow, 6:30 pm* with Sunita. Pickup stays the same.'); },
    call(id) { push(id, ev(CLOCK, `${me()} called on the masked line`)); },
    change(id) { const c = get(id); c.req = null; answered(c); c.facts = c.facts.map(f => f[0] === 'Instructor' ? ['Instructor', 'Rajesh Pawar'] : f); push(id, ev(CLOCK, 'Instructor changed from Anil to Rajesh')); const it = push(id, { k: 'out', by: me(), t: 'Thank you for telling us, Imran. Your next classes are with Rajesh. You never have to pay an instructor.' }); deliver(id, it); },
    close(id) { const c = get(id); c.req = null; answered(c); push(id, ev(CLOCK, `${me()} logged and closed the complaint`)); },
    offer(id, d) { sendAuto(id, 'Free slot offer', `A slot opened today: *${d.when} with ${d.who}*. Want it? You have 15 minutes to say yes.`, { btn: ['Yes, book it', 'No thanks'] }); },
    accept(id, d) { push(id, { k: 'in', t: 'Yes, book it' }); sendAuto(id, 'Class booked', `Booked. ${d.who} picks you up at *${d.when}*, car ${d.plate}.`); },
    remind(id, d) { sendAuto(id, 'Fee reminder', `Hi ${first(get(id).name)}, *${d.due}* is still due. Please pay by UPI.`, { btn: [`Pay ${d.due}`] }); }
  };
  const act = (id, what, d) => ACTS[what](id, d);

  /* ---------- Small pieces ---------- */
  const tick = s => ({ wait: ['clock', 'Sending'], sent: ['check', 'Sent'], delivered: ['check-check', 'Delivered'], read: ['check-check', 'Read'] }[s]);
  const ticks = s => { const t = tick(s); return t ? `<span class="ch-tick ${s}" role="img" aria-label="${t[1]}" title="${t[1]}">${icon(t[0])}</span>` : ''; };
  const ring = c => {
    const l = windowLeft(c), r = 5, len = 2 * Math.PI * r, tone = l === 0 ? '' : l < 240 ? 'low' : 'ok';
    return `<svg class="ch-ring ${tone}" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="${r}"/>${l ? `<circle class="on" cx="7" cy="7" r="${r}" stroke-dasharray="${(len * l / DAY).toFixed(1)} ${len.toFixed(1)}" transform="rotate(-90 7 7)"/>` : ''}</svg>`;
  };
  const windowText = c => { const l = windowLeft(c); return l === 0 ? (c.inAt == null && !c.items.some(i => i.k === 'in') ? 'Hasn’t written yet' : 'Reply window closed') : `${mins(l)} left to reply`; };
  const av = (c, cl = '') => `<span class="av ${c.c} ${cl}">${c.ini === '?' ? icon('user-plus') : LanePhoto(c.ini === 'DS' ? 'DIYA' : c.ini)}</span>`;

  function row(c, active) {
    const m = lastMsg(c), when = c.when || (m ? m.at : '');
    const w = c.wait != null && status(c) !== 'done' ? NOW - c.wait : null;
    return `<button class="ch-row ${active ? 'on' : ''} ${c.unread ? 'is-unread' : ''}" type="button" data-chat-open="${c.id}" ${active ? 'aria-current="true"' : ''}>
      ${av(c)}<span class="grow"><span class="ch-row-1"><b>${c.name}</b><time>${when}</time></span>
      <span class="ch-row-2">${m && m.k === 'out' ? ticks(m.st) : ''}<span class="ellipsis">${m ? rich(m.t).replace(/<br>/g, ' ').replace(/<\/?b>/g, '') : ''}</span>${c.unread ? `<span class="ch-n" aria-label="${c.unread} unread">${c.unread}</span>` : ''}</span>
      <span class="ch-row-3">${w != null ? `<span class="ch-wait ${w >= 60 ? 'long' : ''}">Waiting ${mins(Math.max(1, w))}</span>` : status(c) === 'done' ? '<span class="ch-tag">Done</span>' : status(c) === 'pending' ? '<span class="ch-tag">Waiting on them</span>' : ''}${c.tag !== 'Learner' ? `<span class="ch-tag blue">${c.tag}</span>` : ''}<span class="ch-who">${c.who || '<em>Unassigned</em>'}</span></span></span></button>`;
  }

  function bubble(i) {
    if (i.k === 'day') return `<div class="ch-day"><span>${i.t}</span></div>`;
    if (i.k === 'ev') return `<div class="ch-ev ${i.fresh ? 'fresh' : ''}"><span>${i.t}, ${i.at}</span></div>`;
    if (i.k === 'note') return `<div class="ch-note ${i.fresh ? 'fresh' : ''}"><b>${icon('sticky-note')}Note from ${i.by}, ${i.at}. Only your team sees this</b><p>${rich(i.t)}</p></div>`;
    const out = i.k === 'out';
    return `<div class="ch-m ${out ? 'out' : 'in'} ${i.fresh ? 'fresh' : ''}"><div class="ch-b">
      ${out && i.by === 'auto' ? `<span class="ch-auto">${icon('zap')}${i.name}, sent automatically</span>` : ''}
      ${i.chip ? `<span class="ch-chip">${icon(i.chip[0])}${i.chip[1]}</span>` : ''}<p>${rich(i.t)}</p>${i.foot ? `<span class="ch-foot">${icon('lock')}${i.foot}</span>` : ''}
      <span class="ch-meta">${out && i.by !== 'auto' ? `${i.by}, ` : ''}${i.at}${out ? ticks(i.st) : ''}</span></div>
      ${i.btn ? `<div class="ch-btns" aria-label="Buttons they can tap">${i.btn.map(b => `<span>${b}</span>`).join('')}</div>` : ''}</div>`;
  }

  /* ---------- One open chat ---------- */
  class Thread {
    constructor(host, id, opts = {}) {
      Object.assign(this, { host, id, opts, mode: 'reply', sheet: null, pick: 0, timers: [] });
      get(id).unread = 0;
      host.innerHTML = `<section class="ch" aria-label="Chat with ${get(id).name}"><header class="ch-h"></header><div class="ch-log" role="log" aria-live="polite" tabindex="0"></div><div class="ch-req"></div><div class="ch-comp"></div></section>`;
      this.$ = s => host.querySelector(s);
      this.onSync = x => { if (x === id || x === '*') this.sync(); };
      subs.add(this.onSync);
      this.onClick = e => this.click(e); host.addEventListener('click', this.onClick);
      this.head(); this.log(true); this.req(); this.comp();
      App.icons(); emit(null);
      // Open on the newest message, and stay there while fonts load or the space changes, until someone scrolls up
      const el = this.$('.ch-log'), end = () => { if (this.pinned) el.scrollTop = el.scrollHeight; };
      this.pinned = true; end();
      el.addEventListener('wheel', () => { this.pinned = false; }, { passive: true });
      el.addEventListener('touchmove', () => { this.pinned = false; }, { passive: true });
      el.addEventListener('keydown', () => { this.pinned = false; });
      this.fit = new ResizeObserver(end); this.fit.observe(el);
      if (document.fonts) document.fonts.ready.then(end);
    }
    destroy() { this.fit.disconnect(); subs.delete(this.onSync); this.host.removeEventListener('click', this.onClick); this.timers.forEach(clearTimeout); }
    sync() { this.head(); this.log(); this.req(); const open = windowLeft(get(this.id)) > 0; if (open !== this.wasOpen) this.comp(); App.icons(); }

    head() {
      const c = get(this.id), s = status(c), o = this.opts;
      this.$('.ch-h').innerHTML = `${o.back ? `<button class="btn btn-ghost btn-icon ch-back" type="button" data-ch="back" aria-label="Back to chats">${icon('arrow-left')}</button>` : ''}
        ${av(c)}<div class="grow"><h2 ${o.titleId ? `id="${o.titleId}"` : ''}>${c.name}</h2><p><span class="ch-ph">${c.phone}</span><span class="ch-win">${ring(c)}${windowText(c)}</span></p></div>
        <div class="ch-acts">
          <div class="ch-pop"><button class="btn btn-ghost btn-sm" type="button" data-pop="chAssign" aria-haspopup="true" title="Who answers this chat">${icon('user')}<span>${c.who || 'Unassigned'}</span>${icon('chevron-down')}</button>
            <div class="popover ch-menu" id="chAssign">${['Pooja', 'Mahesh', null].map(w => `<button type="button" data-ch="assign" data-v="${w || ''}">${icon(c.who === w ? 'check' : w ? 'user' : 'x')}${w ? `${w}${w === me() ? ' (you)' : ''}` : 'Nobody'}</button>`).join('')}</div></div>
          ${s === 'done' ? `<button class="btn btn-outline btn-sm" type="button" data-ch="open" aria-label="Reopen" title="Reopen">${icon('rotate-ccw')}<span>Reopen</span></button>`
            : `<div class="ch-pop ch-split"><button class="btn btn-soft btn-sm" type="button" data-ch="done" aria-label="Mark done" title="Mark done">${icon('check')}<span>Mark done</span></button><button class="btn btn-soft btn-sm" type="button" data-pop="chMore" aria-label="More" aria-haspopup="true">${icon('chevron-down')}</button>
            <div class="popover ch-menu" id="chMore">${s === 'pending' ? `<button type="button" data-ch="open">${icon('message-circle')}Back to open</button>` : `<button type="button" data-ch="pending">${icon('hourglass')}Waiting on them</button>`}</div></div>`}
          ${o.panel ? `<button class="btn btn-ghost btn-icon btn-sm" type="button" data-ch="panel" aria-label="Show or hide learner details">${icon('panel-right')}</button>` : ''}
          ${o.full ? `<a class="btn btn-ghost btn-icon btn-sm" href="${o.full}" aria-label="Open on the WhatsApp page" title="Open on the WhatsApp page">${icon('arrow-up-right')}</a>` : ''}
          ${o.close ? `<button class="btn btn-ghost btn-icon btn-sm" type="button" data-close aria-label="Close">${icon('x')}</button>` : ''}
        </div>`;
    }
    log(force) {
      const el = this.$('.ch-log'), end = force || el.scrollHeight - el.scrollTop - el.clientHeight < 90;
      el.innerHTML = get(this.id).items.map(bubble).join('') + (this.typing ? '<div class="ch-m in"><div class="ch-b ch-dots" aria-label="Typing"><i></i><i></i><i></i></div></div>' : '');
      get(this.id).items.forEach(i => { delete i.fresh; });
      if (end || this.pinned) el.scrollTop = el.scrollHeight;
    }
    req() {
      const r = get(this.id).req;
      this.$('.ch-req').innerHTML = r ? `<div class="ch-card ${r.sev}"><span class="ch-card-i">${icon(r.icon)}</span><div class="grow"><b>${r.title}</b><p>${r.text}</p></div><div class="ch-card-a">${r.acts.map((a, i) => `<button class="btn btn-sm ${i ? 'btn-outline' : 'btn-primary'}" type="button" data-ch="act" data-v="${a[1]}">${icon(a[2])}${a[0]}</button>`).join('')}</div></div>` : '';
    }
    comp(focus) {
      const c = get(this.id), open = this.wasOpen = windowLeft(c) > 0, note = this.mode === 'note';
      const modes = `<div class="ch-modes" role="group" aria-label="Write"><button type="button" data-ch="mode" data-v="reply" class="${note ? '' : 'on'}" aria-pressed="${!note}">Reply</button><button type="button" data-ch="mode" data-v="note" class="${note ? 'on note' : ''}" aria-pressed="${note}">${icon('sticky-note')}Team note</button></div>`;
      const sheet = this.sheet === 'tpl' ? `<div class="ch-sheet"><div class="row between"><b>Approved messages</b><button class="btn btn-ghost btn-icon btn-sm" type="button" data-ch="sheet" data-v="" aria-label="Close">${icon('x')}</button></div>${TEMPLATES.map((t, i) => `<button type="button" class="ch-tpl" data-ch="tpl" data-v="${i}"><b>${t[0]}</b><span>${t[1].replace('{name}', c.tag === 'Enquiry' ? 'there' : first(c.name))}</span></button>`).join('')}</div>` : '';
      this.$('.ch-comp').innerHTML = `${sheet}${modes}${!open && !note
        ? `<div class="ch-locked">${icon('lock')}<p>${c.items.some(i => i.k === 'in') ? 'The 24-hour reply window has closed.' : `${first(c.name)} hasn’t written yet.`} WhatsApp allows only an approved message until they reply.</p><button class="btn btn-primary btn-sm" type="button" data-ch="sheet" data-v="tpl">${icon('file-text')}Choose message</button></div>`
        : `<div class="ch-box ${note ? 'note' : ''}"><div class="ch-quick" hidden role="listbox" aria-label="Quick replies"></div>
          <textarea rows="1" aria-label="${note ? 'Team note' : 'Reply'}" placeholder="${note ? 'Write a note only your team can see' : 'Type a reply, or / for quick replies'}"></textarea>
          <div class="ch-tools">${note ? '' : `<button type="button" data-ch="attach" aria-label="Attach a file" title="Attach a file">${icon('paperclip')}</button><button type="button" data-ch="sheet" data-v="tpl" aria-label="Approved messages" title="Approved messages">${icon('file-text')}</button><button type="button" data-ch="slash" aria-label="Quick replies" title="Quick replies">${icon('zap')}</button>`}
            <span class="grow"></span><button class="btn btn-sm ${note ? 'btn-yellow' : 'btn-primary'}" type="button" data-ch="send">${icon(note ? 'sticky-note' : 'send')}${note ? 'Add note' : 'Send'}</button></div></div>`}`;
      const ta = this.$('textarea');
      if (ta) {
        ta.addEventListener('input', () => { ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight, 140) + 'px'; this.pick = 0; this.quick(); });
        ta.addEventListener('keydown', e => this.key(e));
        if (focus) ta.focus();
      }
      App.icons();
    }
    matches() { const ta = this.$('textarea'); const v = ta ? ta.value : ''; return this.mode === 'reply' && /^\/\w*$/.test(v) ? QUICK.filter(q => q[0].startsWith(v.slice(1).toLowerCase())) : []; }
    quick() {
      const q = this.$('.ch-quick'), m = this.matches(); if (!q) return;
      q.hidden = !m.length;
      q.innerHTML = m.map((x, i) => `<button type="button" role="option" aria-selected="${i === this.pick}" class="${i === this.pick ? 'on' : ''}" data-ch="quick" data-v="${x[0]}"><b>${x[1]}</b><span>${x[2]}</span></button>`).join('');
    }
    use(k) { const ta = this.$('textarea'); ta.value = QUICK.find(q => q[0] === k)[2]; ta.dispatchEvent(new Event('input')); ta.focus(); }
    key(e) {
      const m = this.matches();
      if (m.length && ['ArrowDown', 'ArrowUp', 'Enter', 'Tab'].includes(e.key)) {
        e.preventDefault();
        if (e.key === 'ArrowDown') this.pick = (this.pick + 1) % m.length; else if (e.key === 'ArrowUp') this.pick = (this.pick - 1 + m.length) % m.length; else return this.use(m[this.pick][0]);
        return this.quick();
      }
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); this.send(); }
    }
    send() {
      const ta = this.$('textarea'), v = ta.value.trim(); if (!v) { ta.focus(); return; }
      ta.value = ''; ta.style.height = 'auto';
      if (this.mode === 'note') { push(this.id, { k: 'note', by: me(), t: v }); this.mode = 'reply'; this.comp(true); return; }
      this.out({ t: v }); ta.focus();
    }
    out(m) {
      const c = get(this.id); if (!c.who) { c.who = me(); push(this.id, ev(CLOCK, `${me()} took this chat by replying`)); }
      if (!c.req) answered(c);
      const it = push(this.id, { k: 'out', by: me(), ...m }); deliver(this.id, it);
      if (c.script) { // demo: they answer once
        const text = c.script; c.script = null;
        this.timers.push(setTimeout(() => { this.typing = 1; this.log(); }, 2600), setTimeout(() => { this.typing = 0; push(this.id, { k: 'in', t: text }); c.wait = NOW; emit(this.id); }, 5200));
      }
    }
    click(e) {
      const b = e.target.closest('[data-ch]'); if (!b) return;
      const c = get(this.id), v = b.dataset.v, say = t => push(this.id, ev(CLOCK, t));
      const shut = () => this.host.querySelectorAll('.popover.open').forEach(p => p.classList.remove('open'));
      ({
        back: () => this.opts.back(), panel: () => this.opts.panel(), send: () => this.send(),
        assign: () => { shut(); c.who = v || null; say(!v ? `${me()} left this chat for anyone` : v === me() ? `${me()} took this chat` : `${me()} gave this chat to ${v}`); },
        done: () => { c.status = 'done'; c.wait = null; say(`${me()} marked this as done`); App.toast('Marked as done. It opens again if they write', 'circle-check'); },
        open: () => { shut(); c.status = 'open'; say(`${me()} opened this again`); },
        pending: () => { shut(); c.status = 'pending'; c.wait = null; say(`${me()} is waiting on them`); },
        act: () => { if (!(Chat.hook && Chat.hook(this.id, v))) { act(this.id, v); if (v === 'call') App.toast(`Calling ${first(c.name)} on the masked line`, 'phone'); } },
        mode: () => { this.mode = v; this.sheet = null; this.comp(true); },
        sheet: () => { this.sheet = this.sheet === v ? null : v || null; this.comp(); },
        tpl: () => { const t = TEMPLATES[+v]; this.sheet = null; this.comp(); this.out({ t: t[1].replace('{name}', c.tag === 'Enquiry' ? 'there' : first(c.name)) }); },
        attach: () => this.out({ t: 'Here is our fee sheet.', chip: ['file-text', 'Fees and packages.pdf'] }),
        slash: () => { const ta = this.$('textarea'); ta.value = '/'; ta.dispatchEvent(new Event('input')); ta.focus(); },
        quick: () => this.use(v)
      }[b.dataset.ch] || (() => {}))();
    }
  }

  /* ---------- Learner details beside a chat ---------- */
  function panel(c) {
    const n = c.classes;
    return `<div class="ch-p"><div class="ch-p-h">${av(c, 'lg')}<div><b>${c.name}</b><span>${c.tag}, ${c.phone}</span></div></div>
      ${n ? `<div class="ch-p-c"><div class="ring" style="--p:${Math.round(n[0] / n[1] * 100)};--size:64px;--th:7px"><span>${n[0]}</span></div><div><b>${n[0]} of ${n[1]} classes</b><span>${n[0] === n[1] ? 'All done' : `${n[1] - n[0]} left`}</span></div></div>` : ''}
      <dl>${c.facts.map(f => `<div><dt>${f[0]}</dt><dd class="${/^₹/.test(f[1]) || /Blocked|Closes/.test(f[1]) ? 't-red' : ''}">${f[1]}</dd></div>`).join('')}</dl>
      <div class="ch-p-a">${(c.links || [['user', 'Open profile', 'student-profile.html']]).map(l => `<a class="btn btn-outline btn-block" href="${l[2]}">${icon(l[0])}${l[1]}</a>`).join('')}
      ${c.tag === 'Learner' ? `<a class="btn btn-ghost btn-block" href="scheduler.html">${icon('calendar-plus')}Book a class</a>` : ''}</div></div>`;
  }

  const Chat = window.Chat = {
    all: () => CHATS, get, waiting, status, row, panel, act, push, me, first,
    open: (host, id, opts) => new Thread(host, id, opts),
    on: f => { subs.add(f); return () => subs.delete(f); },
    people: () => PEOPLE.filter(p => !get(p.id)),
    start(id) { const p = PEOPLE.find(x => x.id === id); if (!get(id)) CHATS.unshift({ ...p, tag: 'Learner', who: me(), unread: 0, inAt: null, items: [], script: 'Yes, tell me', bump: Date.now() }); push(id, ev(CLOCK, `${me()} started this chat`)); return get(id); },
    snap: () => JSON.stringify(CHATS),
    restore(s) { const old = JSON.parse(s); CHATS.splice(0, CHATS.length, ...old); emit('*'); },
    hook: null
  };

  // The menu badge counts chats that wait for an answer
  const badge = () => { const b = document.querySelector('#sidebar a[href="whatsapp.html"] .count'); if (b) { const n = waiting().length; b.textContent = n; b.hidden = !n; } };
  subs.add(badge); document.addEventListener('app:ready', badge);
})();
