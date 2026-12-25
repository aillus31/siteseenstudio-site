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
  var tr = document.querySelector('.trike'); if (!tr) return;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, tick = false;
  function ride() { tick = false; tr.style.setProperty('--r', Math.min(1.25, scrollY / innerHeight).toFixed(3)); }
  if (!calm) { addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(ride); } }, { passive: true }); ride(); }

  var K = '#20222b';
  var A = 'M30 42l9 5M55 26l8 8M80 46l10-4M46 64l9 4M70 70l9-5M22 66l6 5M95 64l6 4', bits = {
    nut: '<path d="' + A + '" stroke="' + K + '" stroke-width="10" stroke-linecap="round"/><path d="' + A + '" stroke="#e7b469" stroke-width="5.5" stroke-linecap="round"/>',
    chip: '<path d="' + A + '" stroke="' + K + '" stroke-width="5.5" stroke-linecap="round"/>',
    hon: '<path d="M18 60C34 50 46 72 62 58S92 66 104 54" stroke="#e9a92f" stroke-width="6" fill="none" stroke-linecap="round"/>',
    spr: '<path d="M30 42l9 5M70 70l9-5" stroke="#4db6e2" stroke-width="6" stroke-linecap="round"/><path d="M55 26l8 8M22 66l6 5M95 64l6 4" stroke="#fff27a" stroke-width="6" stroke-linecap="round"/><path d="M80 46l10-4M46 64l9 4" stroke="#8f5fd0" stroke-width="6" stroke-linecap="round"/>', '': '' };
  var s = document.querySelector('.scoop'), q = function (x) { return s.querySelector(x); }, all = function (x) { return [].slice.call(s.querySelectorAll(x)); };
  /* the flavor list on the page is the one list: names, colors and toppings are read from its buttons */
  var chips = all('.fc'), F = chips.map(function (b, i) { b._i = i; return [b.dataset.s || b.textContent, b.dataset.c, b.dataset.b, b.textContent]; });
  var cone = q('.cone'), out = q('output'), btn = all('[data-d]'), cards = all('.ct'), cs = q('.cup .cs'), mail = q('.mail'), to = mail.getAttribute('href'), n = 4, sc = [], seen = false, cart = null, own = {}, full = false;
  function named(t) { for (var i = 0; i < F.length; i++) if (F[i][0] === t) return i; return 0; }
  var set = ['Pistachio', 'Limoncello Sorbet', 'Unicorn', 'Triple Chocolate', 'Stracciatella', 'Passion Fruit', 'Lavender and Honey', 'Fresh Mint Cookie', 'Salted Caramel Pecan'].map(named);
  function art(f) { return '<svg viewBox="0 0 124 100" aria-hidden="true"><path d="M12 66C6 30 32 6 62 6C92 6 118 30 112 66C119 74 112 87 101 83C97 94 84 93 79 85C73 95 57 95 51 85C45 94 29 93 25 83C13 87 5 75 12 66Z" fill="' + f[1] + '" stroke="' + K + '" stroke-width="6" stroke-linejoin="round"/><path d="M27 42C31 29 41 20 53 18" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".75"/>' + bits[f[2]] + '</svg>'; }
  /* a slot with nothing in it yet: a dotted scoop */
  var GAP = '<svg viewBox="0 0 124 100" aria-hidden="true"><path d="M12 66C6 30 32 6 62 6C92 6 118 30 112 66C119 74 112 87 101 83C97 94 84 93 79 85C73 95 57 95 51 85C45 94 29 93 25 83C13 87 5 75 12 66Z" fill="#fffdf8" stroke="' + K + '" stroke-width="5.5" stroke-linecap="round" stroke-dasharray=".1 11.5"/><path d="M62 35V61M49 48H75" stroke="#d81f62" stroke-width="7" stroke-linecap="round"/></svg>';
  for (var i = 0; i < 9; i++) { var b = document.createElement('div'); b.className = 'sc'; b.style.setProperty('--i', i); b.innerHTML = '<i></i><span></span>'; cone.appendChild(b); sc.push(b); }
  function paint(b, f) { if (b._f === f) return; b._f = f; b.firstChild.innerHTML = f < 0 ? GAP : art(F[f]); b.lastChild.textContent = f < 0 ? 'Pick one' : F[f][0]; }
  function picks() { return set.slice(0, n).filter(function (f) { return own[f]; }); }
  function fits(c) { return n >= +c.dataset.min && n <= +c.dataset.max; }
  /* a cup of three in the first three flavors, for the cart that serves three */
  function cup() { cs.innerHTML = [[2, 68, -2], [0, 28, 34], [1, 108, 34]].map(function (z) { return '<g transform="translate(' + z[1] + ' ' + z[2] + ') scale(.84)">' + (set[z[0]] < 0 ? GAP : art(F[set[z[0]]])).replace(/<\/?svg[^>]*>/g, '') + '</g>'; }).join(''); }
  function letter() {
    var nm = cart ? cart.dataset.short : cards.filter(fits).map(function (c) { return c.dataset.short; }).join(' or ');
    /* only what the person picked is named; everything else is "open to ideas" */
    var p = picks(), k = p.length, left = n - k, rest = 'Open to ideas for ' + (left === 1 ? 'the other one' : k ? 'the other ' + left : 'all ' + n);
    var t = 'Hi! We would like pricing for our event.\n\nFlavors: ' + n + '\n' + p.map(function (f) { return '- ' + F[f][3] + '\n'; }).join('') + (left ? rest + '\n' : '') + '\nCart: ' + nm + '\nEvent date: \nVenue: \nNumber of guests: \n\nThank you!';
    mail.href = to + '?subject=' + encodeURIComponent('Pricing request: gelato for our event') + '&body=' + encodeURIComponent(t.replace(/\n/g, '\r\n'));
    mail.firstChild.textContent = k ? 'Email us these flavors' : 'Email us for pricing';
    q('.go-n').textContent = 'Step 1, your pricing request. The email ' + (k ? 'has your cart and your ' + (k === 1 ? 'pick' : k + ' picks') + ' filled in' + (left ? ', open to ideas for the rest.' : '.') : 'says you are open to ideas on flavors.');
    q('.tally').innerHTML = full ? '<b>9 is the most.</b> Tap a pick to take it off.' : !k ? 'These are ideas. Pick your own below.' : left ? '<b>You picked ' + k + ' of ' + n + '.</b> Open to ideas for the rest.' : '<b>You picked all ' + n + '.</b>';
    full = false; q('.swap').hidden = !left;
  }
  function up() {
    n = Math.max(3, Math.min(9, n)); out.innerHTML = '<b>' + n + '</b> flavors';
    var f = .465 - .0217 * n, H = cone.clientHeight, u = Math.min(H / (1.66 + f * (n - 1)), cone.clientWidth * .43);
    cone.style.setProperty('--u', u.toFixed(1) + 'px'); cone.style.setProperty('--f', f.toFixed(3));
    var room = cone.clientWidth - u - (innerWidth < 900 ? 34 : 64);
    cone.style.setProperty('--fs', ''); var fs = 99, base = 0;
    sc.forEach(function (b, i) { paint(b, set[i]); b.classList.toggle('on', seen && i < n); b.classList.toggle('mine', !!own[set[i]]); b.classList.toggle('gap', set[i] < 0); if (i >= n) return; var t = b.lastChild; base = base || parseFloat(getComputedStyle(t).fontSize); fs = Math.min(fs, base * room / t.offsetWidth); });
    cone.style.setProperty('--fs', Math.max(13, Math.min(base, Math.floor(fs * 2) / 2)) + 'px'); /* one size for every name */
    btn[0].disabled = n === 3; btn[1].disabled = n === 9;
    if (cart && !fits(cart)) cart = null;
    var ok = cards.filter(fits); if (ok.length === 1) cart = ok[0];
    cards.forEach(function (c) { var y = fits(c), me = c === cart; c.classList.toggle('no', !y); c.classList.toggle('me', me); c.querySelector('.tag').textContent = me ? 'Your cart' : y ? 'Fits ' + n + ' flavors' : 'Switch to ' + Math.max(+c.dataset.min, Math.min(+c.dataset.max, n)) + ' flavors'; c.querySelector('.cp').setAttribute('aria-pressed', me); });
    q('.fit-h').innerHTML = 'Your cart: ' + (cart ? [cart] : ok).map(function (c) { return '<b>' + c.dataset.short + '</b>'; }).join(' or ');
    chips.forEach(function (b) { b.setAttribute('aria-pressed', picks().indexOf(b._i) > -1); });
    cup(); letter();
  }
  function hop(b) { b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); }
  function spare() { var p = F.map(function (f, i) { return i; }).filter(function (i) { return set.indexOf(i) < 0; }); return p[Math.floor(Math.random() * p.length)]; }
  /* fewer flavors: empty slots go first, then ideas, and the person's own picks last */
  function size(k) {
    while (n > k) { var at = n - 1, i; for (i = n - 1; i >= 0; i--) if (set[i] < 0) break; if (i < 0) for (i = n - 1; i >= 0; i--) if (!own[set[i]]) break; if (i >= 0) at = i; var f = set.splice(at, 1)[0]; n--; set.splice(n, 0, f); if (f < 0) set[n] = spare(); }
    n = Math.min(9, k);
  }
  btn.forEach(function (b) { b.addEventListener('click', function () { seen = true; size(Math.max(3, n + +b.dataset.d)); up(); }); });
  cards.forEach(function (c) { c.querySelector('.cp').addEventListener('click', function () { seen = true; size(Math.max(+c.dataset.min, Math.min(+c.dataset.max, n))); cart = c; up(); }); });
  chips.forEach(function (b) { b.addEventListener('click', function () {
    var f = b._i, at = set.indexOf(f), top = -1, i; seen = true;
    if (at > -1 && at < n) { top = at; if (own[f]) { delete own[f]; set[at] = -1; } else own[f] = 1; } /* take a pick off, or keep one of the ideas */
    else { /* first an empty slot, then an idea, then a taller cone */
      for (i = 0; i < n && top < 0; i++) if (set[i] < 0) top = i;
      for (i = n - 1; i >= 0 && top < 0; i--) if (!own[set[i]]) top = i;
      if (top < 0 && n < 9) top = n++;
      if (top < 0) { full = true; up(); return; }
      if (at > -1) set[at] = spare(); set[top] = f; own[f] = 1; }
    up(); hop(sc[top]); }); });
  /* Gelato, Sorbet, Vegan */
  var tabs = all('.ftabs button'), pans = all('.fcs'), box = q('.fl-sc');
  function more() { q('.fl-in').classList.toggle('end', box.scrollTop + box.clientHeight >= box.scrollHeight - 6); }
  tabs.forEach(function (t, k) { t.addEventListener('click', function () { tabs.forEach(function (x, i) { x.setAttribute('aria-pressed', i === k); pans[i].hidden = i !== k; }); box.scrollTop = 0; more(); }); });
  box.addEventListener('scroll', more, { passive: true }); addEventListener('resize', more);
  function list() { q('.fl').open = true; }
  sc.forEach(function (b) { b.addEventListener('click', function () { if (b.classList.contains('gap')) list(); }); });
  var fl = q('.fl'); fl.addEventListener('toggle', function () { more(); if (!fl.open || innerWidth >= 900) return; var y = cone.getBoundingClientRect().top + scrollY - 8; scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' }); });
  q('.swap').addEventListener('click', function () {
    var pool = F.map(function (f, i) { return i; }).filter(function (i) { return set.slice(0, n).indexOf(i) < 0 && !own[i] && !/^Vegan/.test(F[i][0]); }), nw = [];
    function rgb(f) { return [1, 3, 5].map(function (k) { return parseInt(F[f][1].substr(k, 2), 16); }); }
    while (nw.length < 9 && pool.length) { var best = 0, bd = -1; for (var t = 0; t < 5; t++) { var c = Math.floor(Math.random() * pool.length), a = rgb(pool[c]), z = nw.length ? rgb(nw[nw.length - 1]) : [255, 246, 230], d = Math.abs(a[0] - z[0]) + Math.abs(a[1] - z[1]) + Math.abs(a[2] - z[2]); if (d > bd) { bd = d; best = c; } } nw.push(pool.splice(best, 1)[0]); }
    set = set.map(function (f) { return own[f] ? f : nw.shift(); }); seen = true; up(); /* their own picks stay */
    sc.forEach(function (b, i) { if (!own[set[i]]) setTimeout(function () { hop(b); }, calm ? 0 : i * 55); });
  });
  /* the stacking game borrows the scoops, and can hand its flavors back to the cone */
  window.OSG = { all: F, art: art, use: function (l) { own = {}; l.forEach(function (f) { own[f] = 1; }); var rest = set.filter(function (f) { return f >= 0 && !own[f]; }); set = l.concat(rest); while (set.length < 9) set.push(spare()); set.length = 9; n = Math.max(3, l.length); if (cart && !fits(cart)) cart = null; seen = true; up(); sc.forEach(function (x, i) { if (i < n) setTimeout(function () { hop(x); }, calm ? 0 : 500 + i * 70); }); } };
  addEventListener('resize', function () { up(); });
  up(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(up);
  if (calm || new URLSearchParams(location.search).get('shot')) { seen = true; up(); }
  else new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { o.disconnect(); seen = true; up(); } }, { threshold: .35 }).observe(cone);
})();
/* end of the page: one clear row of buttons, and the trike rolls in and parks */
(function () {
  var cb = document.querySelector('.contact .btns'); if (cb) { [].slice.call(cb.children, 2).forEach(function (x) { x.remove(); }); var c = cb.children[1]; if (c) c.firstChild.textContent = 'Call us'; cb.insertAdjacentHTML('afterend', '<p class="have">Have your price already? <a href="https://www.ohsogelato.com/book-online" target="_blank" rel="noopener">Reserve your date online</a></p>'); }
  /* no floating bar over the open flavor list, or while a pricing button is already on the screen */
  var seen = new Set(); if (window.IntersectionObserver) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { seen[e.isIntersecting ? 'add' : 'delete'](e.target); }); document.body.classList.toggle('dock-off', seen.size > 0); }, { threshold: .6 }); document.querySelectorAll('.go .btn,.fl-sc').forEach(function (x) { io.observe(x); }); }
  var ft = document.querySelector('.foot'), tr = document.querySelector('.og .trike'); if (!ft || !tr) return;
  var rd = document.createElement('div'); rd.className = 'road park'; rd.setAttribute('aria-hidden', 'true'); var t2 = tr.cloneNode(true); t2.style.cssText = ''; rd.appendChild(t2); ft.appendChild(rd);
  t2.querySelectorAll('#aw').forEach(function (x) { x.id = 'aw2'; }); t2.querySelectorAll('[clip-path]').forEach(function (x) { x.setAttribute('clip-path', 'url(#aw2)'); }); t2.querySelectorAll('img').forEach(function (x) { x.loading = 'lazy'; x.removeAttribute('fetchpriority'); });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var on = false; function go() { on = false; var end = document.documentElement.scrollHeight - innerHeight, left = Math.max(0, end - scrollY) / Math.min(innerHeight * .5, 420); t2.style.setProperty('--r', (-Math.min(1, left)).toFixed(3)); }
  addEventListener('scroll', function () { if (!on) { on = true; requestAnimationFrame(go); } }, { passive: true }); addEventListener('resize', go); go();
})();
