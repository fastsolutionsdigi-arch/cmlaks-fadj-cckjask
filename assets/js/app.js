// Local demo portraits. Preserve the initials for unknown contacts.
function LanePhoto(key) {
  if (!/^[A-Z]{2,4}$/.test(key)) return '';
  return `<img src="../assets/img/demo/${key}.webp" alt="${key === 'DIYA' ? 'DS' : key}">`;
}

/* Lane: shared prototype behaviour (UI only, no backend) */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } }
  };
  const App = (window.App = { $, $$, store });

  App.icons = () => { if (window.lucide) window.lucide.createIcons(); };
  App.reducedMotion = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- Navigation model ---------- */
  const NAV = [
    { group: 'Today', items: [
      { id: 'dashboard', label: 'Dashboard', icon: 'layout-dashboard', href: store.get('lane-dash', '') === 'new' ? 'dashboard-new.html' : 'dashboard.html' },
      { id: 'live', label: 'Live board', icon: 'radar', href: 'live-board.html', count: '6 on duty', type: 'live' },
      { id: 'whatsapp', label: 'WhatsApp', icon: 'message-circle', href: 'whatsapp.html', count: '4' }
    ]},
    { group: 'Plan the day', items: [
      { id: 'scheduler', label: 'Scheduler', icon: 'calendar-range', href: 'scheduler.html' },
      { id: 'free-slots', label: 'Free-slot board', icon: 'calendar-clock', href: 'free-slots.html', count: '4' },
      { id: 'requests', label: 'Requests', icon: 'inbox', href: 'requests.html', count: '5' }
    ]},
    { group: 'People and cars', items: [
      { id: 'students', label: 'Students', icon: 'users', href: 'students.html' },
      { id: 'admission', label: 'Admit a learner', icon: 'user-plus', href: 'admission.html' },
      { id: 'employees', label: 'Instructors', icon: 'id-card', href: 'employees.html' },
      { id: 'cars', label: 'Cars', icon: 'car', href: 'cars.html', count: '1', type: 'warn' }
    ]},
    { group: 'RTO', items: [
      { id: 'tests', label: 'Test batches', icon: 'clipboard-check', href: 'test-batches.html' },
      { id: 'registers', label: 'Form 14, 15 and 5', icon: 'file-text', href: 'rto-registers.html' }
    ]},
    { group: 'Money and rules', items: [
      { id: 'billing', label: 'Billing and dues', icon: 'wallet', href: 'billing.html' },
      { id: 'settings', label: 'Rules and settings', icon: 'sliders-horizontal', href: 'settings.html' }
    ]}
  ];
  App.NAV = NAV;

  const PEOPLE = {
    owner: { name: 'Mahesh Kadam', role: 'Owner', initials: 'MK', c: 'c2' },
    admin: { name: 'Pooja Shetty', role: 'Admin', initials: 'PS', c: 'c1' }
  };

  const DEFAULT_BRANCHES = [
    { id: 'andheri', name: 'Andheri West branch', code: 'AW', c: 'c4', rto: 'MH-02' },
    { id: 'borivali', name: 'Borivali West branch', code: 'BW', c: 'c3', rto: 'MH-47' },
    { id: 'thane', name: 'Thane West branch', code: 'TW', c: 'c2', rto: 'MH-04' },
    { id: 'bandra', name: 'Bandra West branch', code: 'BA', c: 'c1', rto: 'MH-02' }
  ];
  const EXTRA_POOL = [
    { id: 'powai', name: 'Powai branch', code: 'PW', c: 'c5', rto: 'MH-03' },
    { id: 'dadar', name: 'Dadar West branch', code: 'DW', c: 'c6', rto: 'MH-01' },
    { id: 'goregaon', name: 'Goregaon East branch', code: 'GE', c: 'c4', rto: 'MH-47' }
  ];
  function getBranches() {
    try {
      const extra = JSON.parse(store.get('lane-extra-branches', '[]'));
      return DEFAULT_BRANCHES.concat(Array.isArray(extra) ? extra : []);
    } catch (e) { return DEFAULT_BRANCHES; }
  }
  function getActiveBranch() {
    const list = getBranches();
    const id = store.get('lane-branch', 'andheri');
    return list.find(b => b.id === id) || list[0];
  }

  function renderBranchMenu() {
    const host = $('#branchPop');
    const card = $('#branchBtn');
    if (!host || !card) return;
    const list = getBranches();
    const cur = getActiveBranch();
    $('#branchAv').textContent = cur.code;
    $('#branchAv').className = 'av sm ' + cur.c;
    $('#branchName').textContent = cur.name;
    const hasMore = list.length < DEFAULT_BRANCHES.length + EXTRA_POOL.length;
    host.innerHTML = list.map(b => `
      <button type="button" class="branch-opt ${b.id === cur.id ? 'on' : ''}" data-pick-branch="${b.id}">
        <span class="av sm ${b.c}" style="width:22px;height:22px;font-size:10px">${b.code}</span>
        <span class="grow ellipsis">${b.name}</span>
        ${b.id === cur.id ? '<i data-lucide="check"></i>' : `<span class="xs muted">${b.rto}</span>`}
      </button>`).join('') +
      (hasMore ? `<div class="branch-sep"></div><button type="button" class="branch-opt" data-add-branch><i data-lucide="plus"></i><span>Add demo branch</span></button>` : '');
    App.icons();
  }

  function renderSidebar() {
    const host = $('#sidebar');
    if (!host) return;
    const page = document.body.dataset.page;
    const cur = getActiveBranch();
    let html = `
      <a class="brand" href="../index.html" aria-label="Lane home">
        <span class="brand-mark" aria-hidden="true"></span>
        <span class="brand-name">Lane</span>
      </a>
      <div class="school-wrap">
        <button class="school-card" id="branchBtn" type="button" aria-haspopup="listbox" aria-expanded="false" data-pop="branchPop">
          <span class="av ${cur.c} sm" id="branchAv">${cur.code}</span>
          <span class="grow"><b class="small" style="display:block">Sea Link Driving School</b><span class="xs muted" id="branchName">${cur.name}</span></span>
          <i data-lucide="chevrons-up-down"></i>
        </button>
        <div class="branch-pop popover" id="branchPop" role="listbox" aria-label="Switch branch"></div>
      </div>`;
    NAV.forEach(g => {
      html += `<nav class="nav-group" aria-label="${g.group}"><div class="nav-label">${g.group}</div>`;
      g.items.forEach(it => {
        const count = it.count ? `<span class="count ${it.type || ''}">${it.count}</span>` : '';
        html += `<a class="nav-item ${it.id === page ? 'active' : ''}" href="${it.href}" ${it.id === page ? 'aria-current="page"' : ''}>
          <i data-lucide="${it.icon}"></i><span>${it.label}</span>${count}</a>`;
      });
      html += `</nav>`;
    });
    html += `
      <div class="sidebar-foot">
        <div class="nav-label">Phone apps</div>
        <div class="app-links">
          <a class="app-link" href="../mobile/student-app.html"><i data-lucide="smartphone"></i>Student app</a>
          <a class="app-link" href="../mobile/instructor-app.html"><i data-lucide="car-front"></i>Instructor app</a>
          <a class="app-link wide" href="../mobile/class-flow.html"><i data-lucide="circle-play"></i>Watch one class live</a>
        </div>
      </div>`;
    host.innerHTML = html;
    renderBranchMenu();
  }

  function renderTopbar() {
    const host = $('#topbar');
    if (!host) return;
    host.innerHTML = `
      <button class="icon-btn menu-btn" type="button" aria-label="Open menu" data-nav-toggle><i data-lucide="menu"></i></button>
      <button class="search-btn" type="button" data-palette><i data-lucide="search"></i><span>Search learners, instructors, cars</span><kbd>Ctrl K</kbd></button>
      <div class="spacer"></div>
      <span class="badge outline date-chip"><i data-lucide="calendar"></i>Mon, 14 Dec</span>
      <div class="seg" role="group" aria-label="View as">
        <button type="button" data-role-btn="owner">Owner</button>
        <button type="button" data-role-btn="admin">Admin</button>
      </div>
      <div style="position:relative">
        <button class="icon-btn" type="button" aria-label="Notifications" data-pop="notif"><i data-lucide="bell"></i><span class="dot"></span></button>
        <div class="popover" id="notif">
          <div class="card-h" style="padding-bottom:10px"><h3>Alerts</h3><button class="btn btn-ghost btn-sm" type="button" data-toast="All alerts marked as read">Mark all read</button></div>
          <div class="list" style="padding:0 18px 12px">
            <a class="list-row" href="requests.html"><span class="ico red"><i data-lucide="star"></i></span><span class="grow"><span class="title">2-star class from Imran S.</span><br><span class="sub">“Asked for money” with Anil Y., 7:00 am</span></span><span class="xs faint">12m</span></a>
            <a class="list-row" href="student-profile.html"><span class="ico yellow"><i data-lucide="hourglass"></i></span><span class="grow"><span class="title">LL deadline close</span><br><span class="sub">Rohan K. needs 9 classes, 11 days left</span></span><span class="xs faint">1h</span></a>
            <a class="list-row" href="free-slots.html"><span class="ico blue"><i data-lucide="calendar-clock"></i></span><span class="grow"><span class="title">Slot freed at 11:00 am</span><br><span class="sub">Harsh G. cancelled, Rajesh P. is free</span></span><span class="xs faint">2h</span></a>
            <a class="list-row" href="cars.html"><span class="ico violet"><i data-lucide="shield-alert"></i></span><span class="grow"><span class="title">PUC expired</span><br><span class="sub">MH 47 AB 2093 is blocked from punch-in</span></span><span class="xs faint">1d</span></a>
          </div>
        </div>
      </div>
      <div class="me">
        <span class="av sm" id="me-av"></span>
        <span class="who"><b class="small" id="me-name"></b><small id="me-role"></small></span>
      </div>`;
  }

  function applyRole(role) {
    role = role === 'admin' ? 'admin' : 'owner';
    document.body.classList.toggle('role-admin', role === 'admin');
    document.body.classList.toggle('role-owner', role === 'owner');
    $$('[data-role-btn]').forEach(b => b.classList.toggle('on', b.dataset.roleBtn === role));
    const p = PEOPLE[role];
    const av = $('#me-av');
    if (av) { av.innerHTML = LanePhoto(p.initials); av.className = 'av sm ' + p.c; }
    if ($('#me-name')) $('#me-name').textContent = p.name;
    if ($('#me-role')) $('#me-role').textContent = p.role;
    $$('[data-greet]').forEach(el => { el.textContent = p.name.split(' ')[0]; });
    store.set('lane-role', role);
    document.dispatchEvent(new CustomEvent('app:role', { detail: role }));
  }
  App.applyRole = applyRole;

  /* ---------- Toast (with optional 6s Undo) ---------- */
  App.toast = (msg, icon = 'circle-check', opts = {}) => {
    let wrap = $('.toasts');
    if (!wrap) { wrap = document.createElement('div'); wrap.className = 'toasts'; wrap.setAttribute('aria-live', 'polite'); document.body.appendChild(wrap); }
    const t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = `<i data-lucide="${icon}"></i><span>${msg}</span>${opts.undo ? '<button type="button" class="toast-undo">Undo</button>' : ''}`;
    wrap.appendChild(t);
    App.icons();
    requestAnimationFrame(() => requestAnimationFrame(() => t.classList.add('in')));
    const dur = opts.undo ? (opts.duration || 6000) : (opts.duration || 3000);
    let gone = false;
    const close = () => {
      if (gone) return; gone = true;
      t.classList.add('out');
      setTimeout(() => t.remove(), 260);
    };
    if (opts.undo) {
      const btn = $('.toast-undo', t);
      btn.addEventListener('click', () => { opts.undo(); close(); });
    }
    setTimeout(close, dur);
  };

  /* ---------- Modals & drawers (focus trap + return focus) ---------- */
  let lastTrigger = null;
  function getFocusables(root) {
    return $$('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])', root)
      .filter(el => el.offsetParent !== null || getComputedStyle(el).position === 'fixed');
  }
  App.open = id => {
    const el = document.getElementById(id);
    if (!el) return;
    lastTrigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    el.classList.add('open');
    const dialog = $('.modal,.drawer', el) || el;
    const focusables = getFocusables(dialog);
    const f = $('input,select,textarea', dialog) || focusables.find(x => !x.hasAttribute('data-close')) || focusables[0];
    if (f) setTimeout(() => f.focus(), 50);
  };
  App.close = el => {
    if (typeof el === 'string') el = document.getElementById(el);
    if (!el || !el.classList.contains('open')) return;
    el.classList.remove('open');
    if (lastTrigger && lastTrigger.isConnected) {
      const target = lastTrigger;
      lastTrigger = null;
      setTimeout(() => target.focus(), 30);
    }
  };
  document.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const open = $('.backdrop.open,.drawer-wrap.open');
    if (!open) return;
    const dialog = $('.modal,.drawer', open) || open;
    const focusables = getFocusables(dialog);
    if (!focusables.length) return;
    const first = focusables[0], last = focusables[focusables.length - 1];
    if (e.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
      e.preventDefault(); last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault(); first.focus();
    }
  });

  /* ---------- Command palette ---------- */
  function buildPalette() {
    if (!$('#sidebar')) return;
    const div = document.createElement('div');
    div.className = 'backdrop';
    div.id = 'palette';
    const extra = [
      { label: 'Kavya Iyer, learner, 18 of 30 classes', href: 'student-profile.html', icon: 'user' },
      { label: 'Rohan Kulkarni, learner, LL deadline close', href: 'student-profile.html', icon: 'user' },
      { label: 'Rajesh Pawar, instructor, score 91', href: 'employees.html', icon: 'id-card' },
      { label: 'MH 02 EK 4471, Swift Dzire', href: 'cars.html', icon: 'car' },
      { label: 'Move Kavya’s class in Scheduler', href: 'scheduler.html', icon: 'calendar-range' },
      { label: 'Fill a free slot on Free-slot board', href: 'free-slots.html', icon: 'calendar-clock' },
      { label: 'Create a test batch', href: 'test-batches.html', icon: 'clipboard-check' },
      { label: 'Student phone app', href: '../mobile/student-app.html', icon: 'smartphone' },
      { label: 'Instructor phone app', href: '../mobile/instructor-app.html', icon: 'car-front' },
      { label: 'Watch one class from both phones', href: '../mobile/class-flow.html', icon: 'circle-play' }
    ];
    const items = NAV.flatMap(g => g.items.map(i => ({ label: i.label, href: i.href, icon: i.icon }))).concat(extra);
    div.innerHTML = `<div class="modal palette" role="dialog" aria-modal="true" aria-label="Search">
      <input type="text" placeholder="Search screens, learners, instructors, cars" aria-label="Search">
      <div class="res" role="listbox"></div></div>`;
    document.body.appendChild(div);
    const input = $('input', div), res = $('.res', div);
    let selIdx = 0;
    const setSel = idx => {
      const links = $$('a', res);
      if (!links.length) return;
      selIdx = (idx + links.length) % links.length;
      links.forEach((a, k) => {
        const on = k === selIdx;
        a.classList.toggle('sel', on);
        a.setAttribute('aria-selected', on ? 'true' : 'false');
        if (on) a.scrollIntoView({ block: 'nearest' });
      });
    };
    const draw = q => {
      const list = items.filter(i => i.label.toLowerCase().includes(q.toLowerCase()));
      selIdx = 0;
      res.innerHTML = list.map((i, n) => `<a href="${i.href}" role="option" aria-selected="${n === 0}" class="${n === 0 ? 'sel' : ''}"><i data-lucide="${i.icon}"></i>${i.label}</a>`).join('') || '<p class="muted small" style="padding:12px">No match. Try a learner’s first name or a car number.</p>';
      App.icons();
    };
    input.addEventListener('input', () => draw(input.value));
    input.addEventListener('keydown', e => {
      const links = $$('a', res);
      if (e.key === 'ArrowDown') { e.preventDefault(); setSel(selIdx + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setSel(selIdx - 1); }
      else if (e.key === 'Enter') { const a = $('a.sel', res) || links[0]; if (a) location.href = a.href; }
    });
    draw('');
  }

  /* ---------- Route animation (car moves & rotates along an SVG path) ---------- */
  App.drive = (svg, opts = {}) => {
    const path = svg.querySelector('.route-path');
    const car = svg.querySelector('.route-car');
    if (!path || !car) return { stop() {} };
    const len = path.getTotalLength();
    const dur = opts.duration || 14000;
    const from = opts.from || 0, to = opts.to == null ? 1 : opts.to;
    let start = null, raf, tOut, stopped = false;
    const done = svg.querySelector('.route-done');
    const place = p => {
      const dist = len * p;
      const pt = path.getPointAtLength(dist);
      const p1 = path.getPointAtLength(Math.max(0, dist - 2));
      const p2 = path.getPointAtLength(Math.min(len, dist + 2));
      const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x) * (180 / Math.PI) + 90;
      car.setAttribute('transform', `translate(${pt.x},${pt.y}) rotate(${angle.toFixed(1)})`);
      if (done) { done.style.strokeDasharray = len; done.style.strokeDashoffset = len * (1 - p); }
    };
    if (App.reducedMotion()) {
      const steps = [from + (to - from) * 0.25, from + (to - from) * 0.65, to];
      let idx = 0;
      const jump = () => {
        if (stopped) return;
        const p = steps[idx];
        place(p);
        if (opts.onProgress) opts.onProgress(p, (idx + 1) / steps.length);
        idx++;
        if (idx < steps.length) {
          tOut = setTimeout(jump, Math.max(450, Math.round(dur / 4)));
        } else if (opts.loop) {
          idx = 0;
          tOut = setTimeout(jump, 700);
        } else if (opts.onDone) {
          tOut = setTimeout(() => { if (!stopped) opts.onDone(); }, 500);
        }
      };
      jump();
      return { stop() { stopped = true; clearTimeout(tOut); } };
    }
    function frame(ts) {
      if (stopped) return;
      if (!start) start = ts;
      let t = Math.min(1, (ts - start) / dur);
      const e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const p = from + (to - from) * e;
      place(p);
      if (opts.onProgress) opts.onProgress(p, t);
      if (t < 1) raf = requestAnimationFrame(frame);
      else if (opts.loop) { start = null; raf = requestAnimationFrame(frame); }
      else if (opts.onDone) opts.onDone();
    }
    raf = requestAnimationFrame(frame);
    return { stop() { stopped = true; cancelAnimationFrame(raf); clearTimeout(tOut); } };
  };

  /* ---------- Count-up numbers (once on first intersect) ---------- */
  App.initCountUps = (root = document) => {
    const els = $$('[data-countup]', root);
    if (!els.length) return;
    const formatNum = (val, decimals, prefix, suffix, indian) => {
      const fixed = decimals ? val.toFixed(decimals) : String(Math.round(val));
      if (!indian) return prefix + fixed + suffix;
      const parts = fixed.split('.');
      parts[0] = Number(parts[0]).toLocaleString('en-IN');
      return prefix + parts.join('.') + suffix;
    };
    const run = el => {
      if (el.dataset.counted) return;
      el.dataset.counted = '1';
      const target = parseFloat(el.dataset.countup);
      if (Number.isNaN(target)) return;
      const decimals = parseInt(el.dataset.decimals || '0', 10);
      const prefix = el.dataset.prefix || '';
      const suffix = el.dataset.suffix || '';
      const indian = el.hasAttribute('data-indian');
      if (App.reducedMotion()) { el.textContent = formatNum(target, decimals, prefix, suffix, indian); return; }
      const dur = 600;
      let start = null;
      const step = ts => {
        if (!start) start = ts;
        const t = Math.min(1, (ts - start) / dur);
        const e = 1 - Math.pow(1 - t, 3);
        el.textContent = formatNum(target * e, decimals, prefix, suffix, indian);
        if (t < 1) requestAnimationFrame(step);
        else el.textContent = formatNum(target, decimals, prefix, suffix, indian);
      };
      requestAnimationFrame(step);
    };
    if (!('IntersectionObserver' in window) || App.reducedMotion()) { els.forEach(run); return; }
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { run(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.2 });
    els.forEach(el => io.observe(el));
  };

  /* ---------- Global delegated interactions ---------- */
  document.addEventListener('click', e => {
    const t = e.target;
    const roleBtn = t.closest('[data-role-btn]');
    if (roleBtn) { applyRole(roleBtn.dataset.roleBtn); App.toast(roleBtn.dataset.roleBtn === 'admin' ? 'Viewing as admin: money totals are hidden' : 'Viewing as owner: everything is visible', 'eye'); return; }

    const open = t.closest('[data-open]');
    if (open) { e.preventDefault(); App.open(open.dataset.open); return; }

    const close = t.closest('[data-close]');
    if (close) { App.close(close.closest('.backdrop,.drawer-wrap')); return; }
    if (t.classList && (t.classList.contains('backdrop') || t.classList.contains('drawer-wrap'))) { App.close(t); return; }

    const toast = t.closest('[data-toast]');
    if (toast) { App.toast(toast.dataset.toast, toast.dataset.icon || 'circle-check'); const m = toast.closest('.backdrop,.drawer-wrap'); if (m && toast.hasAttribute('data-close-after')) App.close(m); }

    const tab = t.closest('[data-tab]');
    if (tab) {
      const group = tab.closest('[data-tabs]');
      const scope = group && group.dataset.tabs ? document.getElementById(group.dataset.tabs) : null;
      const panels = scope ? $$(':scope > [data-panel]', scope) : $$('[data-panel]');
      $$('[data-tab]', group || document).forEach(b => { b.classList.toggle('active', b === tab); if (b.closest('.seg')) b.classList.toggle('on', b === tab); });
      panels.forEach(p => p.classList.toggle('active', p.dataset.panel === tab.dataset.tab));
    }

    const seg = t.closest('.seg > button:not([data-role-btn]):not([data-tab])');
    if (seg) { $$('button', seg.parentElement).forEach(b => b.classList.toggle('on', b === seg)); }

    const chip = t.closest('.chip[data-toggle]');
    if (chip) chip.classList.toggle(chip.dataset.toggle || 'on');

    const chipOne = t.closest('[data-chips] .chip');
    if (chipOne) { $$('.chip', chipOne.closest('[data-chips]')).forEach(c => c.classList.toggle('on', c === chipOne)); }

    const pop = t.closest('[data-pop]');
    $$('.popover.open').forEach(p => { if (!pop || p.id !== pop.dataset.pop) if (!t.closest('.popover')) p.classList.remove('open'); });
    if (pop) { const p = document.getElementById(pop.dataset.pop); if (p) { p.classList.toggle('open'); if (pop.id === 'branchBtn') pop.setAttribute('aria-expanded', p.classList.contains('open') ? 'true' : 'false'); } }

    const pickBr = t.closest('[data-pick-branch]');
    if (pickBr) {
      store.set('lane-branch', pickBr.dataset.pickBranch);
      renderBranchMenu();
      const b = getActiveBranch();
      const bp = $('#branchPop'); if (bp) bp.classList.remove('open');
      const bb = $('#branchBtn'); if (bb) bb.setAttribute('aria-expanded', 'false');
      App.toast(`Switched to ${b.name}`);
      return;
    }

    const addBr = t.closest('[data-add-branch]');
    if (addBr) {
      let extra = [];
      try { extra = JSON.parse(store.get('lane-extra-branches', '[]')); } catch (err) {}
      const next = EXTRA_POOL.find(x => !extra.some(e => e.id === x.id));
      if (next) {
        extra.push(next);
        store.set('lane-extra-branches', JSON.stringify(extra));
        store.set('lane-branch', next.id);
        renderBranchMenu();
        const bp = $('#branchPop'); if (bp) bp.classList.remove('open');
        const bb = $('#branchBtn'); if (bb) bb.setAttribute('aria-expanded', 'false');
        App.toast(`Added and switched to ${next.name}`);
      }
      return;
    }

    if (t.closest('[data-nav-toggle]')) document.body.classList.toggle('nav-open');
    else if (document.body.classList.contains('nav-open') && !t.closest('.sidebar')) document.body.classList.remove('nav-open');

    if (t.closest('[data-palette]')) { App.open('palette'); }

    const href = t.closest('[data-href]');
    if (href && !t.closest('button,a,input')) location.href = href.dataset.href;
  });

  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && $('#palette')) { e.preventDefault(); App.open('palette'); }
    if (e.key === 'Escape') {
      $$('.backdrop.open,.drawer-wrap.open').forEach(x => App.close(x));
      $$('.popover.open').forEach(x => x.classList.remove('open'));
      document.body.classList.remove('nav-open');
    }
  });

  document.addEventListener('DOMContentLoaded', () => {
    renderSidebar();
    renderTopbar();
    buildPalette();
    applyRole(store.get('lane-role', 'owner'));
    App.icons();
    App.initCountUps();
    document.dispatchEvent(new Event('app:ready'));
    const wanted = new URLSearchParams(location.search).get('open');
    if (wanted) App.open(wanted);
  });
})();
