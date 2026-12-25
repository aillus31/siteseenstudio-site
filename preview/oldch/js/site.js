(function () {
  'use strict';
  var OC = window.OC = window.OC || {};
  OC.init = function () {
  var D = document, W = window, B = D.body, H = D.documentElement, still = OC.still, ac = new AbortController(), SIG = { signal: ac.signal }, SIGP = { signal: ac.signal, passive: true }, dead = false, obs = [], ends = [];
  OC.sig = ac.signal;
  function $(s, c) { return (c || D).querySelector(s); } function $$(s, c) { return Array.prototype.slice.call((c || D).querySelectorAll(s)); }
  H.classList.remove('no-js'); H.classList.add('js', 'boot'); if ($('.hero')) H.classList.add('has-hero');
  requestAnimationFrame(function () { requestAnimationFrame(function () { if (!dead) H.classList.remove('boot'); }); });

  /* menu + choose a tour */
  var mb = $('.menu-btn'), menu = $('.menu'), pick = $('.pick'), lastFocus = null;
  function lock(on) { B.style.overflow = on ? 'hidden' : ''; }
  function setMenu(on) { H.classList.toggle('menu-open', on); mb.setAttribute('aria-expanded', on); mb.setAttribute('aria-label', on ? 'Close menu' : 'Menu'); lock(on); if (on) menu.removeAttribute('inert'); else menu.setAttribute('inert', ''); }
  if (mb) { menu.setAttribute('inert', ''); mb.addEventListener('click', function () { setMenu(!H.classList.contains('menu-open')); }); }
  function setPick(on) { if (on) { setMenu(false); lastFocus = D.activeElement; pick.removeAttribute('inert'); } else pick.setAttribute('inert', ''); pick.classList.toggle('on', on); lock(on); if (on) setTimeout(function () { $('.x', pick).focus({ preventScroll: true }); }, 60); else if (lastFocus) lastFocus.focus({ preventScroll: true }); }
  if (pick) { pick.setAttribute('inert', ''); $$('[data-pick]').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); setPick(true); }); }); $$('.veil,.x', pick).forEach(function (b) { b.addEventListener('click', function () { setPick(false); }); }); }
  D.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (pick && pick.classList.contains('on')) setPick(false); else if (H.classList.contains('menu-open')) setMenu(false); } }, SIG);

  /* things that settle in as they are reached */
  var rise = $$('.rise');
  if ('IntersectionObserver' in W && !still) { var io = obs[obs.length] = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -10% 0px' }); rise.forEach(function (r) { io.observe(r); }); } else rise.forEach(function (r) { r.classList.add('in'); });
  var prints = $$('.pr'); if ('IntersectionObserver' in W && !still) { var io2 = obs[obs.length] = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('up'); io2.unobserve(e.target); } }); }, { rootMargin: '0px 0px -22% 0px' }); prints.forEach(function (r) { io2.observe(r); }); } else prints.forEach(function (r) { r.classList.add('up'); });
  function watch(el, cb, m) { if (!('IntersectionObserver' in W)) { cb(true); return; } var o = new IntersectionObserver(function (es) { if (!dead) cb(es[es.length - 1].isIntersecting); }, { rootMargin: m || '10% 0px' }); obs.push(o); o.observe(el); }

  /* phones can take the drawing away while the page is in the background: show the plain picture, then carry on when it is given back */
  function guard(cv, t, cb) {
    cv.addEventListener('webglcontextlost', function (e) { if (dead) return; e.preventDefault(); cb(false); });
    cv.addEventListener('webglcontextrestored', function () { if (dead) return; try { t.remake(); cb(true); } catch (x) { } });
  }

  /* opening picture */
  var hero = $('.hero'), hcv = hero && $('canvas', hero);
  if (hcv && OC.gl) {
    var src = hcv.getAttribute('data-src');
    OC.gl.load(src).then(function (img) {
      if (dead) return; var h = OC.hero(hcv, img); if (!h) { hero.classList.add('nogl'); return; } hero.classList.add('gl'); W.__hero = h; ends.push(h.end); guard(hcv, h, function (ok) { hero.classList.toggle('gl', ok); hero.classList.toggle('nogl', !ok); });
      watch(hero, function (on) { on ? h.start() : h.stop(); });
      if (W.matchMedia('(hover:hover)').matches) hero.addEventListener('pointermove', function (e) { h.point(e.clientX / W.innerWidth - .5, e.clientY / W.innerHeight - .5); });
      onScroll(function (y) { var k = Math.min(1, y / hero.offsetHeight); if (k <= 1) h.state.k = k; });
    }).catch(function () { hero.classList.add('nogl'); });
  } else if (hero) hero.classList.add('nogl');

  /* one scroll reader for everything */
  var subs = [], ticking = false; function flush() { ticking = false; var y = W.pageYOffset; subs.forEach(function (f) { f(y); }); }
  function onScroll(f) { subs.push(f); f(W.pageYOffset); }
  W.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(flush); } }, SIGP); W.addEventListener('resize', flush, SIG);

  onScroll(function (y) { H.classList.toggle('scrolled', y > 24); });
  var lan = OC.lantern && OC.lantern(); if (lan) ends.push(lan);
  /* on a phone the bar's Book button steps aside while a full-size one is on the screen */
  var seen = [], bks = $$('main .btn').filter(function (a) { return /Book Online/.test(a.textContent); });
  H.classList.toggle('near-book', bks.some(function (a) { var r = a.getBoundingClientRect(); return r.height && r.top > 70 && r.bottom < W.innerHeight - 8; }));
  if ('IntersectionObserver' in W && bks.length) { var io3 = obs[obs.length] = new IntersectionObserver(function (es) { if (dead) return; es.forEach(function (e) { var i = seen.indexOf(e.target); if (e.isIntersecting && i < 0) seen.push(e.target); if (!e.isIntersecting && i > -1) seen.splice(i, 1); }); H.classList.toggle('near-book', seen.length > 0); }, { rootMargin: '-70px 0px -8px 0px', threshold: .6 }); bks.forEach(function (a) { io3.observe(a); }); }
  if (hero) { H.classList.add('has-hero'); onScroll(function (y) { H.classList.toggle('past', y > hero.offsetHeight - 90); }); }

  /* the darkroom */
  var dark = $('.dark');
  if (dark && OC.tray && !still) {
    var cv = $('canvas', dark), items = $$('.enc>li', dark), srcs = items.filter(function (l) { return l.dataset.src; }).map(function (l) { return l.dataset.src; }), ticks = $$('.tick i', dark);
    dark.classList.add('live');
    var tray = OC.tray(cv, srcs);
    if (!tray) dark.classList.remove('live');
    else {
      W.__tray = tray; ends.push(tray.end); var stage = $('.stage', dark), N = srcs.length, unit = 0, cur = -2;
      var measure = function () { var vh = stage.offsetHeight; unit = vh * (!OC.wide() ? .74 : vh < 560 ? 1.05 : .8); dark.style.height = Math.round(unit * (N + .95) + vh) + 'px'; }; measure(); W.addEventListener('resize', function () { var w = W.innerWidth; if (w !== measure.w) { measure.w = w; measure(); } }, SIG); measure.w = W.innerWidth;
      var gone = false, wt = 0; watch(dark, function (on) { on && !gone ? tray.start() : tray.stop(); }, '0px');
      guard(cv, tray, function (ok) { clearTimeout(wt); if (!ok) wt = setTimeout(function () { if (dead) return; gone = true; tray.stop(); dark.classList.remove('live'); dark.style.height = ''; }, 3500); });
      onScroll(function () {
        var r = dark.getBoundingClientRect(), s = (-r.top + stage.offsetHeight * .42) / unit, i = Math.floor(s); if (r.top > stage.offsetHeight * .42) i = -1; i = Math.max(-1, Math.min(N, i));
        // sheet 1 slides in while the tray is still arriving; the rest follow one per step
        tray.set(i, Math.max(0, Math.min(1, s - i)));
        if (i !== cur) { cur = i; items.forEach(function (l, k) { l.classList.toggle('on', k === Math.max(0, i)); }); ticks.forEach(function (t, k) { t.classList.toggle('on', k <= i); }); }
      });
      var lastT = 0, poke = function (e, s) { var b = cv.getBoundingClientRect(); tray.touch(e.clientX - b.left, e.clientY - b.top, s); };
      cv.addEventListener('pointerdown', function (e) { poke(e, .8); });
      cv.addEventListener('pointermove', function (e) { var n = performance.now(); if (n - lastT > 130) { lastT = n; poke(e, .22); } });
    }
  }

  /* prints on the drying line: they swing when you pull the line along */
  $$('.dryline').forEach(function (line) {
    var run = $('.run', line), hung = $$('.hung', line), svg = $('svg', line), path = $('path', svg), path2 = path && path.nextElementSibling, st = [], on = false, last = 0, ps = 0, py = W.pageYOffset, pv = 0;
    function rope() {
      var w = run.scrollWidth, y0 = W.innerWidth < 860 ? 41 : 52, d = 'M0 ' + (y0 - 9); svg.setAttribute('width', w); svg.setAttribute('height', 120);
      hung.forEach(function (h, i) { var x = h.offsetLeft + h.offsetWidth / 2, px = i ? hung[i - 1].offsetLeft + hung[i - 1].offsetWidth / 2 : 0; d += ' Q' + ((x + px) / 2) + ' ' + (y0 + (i ? 7 : 2)) + ' ' + x + ' ' + (y0 + (i % 2 ? 1.5 : 0)); }); d += ' Q' + (w - 20) + ' ' + (y0 + 4) + ' ' + w + ' ' + (y0 - 8); path.setAttribute('d', d); if (path2) path2.setAttribute('d', d);
    }
    hung.forEach(function (h, i) { st.push({ a: ((i * 37) % 7 - 3) * .35, v: 0, k: 15 + (i * 13) % 6, r: ((i * 29) % 9 - 4) * .22 }); });
    rope(); W.addEventListener('resize', rope, SIG); W.addEventListener('load', rope, SIG);
    if (still) return;
    function loop(now) {
      if (!on || dead) return; var dt = Math.min(.034, (now - last) / 1000 || .016); last = now; var s = line.scrollLeft, y = W.pageYOffset, v = (s - ps) / dt, vy = (y - py) / dt; ps = s; py = y; var acc = (v - pv); pv = v;
      st.forEach(function (o, i) { var f = -acc * .055 + v * .0045 * Math.sin(now * .011 + i) + vy * .0016 * (i % 2 ? 1 : -1) + Math.sin(now * .00085 + i * 1.7) * .55; o.v += (-o.k * (o.a - o.r) - 1.7 * o.v) * dt + f * dt * 9; o.a += o.v * dt; if (o.a > 13) { o.a = 13; o.v *= -.3; } if (o.a < -13) { o.a = -13; o.v *= -.3; } hung[i].style.transform = 'rotate(' + o.a.toFixed(3) + 'deg)'; });
      requestAnimationFrame(loop);
    }
    watch(line, function (v) { if (v && !on) { on = true; last = performance.now(); ps = line.scrollLeft; py = W.pageYOffset; requestAnimationFrame(loop); } else if (!v) on = false; });
    // pull with a mouse too
    var down = null, moved = 0, vel = 0, lx = 0, lt = 0;
    line.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; down = e.clientX + line.scrollLeft; moved = 0; vel = 0; lx = e.clientX; lt = e.timeStamp; });
    W.addEventListener('pointermove', function (e) { if (down === null) return; var n = down - e.clientX; moved = Math.max(moved, Math.abs(n - line.scrollLeft), moved); if (Math.abs(n - line.scrollLeft) > 3) line.classList.add('grab'); line.scrollLeft = n; vel = (lx - e.clientX) / Math.max(1, e.timeStamp - lt); lx = e.clientX; lt = e.timeStamp; }, SIG);
    W.addEventListener('pointerup', function () { if (down === null) return; down = null; line.classList.remove('grab'); (function glide() { if (down !== null || Math.abs(vel) < .02) return; line.scrollLeft += vel * 16; vel *= .945; requestAnimationFrame(glide); })(); }, SIG);
    line.addEventListener('click', function (e) { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } moved = 0; }, true);
  });

  /* look closer at a picture */
  var view = $('.view');
  if (view) {
    var vi = $('img', view), all = $$('[data-full]'), at = 0, back = null; view.setAttribute('inert', '');
    var show = function (i) { at = (i + all.length) % all.length; var a = all[at], m = $('img', a); vi.src = a.getAttribute('data-full'); vi.alt = m.alt; };
    var open = function (on) { if (on) { back = D.activeElement; view.removeAttribute('inert'); } else view.setAttribute('inert', ''); view.classList.toggle('on', on); lock(on); if (on) setTimeout(function () { $('.x', view).focus({ preventScroll: true }); }, 60); else if (back) back.focus({ preventScroll: true }); };
    all.forEach(function (a, i) { a.addEventListener('click', function (e) { e.preventDefault(); show(i); open(true); }); });
    $('.x', view).addEventListener('click', function () { open(false); }); $('.n', view).addEventListener('click', function () { show(at + 1); }); $('.p', view).addEventListener('click', function () { show(at - 1); });
    view.addEventListener('click', function (e) { if (e.target === view) open(false); });
    D.addEventListener('keydown', function (e) { if (!view.classList.contains('on')) return; if (e.key === 'Escape') open(false); if (e.key === 'ArrowRight') show(at + 1); if (e.key === 'ArrowLeft') show(at - 1); }, SIG);
    var tx = 0; view.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true }); view.addEventListener('touchend', function (e) { var dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 48) show(at + (dx < 0 ? 1 : -1)); });
  }

  /* the film: negatives turn into pictures as they cross the light */
  var film = $('.film-in');
  if (film) {
    var frs = $$('.fr', film), beam = $('.beam', film), caps = $$('.now p', film), css = W.CSS && CSS.supports && CSS.supports('animation-timeline: view()') && CSS.supports('view-timeline-inset: 10px 10px'), top = [], fh = 0, cq = -2;
    film.classList.add(css ? 'auto' : 'hand');
    var pos = frs.map(function (f) { return $('.pos', f); }), inn = pos.map(function (p) { return p.firstElementChild; });
    var lay0 = function () { var b = film.getBoundingClientRect().top; top = frs.map(function (f) { return f.getBoundingClientRect().top - b; }); fh = frs[0].offsetHeight; }; lay0(); W.addEventListener('resize', lay0, SIG); W.addEventListener('load', lay0, SIG);
    onScroll(function () {
      var b = film.getBoundingClientRect().top, y = beam.getBoundingClientRect().top, near = -1;
      frs.forEach(function (f, i) {
        var t = b + top[i], d = Math.max(0, Math.min(fh, t + fh - y)); if (t < y - fh * .16) near = i;
        if (!css && f.__d !== d) { f.__d = d; pos[i].style.transform = 'translate3d(0,' + (-d) + 'px,0)'; inn[i].style.transform = 'translate3d(0,' + d + 'px,0)'; }
      });
      if (!OC.wide()) near = Math.max(0, near); if (near !== cq) { cq = near; caps.forEach(function (c, k) { c.classList.toggle('on', k === near); }); }
    });
  }

  var paper = $('.paper'); if (paper) onScroll(function () { var b = paper.getBoundingClientRect(), y = $('.top').offsetHeight; H.classList.toggle('solid', b.top < y + 40 && b.bottom > y * .4); });

  /* invisible ink: words come up on the page as you reach them */
  $$('[data-ink]').forEach(function (box) {
    if (still) return; var words = [], steps = [];
    for (var i = 0; i <= 16; i++) { var k = i / 16, a = .1 + .9 * Math.pow(k, .8), m = Math.max(0, (k - .45) / .55); steps.push('rgba(' + Math.round(176 - 149 * m) + ',' + Math.round(62 - 44 * m) + ',' + Math.round(20 - 8 * m) + ',' + a.toFixed(3) + ')'); }
    $$('p', box).forEach(function (p) {
      var ws = []; (function walk(n) { Array.prototype.slice.call(n.childNodes).forEach(function (c) { if (c.nodeType === 3) { var f = D.createDocumentFragment(); c.nodeValue.split(/(\s+)/).forEach(function (t) { if (!t) return; if (/^\s+$/.test(t)) f.appendChild(D.createTextNode(' ')); else { var sp = D.createElement('span'); sp.textContent = t; sp.style.color = steps[0]; sp.__s = 0; f.appendChild(sp); ws.push(sp); } }); n.replaceChild(f, c); } else walk(c); }); })(p);
      words.push({ p: p, w: ws, r: -1 });
    });
    onScroll(function () {
      var vh = W.innerHeight; words.forEach(function (o) {
        var b = o.p.getBoundingClientRect(); if (b.top > vh * 1.1 && o.r === 0) return; var q = Math.max(0, Math.min(1, (vh * .9 - b.top) / (b.height + vh * .24))); if (q === o.r) return; o.r = q;
        var n = o.w.length, sp = 14, at = q * (n + sp); o.w.forEach(function (w, i) { var s = Math.round(Math.max(0, Math.min(1, (at - i) / sp)) * 16); if (s !== w.__s) { w.__s = s; w.style.color = steps[s]; } });
      });
    });
  });

  /* the raven artwork, in layers */
  $$('.poe-art').forEach(function (art) {
    var moon = $('.moon', art), rav = $('.raven', art), ban = $('.banner', art), clo = $('.clouds', art), sky = $('.skyline', art), P = 0, T = 0, vis = false, U = 1, w = 0, h = 0, t0 = performance.now(), open = 0, last = 0;
    function lay() {
      w = art.clientWidth; h = art.clientHeight; var small = !OC.wide();
      // U = one unit of the 1800-unit artwork
      U = small ? w / 1500 : Math.max(h * 1.0, w * .60) / 1800; var artW = 1800 * U, x0 = w - artW, base = small ? h * .975 : h * .985, y0 = base - 1500 * U; if (small) y0 = Math.max(-.02 * h, base - 1500 * U);
      art.style.setProperty('--u', U + 'px'); art.__g = { x0: x0, y0: y0, small: small };
      moon.style.width = moon.style.height = 911 * U + 'px'; moon.style.left = x0 + (882.5 - 455.5) * U + 'px'; moon.style.top = y0 + (581.4 - 455.5) * U + 'px';
      rav.style.width = 1613 * U + 'px'; rav.style.left = x0 + 187 * U + 'px'; rav.style.top = y0 + 359 * U + 'px';
      ban.style.width = 1182 * U + 'px'; ban.style.left = x0 + 269 * U + 'px'; ban.style.top = y0 + 182 * U + 'px'; ban.style.transformOrigin = '100% 46%';
      var sw = Math.max(w, small ? artW : w); sky.style.width = sw + 'px'; sky.style.left = (small ? x0 : 0) + 'px'; var st = Math.min(y0 + 1110 * U, h - 427 * U); sky.style.top = (small ? st : h - sw * 550 / 1800 * .62) + 'px';
      var g = $('.ground', art); if (g) g.style.top = (small ? st + 530 * U : h) + 'px';
      paint(performance.now());
    }
    function e(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
    function paint(now) {
      var t = (now - t0) / 1000, r = still ? 1 : P, rise = e((r - .05) / .62);
      moon.style.transform = 'translate3d(0,' + ((1 - rise) * 760 * U).toFixed(2) + 'px,0)';
      rav.style.transform = 'translate3d(' + ((1 - e(r / .8)) * 90 * U).toFixed(2) + 'px,' + ((1 - e(r / .8)) * 26 * U).toFixed(2) + 'px,0)';
      clo.style.transform = 'translate3d(' + (still ? 0 : (Math.sin(t * .05) * 1.6 - (1 - r) * 2.4)).toFixed(3) + '%,0,0)';
      var o = open; ban.style.clipPath = 'inset(-6% 0 -6% ' + ((1 - e(o)) * 101).toFixed(2) + '%)'; ban.style.transform = still ? '' : 'rotate(' + (Math.sin(t * .7) * .55).toFixed(3) + 'deg) skewY(' + (Math.sin(t * .93 + 1) * .5).toFixed(3) + 'deg)';
    }
    function loop(now) { if (!vis || dead) return; var dt = Math.min(.05, (now - last) / 1000 || .016); last = now; P += (T - P) * Math.min(1, dt * 4.2); if (P > .6) open = Math.min(1, open + dt / 1.9); else open = Math.max(0, open - dt / .9); paint(now); requestAnimationFrame(loop); }
    lay(); W.addEventListener('resize', lay, SIG); W.addEventListener('load', lay, SIG);
    if (still) { open = 1; P = 1; paint(0); return; }
    var top = art.hasAttribute('data-now');
    onScroll(function () { var b = art.getBoundingClientRect(), vh = W.innerHeight; T = top ? 1 : Math.max(0, Math.min(1, (vh - b.top) / (vh * .5 + b.height * .62))); });
    watch(art, function (v) { if (v && !vis) { vis = true; last = performance.now(); requestAnimationFrame(loop); } else if (!v) vis = false; });
  });

  return function () { dead = true; ac.abort(); obs.forEach(function (o) { o.disconnect(); }); ends.forEach(function (f) { f(); }); H.classList.remove('has-hero', 'past', 'menu-open', 'solid', 'scrolled', 'near-book', 'boot'); B.style.overflow = ''; };
  };
  OC.end = OC.init();

  /* from page to page the red light comes on for a moment */
  var H = document.documentElement;
  OC.lift = function () { H.classList.remove('red-in'); H.classList.add('red-out'); setTimeout(function () { H.classList.remove('red-out'); }, 950); };
  OC.red = function (then) { if (OC.still) { then(); return; } H.classList.remove('red-out'); H.classList.add('red-in'); setTimeout(then, 280); };
  if (window.__PAGES) return;
  if (H.classList.contains('red-out')) setTimeout(function () { H.classList.remove('red-out'); }, 950);
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !/^[a-z-]+\.html$/.test(a.getAttribute('href'))) return;
    e.preventDefault();
    OC.red(function () { try { if (!OC.still) sessionStorage.setItem('oc-red', '1'); } catch (x) { } location.href = a.href; setTimeout(function () { if (H.classList.contains('red-in')) OC.lift(); }, 4000); });
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted && H.classList.contains('red-in')) OC.lift(); });
})();
