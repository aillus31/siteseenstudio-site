/* Contractor starter: hero house build, gallery, lightbox, before/after, estimate form. No edits needed per business. */
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const S = window.SITE || {}, P = S.process || [];
  const qs = new URLSearchParams(location.search);
  const STILL = qs.has('still');                       // build.py --shot: finished house, no motion
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const END = S.night === false ? 15.7 : 19.4;           // last beat of the build (19.4 = night, lights on, garden, cat; 15.7 = finished in daylight)

  /* ---------------- hero: scrolling builds the house ---------------- */
  const hero = $('.hero'), canvas = $('#house');
  let H = null, shown = -1, target = 0, cur = 0, intro = 0, raf = 0;
  const steps = $$('.pills li'), st = $('.step-card .st'), sd = $('.step-card .sd'), bar = $('.steps .bar i');

  function heroProgress() {
    const r = hero.getBoundingClientRect(), span = hero.offsetHeight - innerHeight;
    return span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 1;
  }
  function setStep(b) {
    if (!P.length) return;
    const k = Math.min(P.length - 1, Math.floor((b / END) * P.length * 0.999));
    if (k !== shown) {
      shown = k; steps.forEach((li, i) => li.classList.toggle('on', i <= k));
      st.textContent = `${k + 1}. ${P[k].t}`; sd.textContent = P[k].d;
    }
    if (bar) bar.style.transform = `scaleX(${Math.min(1, b / END)})`;
  }
  function draw(b) {
    if (H) H.render(b);
    const n = H ? H.night(b) : 0;
    document.documentElement.style.setProperty('--n', n.toFixed(3));
    hero.classList.toggle('is-night', n > .5);
    document.documentElement.style.setProperty('--hero-ink', n > .5 ? '#f6efe2' : 'var(--ink)');
    setStep(b);
  }
  function tick() {
    raf = 0;
    const want = Math.max(target, intro);
    cur += (want - cur) * 0.14;
    if (Math.abs(want - cur) < 0.004) cur = want;
    draw(cur);
    if (cur !== want || intro < 3.6) raf = requestAnimationFrame(tick);
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };

  function fallbackPhoto() {
    hero.classList.add('no-3d');
    const f = hero.dataset.fallback; if (f) $('.hero-photo').style.backgroundImage = `url("${f}")`;
    setStep(END);
  }
  function startHouse() {
    if (!canvas || !window.HouseKit) return fallbackPhoto();
    try {
      const low = matchMedia('(max-width: 820px)').matches || (navigator.hardwareConcurrency || 8) <= 4;
      H = HouseKit.createHouse(canvas, S.house, low);
    } catch (err) { console.warn('3D off:', err); return fallbackPhoto(); }
    const size = () => { const r = canvas.getBoundingClientRect(); if (r.width && r.height) { H.resize(r.width, r.height); draw(cur); } };
    new ResizeObserver(size).observe(canvas); size();
    if (STILL || REDUCED) { hero.classList.add('static'); cur = target = END; draw(END); return; }
    addEventListener('scroll', () => { target = heroProgress() * END; kick(); }, { passive: true });
    target = heroProgress() * END;
    // a short build on load so the page is alive before the first scroll
    const t0 = performance.now();
    (function introRun() { intro = Math.min(3.6, (performance.now() - t0) / 1000 * 2.2); kick(); if (intro < 3.6) requestAnimationFrame(introRun); })();
  }
  if (hero) startHouse();

  /* ---------------- reveal on scroll ---------------- */
  const io = 'IntersectionObserver' in window && !STILL ? new IntersectionObserver(es => es.forEach(x => {
    if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); }
  }), { rootMargin: '0px 0px -8% 0px' }) : null;
  $$('.reveal').forEach(el => io ? io.observe(el) : el.classList.add('in'));

  /* ---------------- dock + header state ---------------- */
  const top = $('.top'), est = $('#estimate');
  const onScroll = () => {
    top.classList.toggle('solid', !hero || hero.getBoundingClientRect().bottom < innerHeight - 8);
    if (est) { const r = est.getBoundingClientRect(); document.body.classList.toggle('at-form', r.top < innerHeight * .6 && r.bottom > 0); }
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------------- work filter + lightbox ---------------- */
  const cards = $$('.card');
  $$('.chip').forEach(ch => ch.addEventListener('click', () => {
    $$('.chip').forEach(c => c.classList.toggle('on', c === ch));
    const f = ch.dataset.f;
    cards.forEach(c => { c.hidden = !(f === '*' || c.dataset.c === f); });
  }));
  const lb = $('.lightbox'), lbImg = $('img', lb), lbC = $('.lb-c', lb);
  let li = 0, lastFocus = null;
  const visible = () => cards.filter(c => !c.hidden);
  function openLB(card) {
    const list = visible(); li = Math.max(0, list.indexOf(card)); showLB(); lastFocus = document.activeElement;
    lb.hidden = false; document.body.classList.add('lb-open'); $('.lb-x', lb).focus();
  }
  function showLB() {
    const list = visible(), c = list[(li + list.length) % list.length], im = $('img', c), cap = $('figcaption', c);
    lbImg.src = im.src; lbImg.alt = im.alt; lbC.textContent = cap ? cap.innerText.replace(/\n+/g, ' · ') : '';
    $$('.lb-p,.lb-n', lb).forEach(b => b.hidden = list.length < 2);
  }
  const closeLB = () => { lb.hidden = true; document.body.classList.remove('lb-open'); lastFocus && lastFocus.focus(); };
  cards.forEach(c => $('.card-btn', c).addEventListener('click', () => openLB(c)));
  if (lb) {
    $('.lb-x', lb).addEventListener('click', closeLB);
    $('.lb-p', lb).addEventListener('click', e => { e.stopPropagation(); li--; showLB(); });
    $('.lb-n', lb).addEventListener('click', e => { e.stopPropagation(); li++; showLB(); });
    lb.addEventListener('click', e => { if (e.target === lb) closeLB(); });
    addEventListener('keydown', e => {
      if (lb.hidden) return;
      if (e.key === 'Escape') closeLB(); if (e.key === 'ArrowLeft') { li--; showLB(); } if (e.key === 'ArrowRight') { li++; showLB(); }
    });
    let sx = null;
    lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) { li += dx < 0 ? 1 : -1; showLB(); } sx = null; });
  }

  /* ---------------- before / after ---------------- */
  $$('.ba-frame').forEach(f => {
    const r = $('input', f), set = () => f.style.setProperty('--p', r.value + '%');
    r.addEventListener('input', set); set();
  });

  /* ---------------- "Ask →" on a service picks it in the form ---------------- */
  $$('.svc-go').forEach(a => a.addEventListener('click', () => {
    const v = a.dataset.type, radio = $$('#est-form input[name=type]').find(x => x.value === v);
    if (radio) radio.checked = true;
  }));

  /* ---------------- estimate form: opens email or texts, filled in ---------------- */
  const form = $('#est-form');
  if (form) {
    let link = '';
    form.addEventListener('submit', e => {
      e.preventDefault();
      const d = new FormData(form), name = (d.get('name') || '').trim(), phone = (d.get('phone') || '').trim();
      $$('.f.bad', form).forEach(x => x.classList.remove('bad'));
      let bad = null;
      if (!name) bad = form.elements.name; else if (phone.replace(/\D/g, '').length < 7) bad = form.elements.phone;
      if (bad) { bad.closest('.f').classList.add('bad'); bad.focus(); return; }
      const lines = [`Hi ${form.dataset.name}, I'd like a free estimate.`, d.get('type') ? `Project: ${d.get('type')}` : '',
        d.get('town') ? `Where: ${d.get('town')}` : '', d.get('details') ? `Details: ${d.get('details')}` : '', `Name: ${name}`, `Phone: ${phone}`].filter(Boolean);
      const body = encodeURIComponent(lines.join('\n'));
      link = form.dataset.send === 'email' && form.dataset.email
        ? `mailto:${form.dataset.email}?subject=${encodeURIComponent('Estimate request from ' + name)}&body=${body}`
        : `sms:${form.dataset.phone}${/iP(hone|ad|od)/.test(navigator.userAgent) ? '&' : '?'}body=${body}`;
      form.dataset.lastLink = link; $('.done', form).hidden = false;
      if (!qs.has('nolaunch')) location.href = link;   // ?nolaunch is only for automated tap tests
    });
    $('.again', form).addEventListener('click', e => { e.preventDefault(); if (link) location.href = link; });
  }
})();
