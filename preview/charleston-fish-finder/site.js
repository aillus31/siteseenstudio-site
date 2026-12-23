/* Site Seen Studio: shared motion + controls for the 10 styles */
(function () {
  var d = document, root = d.documentElement, body = d.body;
  var q = function (s, el) { return Array.prototype.slice.call((el || d).querySelectorAll(s)); };
  var params = new URLSearchParams(location.search);
  var shot = params.get('shot');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (shot) {
    body.classList.add('shot'); body.classList.add('loaded');
    q('.reveal,.clip,.reveal-words').forEach(function (el) { el.classList.add('in'); });
  }
  requestAnimationFrame(function () { requestAnimationFrame(function () { body.classList.add('loaded'); }); });
  window.addEventListener('pageshow', function (e) { if (e.persisted) { body.classList.remove('leaving'); body.classList.add('loaded'); } });

  /* menu */
  var mb = d.querySelector('.menu-btn'), menu = d.getElementById('menu');
  function setMenu(open) {
    body.classList.toggle('menu-open', open);
    if (mb) { mb.setAttribute('aria-expanded', open); mb.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); }
    if (menu) { if (open) menu.hidden = false; else setTimeout(function () { if (!body.classList.contains('menu-open')) menu.hidden = true; }, 600); }
  }
  if (mb) mb.addEventListener('click', function () { setMenu(!body.classList.contains('menu-open')); });
  q('.menu a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  /* header + dock */
  var top = d.querySelector('.top'), dock = d.querySelector('.dock'), hero = d.querySelector('.hero, .svc-hero, .about-page');
  var overPhoto = !!d.querySelector('.hero-over, .hero-centered, .hero-stacked, .hero-fade, .hero.cam, .hero.dark, .hero.long, .hero.hb');
  if (top && overPhoto) top.classList.add('on-photo');
  var lastY = 0, contact = d.querySelector('#contact');
  function onScroll() {
    var y = window.scrollY, h = hero ? hero.offsetHeight : 400;
    if (top) {
      top.classList.toggle('solid', y > (hero && /cam|long/.test(hero.className) ? h - 80 : 40) || !overPhoto);
      top.classList.toggle('hide', y > lastY && y > h * 0.9 && !body.classList.contains('menu-open'));
    }
    var near = contact && contact.getBoundingClientRect().top < window.innerHeight * 0.62;
    if (dock) dock.classList.toggle('show', (y > Math.min(h * 0.6, 520) && !near) || shot === 'services');
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* reveals */
  if ('IntersectionObserver' in window && !shot) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    q('.reveal,.clip,.reveal-words').forEach(function (el, i) {
      if (el.classList.contains('reveal')) {
        var sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
        el.style.transitionDelay = Math.min(sib, 4) * 70 + 'ms';
      }
      io.observe(el);
    });
  } else {
    q('.reveal,.clip,.reveal-words').forEach(function (el) { el.classList.add('in'); });
  }

  /* hero zoom-out + drift on scroll, steps progress line */
  var heroImg = d.querySelector('.hero .hero-img'), steps = d.querySelector('.steps ol'), giant = d.querySelector('.giant');
  var ticking = false;
  function frame() {
    ticking = false;
    var y = window.scrollY, vh = window.innerHeight;
    if (heroImg && !reduce && y < vh * 1.4) {
      var p = Math.min(y / vh, 1);
      heroImg.style.transform = 'translate3d(0,' + (p * 12) + '%,0) scale(' + (1.12 - p * 0.08) + ')';
    }
    if (giant && !reduce && y < vh) giant.style.transform = 'translate3d(0,' + (y * 0.25) + 'px,0)';
    if (steps) {
      var r = steps.getBoundingClientRect();
      var prog = Math.max(0, Math.min(1, (vh * 0.75 - r.top) / r.height));
      steps.style.setProperty('--prog', prog.toFixed(3));
    }
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  window.addEventListener('scroll', req, { passive: true });
  window.addEventListener('resize', req);
  if (heroImg && !reduce) heroImg.style.transform = 'scale(1.12)';
  frame();

  /* review rotator */
  q('.rv-quote').forEach(function (sec) {
    var qs = q('.q', sec), dots = q('.dot', sec), i = 0, t;
    if (qs.length < 2) return;
    function go(n) { qs[i].classList.remove('on'); dots[i].classList.remove('on'); i = (n + qs.length) % qs.length; qs[i].classList.add('on'); dots[i].classList.add('on'); }
    dots.forEach(function (b, n) { b.addEventListener('click', function () { clearInterval(t); go(n); }); });
    if (!reduce && !shot) t = setInterval(function () { go(i + 1); }, 6500);
  });

  /* drag-to-scroll gallery on desktop */
  q('.gal-strip .gal-track').forEach(function (tr) {
    var down = false, sx = 0, sl = 0, moved = false;
    tr.addEventListener('mousedown', function (e) { down = true; moved = false; sx = e.pageX; sl = tr.scrollLeft; tr.style.scrollSnapType = 'none'; });
    window.addEventListener('mouseup', function () { if (down) { down = false; tr.style.scrollSnapType = ''; } });
    tr.addEventListener('mousemove', function (e) { if (!down) return; e.preventDefault(); moved = true; tr.scrollLeft = sl - (e.pageX - sx); });
  });

  /* cinematic page change for links inside this site */
  if (!reduce) {
    q('a[href]').forEach(function (a) {
      var h = a.getAttribute('href');
      if (!h || /^(https?:|tel:|sms:|mailto:|#)/.test(h) || a.target === '_blank') return;
      a.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        var url = new URL(h, location.href);
        if (url.pathname === location.pathname && url.hash) return; /* same page anchor */
        e.preventDefault();
        body.classList.remove('loaded');
        body.classList.add('leaving');
        setTimeout(function () { location.href = url.href; }, 520);
      });
    });
  }

  if (shot === 'services') {
    var s = d.getElementById('services');
    if (s) { root.style.scrollBehavior = 'auto'; window.scrollTo(0, s.offsetTop - 10); onScroll(); }
  }
})();
/* v2: frame-opening hero and sunset tint, driven by scroll */
(function () {
  var fr = document.querySelector('.open-frame'), root = document.documentElement;
  var shot = new URLSearchParams(location.search).get('shot');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!fr && !document.querySelector('.style-coastline')) return;
  function f() {
    var vh = window.innerHeight;
    if (fr) {
      var r = fr.getBoundingClientRect();
      var p = reduce ? 1 : 0.35 + 0.65 * Math.max(0, Math.min(1, (vh * 0.95 - r.top) / (vh * 0.7)));
      fr.style.setProperty('--o', p.toFixed(3));
    }
    root.style.setProperty('--sun', Math.min(1, window.scrollY / vh).toFixed(3));
  }
  window.addEventListener('scroll', function () { requestAnimationFrame(f); }, { passive: true });
  window.addEventListener('resize', f); f();
})();

