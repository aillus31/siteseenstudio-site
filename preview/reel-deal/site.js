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
  var s = document.querySelector('.calc'); if (!s) return;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var T = {
    'in': { p: { 2: 350, 4: 550, 6: 750 }, add: 50, max: 6, n: 'Inshore', w: 'Fish the jetties, harbor and rivers. One person is included, then $50 for each additional person.' },
    bot6: { p: 1000, sum: ['Reef fishing', '6 hours', 'up to 4'], flat: 'One price for the entire boat.', w: 'Offshore bottom fishing 3 to 20 miles out on a center console, 25 feet or larger. Ask us which months it runs.' },
    bot8: { p: 1650, sum: ['Deep sea', '8 to 9 hours', 'up to 6'], flat: 'One price for the entire boat.', w: 'Offshore bottom fishing 20 to 50 miles out on a center console, 35 feet or larger.' },
    troll: { p: 2650, sum: ['Trolling', '10 to 12 hours', 'up to 6'], flat: '35 to 40 foot center console. Sportfisher, 48 feet and up: call for the price.', w: 'Big-game trolling, one price for the entire boat. Price may vary depending on boat size. No fuel surcharge.' },
    tour: { p: { 2: 250 }, only: 2, add: 50, max: 6, n: 'Tour', w: 'Charleston harbor tour, eco tour, dolphin watching or shark tooth hunting. $250, plus $50 for each additional person, up to 6 people total.' }
  };
  var t = 'in', h = 4, n = 2, shown = 600, raf, quiet, b = s.querySelector('.tot b'), ctl = s.querySelector('.ctl'), q = function (x) { return s.querySelector(x); };
  /* phone: the bottom bar carries the total and the trip while the picker is on screen */
  var dock = document.querySelector('.dock'), dt = document.createElement('p'); dt.className = 'dock-t'; dt.innerHTML = '<b></b><span></span>'; if (dock) dock.insertBefore(dt, dock.firstChild);
  function on(sel, key, val) { [].forEach.call(s.querySelectorAll(sel), function (e) { var o = e.dataset[key] === String(val); e.classList.toggle('on', o); if (e.tagName === 'BUTTON') e.setAttribute('aria-pressed', o); }); }
  function up() {
    var x = T[t], many = !!x.add, hr = x.only || h; n = Math.max(1, Math.min(6, n)); var to = many ? x.p[hr] + x.add * (n - 1) : x.p;
    q('output').textContent = n; q('.step span').textContent = n === 1 ? 'person' : 'people'; q('[data-d="-1"]').disabled = n === 1; q('[data-d="1"]').disabled = n === 6;
    q('.step').hidden = !many; q('.hrs').hidden = !many || !!x.only; q('.flat').hidden = many; q('.flat').textContent = x.flat || '';
    var sum = x.sum || [x.n, hr + ' hours', n + (n === 1 ? ' person' : ' people')]; q('.sum').innerHTML = sum.join('<br>'); dt.lastChild.textContent = sum.join(', ').replace('hours', 'hrs'); q('.why').textContent = x.w; q('.fish').innerHTML = q('[data-f="' + t + '"] ul').innerHTML;
    on('.trip', 't', t); [].forEach.call(s.querySelectorAll('.pick'), function (e) { e.setAttribute('aria-pressed', e.dataset.t === t); }); on('[data-h]', 'h', h); on('[data-f]', 'f', t);
    var from = shown, t0 = performance.now(); cancelAnimationFrame(raf);
    (function f(now) { var k = still ? 1 : Math.max(0, Math.min(1, (now - t0) / 450)); k = 1 - Math.pow(1 - k, 3); shown = Math.round(from + (to - from) * k); b.textContent = dt.firstChild.textContent = '$' + shown.toLocaleString('en-US'); if (k < 1) raf = requestAnimationFrame(f); })(t0);
  }
  s.addEventListener('click', function (e) { var c = e.target.closest('button'); if (!c) return; if (c.dataset.h) h = +c.dataset.h; if (c.dataset.d) n += +c.dataset.d;
    if (c.dataset.t && c.dataset.t !== t) { /* the hours and people move under the trip you tapped, and that trip stays under your finger */
      t = c.dataset.t; var y = c.getBoundingClientRect().top; c.parentNode.appendChild(ctl); up(); var d = c.getBoundingClientRect().top - y, over = c.parentNode.getBoundingClientRect().bottom - d - (innerHeight - 84);
      d += Math.max(0, over); document.body.classList.add('quiet'); clearTimeout(quiet); quiet = setTimeout(function () { document.querySelector('.top').classList.add('hide'); document.body.classList.remove('quiet'); }, 300);
      if (innerWidth < 900 && Math.abs(d) > 1) scrollBy({ top: d, behavior: 'instant' });
      ctl.classList.remove('pop'); void ctl.offsetWidth; ctl.classList.add('pop'); return;
    } up(); });
  up();
  /* bar states on phone. Before the trips reach the top half: no bar. Choosing: total + Book. The page's own total or Book button in view: no bar. After: Call + Book */
  var list = q('.trips'), tot = q('.tot'), own = q('.after .btn'), wait;
  function bar() {
    wait = 0; var B = document.body.classList, H = innerHeight, small = innerWidth < 900;
    var before = list.getBoundingClientRect().top > H / 2, pick = !before && tot.getBoundingClientRect().top > H - 72, past = own.getBoundingClientRect().bottom < 0;
    B.toggle('bar-off', small && !pick && !past); if (small && pick) B.add('bar-pick'); else if (past || !small) B.remove('bar-pick');
  }
  function ask() { if (!wait) wait = requestAnimationFrame(bar); }
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); addEventListener('load', ask); s.addEventListener('click', ask); bar();
})();
/* a link to the captains in both menus */
[].forEach.call(document.querySelectorAll('.nav a[href$="#contact"], .menu nav a[href$="#contact"]'), function (a) { var n = a.cloneNode(true); n.setAttribute('href', 'index.html#captains'); n.textContent = 'Captains'; a.parentNode.insertBefore(n, a); n.addEventListener('click', function () { if (document.body.classList.contains('menu-open')) document.querySelector('.menu-btn').click(); }); });
/* the closing photo sits inside the contact section */
(function () { var f = document.querySelector('.end-pic'), c = document.querySelector('.contact'); if (f && c) c.insertBefore(f, c.firstChild); })();
/* the floating bar steps aside while the page's own Book button is on screen */
(function () {
  var on = [], own = [].slice.call(document.querySelectorAll('main .btns .btn:first-child')); if (!own.length || !('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { on[own.indexOf(e.target)] = e.isIntersecting; }); document.body.classList.toggle('book-near', on.some(Boolean)); }, { threshold: .5 });
  own.forEach(function (e) { io.observe(e); });
})();
