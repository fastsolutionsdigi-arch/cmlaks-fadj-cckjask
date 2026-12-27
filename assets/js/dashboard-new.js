/* Lane: new dashboard (UI prototype, no backend)
   Every count on this page is worked out from one list of classes, the same day the Scheduler shows.
   When a problem is fixed, the list changes and everything that depends on it changes too. */
(function () {
  const { $ } = App;

  /* ---------- Time and money ---------- */
  const hm = s => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
  const NOW = hm('10:23');
  const WIN = [hm('10:00'), hm('13:00')];
  const t12 = m => `${Math.floor(m / 60) > 12 ? Math.floor(m / 60) - 12 : Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
  const at = m => `${t12(m)} ${m >= 720 ? 'pm' : 'am'}`;
  const inr = n => '₹' + n.toLocaleString('en-IN');
  const lakh = n => `₹${(n / 100000).toFixed(2)}L`;
  const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const first = n => n.split(' ')[0];

  /* ---------- Demo data ---------- */
  const c = (t, s, who, area, more) => ({ id: who.toLowerCase().replace(/[^a-z]/g, '') + t.replace(':', ''), t: hm(t), d: 30, s, who, area, ...more });
  const gap = (id, t, d, slot, more) => ({ id, t: hm(t), d, s: 'gap', slot: hm(slot), ...more });

  const fresh = () => ({
    crew: [
      { id: 'anil', name: 'Anil Yadav', ini: 'AY', c: 'c6', plate: 'MH 02 CV 3321', car: 'Tata Tiago', inAt: '6:58 am, saved offline and uploaded at 7:06', pin: [62, 58], day: [
        c('07:00', 'done', 'Imran S.', 'Andheri E'), c('07:30', 'done', 'Omkar T.', 'Andheri E'), c('08:00', 'done', 'Yash P.', 'Andheri E'), c('09:00', 'done', 'Manav G.', 'Andheri W'),
        c('10:15', 'late', 'Rahul B.', 'Andheri W', { id: 'rahul', note: 'His last class ran over in traffic, so this delay won’t count against his score. Rahul was told on WhatsApp.' }),
        c('11:00', 'unconfirmed', 'Dev K.', 'Andheri E', { id: 'dev', note: 'Added at 10:17. Anil hasn’t tapped “Got it” yet.' }),
        gap('anil1230', '12:30', 90, '12:30'), c('17:00', 'booked', 'Aditya N.', 'Andheri E')] },
      { id: 'sunita', name: 'Sunita More', ini: 'SM', c: 'c1', plate: 'MH 02 FG 7710', car: 'Hyundai Grand i10', inAt: '6:48 am', pin: [74, 30], day: [
        c('07:00', 'done', 'Sneha P.', 'D N Nagar'), c('07:30', 'done', 'Meera J.', 'D N Nagar'), c('08:30', 'done', 'Tanvi S.', 'Andheri W'), c('09:00', 'done', 'Kabir A.', 'Andheri W'),
        { id: 'sunitaway', t: hm('10:12'), d: 17, s: 'way', area: 'Four Bungalows' },
        c('11:00', 'moving', 'Neha D.', 'Four Bungalows', { id: 'neha', note: 'Neha asked to move this class to tomorrow, 6:30 pm.' }),
        c('12:00', 'booked', 'Riya K.', 'Andheri W'), c('17:00', 'booked', 'Pooja L.', 'D N Nagar'), c('18:30', 'booked', 'Simran T.', 'JVPD')] },
      { id: 'rajesh', name: 'Rajesh Pawar', ini: 'RP', c: 'c2', plate: 'MH 02 EK 4471', car: 'Maruti Swift Dzire', inAt: '6:52 am', pin: [40, 34], day: [
        c('06:30', 'done', 'Aarav M.', 'Versova'), c('07:15', 'done', 'Priya N.', 'Juhu'), c('08:00', 'done', 'Ishaan B.', 'Juhu'),
        c('09:00', 'noshow', 'Siddharth D.', 'Andheri W'),
        c('10:12', 'running', 'Kavya I.', 'Lokhandwala', { note: 'Class 19 of 30. Started with Kavya’s OTP at 10:12 am, 38 m from the pickup.' }),
        gap('rajesh1100', '11:00', 30, '11:00', { note: 'Harsh cancelled 1 h 20 min before, after the 3-hour cutoff, so the class counts as used.' }),
        gap('rajesh1200', '12:00', 60, '12:00'),
        c('16:00', 'booked', 'Ananya R.', 'Versova'), c('16:30', 'booked', 'Rohan K.', 'Four Bungalows'), c('18:00', 'booked', 'Zoya M.', 'Juhu')] },
      { id: 'meena', name: 'Meena Gaikwad', ini: 'MG', c: 'c5', plate: 'MH 02 DQ 1180', car: 'Maruti WagonR', inAt: '5:51 am', pin: [30, 62], day: [
        c('06:00', 'done', 'Fatima A.', 'Juhu'), c('06:30', 'done', 'Anjali V.', 'Juhu'), c('07:30', 'done', 'Nikita R.', 'JVPD'), c('08:30', 'done', 'Diya S.', 'JVPD'),
        c('10:05', 'running', 'Priya N.', 'Juhu', { note: 'Started with Priya’s OTP at 10:05 am, 52 m from the pickup.' }),
        c('10:40', 'booked', 'Sara F.', 'Juhu', { note: 'Moved from 10:30 because the class before started late. Sara was told on WhatsApp.' }),
        c('13:00', 'booked', 'Lata P.', 'JVPD'), c('17:30', 'booked', 'Mira C.', 'Juhu')] },
      { id: 'deepak', name: 'Deepak Shinde', ini: 'DS', c: 'c4', plate: 'MH 47 BX 0912', car: 'Honda Amaze', inAt: '6:22 am', pin: [84, 73], day: [
        c('06:30', 'done', 'Kunal M.', 'Four Bungalows'), c('07:00', 'done', 'Arjun D.', 'Four Bungalows'), c('08:00', 'done', 'Tejas W.', 'Versova'), c('09:00', 'done', 'Varun H.', 'Versova'),
        { id: 'deepakbreak', t: hm('10:00'), d: 30, s: 'break' },
        c('10:30', 'booked', 'Nikhil P.', 'Versova'), c('11:30', 'booked', 'Prateek R.', 'Four Bungalows'), c('16:30', 'booked', 'Gaurav S.', 'Versova')] },
      { id: 'farah', name: 'Farah Khan', ini: 'FK', c: 'c3', plate: 'MH 02 EA 5520', car: 'Tata Tiago AMT', inAt: '6:45 am', pin: [55, 88], day: [
        c('07:00', 'done', 'Fatima A.', 'Juhu'), c('08:00', 'done', 'Ayesha K.', 'JVPD'), c('09:00', 'done', 'Hina Q.', 'JVPD'),
        gap('farah1023', '10:23', 67, '11:00'),
        c('11:30', 'booked', 'Fatima A.', 'Juhu', { note: 'Fatima asked for a woman instructor.' }), c('17:00', 'booked', 'Rukhsar B.', 'JVPD')] }
    ],
    // open, called, waiting or done. The free-slot and move items are read from the classes instead.
    items: { anil: 'open', imran: 'open', dues: 'open', insurance: 'open' },
    offers: {},                      // free slot id -> { id, secs }
    waitlist: ['rohan', 'ananya', 'vikram'],
    extraForRohan: 0,
    tomorrow: 48
  });

  const LEARNERS = {
    rohan: { name: 'Rohan Kulkarni', short: 'Rohan K.', ini: 'RK', c: 'c4', area: 'Four Bungalows', why: ['9 classes left', 'Test window closes in 11 days'], tag: 'Best fit' },
    ananya: { name: 'Ananya Rao', short: 'Ananya R.', ini: 'AR', c: 'c1', area: 'Versova', why: ['Asked for an extra class', 'Free any morning this week'] },
    vikram: { name: 'Vikram Joshi', short: 'Vikram J.', ini: 'VJ', c: 'c3', area: 'Andheri W', why: ['Wants an earlier class', 'Usually answers fast'] }
  };
  const MONEY = { today: 38400, payments: 7, upi: 5, dues: 214600, dueLearners: 41, overdue: 41000, overdueLearners: 6 };
  const DEC = [52000, 46500, 58200, 61000, 44800, 12500, 63400, 55900, 49300, 57700, 60200, 66800, 16200, MONEY.today];
  const NOV = [11000, 47200, 50300, 46900, 52600, 49800, 44700, 9400, 38200, 51600, 54900, 50700, 53300, 49100];
  // on time %, stars, classes done, classes scheduled, break overruns, duty hours, fill rate %
  const SCORES = {
    this: { rajesh: [96, 4.8, 142, 145, 0, 168, 84], sunita: [93, 4.7, 131, 136, 1, 160, 81], meena: [90, 4.7, 120, 126, 0, 152, 78], farah: [92, 4.5, 98, 104, 2, 140, 70], deepak: [84, 4.4, 110, 121, 4, 158, 69], anil: [71, 3.9, 101, 118, 6, 161, 62] },
    last: { rajesh: [94, 4.7, 138, 142, 1, 164, 82], sunita: [91, 4.6, 128, 134, 0, 158, 79], meena: [92, 4.7, 124, 128, 1, 155, 80], farah: [89, 4.4, 102, 109, 1, 144, 71], deepak: [86, 4.4, 112, 121, 3, 156, 70], anil: [78, 4.1, 108, 121, 4, 160, 66] }
  };
  const parts = r => [r[0], r[1] / 5 * 100, r[2] / r[3] * 100];
  const scoreOf = r => { const p = parts(r); return Math.round(.4 * p[0] + .4 * p[1] + .2 * p[2]); };
  const band = n => n >= 90 ? ['good', 'Good'] : n >= 80 ? ['watch', 'Watch'] : ['talk', 'Needs a talk'];
  const HELP = {
    score: 'Out of 100: 40% on time, 40% stars, 20% classes done. Break overruns, duty hours and fill rate are shown but don’t change the score.',
    overruns: 'Times a break ran past its 30 or 60 minutes.',
    fill: 'Share of duty time spent in classes. Higher means less idle time.',
    gotit: 'When a class is added, the instructor’s phone shows a pop-up. They have 5 minutes to tap “Got it”.',
    ll: 'The driving test is allowed only from day 30 to day 180 after the learner’s licence (LL) is issued.'
  };

  /* ---------- State and what we read from it ---------- */
  let S = fresh();
  let role = 'owner';
  let view = 'lanes';
  let month = 'this';
  let openScore = null;
  const openItem = { admin: 'anil', owner: 'imran' };
  const openGroup = { week: false, pooja: false };
  const openFold = {};

  const isClass = x => !['gap', 'break', 'way'].includes(x.s);
  const classes = () => S.crew.flatMap(p => p.day.filter(isClass));
  const count = (...s) => classes().filter(x => s.includes(x.s)).length;
  const gaps = () => S.crew.flatMap(p => p.day.filter(x => x.s === 'gap').map(g => ({ p, g }))).sort((a, b) => a.g.slot - b.g.slot);
  const freeGaps = () => gaps().filter(x => !S.offers[x.g.id]);
  const find = id => { for (const p of S.crew) { const x = p.day.find(e => e.id === id); if (x) return { p, x }; } return null; };
  const totals = () => ({ all: classes().length, done: count('done'), running: count('running'), noshow: count('noshow'), left: count('booked', 'late', 'unconfirmed', 'moving') });
  const nextOf = p => p.day.filter(x => isClass(x) && x.t > NOW && x.s !== 'running').sort((a, b) => a.t - b.t)[0];

  function status(p) {
    const on = s => p.day.find(x => x.s === s && x.t <= NOW && x.t + x.d > NOW);
    let x;
    if ((x = p.day.find(e => e.s === 'late'))) return { k: 'late', text: `${NOW - x.t} min late`, x };
    if ((x = on('running'))) return { k: 'running', text: `In class, ${x.t + x.d - NOW} min left`, short: `${x.t + x.d - NOW} min left`, x };
    if ((x = on('way'))) return { k: 'way', text: `${x.t + x.d - NOW} min away`, x };
    if ((x = on('break'))) return { k: 'break', text: `Break, ${x.t + x.d - NOW} min left`, x };
    const n = nextOf(p);
    return { k: 'idle', text: n ? `Free until ${t12(n.t)}` : 'Free', x: null };
  }

  /* ---------- What needs someone ---------- */
  function needs() {
    const list = [];
    const rahul = find('rahul').x, dev = find('dev'), neha = find('neha');
    const g11 = find('rajesh1100');
    const offer11 = S.offers.rajesh1100;
    const best = LEARNERS[S.waitlist[0]];

    if (S.items.anil === 'open') list.push({
      id: 'anil', grp: 'now', sev: 'red', icon: 'clock-alert', for: 'admin',
      title: `Anil is ${NOW - rahul.t} min late for Rahul`,
      sub: 'He also hasn’t confirmed Dev’s 11:00 class',
      facts: ['Rahul was told on WhatsApp. It’s traffic, so it won’t count against Anil’s score.', `Dev’s class was added at 10:17. Instructors have 5 minutes to tap “Got it”.${tip('gotit')}`],
      acts: [{ t: 'Call Anil', icon: 'phone', do: 'callAnil', main: 1 }, g11 && !offer11 ? { t: 'Give 11:00 to Rajesh', do: 'giveDev' } : { t: 'Open scheduler', href: 'scheduler.html' }]
    });
    if (S.items.anil === 'waiting') list.push({
      id: 'anil', grp: 'now', wait: 1, icon: 'hourglass', for: 'admin',
      title: 'Waiting for Anil',
      sub: dev.p.id === 'anil' ? 'You called at 10:23. This clears when he taps “Got it” and starts Rahul’s class' : 'Dev is with Rajesh now. This clears when Anil starts Rahul’s class',
      acts: dev.p.id === 'anil' && g11 && !offer11 ? [{ t: 'Give 11:00 to Rajesh', do: 'giveDev' }] : []
    });
    if (neha && neha.x.s === 'moving') list.push({
      id: 'neha', grp: 'now', sev: 'yellow', icon: 'calendar-clock', for: 'admin',
      title: 'Neha wants to move 11:00',
      sub: 'To tomorrow, 6:30 pm, still with Sunita',
      facts: ['Neha asked 3 h 10 min before the class. That’s inside the 3-hour rule, so the class isn’t lost.', 'Sunita reaches the pickup in 6 min, so answer soon.'],
      acts: [{ t: 'Approve', icon: 'check', do: 'approveNeha', main: 1 }, { t: 'Open chat', do: 'chat', v: 'neha' }]
    });
    if (g11 && !offer11) list.push({
      id: 'slot', grp: 'now', sev: 'yellow', icon: 'calendar-plus', for: 'admin',
      title: 'Rajesh is free at 11:00',
      sub: best ? `Harsh cancelled. ${first(best.name)} fits best` : 'Harsh cancelled. Nobody is on the waitlist',
      facts: [best ? `${first(best.name)}: ${best.why.join(', ').toLowerCase()}.` : 'Learners join the waitlist when they ask for an extra or earlier class.', g11.x.note],
      acts: best ? [{ t: `Offer to ${first(best.name)}`, icon: 'send', do: 'offer', v: 'rajesh1100', w: S.waitlist[0], main: 1 }, { t: 'See who else fits', do: 'slot', v: 'rajesh1100' }] : [{ t: 'Open free-slot board', href: 'free-slots.html', main: 1 }]
    });
    if (offer11) list.push({
      id: 'slot', grp: 'now', wait: 1, icon: 'hourglass', for: 'admin',
      title: `${first(LEARNERS[offer11.id].name)} has the 11:00 offer`,
      sub: `<span data-clock="rajesh1100">${mmss(offer11.secs)}</span> left to accept, then it goes to the next learner`, acts: []
    });
    if (S.items.imran === 'open') list.push({
      id: 'imran', grp: 'now', sev: 'red', icon: 'message-square-warning', for: 'both',
      title: 'Imran gave Anil 2 stars',
      sub: '“He said give ₹500 for the test or you will fail.”',
      facts: ['7:00 am class in Andheri E. Imran tapped “Asked for money” and “Rude”.', role === 'admin' ? 'Mahesh has been told too. Anil can’t see who rated him.' : 'Anil is also late right now and has the lowest score this month. <button class="td-link" type="button" data-do="person" data-v="anil">See Anil’s record</button>'],
      acts: [{ t: 'Call Imran', icon: 'phone', do: 'callImran', main: 1 }, { t: 'Open chat', do: 'chat', v: 'imran' }]
    });
    if (S.items.imran === 'called') list.push({
      id: 'imran', grp: 'now', sev: 'red', icon: 'message-square-warning', for: 'both',
      title: 'You called Imran. What did you decide?',
      sub: 'This stays here until you choose',
      facts: ['Changing the instructor moves Imran’s next classes to Rajesh. Imran is told on WhatsApp, Anil is not.'],
      acts: [{ t: 'Change instructor', icon: 'arrow-left-right', do: 'closeImran', v: 'change', main: 1 }, { t: 'Log and close', do: 'closeImran', v: 'log' }]
    });
    if (S.items.dues === 'open') list.push({
      id: 'dues', grp: 'now', sev: 'yellow', icon: 'wallet', for: 'owner',
      title: `${inr(MONEY.overdue)} is overdue`,
      sub: `${MONEY.overdueLearners} learners can’t take the test yet`,
      facts: ['Each learner gets a WhatsApp message with a UPI link.'],
      acts: [{ t: 'Remind all 6', icon: 'send', do: 'remind', main: 1 }, { t: 'See who owes', href: 'billing.html' }]
    });
    if (S.items.dues === 'waiting') list.push({
      id: 'dues', grp: 'now', wait: 1, icon: 'hourglass', for: 'owner',
      title: 'Reminders sent to 6 learners', sub: `${inr(MONEY.overdue)} still due. This clears as they pay`, acts: []
    });

    const left = 9 - S.extraForRohan;
    list.push({
      id: 'rohan', grp: 'week', sev: 'yellow', icon: 'hourglass', for: 'admin',
      title: 'Rohan may miss his test window',
      sub: `${left} classes left, 11 days to go${S.extraForRohan ? '. One extra class booked today' : ''}`,
      acts: [{ t: 'Find slots', href: 'free-slots.html' }]
    });
    list.push({
      id: 'puc', grp: 'week', sev: 'red', icon: 'shield-alert', for: 'admin',
      title: 'One car is blocked, its PUC expired',
      sub: '<span class="plate"><span>MH 47 AB 2093</span></span> can’t be picked at punch-in',
      acts: [{ t: 'Upload PUC', href: 'cars.html' }]
    });
    list.push(S.items.insurance === 'open' ? {
      id: 'insurance', grp: 'week', sev: 'yellow', icon: 'shield-alert', for: 'admin',
      title: 'Sunita’s car insurance ends in 9 days',
      sub: '<span class="plate"><span>MH 02 FG 7710</span></span> is blocked if it expires',
      acts: [{ t: 'Queue renewal', do: 'renew' }]
    } : {
      id: 'insurance', grp: 'week', wait: 1, icon: 'hourglass', for: 'admin',
      title: 'Renewal queued for Sunita’s car', sub: 'Stays here until the new policy is uploaded', acts: []
    });
    return list;
  }

  /* ---------- Small templates ---------- */
  const icon = n => `<i data-lucide="${n}"></i>`;
  function tip(k) { return ` <button class="td-q" type="button" data-tip="${k}" aria-label="What does this mean?">${icon('circle-help')}</button>`; }
  const actBtn = (a, id, primary) => {
    const cl = `btn btn-sm ${a.main && primary ? 'btn-primary' : 'btn-outline'} ${a.main ? '' : 'td-more'}`;
    const inner = `${a.icon ? icon(a.icon) : ''}${a.t}`;
    return a.href ? `<a class="${cl}" href="${a.href}" data-fk="${id}-${a.t}">${inner}</a>`
      : `<button class="${cl}" type="button" data-do="${a.do}" ${a.v ? `data-v="${a.v}"` : ''} ${a.w ? `data-w="${a.w}"` : ''} data-fk="${id}-${a.do}">${inner}</button>`;
  };

  function itemRow(it, isOpen, primary) {
    const canOpen = !!(it.facts && it.facts.length);
    const open = isOpen && canOpen;
    const acts = it.acts.map((a, i) => ({ ...a, main: a.main || i === 0 }));
    return `<li class="td-item ${it.sev || ''} ${it.wait ? 'is-wait' : ''} ${open ? 'is-open' : ''}" data-item="${it.id}" data-grp="${it.grp}">
      <span class="td-ico">${icon(it.icon)}</span>
      ${canOpen
        ? `<button class="td-item-t" type="button" data-do="toggle" data-v="${it.id}" data-fk="${it.id}-t" aria-expanded="${open}"><b>${it.title}</b><span>${it.sub}</span></button>`
        : `<div class="td-item-t"><b>${it.title}</b><span>${it.sub}</span></div>`}
      ${open ? `<ul class="td-facts">${it.facts.map(f => `<li>${f}</li>`).join('')}</ul>` : ''}
      ${acts.length ? `<div class="td-item-a">${acts.map(a => actBtn(a, it.id, primary)).join('')}</div>` : ''}
    </li>`;
  }
  const group = (key, title, preview, rows) => rows.length ? `
    <div class="td-group ${openGroup[key] ? 'is-open' : ''}">
      <button class="td-group-h" type="button" data-do="group" data-v="${key}" data-fk="g-${key}" aria-expanded="${openGroup[key]}">
        <span class="grow"><b>${title}</b>${openGroup[key] ? '' : `<span>${preview}</span>`}</span>${icon('chevron-down')}</button>
      ${openGroup[key] ? `<ul class="td-list">${rows.map(it => itemRow(it, false, false)).join('')}</ul>` : ''}
    </div>` : '';
  let wasBusy = true, ownerBusy = true;

  /* ---------- Render: headline and list ---------- */
  function drawHead(list) {
    const n = totals();
    const mine = list.filter(i => i.grp === 'now' && (role === 'admin' ? i.for !== 'owner' : i.for !== 'admin'));
    const open = mine.filter(i => !i.wait), waiting = mine.length - open.length;
    let title, sub;
    if (role === 'admin') {
      title = open.length ? `${plural(open.length, 'thing needs', 'things need')} you now, Pooja`
        : waiting ? 'Nothing to do right now, Pooja' : 'All clear, Pooja';
      const next = classes().filter(x => x.t > NOW && x.s !== 'running').sort((a, b) => a.t - b.t)[0];
      sub = `${n.done} of ${n.all} classes done, ${n.running} running now. ${!open.length && waiting ? `${plural(waiting, 'thing is', 'things are')} waiting for a reply.` : `The next class starts at ${at(next.t)}.`}`;
    } else {
      const complaint = open.some(i => i.id === 'imran');
      const hers = list.filter(i => i.for === 'admin').length;
      title = complaint ? '1 complaint needs you, Mahesh' : 'Nothing urgent, Mahesh';
      sub = `${n.done} of ${n.all} classes done and ${inr(MONEY.today)} collected today. Pooja is handling ${plural(hers, 'other thing', 'other things')}.`;
    }
    const cut = title.lastIndexOf(', '); // the name drops off on a phone
    $('#tdTitle').innerHTML = `${title.slice(0, cut)}<span class="nm">${title.slice(cut)}</span>`;
    $('#tdSub').textContent = sub;
    $('#tdNeedsN').className = open.length ? 'badge red' : 'badge green';
    $('#tdNeedsN').textContent = open.length ? `${open.length} open` : waiting ? 'Waiting' : 'All clear';
  }

  function drawNeeds(list) {
    const forMe = i => role === 'admin' ? i.for !== 'owner' : i.for !== 'admin';
    const now = list.filter(i => i.grp === 'now' && forMe(i));
    const open = now.filter(i => !i.wait), wait = now.filter(i => i.wait);
    if (!open.some(i => i.id === openItem[role]) && openItem[role] !== null) openItem[role] = open.length ? open[0].id : null;
    const lead = open.length ? open[0].id : null;
    const rows = [...open, ...wait];
    let html = rows.length
      ? `<ul class="td-list">${rows.map(i => itemRow(i, i.id === openItem[role], i.id === (openItem[role] || lead))).join('')}</ul>`
      : `<div class="td-clear">${icon('circle-check')}<div><b>Everything is handled</b><span>New problems show up here as soon as they happen.</span></div></div>`;
    if (role === 'admin') {
      const week = list.filter(i => i.grp === 'week');
      if (wasBusy && !rows.length) openGroup.week = true; // nothing urgent: show what is due this week
      wasBusy = rows.length > 0;
      html += group('week', `This week: ${week.length}`, 'Rohan’s test window and 2 cars', week);
    } else {
      const hers = list.filter(i => i.for === 'admin');
      if (ownerBusy && !open.length) openGroup.pooja = true; // nothing for the owner: show what the office is on
      ownerBusy = open.length > 0;
      html += group('pooja', `Pooja is handling ${hers.length}`, hers.filter(i => i.grp === 'now').length ? 'A late instructor, a move, a free slot' : 'Rohan’s test window and 2 cars', hers);
    }
    $('#tdNeeds').innerHTML = html;
  }

  /* ---------- Render: key numbers ---------- */
  function drawTiles() {
    const free = freeGaps();
    const duty = { l: 'Instructors on duty', v: '6', u: 'of 7', s: 'Salim is on leave', h: 'live-board.html' };
    const tiles = role === 'admin' ? [
      { l: 'Free slots to fill', v: free.length, s: free.length ? `Next: ${first(free[0].p.name)} at ${t12(free[0].g.slot)}` : 'Every slot is taken', h: 'free-slots.html' },
      { l: 'Ready for the test', v: '4', u: 'learners', s: '2 more are blocked', h: 'test-batches.html' },
      { l: 'Fees overdue', v: MONEY.overdueLearners, u: 'learners', s: 'They can’t take the test yet', h: 'billing.html' },
      duty
    ] : [
      { l: 'Collected today', v: inr(MONEY.today), s: `${MONEY.payments} payments, ${MONEY.upi} by UPI`, h: 'billing.html' },
      { l: 'Dues to collect', v: inr(MONEY.dues), s: `From ${MONEY.dueLearners} learners`, h: 'billing.html' },
      { l: 'Stars this week', v: '4.6', u: 'of 5', s: 'Up 0.2 on last week', h: 'employees.html' },
      duty
    ];
    $('#tdTiles').innerHTML = tiles.map(t => `<a class="td-tile" href="${t.h}"><span class="l">${t.l}${icon('arrow-up-right')}</span><b>${t.v}${t.u ? ` <small>${t.u}</small>` : ''}</b><span class="s">${t.s}</span></a>`).join('');
  }

  /* ---------- Render: the road ---------- */
  const SAY = { running: 'running', late: 'late', booked: 'booked', unconfirmed: 'not confirmed by the instructor yet', moving: 'the learner wants to move it', gap: 'free', break: 'break', way: 'on the way', done: 'done', noshow: 'no-show' };
  const pct = m => (m - WIN[0]) / (WIN[1] - WIN[0]) * 100;

  function block(p, x) {
    const a = Math.max(x.t, WIN[0]), b = Math.min(x.t + x.d, WIN[1]);
    const o = S.offers[x.id];
    let label = '', k = x.s;
    if (x.s === 'gap') label = o ? `<span>${first(LEARNERS[o.id].name)}?</span>` : `${icon('plus')}<span>${b - a >= 45 ? `${x.d} min free` : 'Free'}</span>`;
    else if (x.s === 'break') label = '<span>Break</span>';
    else if (x.s === 'way') label = icon('navigation');
    else label = `${x.s === 'unconfirmed' ? icon('bell-ring') : x.s === 'moving' ? icon('calendar-clock') : ''}<span>${first(x.who)}</span>`;
    if (o) k = 'offered';
    const say = x.s === 'gap' ? `${first(p.name)} is free from ${at(x.t)} for ${x.d} minutes${o ? `, offered to ${LEARNERS[o.id].name}` : '. Fill this slot'}`
      : isClass(x) ? `${x.who}, ${at(x.t)} with ${first(p.name)}, ${SAY[x.s]}` : `${first(p.name)}, ${SAY[x.s]} until ${at(x.t + x.d)}`;
    return `<button class="td-b ${k}" type="button" data-block="${x.id}" data-do="${x.s === 'gap' ? 'slot' : 'person'}" data-v="${x.s === 'gap' ? x.id : p.id}" ${isClass(x) ? `data-w="${x.id}"` : ''} data-fk="b-${x.id}"
      style="left:${pct(a)}%;width:calc(${pct(b) - pct(a)}% - 3px)" aria-label="${say}" title="${say}">${label}</button>`;
  }

  function drawRoad() {
    const host = $('#tdRoad');
    $('#tdRoadSub').textContent = view === 'map' ? 'Where each instructor is now' : 'One lane for each instructor, 10 am to 1 pm';
    const key = `<div class="td-key" aria-hidden="true"><span><i class="k-run"></i>Running</span><span><i class="k-book"></i>Booked</span><span><i class="k-late"></i>Late</span><span><i class="k-brk"></i>Break</span><span><i class="k-free"></i>Free</span><span><i class="k-unc"></i>Not confirmed</span><span><i class="k-mov"></i>Wants to move</span></div>`;
    if (view === 'map') {
      host.innerHTML = `<div class="map td-map">${S.crew.map(p => { const st = status(p); return `
        <button class="pin ${st.k}" type="button" style="left:${p.pin[0]}%;top:${p.pin[1]}%" data-do="person" data-v="${p.id}" data-fk="pin-${p.id}" aria-label="${p.name}, ${st.text}">
          <span class="tag">${first(p.name)} <small>${st.text}</small></span><span class="stem"></span><span class="base"></span></button>`; }).join('')}</div>
        <div class="td-key" aria-hidden="true"><span><i class="k-run"></i>In class</span><span><i class="k-way"></i>On the way</span><span><i class="k-late"></i>Late</span><span><i class="k-brk"></i>Break</span><span><i class="k-idle"></i>Free</span><span class="r">Shown only from punch-in to punch-out</span></div>`;
      return;
    }
    const keep = $('.td-scroll', host); const sx = keep ? keep.scrollLeft : 0;
    const marks = []; for (let m = WIN[0]; m <= WIN[1]; m += 30) marks.push(m);
    host.innerHTML = `<div class="td-scroll" tabindex="-1"><div class="td-lanes" style="--p:${pct(NOW) / 100}">
      <div class="td-axis" aria-hidden="true">${marks.map(m => `<span style="left:${pct(m)}%" class="${Math.abs(m - NOW) < 26 ? 'near' : ''}">${t12(m)}</span>`).join('')}<span class="td-now" style="left:${pct(NOW)}%">${icon('car-front')}${t12(NOW)}</span></div>
      ${S.crew.map(p => { const st = status(p); const nx = nextOf(p); return `<div class="td-lane" data-lane="${p.id}">
        <button class="td-who" type="button" data-do="person" data-v="${p.id}" data-fk="p-${p.id}"><span class="av sm ${p.c}">${LanePhoto(p.ini)}</span><span class="grow"><b>${p.name}</b><span class="s-${st.k}">${st.short || st.text}</span></span></button>
        <div class="td-track">${p.day.filter(x => x.t < WIN[1] && x.t + x.d > WIN[0] && !(x.s === 'gap' && x.t + x.d <= NOW)).map(x => block(p, x)).join('')}</div>
      </div>`; }).join('')}
    </div></div>${key}`;
    const sc = $('.td-scroll', host); if (sx) sc.scrollLeft = sx;
  }

  /* ---------- Render: the day, one block per class ---------- */
  function drawDay() {
    const n = totals();
    const hours = []; for (let h = 6; h <= 18; h++) hours.push(h);
    const order = { done: 0, noshow: 1, running: 2 };
    const by = h => classes().filter(x => Math.floor(x.t / 60) === h).sort((a, b) => (order[a.s] ?? 3) - (order[b.s] ?? 3));
    const lab = h => h === 6 ? '6<small> am</small>' : h === 12 ? '12<small> pm</small>' : String(h > 12 ? h - 12 : h);
    const busiest = hours.reduce((a, h) => by(h).length > by(a).length ? h : a, 6);
    const say = hours.filter(h => by(h).length).map(h => `${at(h * 60)}: ${by(h).length}`).join(', ');
    $('#tdDay').innerHTML = `
      <div class="td-count"><b>${n.done}</b> of ${n.all} done
        <span class="td-legend"><span><i class="u-done"></i>${n.done} done</span><span><i class="u-running"></i>${n.running} running</span><span><i class="u-left"></i>${n.left} to come</span><span><i class="u-noshow"></i>${plural(n.noshow, 'no-show', 'no-shows')}</span></span></div>
      <div class="td-units" role="img" aria-label="Classes by hour. ${say}">${hours.map(h => { const l = by(h); return `
        <div class="col" data-hour="${h}">${l.map(x => `<i class="u-${order[x.s] === undefined ? 'left' : x.s}"></i>`).join('')}<span class="${Math.floor(NOW / 60) === h ? 'now' : ''}">${lab(h)}</span></div>`; }).join('')}</div>
      <p class="td-proof">${icon('shield-check')}<span>All ${n.done} finished classes were started with the learner’s OTP. Busiest hour: ${at(busiest * 60).replace(':00', '')}.</span></p>`;
  }

  /* ---------- Render: WhatsApp ---------- */
  function drawChats() {
    const wait = Chat.waiting(), rest = Chat.all().filter(c => !wait.includes(c) && Chat.status(c) === 'open' && !c.when);
    $('#tdWaSub').textContent = wait.length ? `${plural(wait.length, 'person is', 'people are')} waiting for a reply` : 'Everyone has an answer';
    $('#tdWa').innerHTML = [...wait, ...rest].slice(0, 4).map(c => Chat.row(c)).join('');
  }
  let thread = null;
  function openChat(id) {
    if (thread) thread.destroy();
    thread = Chat.open($('#chatDrawerIn'), id, { close: true, titleId: 'chatH', full: `whatsapp.html?chat=${id}` });
    App.close('tdDrawer'); App.open('chatDrawer');
    const log = $('#chatDrawerIn .ch-log'); log.scrollTop = log.scrollHeight;
  }

  /* ---------- Render: jobs ---------- */
  function drawJobs() {
    const jobs = [
      ['user-plus', 'Admit a learner', 'Six short steps, rules signed by OTP', 'admission.html', 'phone-only'],
      ['radar', 'Open live board', 'Every instructor on a full map', 'live-board.html', 'phone-only'],
      ['user-x', 'Instructor absent', 'Move all their classes in one step', 'scheduler.html?open=absentModal'],
      ['car', 'Car broke down', 'Swap in another car for the day', 'cars.html?open=swapModal'],
      ['cloud-rain', 'Rain or holiday', 'Cancel the day, learners get it back', 'scheduler.html?open=rainModal'],
      ['wallet', 'Record a payment', 'The receipt goes out on WhatsApp', 'billing.html?open=payModal'],
      ['clipboard-check', 'Make a test batch', '4 learners are ready for the RTO', 'test-batches.html'],
      ['printer', 'Print RTO registers', 'Forms 14, 15 and 5, already filled in', 'rto-registers.html']
    ];
    $('#tdJobs').innerHTML = jobs.map(j => `<li class="${j[4] || ''}"><a class="td-job" href="${j[3]}"><span class="td-ico">${icon(j[0])}</span><span><b>${j[1]}</b><span>${j[2]}</span></span></a></li>`).join('');
  }

  /* ---------- Render: end of the day ---------- */
  let summaryAt = '9:30 pm';
  const ticks = { docs: false };
  function drawEve() {
    const n = totals(), host = $('#tdEve');
    if (role === 'owner') {
      host.className = 'td-eve td-card';
      host.innerHTML = `<header><div><h2 id="tdEveH">Tonight’s WhatsApp summary</h2><p>How it looks so far</p></div>
        <label class="td-time"><span class="td-sr">Send at</span><select class="select" id="tdTime">${['9:00 pm', '9:30 pm', '10:00 pm'].map(t => `<option ${t === summaryAt ? 'selected' : ''}>${t}</option>`).join('')}</select></label></header>
        <div class="td-wa"><div class="wa-msg"><b>Sea Link, Mon 14 Dec</b><br>
          Classes: ${n.done} done, ${plural(n.noshow, 'no-show', 'no-shows')}, ${n.running + n.left} still to go<br>
          Collected: ${inr(MONEY.today)} (dues left ${inr(MONEY.dues)})<br>
          Stars: 4.6 average, one 2-star (Anil Y.)<br>
          Tomorrow: ${S.tomorrow} classes. Next RTO test: Thu 17 Dec, 4 learners
          <time>Goes out at ${summaryAt}</time></div></div>`;
    } else {
      const free = freeGaps().length;
      const items = [
        [free === 0, free ? `Fill ${plural(free, 'free slot', 'free slots')}` : 'All free slots are filled', 'free-slots.html', 'auto'],
        [S.extraForRohan > 0, S.extraForRohan ? 'Rohan has an extra class' : 'Get Rohan an extra class', 'free-slots.html', 'auto'],
        [ticks.docs, 'Check documents for Thursday’s test batch', 'test-batches.html', 'docs']
      ];
      host.className = 'td-eve td-card';
      host.innerHTML = `<header><div><h2 id="tdEveH">Before you close today</h2><p>The first two tick themselves</p></div></header>
        <ul class="td-checks">${items.map(i => `<li class="${i[0] ? 'on' : ''}">${i[3] === 'auto'
          ? `<span class="td-tick" aria-hidden="true">${i[0] ? icon('check') : ''}</span><a href="${i[2]}">${i[1]}</a>`
          : `<button class="td-tick" type="button" role="checkbox" aria-checked="${i[0]}" aria-label="${i[1]}" data-do="tick" data-v="${i[3]}" data-fk="tick-${i[3]}">${i[0] ? icon('check') : ''}</button><a href="${i[2]}">${i[1]}</a>`}</li>`).join('')}</ul>`;
    }
  }

  /* ---------- Render: this month ---------- */
  const fold = (k, title, sub, body, cls = '') => `<section class="td-card td-fold ${cls} ${openFold[k] ? 'is-open' : ''}" data-fold="${k}" aria-labelledby="f-${k}">
    <header><div><h3 id="f-${k}">${title}</h3><p>${sub}</p></div><button class="td-fold-btn" type="button" data-do="fold" data-v="${k}" data-fk="fold-${k}" aria-expanded="${!!openFold[k]}" aria-label="Show ${title.toLowerCase()}">${icon('chevron-down')}</button></header>
    <div class="td-fold-b">${body}</div></section>`;

  function drawMonth() {
    const funnel = [['Enquiries', 64, ''], ['Admitted', 41, '64% of enquiries joined'], ['Learner’s licence issued', 36, '88% of those admitted']];
    const journey = fold('journey', 'From enquiry to licence', 'About 2 in 3 people who enquire end up joining', `
      <div class="td-steps">${funnel.map(f => `<div><span class="l">${f[0]}</span><span class="bar"><i style="width:${f[1] / 64 * 100}%"></i><b>${f[1]}</b></span><span class="s">${f[2]}</span></div>`).join('')}</div>
      <div class="td-outs"><a href="test-batches.html"><b>82%</b><span>passed the driving test on the first try</span></a><a href="students.html"><b>29</b><span>licences received</span></a></div>`, 'td-journey');
    const money = fold('money', 'Collections', `<b>${inr(DEC.reduce((a, b) => a + b, 0))}</b> so far, 12% ahead of the same day in November`, `<div class="td-chart" id="tdChart"></div>`);
    $('#tdMonth').classList.toggle('is-admin', role === 'admin');
    $('#tdMonth').innerHTML = role === 'owner' ? money + journey : journey + `<p class="td-locked">${icon('lock')}Money totals are only on Mahesh’s dashboard. You can still see what each learner owes in <a href="billing.html">Billing and dues</a>.</p>`;
    if (role === 'owner') drawChart();
  }

  function drawChart() {
    const host = $('#tdChart'); if (!host || !host.clientWidth) return;
    const W = host.clientWidth, H = $('#td').clientWidth > 930 ? 272 : 200, L = 38, R = 104, T = 12, B = 26, max = 700000;
    const cum = a => a.reduce((o, v) => (o.push((o[o.length - 1] || 0) + v), o), []);
    const dec = cum(DEC), nov = cum(NOV);
    const x = i => L + i * (W - L - R) / 13, y = v => T + (1 - v / max) * (H - T - B);
    const line = a => a.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('');
    host.innerHTML = `<svg width="${W}" height="${H}" role="img" tabindex="0" aria-label="Collections by day. December has reached ${inr(dec[13])} by the 14th. November had ${inr(nov[13])} by the 14th. Use the left and right arrow keys to read each day.">
      ${[0, 200000, 400000, 600000].map(v => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#E7E7E2"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${v ? `₹${v / 100000}L` : '0'}</text>`).join('')}
      ${[0, 6, 13].map(i => `<text x="${x(i)}" y="${H - 6}" text-anchor="${i === 0 ? 'start' : i === 13 ? 'end' : 'middle'}">${i + 1} Dec</text>`).join('')}
      <path d="${line(dec)}L${x(13)} ${y(0)}L${x(0)} ${y(0)}Z" fill="#0F5A3A" opacity=".09"/>
      <path d="${line(nov)}" fill="none" stroke="#8A948F" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="${line(dec)}" fill="none" stroke="#0F5A3A" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
      <circle cx="${x(13)}" cy="${y(nov[13])}" r="4.5" fill="#8A948F" stroke="#fff" stroke-width="2"/><circle cx="${x(13)}" cy="${y(dec[13])}" r="4.5" fill="#0F5A3A" stroke="#fff" stroke-width="2"/>
      <text class="e" x="${x(13) + 10}" y="${y(dec[13]) + 1}"><tspan class="v">${lakh(dec[13])}</tspan> Dec</text><text class="e" x="${x(13) + 10}" y="${y(nov[13]) + 9}"><tspan class="v">${lakh(nov[13])}</tspan> Nov</text>
      <line class="hair" y1="${T}" y2="${H - B}" stroke="#16201B" stroke-opacity=".35" visibility="hidden"/>
      <rect x="${L}" y="0" width="${W - L - R + 12}" height="${H}" fill="transparent"/></svg>
      <table class="td-sr"><caption>Collections by day</caption><tr><th>Day</th><th>December</th><th>November</th></tr>${dec.map((v, i) => `<tr><td>${i + 1}</td><td>${inr(v)}</td><td>${inr(nov[i])}</td></tr>`).join('')}</table>`;
    const svg = $('svg', host), hair = $('.hair', host);
    let cur = 13;
    const show = i => {
      cur = Math.max(0, Math.min(13, i));
      hair.setAttribute('x1', x(cur)); hair.setAttribute('x2', x(cur)); hair.setAttribute('visibility', 'visible');
      const r = svg.getBoundingClientRect();
      tipAt(r.left + x(cur), r.top + y(dec[cur]) - 12, [`${cur + 1} of the month`, [inr(dec[cur]), 'December', '#0F5A3A'], [inr(nov[cur]), 'November', '#8A948F']]);
    };
    const hide = () => { hair.setAttribute('visibility', 'hidden'); hideTip(); };
    svg.addEventListener('pointermove', e => show(Math.round((e.clientX - svg.getBoundingClientRect().left - L) / ((W - L - R) / 13))));
    svg.addEventListener('pointerleave', hide);
    svg.addEventListener('focus', () => { if (svg.matches(':focus-visible')) show(cur); });
    svg.addEventListener('blur', hide);
    svg.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); show(cur + (e.key === 'ArrowLeft' ? -1 : 1)); } });
  }

  /* ---------- Render: scores ---------- */
  function drawScores() {
    const rows = Object.entries(SCORES[month]).map(([id, r]) => ({ id, r, p: S.crew.find(p => p.id === id), n: scoreOf(r) })).sort((a, b) => b.n - a.n);
    const talk = rows.filter(r => band(r.n)[0] === 'talk');
    $('#tdScoresSub').textContent = `${talk.length ? `${talk.map(r => first(r.p.name)).join(' and ')} ${talk.length === 1 ? 'needs' : 'need'} a talk` : 'Nobody needs a talk'}. The school averaged 4.6 stars this week, up 0.2`;
    const th = (t, k) => `<th scope="col">${t}${k ? tip(k) : ''}</th>`;
    $('#tdScores').innerHTML = `<table class="td-table"><thead><tr>${th('Instructor')}${th('Score', 'score')}${th('On time')}${th('Stars')}${th('Classes done')}${th('Break overruns', 'overruns')}${th('Duty hours')}${th('Fill rate', 'fill')}</tr></thead><tbody>
      ${rows.map(({ id, r, p, n }) => {
        const b = band(n), d = month === 'this' ? n - scoreOf(SCORES.last[id]) : 0, op = openScore === id, pt = parts(r);
        return `<tr class="${op ? 'is-open' : ''}"><th scope="row"><button type="button" data-do="score" data-v="${id}" data-fk="s-${id}" aria-expanded="${op}"><span class="av sm ${p.c}">${LanePhoto(p.ini)}</span><b>${p.name}</b>${icon('chevron-down')}</button></th>
          <td data-l="Score"><span class="td-score ${b[0]}"><b>${n}</b><span>${b[1]}</span></span>${d ? `<span class="td-delta">${d > 0 ? 'Up' : 'Down'} ${Math.abs(d)}</span>` : ''}</td>
          <td data-l="On time">${r[0]}%</td><td data-l="Stars">${r[1].toFixed(1)}</td><td data-l="Classes done">${r[2]} of ${r[3]}</td><td data-l="Break overruns">${r[4] || 'None'}</td><td data-l="Duty hours">${r[5]} h</td><td data-l="Fill rate">${r[6]}%</td></tr>
          ${op ? `<tr class="td-how"><td colspan="8"><div><span><b>${(.4 * pt[0]).toFixed(1)}</b>On time ${r[0]}%, counts 40%</span><span><b>${(.4 * pt[1]).toFixed(1)}</b>Stars ${r[1].toFixed(1)} of 5, counts 40%</span><span><b>${(.2 * pt[2]).toFixed(1)}</b>Classes ${r[2]} of ${r[3]}, counts 20%</span><span class="sum"><b>${n}</b>Score, rounded</span><a class="btn btn-outline btn-sm" href="employees.html">Open instructors</a></div></td></tr>` : ''}`;
      }).join('')}</tbody></table>`;
  }

  /* ---------- Drawer: an instructor, a class or a free slot ---------- */
  const kv = (k, v) => `<div class="kv"><span>${k}</span><span class="v">${v}</span></div>`;
  const drawerHead = (av, title, sub) => `<div class="modal-h"><div class="row">${av}<div><h2 id="tdDrawerH">${title}</h2><p>${sub}</p></div></div><button class="btn btn-ghost btn-icon" type="button" data-close aria-label="Close"><i data-lucide="x"></i></button></div>`;

  function personDrawer(pid, classId) {
    const p = S.crew.find(x => x.id === pid), st = status(p), nx = nextOf(p), n = scoreOf(SCORES.this[pid]);
    const x = classId ? (find(classId) || {}).x : st.x;
    const mine = p.day.filter(isClass), done = mine.filter(e => e.s === 'done').length, miss = mine.filter(e => e.s === 'noshow').length, left = mine.filter(e => !['done', 'noshow'].includes(e.s)).length;
    let top = '';
    if (x && isClass(x)) {
      const pill = { running: ['st-running', 'Running'], late: ['st-late', 'Running late'], unconfirmed: ['st-otp', 'Not confirmed'], moving: ['st-otp', 'Wants to move'], booked: ['st-scheduled', 'Scheduled'], done: ['st-done', 'Done'], noshow: ['st-noshow', 'No-show'] }[x.s];
      top = `<div class="td-now-card"><div class="row between"><b>${x.who}</b><span class="st ${pill[0]}">${pill[1]}</span></div>
        <div class="big">${x.s === 'running' ? `${x.t + x.d - NOW} min left` : x.s === 'late' ? `${NOW - x.t} min late` : at(x.t)}</div>
        <p>${x.area}${x.s === 'running' ? ', 30-minute class' : `, booked for ${at(x.t)}`}</p>${x.note ? `<p>${x.note}</p>` : ''}</div>`;
    } else if (st.k === 'way') top = `<div class="td-now-card"><div class="row between"><b>On the way</b><span class="st st-way">Driving</span></div><div class="big">${st.text}</div><p>To the pickup at ${st.x.area}</p></div>`;
    else if (st.k === 'break') top = `<div class="td-now-card"><div class="row between"><b>On a break</b><span class="st st-break">Break</span></div><div class="big">${st.x.t + st.x.d - NOW} min left</div><p>30-minute break, back at ${at(st.x.t + st.x.d)}</p></div>`;
    const complaint = pid === 'anil' && S.items.imran !== 'done';
    $('#tdDrawerIn').innerHTML = drawerHead(`<span class="av lg ${p.c}">${LanePhoto(p.ini)}</span>`, p.name, st.text) + `<div class="modal-b stack s16">${top}
      ${complaint ? `<div class="note red">${icon('message-square-warning')}<span>Imran rated today’s 7:00 am class 2 stars and said Anil asked for money.</span></div>` : ''}
      <div class="record card pad flat">${kv('Next class', nx ? `${at(nx.t)}, ${nx.who}, ${nx.area}` : 'Nothing booked')}${kv('Today', `${done} done${miss ? `, ${miss} no-show` : ''}, ${left} to go`)}${kv('Score', `${n} this month, ${band(n)[1].toLowerCase()}`)}${kv('Car', `<span class="plate"><span>${p.plate}</span></span> ${p.car}`)}${kv('Punched in', `${p.inAt}, with a selfie`)}</div>
      <div class="row wrap"><button class="btn btn-outline grow" type="button" data-toast="Calling ${first(p.name)} on the masked line">${icon('phone')}Call ${first(p.name)}</button>${nx ? `<button class="btn btn-outline grow" type="button" data-toast="“Running late” sent to ${nx.who}">${icon('clock')}Send “running late”</button>` : ''}</div>
      <a class="btn btn-ghost btn-sm" href="live-board.html">Open live board${icon('chevron-right')}</a></div>`;
    App.icons(); App.open('tdDrawer');
  }

  function slotDrawer(id) {
    const f = find(id); if (!f) return;
    const { p, x } = f, o = S.offers[id], end = x.t + x.d;
    const cards = S.waitlist.map(w => { const l = LEARNERS[w]; const busy = Object.entries(S.offers).some(([g, v]) => v.id === w && g !== id); const has = o && o.id === w;
      return `<li class="td-cand"><span class="av ${l.c}">${LanePhoto(l.ini)}</span><div class="grow"><b>${l.name}</b>${w === S.waitlist[0] ? '<span class="badge green">Best fit</span>' : ''}<span>${l.why.join('. ')}.</span><span>Pickup: ${l.area}</span></div>
        ${has ? `<span class="badge yellow"><span data-clock="${id}">${mmss(o.secs)}</span> left</span>` : busy ? '<span class="badge">Has an offer</span>' : `<button class="btn btn-sm ${w === S.waitlist[0] && !o ? 'btn-primary' : 'btn-outline'}" type="button" data-do="offer" data-v="${id}" data-w="${w}" ${o ? 'disabled' : ''}>Offer</button>`}</li>`; }).join('');
    $('#tdDrawerIn').innerHTML = drawerHead(`<span class="av lg ${p.c}">${LanePhoto(p.ini)}</span>`, `Fill ${first(p.name)}’s ${t12(x.slot)} slot`, `Free from ${at(x.t)} to ${at(end)}`) + `<div class="modal-b stack s16">
      ${x.note ? `<div class="note">${icon('circle-help')}<span>${x.note}</span></div>` : ''}
      ${cards ? `<ul class="td-cands">${cards}</ul>` : `<div class="empty-state"><b>Nobody is on the waitlist</b><span class="small muted">Learners join it when they ask for an extra or earlier class.</span></div>`}
      <div class="note yellow">${icon('timer')}<span>The learner has 15 minutes to accept. If they don’t, the offer moves to the next one.</span></div>
      <a class="btn btn-ghost btn-sm" href="free-slots.html">Open free-slot board${icon('chevron-right')}</a></div>`;
    App.icons();
    if (!$('#tdDrawer').classList.contains('open')) App.open('tdDrawer');
  }

  /* ---------- Changing things ---------- */
  function draw() {
    const list = needs();
    drawHead(list); drawNeeds(list); drawTiles(); drawRoad(); drawDay(); drawEve();
    const badge = $('#sidebar a[href="free-slots.html"] .count'); if (badge) badge.textContent = freeGaps().length;
    App.icons();
  }

  // Redraw, slide any class that changed lanes to its new place, and keep keyboard focus where it was
  function paint(change) {
    const el = document.activeElement, fk = el && el.dataset ? el.dataset.fk : null;
    const was = {}; document.querySelectorAll('[data-block]').forEach(b => { was[b.dataset.block] = b.getBoundingClientRect(); });
    if (change) change();
    draw(); syncReplies();
    if (!App.reducedMotion()) document.querySelectorAll('[data-block]').forEach(b => {
      const a = was[b.dataset.block], z = b.getBoundingClientRect();
      if (!a) { if (Object.keys(was).length) b.animate([{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' }); return; }
      const dx = a.left - z.left, dy = a.top - z.top;
      if (Math.abs(dy) > 4 || Math.abs(dx) > 4) { b.style.zIndex = 5; b.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 600, easing: 'cubic-bezier(.65,0,.35,1)' }).onfinish = () => { b.style.zIndex = ''; }; }
    });
    if (fk && !document.querySelector('.drawer-wrap.open')) {
      const same = document.querySelector(`[data-fk="${CSS.escape(fk)}"]`) || $('#tdNeeds .td-item-t[data-fk]') || $('#tdNeedsH');
      if (same) same.focus({ preventScroll: true });
    }
  }
  function change(fn, msg, ic) {
    const before = JSON.parse(JSON.stringify(S)), chats = Chat.snap();
    document.querySelectorAll('.toast-undo').forEach(b => b.remove()); // only the latest action can be undone
    paint(fn);
    App.toast(msg, ic || 'circle-check', { undo: () => paint(() => { S = before; Chat.restore(chats); }) });
  }

  // Free slot -> booked class. What is left of a long gap stays free if it still fits a class.
  function book(gapId, w) {
    const { p, x } = find(gapId), l = LEARNERS[w], end = x.t + x.d, rest = end - (x.slot + 30);
    const add = [{ id: `new-${w}`, t: x.slot, d: 30, s: 'booked', who: l.short, area: l.area, note: `Extra class, offered and accepted today. ${first(p.name)} sees it after any running class ends.` }];
    if (rest >= 30) add.push({ id: gapId + 'b', t: x.slot + 30, d: rest, s: 'gap', slot: x.slot + 30 });
    p.day.splice(p.day.indexOf(x), 1, ...add);
    S.waitlist = S.waitlist.filter(q => q !== w);
    delete S.offers[gapId];
    if (w === 'rohan') S.extraForRohan++;
  }

  const act = {
    toggle(d) { paint(() => { openItem[role] = openItem[role] === d.v ? null : d.v; }); },
    group(d) { paint(() => { openGroup[d.v] = !openGroup[d.v]; }); },
    view(d) { view = d.v; setSeg('view', d.v); drawRoad(); App.icons(); },
    month(d) { month = d.v; openScore = null; setSeg('month', d.v); drawScores(); App.icons(); },
    score(d) { openScore = openScore === d.v ? null : d.v; drawScores(); App.icons(); const b = document.querySelector(`[data-fk="s-${d.v}"]`); if (b) b.focus({ preventScroll: true }); },
    fold(d, el) { openFold[d.v] = !openFold[d.v]; const s = el.closest('.td-fold'); s.classList.toggle('is-open', openFold[d.v]); el.setAttribute('aria-expanded', openFold[d.v]); if (d.v === 'money') drawChart(); },
    tick(d) { paint(() => { ticks[d.v] = !ticks[d.v]; }); },
    person(d) { personDrawer(d.v, d.w); },
    chat(d) { openChat(d.v); },
    slot(d) { slotDrawer(d.v); },
    callAnil() { change(() => { S.items.anil = 'waiting'; }, 'Calling Anil on the masked line', 'phone'); },
    giveDev() {
      change(() => {
        const { p, x } = find('dev'), raj = S.crew.find(q => q.id === 'rajesh'), g = raj.day.find(e => e.id === 'rajesh1100');
        x.s = 'booked'; x.note = 'Moved from Anil at 10:23 am. Dev was told the new driver’s name.';
        p.day.splice(p.day.indexOf(x), 1, { id: 'anil1100', t: x.t, d: 30, s: 'gap', slot: x.t });
        raj.day.splice(raj.day.indexOf(g), 1, x);
        S.items.anil = 'waiting';
      }, 'Dev’s 11:00 class moved to Rajesh. Dev was told');
    },
    approveNeha() {
      change(() => { const { p, x } = find('neha'); p.day.splice(p.day.indexOf(x), 1, { id: 'sunita1100', t: x.t, d: 30, s: 'gap', slot: x.t }); S.tomorrow++; Chat.act('neha', 'approve'); }, 'Neha moved to tomorrow, 6:30 pm. Neha and Sunita were told');
    },
    offer(d) {
      const inDrawer = $('#tdDrawer').classList.contains('open');
      const g = find(d.v);
      change(() => { S.offers[d.v] = { id: d.w, secs: 900 }; Chat.act(d.w, 'offer', { when: at(g.x.slot), who: first(g.p.name) }); }, `Offer sent to ${first(LEARNERS[d.w].name)} on WhatsApp`, 'send');
      if (inDrawer) slotDrawer(d.v);
    },
    callImran() { change(() => { S.items.imran = 'called'; openItem[role] = 'imran'; Chat.act('imran', 'call'); }, 'Calling Imran on the masked line', 'phone'); },
    closeImran(d) { change(() => { S.items.imran = 'done'; Chat.act('imran', d.v === 'change' ? 'change' : 'close'); }, d.v === 'change' ? 'Imran’s next classes moved to Rajesh' : 'Complaint logged and closed'); },
    remind() { change(() => { S.items.dues = 'waiting'; Chat.act('sneha', 'remind', { due: '₹3,000' }); Chat.act('ishaan', 'remind', { due: '₹4,000' }); }, 'Reminders sent to 6 learners', 'send'); },
    renew() { change(() => { S.items.insurance = 'waiting'; }, 'Renewal queued for MH 02 FG 7710'); }
  };
  function setSeg(what, v) { document.querySelectorAll(`[data-do="${what}"]`).forEach(b => { b.classList.toggle('on', b.dataset.v === v); b.setAttribute('aria-pressed', b.dataset.v === v); }); }

  /* ---------- Demo replies: people answer after a few seconds ---------- */
  const timers = {};
  function anilStarts() {
    const gaveAway = find('dev').p.id !== 'anil';
    paint(() => {
      S.items.anil = 'done';
      const r = find('rahul').x; r.s = 'running'; r.t = NOW; r.note = 'Started with Rahul’s OTP at 10:23 am. The 30 minutes count from the OTP, so Rahul still gets the full class.';
      if (!gaveAway) { const d = find('dev').x; d.s = 'booked'; d.note = 'Anil tapped “Got it” at 10:23 am.'; }
    });
    App.toast(gaveAway ? 'Anil started Rahul’s class with his OTP' : 'Anil confirmed Dev’s class and started Rahul’s with his OTP');
  }
  function accepted(gapId) {
    const { p, x } = find(gapId), w = S.offers[gapId].id, when = at(x.slot);
    paint(() => book(gapId, w));
    Chat.act(w, 'accept', { when, who: first(p.name), plate: p.plate });
    if ($('#tdDrawer').classList.contains('open') && $('#tdDrawerIn [data-clock]')) App.close('tdDrawer');
    App.toast(`${first(LEARNERS[w].name)} accepted. ${when} with ${first(p.name)} is booked`);
  }
  function syncReplies() {
    const want = {};
    if (S.items.anil === 'waiting') want.anil = [6500, anilStarts];
    Object.keys(S.offers).forEach(g => { want['offer-' + g] = [7000, () => accepted(g)]; });
    Object.keys(timers).forEach(k => { if (!want[k]) { clearTimeout(timers[k]); delete timers[k]; } });
    Object.keys(want).forEach(k => { if (!timers[k]) timers[k] = setTimeout(() => { delete timers[k]; want[k][1](); }, want[k][0]); });
  }
  setInterval(() => Object.entries(S.offers).forEach(([g, o]) => {
    o.secs = Math.max(0, o.secs - 1);
    document.querySelectorAll(`[data-clock="${g}"]`).forEach(e => { e.textContent = mmss(o.secs); });
  }), 1000);

  /* ---------- Tooltip (help words and charts) ---------- */
  const tipEl = $('#tdTip');
  function tipAt(x, y, lines) {
    tipEl.textContent = '';
    lines.forEach((l, i) => {
      const r = document.createElement('div');
      if (Array.isArray(l)) { const k = document.createElement('i'); k.style.background = l[2]; const b = document.createElement('b'); b.textContent = l[0]; r.append(k, b, ` ${l[1]}`); } else r.textContent = l;
      if (i === 0 && lines.length > 1) r.className = 'h';
      tipEl.append(r);
    });
    tipEl.hidden = false;
    const w = tipEl.offsetWidth, h = tipEl.offsetHeight;
    tipEl.style.left = Math.max(8, Math.min(innerWidth - w - 8, x - w / 2)) + 'px';
    tipEl.style.top = (y - h - 6 < 8 ? y + 26 : y - h - 6) + 'px';
  }
  const hideTip = () => { tipEl.hidden = true; };
  const helpTip = b => { const r = b.getBoundingClientRect(); tipAt(r.left + r.width / 2, r.top, [HELP[b.dataset.tip]]); };
  document.addEventListener('pointerover', e => {
    const q = e.target.closest && e.target.closest('[data-tip]'); if (q) return helpTip(q);
    const h = e.target.closest && e.target.closest('[data-hour]');
    if (h) {
      const l = classes().filter(x => Math.floor(x.t / 60) === +h.dataset.hour), r = h.getBoundingClientRect();
      if (!l.length) return hideTip();
      const k = s => l.filter(x => s.includes(x.s)).length;
      tipAt(r.left + r.width / 2, r.top, [`${at(h.dataset.hour * 60)}: ${plural(l.length, 'class', 'classes')}`,
        ...[['done', ['done'], '#0F5A3A'], ['running', ['running'], '#2FA36B'], ['to come', ['booked', 'late', 'unconfirmed', 'moving'], '#B9D3C4'], ['no-show', ['noshow'], '#D2392E']].filter(q => k(q[1])).map(q => [String(k(q[1])), q[0], q[2]])]);
    }
  });
  document.addEventListener('pointerout', e => { if (e.target.closest && e.target.closest('[data-tip],[data-hour]')) hideTip(); });
  document.addEventListener('focusin', e => { const q = e.target.closest('[data-tip]'); if (q) helpTip(q); });
  document.addEventListener('focusout', e => { if (e.target.closest('[data-tip]')) hideTip(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hideTip(); });
  addEventListener('scroll', hideTip, { passive: true, capture: true });

  /* ---------- Wiring ---------- */
  document.addEventListener('click', e => {
    const q = e.target.closest('[data-tip]'); if (q) { helpTip(q); return; }
    const chat = e.target.closest('[data-chat-open]'); if (chat) { openChat(chat.dataset.chatOpen); return; }
    const b = e.target.closest('[data-do]'); if (b && act[b.dataset.do]) act[b.dataset.do](b.dataset, b);
  });
  document.addEventListener('change', e => { if (e.target.id === 'tdTime') { summaryAt = e.target.value; drawEve(); App.icons(); $('#tdTime').focus(); App.toast(`The summary now goes out at ${summaryAt}`); } });
  document.addEventListener('app:role', e => { role = e.detail; draw(); drawMonth(); drawChats(); App.icons(); });
  // A button pressed inside a chat does the same thing as the one in the list
  Chat.hook = (id, what) => {
    if (id === 'neha' && what === 'approve') { act.approveNeha(); return true; }
    if (id === 'imran' && what === 'call') { act.callImran(); return true; }
    if (id === 'imran' && what === 'change') { act.closeImran({ v: 'change' }); return true; }
    return false;
  };
  Chat.on(() => { drawChats(); App.icons(); });
  let raf; addEventListener('resize', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(drawChart); });

  document.addEventListener('app:ready', () => {
    role = document.body.classList.contains('role-admin') ? 'admin' : 'owner';
    draw(); drawJobs(); drawChats(); drawMonth(); drawScores(); App.icons();
  });
  window.Today = { get state() { return S; }, totals, gaps: freeGaps, scoreOf, SCORES, needs };
})();