/* v2: shrink big headlines so no single word is wider than the screen */
(function () {
  function fit() {
    document.querySelectorAll('.display, .tile h3, .giant, .stack').forEach(function (h) {
      h.style.fontSize = '';
      var box = h.clientWidth; if (!box) return;
      var widest = 0;
      h.querySelectorAll('.w, .line>span').forEach(function (w) { widest = Math.max(widest, w.scrollWidth); });
      if (!widest) widest = h.scrollWidth;
      if (widest > box) {
        var fs = parseFloat(getComputedStyle(h).fontSize);
        h.style.fontSize = Math.floor(fs * box / widest * 0.97) + 'px';
      }
    });
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit); else window.addEventListener('load', fit);
  window.addEventListener('resize', fit);
})();

/* v3: scroll camera. <div class="cam" data-cam="x,y,zoom; x,y,zoom" data-cam-wide="..."><div class="cam-stage"><img> ... [data-at="0.1,0.4"]</div></div>
   x,y = the point of the photo to look at (0 to 1), zoom 1 = photo just covers the screen */
(function () {
  var cams = [].slice.call(document.querySelectorAll('.cam')); if (!cams.length) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function parse(s) { return s.split(';').map(function (k) { return k.split(',').map(Number); }); }
  cams.forEach(function (c) {
    var st = c.querySelector('.cam-stage'), im = c.querySelector('img'), caps = [].slice.call(c.querySelectorAll('[data-at]'));
    var narrow = parse(c.dataset.cam), wide = parse(c.dataset.camWide || c.dataset.cam), cur = -1, run = false;
    var ratio = im.getAttribute('width') / im.getAttribute('height');
    function target() { var r = c.getBoundingClientRect(), len = r.height - innerHeight; return len > 0 ? Math.max(0, Math.min(1, -r.top / len)) : 0; }
    function draw(p) {
      var k = innerWidth > innerHeight ? wide : narrow, W = st.clientWidth, H = st.clientHeight, n = k.length - 1;
      var f = p * n, i = Math.min(Math.floor(f), Math.max(n - 1, 0)), t = f - i; t = t * t * (3 - 2 * t);
      var a = k[i], b = k[Math.min(i + 1, n)], m = function (q) { return a[q] + (b[q] - a[q]) * t; };
      var bw = Math.max(W, H * ratio), bh = bw / ratio, z = m(2), w = bw * z, h = bh * z;
      var x = Math.min(0, Math.max(W - w, W / 2 - m(0) * w)), y = Math.min(0, Math.max(H - h, H / 2 - m(1) * h));
      im.style.width = bw + 'px'; im.style.height = bh + 'px';
      im.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) scale(' + z.toFixed(4) + ')';
      c.style.setProperty('--p', p.toFixed(4));
      caps.forEach(function (el) { var r = el.dataset.at.split(',').map(Number); el.classList.toggle('on', p >= r[0] && p <= r[1]); });
    }
    function loop() {
      var t = target(); if (cur < 0 || reduce) cur = t; cur += (t - cur) * 0.14;
      if (Math.abs(t - cur) < 0.0004) { cur = t; run = false; } else requestAnimationFrame(loop);
      draw(cur);
    }
    function kick() { if (!run) { run = true; requestAnimationFrame(loop); } }
    addEventListener('scroll', kick, { passive: true }); addEventListener('resize', function () { cur = -1; kick(); }); kick();
  });
})();

