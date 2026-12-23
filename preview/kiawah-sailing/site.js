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
  var d = document.querySelector('.day'); if (!d) return;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var w = [].slice.call(d.querySelectorAll('.win>div')), c = [].slice.call(d.querySelectorAll('.day-cap>div'));
  var sun = d.querySelector('.sun'), sky = d.querySelector('.sky'), boat = d.querySelector('.tide'), gl = d.querySelector('.glint'), fins = [].slice.call(d.querySelectorAll('.fin'));
  /* [scroll point, sky top, sky middle, sky at the horizon, sea, deep sea, sun, sails, hull, land] */
  var K = [
    [0.8, '6fbde4', 'a9d9ee', 'dff1f5', '1f7391', '0f4a63', 'fff8df', 'ffffff', '12394c', '4b8272'],
    [1.2, '4aaee0', '8fd0ec', 'd3eef4', '1a7294', '0b4561', 'fff6cf', 'ffffff', '12394c', '3f7a68'],
    [1.8, '4aaee0', '8fd0ec', 'd3eef4', '1a7294', '0b4561', 'fff6cf', 'ffffff', '12394c', '3f7a68'],
    [2.2, '7fb9cf', 'f3dcae', 'ffcf85', '2d6b7b', '143f52', 'fff0b8', 'fff6e2', '12394c', '49705a'],
    [2.8, '7fb0c6', 'f7d49a', 'ffc070', '2f6474', '173c50', 'ffe896', 'fff1d6', '12394c', '456450'],
    [3.12, '8d5488', 'f0724f', 'ff9c4d', '70405c', '30214a', 'ffec9e', '4a2a4c', '2a1838', '4b2c48'],
    [3.6, '5f3a7c', 'dd5650', 'fb8548', '5e3558', '2a1d44', 'ffdf80', '3a2142', '221431', '3d2442'],
    [4, '2a2352', '6b3a70', 'd4705c', '35254f', '1b1838', 'ffc061', '231738', '170f28', '231738']];
  var P = [['--c1', 1], ['--c2', 2], ['--c3', 3], ['--s1', 4], ['--s2', 5], ['--sc', 6], ['--sl', 7], ['--hl', 8], ['--ld', 9]];
  var rgb = function (h) { return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); }); };
  K = K.map(function (k) { return k.map(function (v, i) { return i ? rgb(v) : v; }); });
  var cl = function (v) { return Math.max(0, Math.min(1, v)); }, sm = function (v) { v = cl(v); return v * v * (3 - 2 * v); };
  function track(a, t) { var i = 0; while (i < a.length - 2 && t > a[i + 1][0]) i++; var k = sm((t - a[i][0]) / (a[i + 1][0] - a[i][0])); return a[i][1] + (a[i + 1][1] - a[i][1]) * k; }
  var cur = -1, run = false, win = d.querySelector('.win'), stops = [].slice.call(d.querySelectorAll('.stops button')), dot = d.querySelector('.track i'), M = null;
  /* sizes are read once, then again only when the screen changes */
  function measure() {
    d.style.removeProperty('--hz'); var wide = innerWidth >= 900, H = sky.clientHeight, f = w[1];
    M = { wide: wide, W: sky.clientWidth, H: H, R: sun.offsetWidth / 2, ww: win.clientWidth, box: w.map(function (e) { return [e.offsetLeft, e.offsetWidth]; }), fw: fins.map(function (e) { return e.clientWidth; }), at: stops.map(function (e) { return wide ? e.offsetLeft + 3.5 : e.offsetLeft + e.offsetWidth / 2; }) };
    M.low = wide ? H : win.offsetTop + win.clientHeight - f.offsetHeight - 30; /* the horizon drops for the dolphins, so they have room to jump */
  }
  function draw(t) {
    if (!M) measure();
    var i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++;
    var a = K[i], b = K[i + 1], k = sm((t - a[0]) / (b[0] - a[0])), wide = M.wide, W = M.W;
    P.forEach(function (p) { d.style.setProperty(p[0], 'rgb(' + a[p[1]].map(function (v, j) { return Math.round(v + (b[p[1]][j] - v) * k); }) + ')'); });
    var H = M.H + (M.low - M.H) * (sm((t - .82) / .36) - sm((t - 1.82) / .36)); d.style.setProperty('--hz', H.toFixed(1) + 'px');
    /* one edge sweeps right to left: the new photo comes in as the old one leaves. photos and words swap around t = 1, 2, 3 */
    var q = w.map(function (e, j) { return j ? sm((t - j + .15) / .3) : 1; });
    w.forEach(function (e, j) {
      var out = j < 3 ? q[j + 1] : 0, x0 = M.box[j][0], bw = M.box[j][1], l = Math.max(0, (1 - q[j]) * M.ww - x0), r = Math.max(0, x0 + bw - (1 - out) * M.ww);
      if (!out) r = 0; if (q[j] === 1) l = 0; var see = q[j] > 0 && out < 1 && l < bw && r < bw;
      e.style.visibility = see ? 'visible' : 'hidden'; e.style.clipPath = l || r ? 'inset(0 ' + r.toFixed(1) + 'px 0 ' + l.toFixed(1) + 'px)' : 'none'; e.firstElementChild.style.transform = 'scale(' + (1.1 - .1 * q[j]).toFixed(3) + ')';
    });
    c.forEach(function (e, j) { var o = Math.min(j ? cl((t - j) / .08) : 1, j < 3 ? cl((j + 1 - t) / .08) : 1); e.style.opacity = o.toFixed(3); e.style.visibility = o ? 'visible' : 'hidden'; e.style.transform = 'translateY(' + ((t < j + .5 ? 1 : -1) * (1 - o) * 14).toFixed(1) + 'px)'; });
    /* the four stops: a small sun slides along to the one you are on */
    var n = Math.max(0, Math.min(3, Math.floor(t))), z = [0, 1, 2, 3].reduce(function (v, j) { return j ? v + (M.at[j] - M.at[j - 1]) * q[j] : v; }, M.at[0]);
    if (dot) dot.style.transform = 'translateX(' + z.toFixed(1) + 'px)'; stops.forEach(function (e, j) { if (j === n) e.setAttribute('aria-current', 'true'); else e.removeAttribute('aria-current'); });
    var R = M.R / H, sx = track(wide ? [[0, .09], [4, .33]] : [[0, .16], [4, .7]], t), sy = track([[0, .5], [1.5, wide ? .34 : .36], [2.7, .5], [3.15, 1 - R * .75], [3.9, 1 + R * 1.25]], t);
    sun.style.transform = 'translate3d(' + (sx * W).toFixed(1) + 'px,' + (sy * H).toFixed(1) + 'px,0) scale(' + (1 + .18 * sm((t - 2.5) / .8)).toFixed(3) + ')';
    gl.style.left = (sx * W).toFixed(1) + 'px'; d.style.setProperty('--gl', (.16 + .6 * sm((t - 2.6) / .7) - .6 * sm((t - 3.6) / .4)).toFixed(3)); d.style.setProperty('--st', sm((t - 3.6) / .4).toFixed(3)); d.style.setProperty('--dr', (t * -46).toFixed(1) + 'px');
    var bx = track(wide ? [[0, .385], [4, .19]] : [[0, .9], [1, .84], [1.9, .84], [4, .5]], t); boat.style.transform = 'translate3d(' + (bx * W).toFixed(1) + 'px,0,0) rotate(' + (Math.sin(t * 5) * 2).toFixed(2) + 'deg)';
    fins.forEach(function (f, j) { var q = (t - (j ? 1.3 : 1.12)) / .56, on = q > 0 && q < 1; f.style.opacity = on ? 1 : 0; if (!on) return; var fw = M.fw[j], x = (wide ? (j ? .75 : .43) : (j ? .56 : .02)) * W + q * fw * (wide ? 1.5 : 1.35), y = -Math.sin(q * Math.PI) * fw * (wide ? .92 : j ? .78 : 1.04); f.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) rotate(' + (-46 + 92 * q).toFixed(1) + 'deg)'; });
  }
  stops.forEach(function (e, j) { e.addEventListener('click', function () { var r = d.getBoundingClientRect(); scrollTo({ top: Math.round(r.top + scrollY + (r.height - innerHeight) * (j + .5) / 4), behavior: still ? 'auto' : 'smooth' }); }); });
  /* when the finger stops half way through a change, finish it, so photo, sky and words always agree */
  var rest = false, timer;
  function settle(t) { var j = Math.round(t); return rest && j > 0 && j < 4 && Math.abs(t - j) < .17 ? j + (t < j ? -.17 : .17) : t; }
  function goal() { var r = d.getBoundingClientRect(), t = settle(4 * cl(-r.top / (r.height - innerHeight))); return still ? [.5, 1.4, 2.5, 3.35][Math.min(3, Math.floor(t))] : t; }
  function loop() { var t = goal(); if (cur < 0 || still) cur = t; cur += (t - cur) * .18; if (Math.abs(t - cur) < .002) { cur = t; run = false; } else requestAnimationFrame(loop); draw(cur); }
  function kick() { if (!run) { run = true; requestAnimationFrame(loop); } }
  addEventListener('scroll', function () { rest = false; clearTimeout(timer); timer = setTimeout(function () { rest = true; kick(); }, 140); kick(); }, { passive: true }); addEventListener('resize', function () { cur = -1; M = null; kick(); }); addEventListener('load', function () { cur = -1; M = null; kick(); }); kick();
})();
/* how many are sailing */
(function () {
  var s = document.querySelector('.who'); if (!s) return; var m = 4, fl = s.querySelector('.fleet'), shirts = ['#1a6f8c', '#e2744a', '#f2b84b', '#3f8f7b', '#c9524f', '#5b6fb0'], hair = ['#5a3a26', '#d9ab62', '#2b211c', '#8a4b2b', '#3a2a20', '#b98a4e'];
  function d_land() { var l = document.querySelector('.sky .land'); return l ? l.outerHTML : ''; }
  function boat(n) {
    var g = ''; for (var i = 0; i < 6; i++) { var x = 74 + i * 22; g += '<g><path d="M' + (x - 9) + ' 216V201C' + (x - 9) + ' 191 ' + (x + 9) + ' 191 ' + (x + 9) + ' 201V216Z" fill="' + shirts[(i + n * 2) % 6] + '"/><circle cx="' + x + '" cy="184" r="8" fill="' + ['#f0c9a4', '#c98f63', '#f3d3b3', '#8d5a3b'][(i + n) % 4] + '"/><path d="M' + (x - 8.6) + ' 185C' + (x - 10) + ' 171 ' + (x + 10) + ' 171 ' + (x + 8.6) + ' 185C' + (x + 6) + ' 179 ' + (x - 5) + ' 179 ' + (x - 8.6) + ' 185Z" fill="' + hair[(i + n) % 6] + '"/></g>'; }
    return '<svg class="bt b' + n + '" viewBox="0 0 280 260"><g stroke="#0f2a3a" stroke-linecap="round"><path d="M146 8V208" stroke-width="4"/><path d="M146 10L262 204M146 10L24 206" stroke-width="1" opacity=".55"/><path d="M142 170L50 176" stroke-width="3.5"/></g><path d="M141 18V166L52 171C100 128 126 78 141 18Z" fill="#fff"/><path d="M152 34C170 92 204 150 250 196L152 180Z" fill="#f4f7f3"/><path d="M152 34C170 92 204 150 250 196L238 194C196 148 168 98 152 48Z" fill="#1a6f8c" opacity=".85"/><g class="crew">' + g + '</g><path d="M20 207C90 214 190 212 268 198C260 224 246 242 226 260H44C32 246 23 228 20 207Z" fill="#fff"/><path d="M20 207C90 214 190 212 268 198L266 205C190 219 90 221 21 214Z" fill="#0f2a3a"/><path d="M30 238C100 243 180 243 247 236L240 247C180 252 100 252 36 249Z" fill="#1a6f8c"/></svg>';
  }
  fl.innerHTML = d_land() + boat(1) + boat(2);
  var crew = [].slice.call(fl.querySelectorAll('.crew>g')), order = [2, 3, 1, 4, 0, 5], b = s.querySelectorAll('[data-d]');
  function up() {
    m = Math.max(1, Math.min(12, m)); s.querySelector('output').textContent = m; s.classList.toggle('two', m > 6); var a = m > 6 ? Math.ceil(m / 2) : m, z = m - a;
    crew.forEach(function (g, i) { var k = order.indexOf(i % 6); g.classList.toggle('in', k < (i < 6 ? a : z)); });
    var p = m > 6 ? 1060 : 530; s.querySelector('.who-t b').textContent = '$' + p.toLocaleString('en-US');
    s.querySelector('.who-t span').textContent = (m === 12 ? 'Two full boats' : m > 6 ? 'Two boats' : m === 6 ? 'One full boat' : 'One boat') + (m > 1 ? ', about $' + Math.round(p / m) + ' each' : ', all to yourself');
    s.querySelector('.who-n').textContent = m > 6 ? 'That takes two boats. We can arrange the second sailboat at the same price, for up to 12 people in all.' : 'More than six? We can arrange a second sailboat at the same price.';
    b[0].disabled = m === 1; b[1].disabled = m === 12;
  }
  [].forEach.call(b, function (e) { e.addEventListener('click', function () { m += +e.dataset.d; up(); }); }); up();
})();
/* a link to the captain in both menus */
[].forEach.call(document.querySelectorAll('.nav a[href$="#contact"], .menu nav a[href$="#contact"]'), function (a) { var n = a.cloneNode(true); n.setAttribute('href', 'index.html#captain'); n.textContent = 'Captain Jack'; a.parentNode.insertBefore(n, a); n.addEventListener('click', function () { if (document.body.classList.contains('menu-open')) document.querySelector('.menu-btn').click(); }); });
/* one call button at a time: the floating one and the header one step aside while the page's own is on screen */
(function () {
  var on = [], own = [].slice.call(document.querySelectorAll('main .btns a[href^="tel:"]')); if (!own.length || !('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { on[own.indexOf(e.target)] = e.isIntersecting; }); document.body.classList.toggle('call-near', on.some(Boolean)); }, { threshold: .35 });
  own.forEach(function (e) { io.observe(e); });
})();
/* the floating call button sits on a soft backing in the color of the section behind it, so no line of text is cut in half around it */
(function () {
  var d = document.querySelector('.dock'), day = document.querySelector('.day'), a = [].slice.call(document.querySelectorAll('.more-ways,.who,.cap-copy,.book,.contact')), q = false; if (!d || !day) return;
  var bg = a.map(function (e) { var c = getComputedStyle(e).backgroundColor; return /rgba\(0, 0, 0, 0\)|transparent/.test(c) ? getComputedStyle(document.body).backgroundColor : c; });
  function f() {
    q = false; var y1 = innerHeight - 104, y2 = innerHeight, c = '';
    a.forEach(function (e, i) { var r = e.getBoundingClientRect(); if (r.top <= y1 && r.bottom >= y2) c = bg[i]; });
    d.style.setProperty('--dk', c || 'transparent'); d.classList.toggle('bare', day.getBoundingClientRect().bottom > y1);
  }
  function k() { if (!q) { q = true; requestAnimationFrame(f); } }
  addEventListener('scroll', k, { passive: true }); addEventListener('resize', k); f();
})();
