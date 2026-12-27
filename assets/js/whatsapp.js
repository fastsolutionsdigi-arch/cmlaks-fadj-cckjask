/* Lane: the WhatsApp page. List on the left, chat in the middle, learner on the right.
   Chats and the open conversation come from chat.js. */
(function () {
  const { $ } = App;
  const icon = n => `<i data-lucide="${n}"></i>`;
  const wp = $('#wp');
  const small = () => matchMedia('(max-width:820px)').matches;
  const wide = () => matchMedia('(min-width:1321px)').matches;

  const VIEWS = [
    ['needs', 'Needs reply', c => c.wait != null && Chat.status(c) !== 'done', 'Everyone has an answer', 'New messages show up here as they arrive.'],
    ['mine', 'Mine', c => c.who === Chat.me(), 'No chats are with you', 'Chats come to you when you reply or someone gives them to you.'],
    ['free', 'Unassigned', c => !c.who, 'Every chat has someone', 'New numbers wait here until one of you replies.'],
    ['all', 'All', () => true, 'No chats yet', 'Start one with New.']
  ];
  const q = new URLSearchParams(location.search);
  let view = q.get('view') || 'needs', open = null, thread = null, find = '', connected = true;

  /* ---------- List ---------- */
  const when = c => c.bump || (c.when ? -1 : 0);
  const clock = t => { const m = /(\d+):(\d+) (am|pm)/.exec(t || ''); return m ? (m[1] % 12 + (m[3] === 'pm' ? 12 : 0)) * 60 + +m[2] : 0; };
  const last = c => { const m = [...c.items].reverse().find(i => i.k === 'in' || i.k === 'out'); return clock(m && m.at) - (c.when ? 1440 : 0); };
  function shown() {
    const v = VIEWS.find(x => x[0] === view), f = find.trim().toLowerCase();
    // searching looks through every chat, not only the open tab
    const list = Chat.all().filter(c => f ? (c.name + ' ' + c.items.map(i => i.t || '').join(' ')).toLowerCase().includes(f) : v[2](c));
    return list.sort((a, b) => view === 'needs' && !f ? a.wait - b.wait : (when(b) - when(a)) || last(b) - last(a));
  }
  function drawList() {
    $('#wpTabs').innerHTML = VIEWS.map(v => `<button type="button" data-view="${v[0]}" class="${v[0] === view && !find ? 'on' : ''}" aria-pressed="${v[0] === view}">${v[1]}<i>${Chat.all().filter(v[2]).length}</i></button>`).join('');
    const list = shown(), v = VIEWS.find(x => x[0] === view), top = $('#wpRows').scrollTop;
    $('#wpRows').innerHTML = list.length ? list.map(c => Chat.row(c, c.id === open)).join('')
      : `<div class="wp-none"><b>${find ? 'No chat matches' : v[3]}</b>${find ? 'Try a first name or a word from the message.' : v[4]}</div>`;
    $('#wpRows').scrollTop = top;
    App.icons();
  }

  /* ---------- Open chat ---------- */
  function show(id) {
    if (thread) { thread.destroy(); thread = null; }
    open = id;
    wp.classList.toggle('has-chat', !!id);
    wp.classList.remove('show-panel');
    if (!id) {
      $('#wpChat').innerHTML = `<div class="wp-empty">${icon('message-circle')}<b>Pick a chat to read it</b><span>Press J and K to move through the list.</span></div>`;
      $('#wpSide').innerHTML = ''; wp.classList.add('no-panel');
    } else {
      wp.classList.toggle('no-panel', hidePanel);
      thread = Chat.open($('#wpChat'), id, {
        back: () => { const was = open; show(null); const r = $(`[data-chat-open="${was}"]`); if (r) r.focus(); },
        panel: () => { if (wide()) { hidePanel = !hidePanel; wp.classList.toggle('no-panel', hidePanel); } else wp.classList.toggle('show-panel'); }
      });
      drawSide();
    }
    history.replaceState(null, '', id ? `?chat=${id}` : location.pathname);
    drawList();
  }
  let hidePanel = false;
  const drawSide = () => { if (open) { $('#wpSide').innerHTML = (wide() ? '' : `<div class="modal-h"><h2>Details</h2><button class="btn btn-ghost btn-icon" type="button" id="sideX" aria-label="Close details">${icon('x')}</button></div>`) + Chat.panel(Chat.get(open)); App.icons(); } };

  /* ---------- Connection ---------- */
  const AUTO = [
    ['Class reminder', '1 hour before each class. Before 7 am classes, 9 pm the night before', 'Hi Kavya, your class 19 is today at *10:10 am* with Rajesh, car MH 02 EK 4471.\nReply 1 to confirm, 2 to move it.'],
    ['Live map link', '15 minutes before the class', 'Rajesh is on the way. You can watch the car until your class starts.'],
    ['Running late', 'As soon as the car will miss the start time', 'Anil is running *8 minutes late*. New arrival time: 10:23 am. You still get the full 30 minutes.'],
    ['Free slot offer', 'When you offer a slot', 'A slot opened today: *11:00 am with Rajesh*. Want it? You have 15 minutes to say yes.', ['Yes, book it', 'No thanks']],
    ['Rating', 'When a class ends', 'How was your class with Rajesh? Reply with 1 to 5 stars.'],
    ['Bill and receipt', 'At admission and after every payment', 'We received *₹9,500* by UPI. Your bill is attached.'],
    ['Fee reminder', '2 days before the due date, then until it is paid', 'Hi Sneha, *₹3,000* is due since 5 Dec. Please pay by UPI so we can book your driving test.', ['Pay ₹3,000']],
    ['Test day details', 'When you make a test batch', 'Your driving test is on *Thu 17 Dec, 10:30 am*, Andheri RTO. Bring your learner’s licence, Aadhaar and 2 photos.'],
    ['Licence received', 'When the licence arrives', 'Congratulations! Your driving licence is here. Would you leave us a Google review?', ['Leave a review']],
    ['Night summary', 'Every night, only to Mahesh', '*Sea Link, Mon 14 Dec*\nClasses: 42 done, 1 no-show\nStars: 4.6 average, one 2-star (Anil Y.)']
  ];
  const preview = a => `<div class="wc-prev"><div class="ch-m in"><div class="ch-b"><p>${a[2].replace(/\*([^*]+)\*/g, '<b>$1</b>').replace(/\n/g, '<br>')}</p></div>${a[3] ? `<div class="ch-btns">${a[3].map(b => `<span>${b}</span>`).join('')}</div>` : ''}</div></div>`;
  let openTpl = null, checked = '12 min ago';
  function drawConn() {
    $('#connBody').innerHTML = `
      <div class="card pad flat stack s12"><div class="row between"><div><b>+91 98•••• 0120</b><div class="small muted">Sea Link Driving School</div></div><span class="badge green"><span class="dot"></span>Connected</span></div>
        <div class="wc-stat"><div><b>High</b><span>Quality</span></div><div><b>1,000</b><span>New people a day</span></div><div><b>${Chat.all().reduce((n, c) => n + (c.when ? 0 : c.items.filter(i => i.k === 'out').length), 0)}</b><span>Sent today</span></div></div>
        <div class="row between"><span class="small muted" id="connCheck">Checked ${checked}</span><div class="row" style="gap:6px"><button class="btn btn-outline btn-sm" type="button" data-conn="check">${icon('refresh-cw')}Check now</button><button class="btn btn-ghost btn-sm" type="button" data-conn="off">Disconnect</button></div></div></div>
      <div><h3>Messages Lane sends automatically</h3><p class="small muted" style="margin:4px 0 6px">WhatsApp has approved all ${AUTO.length}. Tap one to see what the learner gets.</p>
      <ul class="wc-list">${AUTO.map((a, i) => `<li class="${openTpl === i ? 'is-open' : ''}"><button type="button" data-tpl="${i}" aria-expanded="${openTpl === i}"><span class="grow"><b>${a[0]}</b><span>${a[1]}</span></span>${icon('chevron-down')}</button>${openTpl === i ? preview(a) : ''}</li>`).join('')}</ul></div>`;
    App.icons();
  }
  function setConnected(on) {
    connected = on;
    const c = $('#wpConn'); c.className = 'wp-conn' + (on ? '' : ' off'); c.innerHTML = `<span class="dot"></span>${on ? 'Connected' : 'Not connected'}`;
    let j = $('#wpJoin');
    ['.wp-list', '#wpChat', '#wpSide'].forEach(s => { $(s).classList.toggle('hide', !on); });
    if (on) { if (j) j.remove(); return; }
    j = document.createElement('section'); j.className = 'wp-join'; j.id = 'wpJoin';
    j.innerHTML = `<span>${icon('message-circle')}</span><div><h1>Connect your school’s WhatsApp number</h1><p>Learners keep chatting in WhatsApp as they do now. You see every chat here, next to their classes and fees.</p></div>
      <ul><li>${icon('check')}Reminders, bills and late alerts go out automatically</li><li>${icon('check')}Everyone in the office answers from one number</li><li>${icon('check')}Replies like “2” or “move my class” become requests you can approve</li></ul>
      <button class="btn btn-primary btn-lg" type="button" data-conn="on">Continue with Facebook</button><p class="small">You need a Meta Business account. Old chats stay saved.</p>`;
    wp.append(j); App.icons(); j.querySelector('button').focus();
  }

  /* ---------- Wiring ---------- */
  document.addEventListener('click', e => {
    const t = e.target, on = s => t.closest(s);
    let b;
    if ((b = on('[data-chat-open]'))) return show(b.dataset.chatOpen);
    if ((b = on('[data-view]'))) { view = b.dataset.view; find = ''; $('#wpFind').value = ''; return drawList(); }
    if (on('#sideX')) return wp.classList.remove('show-panel');
    if (on('#wpConn')) { drawConn(); return App.open('connDrawer'); }
    if ((b = on('[data-tpl]'))) { openTpl = openTpl === +b.dataset.tpl ? null : +b.dataset.tpl; drawConn(); $(`[data-tpl="${b.dataset.tpl}"]`).focus({ preventScroll: true }); return; }
    if (on('#wpNew')) {
      const p = Chat.people();
      $('#newBody').innerHTML = p.length ? `<div class="list">${p.map(x => `<div class="list-row"><span class="av ${x.c}">${LanePhoto(x.ini === 'DS' ? 'DIYA' : x.ini)}</span><span class="grow"><span class="title">${x.name}</span><br><span class="sub">${x.phone}</span></span><button class="btn btn-outline btn-sm" type="button" data-start="${x.id}">Message</button></div>`).join('')}</div>` : '<p class="muted">Every learner already has a chat. Use search to find one.</p>';
      return App.open('newModal');
    }
    if ((b = on('[data-start]'))) { App.close('newModal'); Chat.start(b.dataset.start); view = 'mine'; return show(b.dataset.start); }
    if ((b = on('[data-conn]'))) {
      if (b.dataset.conn === 'check') { $('#connCheck').textContent = 'Checking the number…'; setTimeout(() => { checked = 'just now'; if ($('#connCheck')) $('#connCheck').textContent = 'Checked just now'; App.toast('The number is healthy'); }, 900); }
      if (b.dataset.conn === 'off') { App.close('connDrawer'); setConnected(false); App.toast('WhatsApp disconnected. Your chats are kept', 'unplug', { undo: () => setConnected(true) }); }
      if (b.dataset.conn === 'on') { b.setAttribute('aria-busy', 'true'); b.textContent = 'Connecting your number…'; setTimeout(() => { if (!connected) { setConnected(true); App.toast('WhatsApp connected'); } }, 1600); }
    }
  });
  $('#wpFind').addEventListener('input', e => { find = e.target.value; drawList(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && wp.classList.contains('show-panel')) wp.classList.remove('show-panel');
    if (!connected || !['j', 'k'].includes(e.key) || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || $('.drawer-wrap.open,.backdrop.open')) return;
    const list = shown(), i = list.findIndex(c => c.id === open), n = list[Math.max(0, Math.min(list.length - 1, i + (e.key === 'j' ? 1 : -1)))];
    if (n) { show(n.id); const r = $(`[data-chat-open="${n.id}"]`); if (r) r.scrollIntoView({ block: 'nearest' }); }
  });
  document.addEventListener('app:role', () => { drawList(); if (thread) thread.sync(); });
  Chat.on(() => { drawList(); drawSide(); });

  document.addEventListener('app:ready', () => {
    const id = q.get('chat');
    if (id && Chat.get(id)) { const c = Chat.get(id); if (!VIEWS[0][2](c)) view = 'all'; show(id); }
    else show(small() ? null : shown()[0].id);
    if (q.get('connection')) { drawConn(); App.open('connDrawer'); }
  });
})();
