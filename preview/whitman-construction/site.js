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
/* one porch: drawn, framed, finished */
(function () {
  var s = document.querySelector('.bp'); if (!s) return;
  var cur = -1, run = false, tags = s.querySelectorAll('.bp-tag b'), e1 = s.querySelector('.e1'), e2 = s.querySelector('.e2'), box = s.querySelector('.bp-in');
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function cl(v) { return Math.max(0, Math.min(1, v)); }
  function draw() {
    var a = cl((cur - .16) / .3), b = cl((cur - .58) / .3), c = cl(cur / .13);
    if (still) { a = Math.round(a); b = Math.round(b); c = Math.round(c); }
    s.style.setProperty('--a', a.toFixed(4)); s.style.setProperty('--b', b.toFixed(4)); s.style.setProperty('--c', c.toFixed(3));
    var top = box.offsetTop - box.offsetHeight * .62, h = box.offsetHeight;
    e1.style.top = (top + (1 - a) * h - 1.5).toFixed(1) + 'px'; e2.style.top = (top + (1 - b) * h - 1.5).toFixed(1) + 'px';
    e1.classList.toggle('go', a > 0 && a < 1); e2.classList.toggle('go', b > 0 && b < 1);
    var n = b > .45 ? 2 : a > .45 ? 1 : 0; tags.forEach(function (x, i) { x.classList.toggle('on', i <= n); });
  }
  var hd = document.querySelector('.top');
  function rel() { if (hd) hd.classList.toggle('rel', s.getBoundingClientRect().bottom <= innerHeight + 2); }
  addEventListener('scroll', rel, { passive: true }); addEventListener('resize', rel); rel();
  function loop() {
    var r = s.getBoundingClientRect(), t = cl(-r.top / (r.height - innerHeight)); if (cur < 0 || still) cur = t; cur += (t - cur) * .15;
    if (Math.abs(t - cur) < .0005) { cur = t; run = false; } else requestAnimationFrame(loop);
    draw();
  }
  function k() { if (!run) { run = true; requestAnimationFrame(loop); } }
  addEventListener('scroll', k, { passive: true }); addEventListener('resize', k); k();
})();

/* services: the photo is built up over its drawing as it comes in */
(function () {
  var a = [].slice.call(document.querySelectorAll('.job-pic')); if (!a.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelector('.jobs').classList.add('js-draw');
  var cur = a.map(function () { return -1; }), run = false;
  function loop() {
    var more = false, vh = innerHeight;
    a.forEach(function (el, i) {
      var top = el.getBoundingClientRect().top, t = Math.max(0, Math.min(1, (vh * .74 - top) / (vh * .46)));
      if (cur[i] < 0) cur[i] = t;
      if (top < vh * .97) el.classList.add('go');
      cur[i] += (t - cur[i]) * .14; if (Math.abs(t - cur[i]) < .001) cur[i] = t; else more = true;
      el.style.setProperty('--p', cur[i].toFixed(4)); el.lastElementChild.classList.toggle('on', cur[i] > 0 && cur[i] < 1);
    });
    if (more) requestAnimationFrame(loop); else run = false;
  }
  function k() { if (!run) { run = true; requestAnimationFrame(loop); } }
  addEventListener('scroll', k, { passive: true }); addEventListener('resize', k); k();
})();
/* more of our work: count and arrows */
(function () {
  var r = document.querySelector('.work-row'); if (!r) return;
  var f = [].slice.call(r.children), n = document.querySelector('.wk-n'), p = document.querySelector('.wk-prev'), x = document.querySelector('.wk-next'), i = 0;
  function now() {
    var end = r.scrollLeft >= r.scrollWidth - r.clientWidth - 4, w = f[1].offsetLeft - f[0].offsetLeft;
    i = end ? f.length - 1 : Math.max(0, Math.min(f.length - 1, Math.round(r.scrollLeft / w)));
    n.textContent = (i + 1) + ' of ' + f.length; p.disabled = i === 0; x.disabled = i === f.length - 1;
  }
  function go(d) { var w = f[1].offsetLeft - f[0].offsetLeft; r.scrollTo({ left: w * (i + d), behavior: 'smooth' }); }
  p.addEventListener('click', function () { go(-1); }); x.addEventListener('click', function () { go(1); });
  r.addEventListener('scroll', now, { passive: true }); addEventListener('resize', now); now();
})();
/* the estimate email opens with the three things to send */
document.querySelectorAll('.btn[href^="mailto:"]').forEach(function (a) {
  a.href = a.getAttribute('href').split('?')[0] + '?subject=' + encodeURIComponent('Free estimate') + '&body=' + encodeURIComponent('Project:\r\n\r\nAddress:\r\n\r\nTiming:\r\n');
});
/* the bottom bar waits while the same button is on the page */
(function () {
  var d = document.querySelector('.dock'), b = [].slice.call(document.querySelectorAll('.hero .btns, .contact .btns')); if (!d || !b.length) return;
  function f() { d.classList.toggle('wait', b.some(function (e) { var r = e.getBoundingClientRect(), o = getComputedStyle(e.parentElement).opacity; return +o > .1 && r.bottom > 0 && r.top < innerHeight; })); }
  addEventListener('scroll', f, { passive: true }); addEventListener('resize', f); f();
})();
/* About sits on this page; the phone number is readable in the laptop header */
(function () {
  document.querySelectorAll('.nav,.menu nav').forEach(function (n) {
    var a = document.createElement('a'); a.href = '#about'; a.textContent = 'About'; n.insertBefore(a, n.lastElementChild);
    a.addEventListener('click', function () { if (document.body.classList.contains('menu-open')) document.querySelector('.menu-btn').click(); });
  });
  var c = document.querySelector('.top-cta'), t = document.querySelector('.info a[href^="tel:"]'); if (!c || !t) return;
  var p = document.createElement('a'); p.className = 'top-tel'; p.href = t.getAttribute('href'); p.textContent = t.textContent; c.insertBefore(p, c.firstChild);
})();
