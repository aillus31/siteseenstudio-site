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
/* walk through the doorways: each room opens from the floor line and grows until it fills the screen */
(function () {
  var hd = document.querySelector('.top'), lg = document.querySelector('.dj-logo');
  function top() { if (!hd || !lg) return; hd.classList.toggle('scr', scrollY > 24); hd.classList.toggle('past', lg.getBoundingClientRect().bottom < 90); }
  addEventListener('scroll', top, { passive: true }); addEventListener('resize', top); top();
  var w = document.querySelector('.walk'); if (!w) return;
  var st = w.querySelector('.walk-stage'), cap = w.querySelector('.walk-cap'), all = [].slice.call(w.querySelectorAll('.arch')), a, c, cur = -1, run = false, busy = false, W, H, g = {}, open = all.map(function () { return 0; });
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cl = function (v) { return Math.max(0, Math.min(1, v)); }, ease = function (t) { return t * t * (3 - 2 * t); }, mix = function (x, y, t) { return x + (y - x) * t; };
  function size() {
    var vis = function (e) { return getComputedStyle(e).display !== 'none'; }, cs = getComputedStyle(cap);
    a = all.filter(vis); c = [].slice.call(cap.children).filter(vis);
    W = st.clientWidth; H = st.clientHeight - cap.offsetHeight + parseFloat(cs.borderTopWidth);
    var wide = W >= 900, r;
    g.w1 = wide ? Math.min(W * .5, 760) : Math.min(W * .8, 440); g.h1 = st.clientHeight * (wide ? .68 : .6);
    g.w0 = wide ? Math.min(W * .36, 560) : W * .56; g.h0 = Math.min(g.w0 * 1.4, H * (wide ? .74 : .62));
    /* full size: big enough that the round top clears both corners of the screen */
    g.wf = W * 1.3; r = g.wf / 2; g.hf = Math.max(H - Math.sqrt(r * r - W * W / 4), 0) + r + 4;
    w.style.setProperty('--iw', W + 'px'); w.style.setProperty('--ih', H + 'px');
  }
  function draw(p) {
    var n = a.length, f = -.45 + p * (n - 1 + .45 + .28); if (still) f = Math.round(Math.max(0, Math.min(n - 1, f)));
    var on = 0;
    a.forEach(function (el, i) {
      var k = i ? cl((f - (i - 1) - .28) / .72) : 1, ww, hh, s, im = el.firstElementChild;
      /* the doorway swings open by itself, so it is never left as a small sticker or a slit */
      var id = all.indexOf(el), to = k > 0 ? 1 : 0; if (still) open[id] = to; else { open[id] += (to - open[id]) * .13; if (Math.abs(to - open[id]) < .01) open[id] = to; else busy = true; }
      if (i && !open[id]) { el.style.visibility = 'hidden'; return; }
      if (i) { var q = ease(open[id]), e = ease(k); ww = mix(g.w0, g.wf, e) * q; hh = mix(g.h0, g.hf, e) * (.8 + .2 * q); if (k > .25) on = i; }
      else { var e0 = still ? (p > .03 ? 1 : 0) : ease(cl((f + .45) / .42)); ww = mix(g.w1, g.wf, e0); hh = mix(g.h1, g.hf, e0); }
      el.style.width = ww.toFixed(1) + 'px'; el.style.height = hh.toFixed(1) + 'px';
      s = Math.max(Math.min(1, Math.max(ww, i ? g.w0 : 0) / W), Math.min(1, hh / H)) * 1.03 * (1 + .1 * cl(f - i));
      im.style.transform = 'scale(' + s.toFixed(4) + ')';
      /* a room that is fully covered by the next one is switched off */
      el.style.visibility = f > i + 1.02 ? 'hidden' : 'visible';
    });
    w.style.setProperty('--lab', still ? (p > .03 ? 0 : 1) : cl(1 - (f + .45) * 9).toFixed(3));
    c.forEach(function (el, i) { el.classList.toggle('on', i === on); });
  }
  function loop() {
    var r = w.getBoundingClientRect(), t = cl(-r.top / (r.height - innerHeight));
    if (r.top < innerHeight * 1.6) a.forEach(function (el) { el.firstElementChild.loading = 'eager'; });
    if (cur < 0 || still) cur = t; cur += (t - cur) * .15;
    if (Math.abs(t - cur) < .0004) cur = t;
    busy = false; draw(cur);
    if (cur !== t || busy) requestAnimationFrame(loop); else run = false;
  }
  function kick() { if (!run) { run = true; requestAnimationFrame(loop); } }
  size(); addEventListener('scroll', kick, { passive: true }); addEventListener('resize', function () { size(); kick(); }); kick();
})();
/* About lives on this page: its menu link goes to the section */
document.querySelectorAll('.nav, .menu nav').forEach(function (n) {
  var s = n.querySelector('a[href$="#services"]'), a = document.createElement('a'); if (!s || !document.getElementById('about')) return;
  a.href = 'index.html#about'; a.textContent = 'About'; s.insertAdjacentElement('afterend', a);
  a.addEventListener('click', function () { if (document.body.classList.contains('menu-open')) document.querySelector('.menu-btn').click(); });
});
/* the estimate email opens with the three things to send */
document.querySelectorAll('.btn[href^="mailto:"]').forEach(function (a) {
  a.href = a.getAttribute('href').split('?')[0] + '?subject=' + encodeURIComponent('Free estimate') + '&body=' + encodeURIComponent('Project:\r\n\r\nAddress:\r\n\r\nTiming:\r\n');
});
/* the bottom bar and the header button wait while the same button is on the page */
(function () {
  var d = document.querySelector('.dock'), h = document.querySelector('.top'), b = [].slice.call(document.querySelectorAll('.hero .btns, .contact .btns')); if (!d || !b.length) return;
  function f() { var w = b.some(function (e) { var r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }); d.classList.toggle('wait', w); h.classList.toggle('cta-on', !w); }
  addEventListener('scroll', f, { passive: true }); addEventListener('resize', f); f();
})();
/* the wall repair photo is half before, half after: say so on it */
(function () { var i = document.querySelector('.row-img img[src*="arch-drywall"], .row-img img[srcset*="arch-drywall"]'); if (i) i.closest('.row-img').insertAdjacentHTML('beforeend', '<span class="ba">Before</span><span class="ba ba2">After</span>'); })();
/* the house from the logo rises beside "Let's talk about your project." */
(function () { var k = document.querySelector('.contact'), h = document.createElement('div'); if (!k) return; h.className = 'house'; h.setAttribute('aria-hidden', 'true'); k.insertBefore(h, k.firstChild);
  if (!('IntersectionObserver' in window)) { h.classList.add('up'); return; }
  new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { h.classList.add('up'); o.disconnect(); } }, { rootMargin: '0px 0px -28% 0px' }).observe(k); })();
/* the number itself, in the laptop header and in the phone menu */
(function () { var t = document.querySelector('.contact .info a[href^="tel:"]'), n = document.querySelector('.top .nav'), m = document.querySelector('.menu-actions'); if (!t) return;
  [n, m].forEach(function (e, i) { if (!e) return; var a = document.createElement('a'); a.className = i ? 'menu-tel' : 'top-tel'; a.href = t.getAttribute('href'); a.textContent = t.textContent; if (i) e.insertBefore(a, e.firstChild); else e.insertAdjacentElement('afterend', a); }); })();
/* the page behind the open menu stays where it was */
(function () { var m = document.querySelector('.menu'); if (m) m.addEventListener('touchmove', function (e) { if (m.scrollHeight <= m.clientHeight + 1) e.preventDefault(); }, { passive: false }); })();
