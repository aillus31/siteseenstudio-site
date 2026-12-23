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
/* opening: the camera follows the fly line to the splash, then the ripple opens onto the school */
(function () {
  var c = document.querySelector('.cast'); if (!c) return;
  var st = c.querySelector('.cast-stage'), im = c.querySelector('.cast-photo'), cl = c.querySelector('.cast-clear'), sc = c.querySelector('.cast-school'), si = sc.querySelector('img');
  var sh = c.querySelector('.cast-shade'), cue = c.querySelector('.cast-cue'), foot = c.querySelector('.cast-foot'), end = c.querySelector('.cast-end span'), rings = [].slice.call(c.querySelectorAll('circle')), caps = [].slice.call(c.querySelectorAll('[data-at]'));
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches, cur = -1, run = false, R = 3400 / 2265;
  var BOX = [0.35999, 0.3, 0.48005], HIT = [0.6098, 0.5638];           /* where the clear crop and the splash sit in the photo */
  /* scroll, centre x, centre y, zoom */
  var narrow = [[0, .17, .5, .86], [.05, .17, .5, .86], [.25, .345, .45, 1.32], [.43, .52, .5, 1.6], [.6, .655, .59, 1.74], [.86, .655, .59, 1.82]];
  var wide = [[0, .4, .5, 1.08], [.05, .4, .5, 1.08], [.24, .42, .47, 1.35], [.43, .5, .54, 1.7], [.6, .555, .6, 2.1], [.86, .56, .6, 2.25]];
  function cl01(v) { return Math.max(0, Math.min(1, v)); }
  function ease(t) { t = cl01(t); return t * t * (3 - 2 * t); }
  function target() {
    var r = c.getBoundingClientRect(), len = r.height - st.clientHeight, p = len > 0 ? cl01(-r.top / len) : 0;
    if (still) p = p < .1 ? 0 : p < .35 ? .24 : p < .56 ? .44 : p < .82 ? .68 : 1;   /* reduced motion: five still frames */
    return p;
  }
  function draw(p) {
    var W = st.clientWidth, H = st.clientHeight, k = W > H ? wide : narrow, i = 0;
    while (i < k.length - 2 && p > k[i + 1][0]) i++;
    var a = k[i], b = k[i + 1], t = ease((p - a[0]) / (b[0] - a[0])), m = function (q) { return a[q] + (b[q] - a[q]) * t; };
    var bw = Math.max(W, H * R), bh = bw / R, z = m(3), w = bw * z, h = bh * z;
    var x = Math.min(0, Math.max(W - w, W / 2 - m(1) * w)), y = Math.min(0, Math.max(H - h, H / 2 - m(2) * h));
    im.style.width = bw + 'px'; im.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) scale(' + z.toFixed(4) + ')';
    foot.style.transform = 'translate3d(0,' + (y + h).toFixed(1) + 'px,0)';
    cl.style.width = bw * BOX[2] + 'px'; cl.style.transform = 'translate3d(' + (x + BOX[0] * w).toFixed(1) + 'px,' + (y + BOX[1] * h).toFixed(1) + 'px,0) scale(' + z.toFixed(4) + ')';
    cl.style.opacity = ease((p - .42) / .18).toFixed(3);
    var hx = x + HIT[0] * w, hy = y + HIT[1] * h, far = Math.hypot(Math.max(hx, W - hx), Math.max(hy, H - hy)) + 30;
    var o = Math.pow(cl01((p - .8) / .1), 1.7), r = o * far;
    sc.style.clipPath = 'circle(' + r.toFixed(1) + 'px at ' + hx.toFixed(1) + 'px ' + hy.toFixed(1) + 'px)';
    si.style.transform = 'scale(' + (1.16 - .16 * ease((p - .8) / .2)).toFixed(4) + ')';
    rings.forEach(function (el, n) {
      var q = r * (1 + n * .2) + n * 16 * cl01(o * 9);
      el.style.transform = 'translate(' + hx.toFixed(1) + 'px,' + hy.toFixed(1) + 'px) scale(' + Math.max(q, .01).toFixed(1) + ')';
      el.style.opacity = o <= 0 || o >= 1 ? 0 : ((.75 - n * .22) * (1 - o * .5)).toFixed(2);
    });
    if (W <= H) sh.style.opacity = (1 - .3 * ease(p / .2) + .3 * ease((p - .5) / .1)).toFixed(3);
    caps.forEach(function (el) { var g = el.dataset.at.split(',').map(Number); el.classList.toggle('on', p >= g[0] && p <= g[1]); });
  }
  function loop() {
    var t = target(); if (cur < 0 || still) cur = t; cur += (t - cur) * .14;
    if (Math.abs(t - cur) < .0004) { cur = t; run = false; } else requestAnimationFrame(loop);
    draw(cur);
  }
  function kick() { if (!run) { run = true; requestAnimationFrame(loop); } }
  /* the last line holds its place and fades as the photo leaves, so it never slides under the name at the top */
  function leave() {
    var out = Math.max(0, st.clientHeight - c.getBoundingClientRect().bottom), k = cl01(out / (st.clientHeight * .24));
    end.style.transform = out ? 'translate3d(0,' + out.toFixed(1) + 'px,0)' : ''; end.style.opacity = (1 - k).toFixed(3); end.style.visibility = k < 1 ? '' : 'hidden';
  }
  addEventListener('scroll', function () { leave(); kick(); }, { passive: true }); addEventListener('resize', function () { cur = -1; leave(); kick(); });
  cue.addEventListener('click', function () { scrollTo({ top: c.offsetTop + (c.offsetHeight - st.clientHeight) * .24, behavior: still ? 'auto' : 'smooth' }); });
  cur = target(); draw(cur); leave();
})();
/* trip picker: price for one or two anglers */
(function () {
  var g = document.querySelector('.pick'); if (!g) return;
  var out = g.querySelector('.num i'), who = 1, shown = 550, raf;
  function go() {
    g.classList.toggle('duo', who === 2);
    var base = +g.querySelector('[data-k].on').dataset.price, to = base + (who === 2 ? 50 : 0), from = shown, t0 = performance.now();
    cancelAnimationFrame(raf);
    (function f(t) { var k = Math.max(0, Math.min(1, (t - t0) / 450)); k = 1 - Math.pow(1 - k, 3); shown = Math.round(from + (to - from) * k); out.textContent = shown; if (k < 1) raf = requestAnimationFrame(f); })(t0);
  }
  g.addEventListener('pick', go);
  g.querySelectorAll('[data-who]').forEach(function (b) {
    b.addEventListener('click', function () { who = +b.dataset.who; g.querySelectorAll('[data-who]').forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); go(); });
  });
})();
/* seasons: the one we are in comes first */
(function () {
  var row = document.querySelector('.season-row'); if (!row) return;
  var m = String(new Date().getMonth() + 1), li = [].slice.call(row.children), i = li.findIndex(function (x) { return x.dataset.m.split(',').indexOf(m) > -1; });
  if (i < 0) return;
  li.slice(0, i).forEach(function (x) { row.appendChild(x); });
  var t = document.createElement('span'); t.className = 'now'; t.textContent = 'Now'; li[i].querySelector('h3').appendChild(t);
  row.scrollLeft = 0; requestAnimationFrame(function () { row.scrollLeft = 0; });
  /* phone: four season buttons above the row */
  li = [].slice.call(row.children);
  var nav = document.createElement('div'), still = matchMedia('(prefers-reduced-motion: reduce)').matches; nav.className = 'season-tabs'; nav.setAttribute('role', 'group'); nav.setAttribute('aria-label', 'Season');
  var bs = li.map(function (x) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = x.querySelector('h3').firstChild.textContent.trim(); nav.appendChild(b);
    b.addEventListener('click', function () { row.scrollTo({ left: x.offsetLeft - li[0].offsetLeft, behavior: still ? 'auto' : 'smooth' }); });
    return b;
  });
  function mark() {
    var max = row.scrollWidth - row.clientWidth, n = 0, best = 1e9;
    li.forEach(function (x, k) { var d = Math.abs(Math.min(x.offsetLeft - li[0].offsetLeft, max) - row.scrollLeft); if (d < best - 1) { best = d; n = k; } });
    bs.forEach(function (b, k) { b.classList.toggle('on', k === n); b.setAttribute('aria-pressed', k === n); });
  }
  row.addEventListener('scroll', mark, { passive: true }); mark(); row.parentNode.insertBefore(nav, row);
})();
/* the bottom bar steps aside while the page's own booking button is in view */
(function () {
  var dock = document.querySelector('.dock-main'), n = new Set(); if (!dock || !('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) n.add(e.target); else n.delete(e.target); }); document.body.classList.toggle('own-btn', n.size > 0); }, { rootMargin: '-60px 0px 0px' });
  document.querySelectorAll('main .btn').forEach(function (b) { if (b.href === dock.href && !b.closest('.cast')) io.observe(b); });
  var pick = document.querySelector('.pick-body'); if (pick) io.observe(pick);   /* the picker's words and its button read as one: nothing covers them */
})();