/* v3: pickers. [data-pick] holds buttons [data-k]; panels [data-p] with the same key show */
document.querySelectorAll('[data-pick]').forEach(function (g) {
  var bs = [].slice.call(g.querySelectorAll('[data-k]')), ps = [].slice.call(g.querySelectorAll('[data-p]'));
  function set(k) {
    bs.forEach(function (b) { var on = b.dataset.k === k; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    ps.forEach(function (p) { p.classList.toggle('on', p.dataset.p === k); });
    g.dataset.now = k; g.dispatchEvent(new CustomEvent('pick', { detail: k }));
  }
  bs.forEach(function (b) { b.addEventListener('click', function () { set(b.dataset.k); }); });
  set((g.querySelector('[data-k].on') || bs[0]).dataset.k);
});

/* this business only */
(function () {
  var g = document.querySelector('.far'); if (!g) return;
  var reel = g.querySelector('.far-reel'), figs = [].slice.call(reel.children), imgs = figs.map(function (f) { return f.querySelector('img'); });
  var stops = [].slice.call(g.querySelectorAll('.far-stops button')), panels = [].slice.call(g.querySelectorAll('.far-panels article'));
  var ctl = g.querySelector('.far-ctl'), line = g.querySelector('.far-line'), all = g.querySelector('.w-all'), done = g.querySelector('.w-done'), knob = g.querySelector('.knob'), dock = document.querySelector('.dock');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, n = figs.length - 1, now = -1, phase = 0, seen = false, W = 0, t = 0, drag = false;
  var IN = 20; /* knob keeps this far from the ends */
  function y(x) { var f = Math.max(0, x / W); return 30 + Math.pow(f, 1.6) * 13 * Math.sin(x / 21 - phase); } /* flat at the beach, swell offshore */
  function wave(to) { var d = '', x; for (x = 0; x < to; x += 5) d += (d ? 'L' : 'M') + x + ' ' + y(x).toFixed(1); return d + (d ? 'L' : 'M') + to.toFixed(1) + ' ' + y(to).toFixed(1); }
  function draw() { var x = IN + t * (W - IN * 2); all.setAttribute('d', wave(W)); done.setAttribute('d', wave(x)); knob.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y(x).toFixed(1) + 'px,0)'; }
  function use() { g.classList.add('used'); }
  function read() {
    var w = reel.clientWidth; W = line.clientWidth; t = Math.max(0, Math.min(1, reel.scrollLeft / (w * n)));
    if (!reduce) imgs.forEach(function (im, i) { im.style.setProperty('--px', (Math.max(-1, Math.min(1, t * n - i)) * w * 0.085).toFixed(1) + 'px'); });
    var i = Math.round(t * n);
    if (i !== now) { now = i; g.dataset.now = i; stops.forEach(function (b, k) { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i); }); panels.forEach(function (p, k) { p.classList.toggle('on', k === i); }); }
    draw();
  }
  function go(i, quick) { reel.scrollTo({ left: i * reel.clientWidth, behavior: reduce || quick ? 'auto' : 'smooth' }); }
  reel.addEventListener('scroll', function () { read(); if (Math.abs(t * n - 1) > 0.15) use(); }, { passive: true });
  addEventListener('resize', function () { var i = now; go(i, true); read(); });
  stops.forEach(function (b, i) { b.addEventListener('click', function () { if (!moved) { use(); go(i); } }); });
  reel.addEventListener('keydown', function (e) { var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); go(Math.max(0, Math.min(n, now + d))); } });
  /* drag anywhere along the line */
  var moved = false, sx = 0;
  function at(e) { var r = line.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left - IN) / (r.width - IN * 2))); }
  ctl.addEventListener('pointerdown', function (e) { drag = true; moved = false; sx = e.clientX; });
  addEventListener('pointermove', function (e) { if (!drag) return; if (!moved && Math.abs(e.clientX - sx) < 6) return; moved = true; reel.classList.add('grab'); ctl.classList.add('grab'); reel.scrollLeft = at(e) * reel.clientWidth * n; });
  function up(e) {
    if (!drag) return; drag = false; ctl.classList.remove('grab');
    if (moved) { var i = Math.round(t * n); go(i); setTimeout(function () { reel.classList.remove('grab'); moved = false; }, reduce ? 0 : 420); }
    else if (e.type === 'pointerup' && !e.target.closest('button') && line.contains(e.target)) go(Math.round(at(e) * n));
  }
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  function loop() { if (!seen) return; phase += 0.028; draw(); requestAnimationFrame(loop); }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { var v = es[0].isIntersecting; if (v && !seen && !reduce) { seen = true; requestAnimationFrame(loop); } else if (!v) seen = false; }).observe(line);
    if (dock) { var near = new Map(), own = new IntersectionObserver(function (es) { es.forEach(function (e) { near.set(e.target, e.isIntersecting); }); dock.classList.toggle('tuck', Array.from(near.values()).some(Boolean)); }, { rootMargin: '-35% 0px -8% 0px' }); own.observe(g); } /* this section has its own call button */
  }
  /* opens in the middle, on the most popular trip */
  function start() { if (!g.classList.contains('used')) reel.scrollLeft = reel.clientWidth; read(); }
  start(); addEventListener('load', start);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(start);
  /* tap a fish: up to its trip in the slider, already set. Back returns to the fish. */
  [].forEach.call(document.querySelectorAll('.fish a[data-go]'), function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault(); var i = +a.dataset.go, wide = innerWidth >= 900, to = wide ? g : reel;
      use(); reel.scrollLeft = i * reel.clientWidth; read();
      try { history.replaceState({ fish: scrollY }, ''); history.pushState(null, '', '#services'); } catch (x) {}
      scrollTo({ top: to.getBoundingClientRect().top + scrollY - document.querySelector('.top').offsetHeight + (wide ? 0 : 1), behavior: reduce ? 'auto' : 'smooth' });
      stops[i].focus({ preventScroll: true });
    });
  });
  addEventListener('popstate', function (e) { if (e.state && e.state.fish) setTimeout(function () { scrollTo({ top: e.state.fish, behavior: 'instant' }); }, 0); });
})();
(function () {
  var m = document.querySelector('meta[name=theme-color]'); if (m) m.content = '#0e2c38';
  /* their site: "Call, email or text and hopefully we can schedule a trip soon." */
  var call = document.querySelector('.contact .btns a[href^="tel:"]'); if (!call) return; var sms = call.getAttribute('href').replace('tel:', 'sms:');
  var a = document.createElement('a'); a.className = 'btn btn-line'; a.href = sms; a.innerHTML = '<span>Text us</span>'; call.after(a);
  var dock = document.querySelector('.dock-main'); if (dock) { var t = document.createElement('a'); t.className = 'dock-s'; t.href = sms; t.textContent = 'Text us'; dock.after(t); }
})();
