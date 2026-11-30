// Research index — the tutorial: five short steps (swipe, tap and double-tap, the action bar, tabs and search,
// settings), each with a small looping demonstration on a mini phone drawn from the app's own icons and tab names.
// It opens once after the first start (welcome.html leaves "ri-tour" = "due"), when the loading screen has gone and
// papers are on screen; and again from "How to use" in the ⋯ menus. Phone and web only (the desktop app opens in
// its grid view).
(function () {
  'use strict';
  const F = window.RIFeed;
  if (!F) return;
  const { t, esc } = F;
  const $ = (s, r = document) => r.querySelector(s);
  const touch = document.documentElement.classList.contains('is-mobile');
  const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch { /* storage off */ } };

  // the app's own icons, so the demonstrations show what is really on screen
  const svg = (sel, fallback = '') => $(sel)?.outerHTML || fallback;
  const icons = () => ({
    like: svg('#sw-actions [data-sw="like"] svg'), save: svg('#sw-actions [data-sw="save"] svg'),
    share: svg('#sw-actions [data-sw="share"] svg'), open: svg('#sw-actions [data-sw="open"] svg'), hide: svg('#sw-actions [data-sw="hide"] svg'),
    search: svg('#sw-search-btn svg'), more: svg('#sw-menu-btn svg'), grid: svg('#sw-grid svg'), spark: svg('#sw-smart svg'),
  });
  const tabNames = () => {
    const live = [...document.querySelectorAll('#sw-modes > button')].map((b) => b.firstChild?.textContent?.trim()).filter(Boolean);
    const names = live.length ? live : ['recommended', 'latest', 'trending', 'venues'].map((m) => t(`mode_${m}`));
    while (names.length < 4) names.push(t('mode_saved'));
    return names.slice(0, 4);
  };

  const card = (k, word) => `<div class="tp-card"><div class="tp-cv ${k}"><i></i><em>${word}</em></div><div class="tp-lines"><s></s><s></s><s></s><s></s></div></div>`;
  const top = (I, extra = '') => `<div class="tp-top"><span class="tp-ico">${I.grid}</span><div class="tp-tabs"><i class="tp-pick"></i>${tabNames().map((n) => `<span>${esc(n)}</span>`).join('')}</div><span class="tp-ico">${I.search}</span><span class="tp-ico">${I.more}</span>${extra}</div>`;
  const bar = (I) => `<div class="tp-bar"><b>${I.like}</b><b>${I.save}</b><b>${I.share}</b><b>${I.open}</b><b class="hide">${I.hide}</b></div>`;
  const finger = touch ? '<span class="tp-finger"></span>' : '';
  const heart = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.2-9.5C1.6 7.4 4 4.2 7.4 4.2c2 0 3.5 1.1 4.6 2.7 1.1-1.6 2.6-2.7 4.6-2.7 3.4 0 5.8 3.2 4.6 6.8-1.7 4.9-9.2 9.5-9.2 9.5z"/></svg>';

  const STEPS = [
    { cls: 'd-swipe', title: touch ? 'tourT1' : 'tourT1Desk', text: touch ? 'tourB1' : 'tourB1Desk',
      demo: (I) => `<div class="tp">${top(I)}<div class="tp-stage"><div class="tp-track">${card('k-ai', 'Agents')}${card('k-mat', 'MOFs')}</div></div>${bar(I)}${finger}</div>` },
    { cls: 'd-tap', title: touch ? 'tourT2' : 'tourT2Desk', text: touch ? 'tourB2' : 'tourB2Desk',
      demo: (I) => `<div class="tp">${top(I)}<div class="tp-stage"><div class="tp-track">${card('k-life', 'CRISPR')}</div><div class="tp-sheet"><s></s><s></s><s></s><s style="width:70%"></s><span class="ai">✦ AI</span></div></div>${bar(I)}<span class="tp-heart">${heart}</span>${finger}</div>` },
    { cls: 'd-bar', title: 'tourT3', text: touch ? 'tourB3' : 'tourB3Desk',
      demo: (I) => `<div class="tp">${top(I)}<div class="tp-stage"><div class="tp-track">${card('k-med', 'Trials')}</div></div>${bar(I)}</div>` },
    { cls: 'd-tabs', title: 'tourT4', text: touch ? 'tourB4' : 'tourB4Desk',
      demo: (I) => `<div class="tp">${top(I, `<div class="tp-search">${I.search}<span class="q">${esc(t('tourQuery'))}</span><span class="spark">${I.spark}</span></div>`)}<div class="tp-stage"><div class="tp-track">${card('k-ai', 'Agents')}${card('k-mat', 'MOFs')}${card('k-life', 'CRISPR')}</div></div>${bar(I)}${finger}</div>` },
    { cls: 'd-set', title: 'tourT5', text: 'tourB5',
      demo: (I) => `<div class="tp">${top(I)}<div class="tp-stage"><div class="tp-track">${card('k-mat', 'MOFs')}</div></div>${bar(I)}<div class="tp-menu"><div><span>${esc(t('packLabel'))}</span><span class="seg"><i>AI</i><i>${esc(t('tourMat'))}</i></span></div><div><span>${esc(t('aiTitle'))}</span><span>›</span></div><div><span>${esc(t('usageMenu'))}</span><span>›</span></div><div><span>${esc(t('interests'))}</span><span>›</span></div></div>${finger}</div>` },
  ];

  let el = null, step = 0;
  function open() {
    if (el) return;
    closePops();
    const I = icons();
    el = document.createElement('div');
    el.className = 'tour';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', t('tourMenu'));
    el.innerHTML = `<div class="tour-back"></div>
      <div class="tour-panel">
        <div class="tour-stage" aria-hidden="true">${STEPS.map((s, i) => `<div class="tour-demo ${s.cls}" data-i="${i}">${s.demo(I)}</div>`).join('')}</div>
        <div class="tour-text" aria-live="polite"><h3></h3><p></p></div>
        <div class="tour-foot">
          <div class="tour-dots">${STEPS.map((_, i) => `<button type="button" data-go="${i}" aria-label="${i + 1} / ${STEPS.length}"></button>`).join('')}</div>
          <button type="button" class="tour-btn" data-skip data-back-close>${esc(t('tourSkip'))}</button>
          <button type="button" class="tour-btn primary" data-next></button>
        </div>
      </div>`;
    document.body.appendChild(el);
    el.addEventListener('click', (e) => {
      if (e.target.closest('[data-skip]')) return close();
      if (e.target.closest('[data-next]')) return step < STEPS.length - 1 ? show(step + 1) : close();
      const d = e.target.closest('[data-go]');
      if (d) show(+d.dataset.go);
    });
    // a swipe on the panel goes back or on
    let x0 = null;
    el.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    el.addEventListener('touchend', (e) => {
      if (x0 == null) return;
      const dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 50) show(Math.max(0, Math.min(STEPS.length - 1, step + (dx < 0 ? 1 : -1))));
    }, { passive: true });
    document.addEventListener('keydown', onKey, true);
    show(0);
    el.querySelector('[data-next]').focus({ preventScroll: true });
  }
  function show(i) {
    step = i;
    const s = STEPS[i];
    el.querySelectorAll('.tour-demo').forEach((d) => d.classList.toggle('is-on', +d.dataset.i === i));
    el.querySelectorAll('[data-go]').forEach((d) => { if (+d.dataset.go === i) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current'); });
    const tx = el.querySelector('.tour-text');
    tx.querySelector('h3').textContent = t(s.title);
    tx.querySelector('p').textContent = t(s.text);
    tx.classList.remove('is-in'); void tx.offsetWidth; tx.classList.add('is-in');
    el.querySelector('[data-next]').textContent = t(i === STEPS.length - 1 ? 'tourDone' : 'tourNext');
    el.querySelector('[data-skip]').hidden = i === STEPS.length - 1;
  }
  function close() {
    if (!el) return;
    set('ri-tour', 'done');
    document.removeEventListener('keydown', onKey, true);
    const gone = el;
    el = null;
    gone.classList.add('is-closing');
    setTimeout(() => gone.remove(), 280);
    $('#sw-track')?.focus({ preventScroll: true });
  }
  function onKey(e) {
    if (!el) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
    else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); show(Math.max(0, Math.min(STEPS.length - 1, step + (e.key === 'ArrowRight' ? 1 : -1)))); }
    else if (/^(ArrowUp|ArrowDown|PageUp|PageDown| |[a-z])$/i.test(e.key)) e.stopPropagation(); // the feed's keys wait
  }
  // a menu that opened this closes first
  function closePops() {
    document.querySelectorAll('[data-pop]').forEach((p) => { if (!p.hidden) p.hidden = true; });
    document.querySelectorAll('[data-pop-opener][aria-expanded="true"]').forEach((b) => b.setAttribute('aria-expanded', 'false'));
  }

  // "How to use" in the ⋯ menus
  document.addEventListener('click', (e) => {
    if (!e.target.closest('[data-tour-open]')) return;
    e.preventDefault();
    open();
  });

  // after the first start (the welcome may still be up: it says "due" when it is done): once the loading screen has
  // gone and papers are on screen
  if (get('ri-tour') === 'due' || $('#ri-welcome')) {
    let started = Date.now();
    const wait = () => {
      if ($('#ri-welcome')) { started = Date.now(); return setTimeout(wait, 400); }
      if (get('ri-tour') !== 'due') return;
      const up = !$('#ri-splash') && document.querySelector('#sw-track .sw-card[data-id], #grid .card');
      if (up) return setTimeout(open, 700);
      if (Date.now() - started < 120000) setTimeout(wait, 300);
    };
    wait();
  }
  window.RITour = { open };
})();
