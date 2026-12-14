/* Lane — phone prototype runner: directional screens, real pointer drag, rail, gallery, countdowns */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const Phone = (window.Phone = { hooks: {}, timers: new WeakMap(), current: new WeakMap() });
  const ANIM_CLASSES = ['leaving', 'anim-fwd-in', 'anim-fwd-out', 'anim-back-in', 'anim-back-out', 'anim-fade-in'];

  function clearTimers(phone) {
    const list = Phone.timers.get(phone) || [];
    list.forEach(t => { if (t && t.stop) t.stop(); else clearInterval(t); });
    Phone.timers.set(phone, []);
  }
  Phone.keep = (phone, t) => { const l = Phone.timers.get(phone) || []; l.push(t); Phone.timers.set(phone, l); };

  Phone.show = (phone, id, opts = {}) => {
    const scr = $(`.screen[data-screen="${id}"]`, phone);
    if (!scr) return;
    const all = $$('.screen', phone);
    const prev = Phone.current.get(phone) || $('.screen.on', phone);
    clearTimers(phone);

    all.forEach(s => {
      s.classList.remove(...ANIM_CLASSES);
      if (s !== scr) s.classList.remove('on');
    });

    const reduced = window.App && App.reducedMotion();
    if (!opts.silent && prev && prev !== scr) {
      const oldIdx = all.indexOf(prev);
      const newIdx = all.indexOf(scr);
      const dir = opts.dir || (newIdx < oldIdx ? 'back' : 'fwd');
      if (reduced) {
        scr.classList.add('on', 'anim-fade-in');
      } else {
        prev.classList.add('leaving', dir === 'back' ? 'anim-back-out' : 'anim-fwd-out');
        scr.classList.add('on', dir === 'back' ? 'anim-back-in' : 'anim-fwd-in');
        setTimeout(() => {
          prev.classList.remove(...ANIM_CLASSES);
          scr.classList.remove('anim-fwd-in', 'anim-back-in');
        }, 340);
      }
    } else {
      scr.classList.add('on');
    }

    Phone.current.set(phone, scr);
    scr.scrollTop = 0;

    const bar = $('.tabbar', phone);
    if (bar) {
      const t = scr.dataset.tabbar;
      bar.style.display = t ? 'grid' : 'none';
      $$('button', bar).forEach(b => b.classList.toggle('on', b.dataset.go === t));
    }
    const sb = $('.statusbar', phone), hb = $('.homebar', phone);
    const dark = scr.dataset.dark !== undefined;
    if (sb) sb.classList.toggle('light', dark);
    if (hb) hb.classList.toggle('light', dark);

    if (Phone.hooks[id]) Phone.hooks[id](scr, phone);
    if (!opts.silent && phone.id === 'phone') {
      $$('.scr-link').forEach(l => l.classList.toggle('on', l.dataset.go === id));
      const note = $('#scrNote');
      if (note) note.innerHTML = scr.dataset.note || '';
      try { history.replaceState(null, '', '#' + id); } catch (e) {}
    }
    if (window.App) App.icons();
  };

  Phone.buildRail = phone => {
    const rail = $('#railList');
    if (!rail) return;
    rail.innerHTML = $$('.screen', phone).map((s, k) =>
      `<button class="scr-link" type="button" data-go="${s.dataset.screen}" data-rail><span class="n">${k + 1}</span>${s.dataset.title}</button>`).join('');
  };

  Phone.gallery = (on) => {
    const phone = $('#phone'), gal = $('#gallery'), stage = $('#stage');
    if (!gal) return;
    stage.classList.toggle('hide', on);
    gal.classList.toggle('hide', !on);
    if (on && !gal.dataset.built) {
      gal.dataset.built = '1';
      $$('.screen', phone).forEach((s, k) => {
        const wrap = document.createElement('div');
        const clone = phone.cloneNode(true);
        clone.removeAttribute('id');
        wrap.appendChild(clone);
        const cap = document.createElement('div');
        cap.className = 'gallery-cap';
        cap.textContent = `${k + 1}. ${s.dataset.title}`;
        wrap.appendChild(cap);
        gal.appendChild(wrap);
        Phone.show(clone, s.dataset.screen, { silent: true });
      });
      if (window.App) App.icons();
    }
  };

  /* ---------- Real pointer drag on .slide-btn (85% threshold + Enter key) ---------- */
  function completeSlide(slide) {
    if (slide.dataset.busy === '1') return;
    slide.dataset.busy = '1';
    const knob = $('.knob', slide);
    const maxDrag = Math.max(0, slide.clientWidth - (knob ? knob.offsetWidth : 52) - 12);
    slide.style.setProperty('--drag-x', maxDrag + 'px');
    slide.classList.remove('dragging');
    slide.classList.add('go', 'done-bounce');
    const lbl = $('.slide-label', slide);
    if (lbl) lbl.style.opacity = '0.25';
    const phone = slide.closest('.phone');
    setTimeout(() => {
      slide.classList.remove('go', 'done-bounce');
      slide.style.setProperty('--drag-x', '0px');
      if (lbl) lbl.style.opacity = '1';
      delete slide.dataset.busy;
      if (slide.dataset.next && phone) Phone.show(phone, slide.dataset.next);
    }, 380);
  }

  function setupSlideButtons(root = document) {
    $$('.slide-btn', root).forEach(slide => {
      if (slide.dataset.wired) return;
      slide.dataset.wired = '1';
      slide.setAttribute('aria-label', (slide.textContent.trim() || 'Slide to confirm') + ' (drag right or press Enter)');
      let active = false, startX = 0, currentDx = 0, maxDrag = 0;

      const knob = $('.knob', slide);
      const lbl = $('.slide-label', slide);

      slide.addEventListener('pointerdown', e => {
        if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
        if (slide.dataset.busy === '1') return;
        active = true;
        maxDrag = Math.max(1, slide.clientWidth - (knob ? knob.offsetWidth : 52) - 12);
        startX = e.clientX;
        currentDx = 0;
        slide.classList.add('dragging');
        if (slide.setPointerCapture) {
          try { slide.setPointerCapture(e.pointerId); } catch (err) {}
        }
      });

      slide.addEventListener('pointermove', e => {
        if (!active) return;
        currentDx = Math.max(0, Math.min(maxDrag, e.clientX - startX));
        slide.style.setProperty('--drag-x', currentDx + 'px');
        if (lbl) lbl.style.opacity = String(Math.max(0.25, 1 - currentDx / maxDrag * 0.75));
      });

      const endDrag = () => {
        if (!active) return;
        active = false;
        slide.classList.remove('dragging');
        if (currentDx / maxDrag >= 0.85) {
          completeSlide(slide);
        } else {
          slide.style.setProperty('--drag-x', '0px');
          if (lbl) lbl.style.opacity = '1';
        }
      };

      slide.addEventListener('pointerup', endDrag);
      slide.addEventListener('pointercancel', endDrag);
      slide.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          completeSlide(slide);
        }
      });
    });
  }
  Phone.setupSlides = setupSlideButtons;

  /* ---------- Delegated clicks & star hover ---------- */
  document.addEventListener('mouseover', e => {
    const star = e.target.closest('.star-pick button');
    if (!star) return;
    const btns = $$('button', star.parentElement);
    const n = btns.indexOf(star) + 1;
    btns.forEach((b, i) => b.classList.toggle('hov', i < n));
  });
  document.addEventListener('mouseout', e => {
    const pick = e.target.closest('.star-pick');
    if (pick && (!e.relatedTarget || !pick.contains(e.relatedTarget))) {
      $$('button', pick).forEach(b => b.classList.remove('hov'));
    }
  });

  document.addEventListener('click', e => {
    const go = e.target.closest('[data-go]');
    if (go) {
      const phone = go.hasAttribute('data-rail') ? $('#phone') : go.closest('.phone');
      if (phone) {
        if (go.hasAttribute('data-rail')) {
          Phone.gallery(false);
          $$('#viewSeg button').forEach((b, i) => b.classList.toggle('on', i === 0));
        }
        const isBack = go.dataset.dir === 'back' || !!go.closest('.scr-title');
        Phone.show(phone, go.dataset.go, isBack ? { dir: 'back' } : {});
      }
    }

    const star = e.target.closest('.star-pick button');
    if (star) {
      const btns = $$('button', star.parentElement);
      const n = btns.indexOf(star) + 1;
      btns.forEach((b, i) => {
        b.classList.toggle('on', i < n);
        b.classList.remove('hov');
      });
      const scr = star.closest('.screen');
      const why = $('[data-low]', scr);
      if (why) {
        if (why.classList.contains('low-panel')) {
          why.classList.toggle('open', n <= 2);
          why.setAttribute('aria-hidden', n > 2 ? 'true' : 'false');
        } else {
          why.classList.toggle('hide', n > 2);
        }
      }
      const lbl = $('[data-star-label]', scr);
      if (lbl) lbl.textContent = ['', 'Very poor', 'Poor', 'Okay', 'Good', 'Excellent'][n];
      const sub = $('[data-star-submit]', scr);
      if (sub) sub.disabled = false;
    }

    const chip = e.target.closest('.phone .chip');
    if (chip && !chip.closest('[data-chips]')) chip.classList.toggle(chip.dataset.toggle || 'on-red');
  });

  Phone.countdown = (el, secs, fmt, onTick, onEnd) => {
    let s = secs;
    const f = fmt || (x => `${Math.floor(x / 60)}:${String(x % 60).padStart(2, '0')}`);
    if (el && !el.hasAttribute('aria-live')) el.setAttribute('aria-live', 'polite');
    if (el) el.textContent = f(s);
    const t = setInterval(() => {
      s = Math.max(0, s - 1);
      if (el) el.textContent = f(s);
      if (onTick) onTick(s);
      if (!s) { clearInterval(t); if (onEnd) onEnd(); }
    }, 1000);
    return t;
  };

  Phone.start = first => {
    const phone = $('#phone');
    setupSlideButtons(document);
    Phone.buildRail(phone);
    const hash = location.hash.slice(1);
    Phone.show(phone, hash && $(`.screen[data-screen="${hash}"]`, phone) ? hash : first, { silent: false });
    const seg = $('#viewSeg');
    if (seg) seg.addEventListener('click', e => { const b = e.target.closest('button'); if (b) Phone.gallery(b.dataset.view === 'all'); });
  };
})();
