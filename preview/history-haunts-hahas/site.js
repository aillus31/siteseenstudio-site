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
/* wording: these are tours, and the phone number is a text line */
(function () {
  var d = document, q = function (s) { return [].slice.call(d.querySelectorAll(s)); }, mail = d.querySelector('.info a[href^="mailto:"]');
  q('.back').forEach(function (a) { a.textContent = '← Back to tours'; });
  q('.inner .services .title').forEach(function (h) { h.textContent = 'More tours'; });
  q('.info div').forEach(function (r) {
    var a = r.querySelector('a[href^="tel:"]'); if (!a) return;
    r.querySelector('dt').textContent = 'Text'; a.href = a.href.replace('tel:', 'sms:'); r.querySelector('dd').replaceChildren(a);
  });
  q('.menu a[href^="tel:"],.contact .btns a[href^="tel:"]').forEach(function (a) { a.href = mail ? mail.href : '#contact'; (a.querySelector('span') || a).textContent = 'Email us'; });
  q('.dock a[href^="tel:"]').forEach(function (a) { a.remove(); });
})();
/* tour pages: the same tour rows as the home page (the plain list in the page is the fallback) */
(function () {
  var box = document.querySelector('.svc-details ul'), key = location.pathname.split('/').pop().replace('.html', ''); if (!box) return;
  var T = {"ghost-walks":[["Southern Spirit Stroll","$20|$12 child","90 min","Haunted history","Focused on Ghost Forensics™, ethical storytelling and overlooked Charleston history.",["$20 adult, $12 child","1 mile","No bars","Family-friendly","Small group or private"]],["Paranormal Perambulation","","2 hrs","Haunted history","“Sometimes, 90 minutes isn’t enough for me to walk you through all my favorite haunts.”",["1 to 1.25 miles","No bars"]]],"haunted-pub-crawls":[["Tipsy Tombstone Tour","$25","90 min","Haunted history","One haunted pub stop, plus documented history, reported hauntings and local folklore.",["1 mile","1 bar stop","Small group or private"]],["Buzzed BooHag Bimble","$28","2 hrs","Haunted pub crawl","“Picture a Southern Spirit Stroll sandwiched between two haunted bars.”",["1 mile","2 bar stops","Small group or private"]],["A Toast to the Ghost Roast","$29","2 hrs","Haunted pub crawl","A faster-paced haunted history pub crawl that keeps the stories flowing and the glasses full.",["1 mile","3 bar stops","Small group or private"]],["Drunk History & Haunt Jaunt","$30","2.25 to 2.5 hrs","Haunted pub crawl","Charleston history, ghost stories, laughter and three carefully selected bar stops.",["1 mile","3 bar stops","Small group or private"]],["Premium Poltergeist Prowl","$39","3 hrs","Haunted pub crawl","The ultimate immersive haunted pub crawl.",["4 bar stops","Private tour, $100 minimum"]]],"era-private-tours":[["Shadows, Sailors & Smugglers","$20","90 min","History-forward","Walk back in time to Charleston through the lens of 1680 to 1740.",["1 mile","No bars","A hint of legend, folklore and haunts","Private tour, $100 minimum"]],["Tides, Tankards, & Treachery","$25","90 min","History-forward","A moody pub stop as you see Charleston through a 1680 to 1740 lens.",["1 mile","1 bar stop","Private tour, $100 minimum"]],["Drunken Sailor","$28","2 hrs","History-forward","Start at one pub and end at another, just like a historic seafarer would. Era: 1680 to 1740.",["1 mile","2 bar stops","Private tour, $100 minimum"]],["Sidebars & Sidecars","$29.50","2.25 hrs","History only","A slightly shorter version of the 1870 to 1940 pub crawl.",["1 mile","3 bar stops","Private tour, $100 minimum"]],["Haint Life Grand","$30","2.5 hrs","History-forward","An 1870 to 1940 pub crawl, choosing 3 perfect bars where the stories continue.",["1 mile","3 bar stops","Private tour, $100 minimum"]],["Rabbit Hole Deep Dive","","1.5 to 3 hrs","0 to 3 bar stops","“A tour designed for guests who just want to follow my neurodivergent zoomies.”",["The price depends on the length and the bars"]]],"family-tours":[["Super Soft Ghost Tour for Goobers & Weenies","$20","90 min","Family tour","Designed for extra sensitive, younger audiences.",["1 mile","No bars","Small group"]],["Southern Spirit Stroll","$20|$12 child","90 min","Haunted history","Focused on Ghost Forensics™, ethical storytelling and overlooked Charleston history.",["$20 adult, $12 child","1 mile","No bars","Family-friendly","Small group or private"]],["Custom Field Trips","","90 min","School groups","An educational experience designed for school groups (home school counts, too).",["1 mile","No bars","By request"]]]};
  if (!T[key]) { var h1 = (document.querySelector('.svc-hero h1') || {}).textContent || ''; key = { G: 'ghost-walks', 'H': /pub/i.test(h1) ? 'haunted-pub-crawls' : 'era-private-tours', F: 'family-tours' }[h1.trim().charAt(0)]; }
  if (!T[key]) return;
  var book = 'https://fareharbor.com/embeds/book/historyhauntshaha/?full-items=yes', x = function (s) { return s.replace(/&/g, '&amp;').replace(/"/g, '&quot;'); };
  var d = document.createElement('div'); d.className = 'tours';
  d.innerHTML = T[key].map(function (t) {
    var p = t[1].split('|'), sms = 'sms:+18432846821?&amp;body=' + encodeURIComponent("Hi! I'd like to know more about this tour: " + t[0] + '.').replace(/'/g, '%27').replace(/!/g, '%21');
    return '<details class="tour" name="tours"><summary><b class="t-name">' + x(t[0]) + '</b>' + (t[1] ? '<strong class="t-price">' + p[0] + (p[1] ? '<small>' + p[1] + '</small>' : '') + '</strong>' : '<strong class="t-price t-ask">Text for price</strong>') +
      '<small class="t-meta">' + t[2] + ' · ' + t[3] + (t[5].indexOf('Private tour, $100 minimum') > -1 ? ' · Private, $100 minimum' : '') + '</small><em class="t-line">' + x(t[4]) + '</em><i class="t-plus" aria-hidden="true"></i></summary><div class="t-more"><ul class="t-facts">' + t[5].map(function (f) { return '<li>' + x(f) + '</li>'; }).join('') + '</ul><div class="btns">' +
      (t[1] ? '<a class="btn" href="' + book + '" target="_blank" rel="noopener"><span>Book a tour</span></a>' : '') + '<a class="btn' + (t[1] ? ' btn-line' : '') + '" href="' + sms + '"><span>Text about this tour</span></a></div></div></details>';
  }).join('') + '<p class="bars-note">Prices are per person. Private tours have a $100 minimum.' + (key === 'haunted-pub-crawls' || key === 'era-private-tours' ? ' Drinks are not included. Bring ID on a drinking tour.' : '') + '</p>';
  box.replaceWith(d);
})();
/* lantern: the light follows your finger. Left alone, it goes straight to the dark corner, finds someone, then wanders */
(function () {
  var l = document.querySelector('.lantern'); if (!l) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { l.classList.add('lit'); l.style.setProperty('--g', 1); return; }
  var stops = [[36, 56], [58, 66], [58, 66], [40, 52], [15, 32], [15, 32]], first = [[0, 46, 58], [350, 46, 58], [1000, 14, 33], [3400, 14, 33], [5200, 36, 56]], x = 46, y = 58, tx = x, ty = y, g = 0, last = -9999, t00 = performance.now(), vis = true;
  function mv(e) { var r = l.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width * 100; ty = (e.clientY - r.top) / r.height * 100; last = performance.now(); }
  l.addEventListener('pointermove', mv); l.addEventListener('pointerdown', mv);
  new IntersectionObserver(function (e) { var was = vis; vis = e[0].isIntersecting; if (vis && !was) requestAnimationFrame(f); }).observe(l);
  function f(t) {
    if (!vis) return;
    if (t - last > 2600) {
      var w = Math.max(0, t - t00), i = 0, k, a, b;
      if (w < 5200) { while (w >= first[i + 1][0]) i++; k = (w - first[i][0]) / (first[i + 1][0] - first[i][0]); a = first[i].slice(1); b = first[i + 1].slice(1); }
      else { k = ((w - 5200) / 2400) % stops.length; i = Math.floor(k); k -= i; a = stops[i]; b = stops[(i + 1) % stops.length]; }
      k = k * k * (3 - 2 * k); tx = a[0] + (b[0] - a[0]) * k; ty = a[1] + (b[1] - a[1]) * k;
    }
    x += (tx - x) * .07; y += (ty - y) * .07;
    var r = l.getBoundingClientRect(), fl = Math.sin(t / 90) * .5 + Math.sin(t / 47) * .3, open = Math.max(0, Math.min(1, (innerHeight * .4 - r.top) / (innerHeight * .4)));
    var near = Math.hypot((x - 13) * r.width / 100, (y - 34) * r.height / 100) < Math.min(r.width, 520) * .2 ? 1 : 0;
    g += (near - g) * .07;
    l.style.setProperty('--x', x.toFixed(2) + '%'); l.style.setProperty('--y', y.toFixed(2) + '%'); l.style.setProperty('--g', g.toFixed(3));
    l.style.setProperty('--r', (52 + fl + open * 60).toFixed(2) + '%');
    requestAnimationFrame(f);
  }
  requestAnimationFrame(f);
})();
/* glasses: pick three bars and three glasses fill, one after the other.
   The first time they come into view they pour once, up to the open one */
(function () {
  var g = document.querySelector('.bars'); if (!g) return;
  var bs = [].slice.call(g.querySelectorAll('.bars-tabs button')), now = g.querySelector('.bars-now'), list = g.querySelector('.bars-list');
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window);
  function pour(n) {
    bs.forEach(function (b, i) { var full = i > 0 && i <= n, beer = b.querySelector('.beer'); beer.style.transitionDelay = full && !b.classList.contains('full') ? (i - 1) * 150 + 'ms' : !full && b.classList.contains('full') ? (4 - i) * 110 + 'ms' : '0ms'; b.classList.toggle('full', full); });
  }
  function open() {
    var n = +g.dataset.now || 0, c = g.querySelectorAll('[data-p="' + n + '"]>li').length;
    g.classList.remove('dry'); pour(n);
    now.textContent = (n ? n + ' bar stop' + (n > 1 ? 's' : '') : 'No bars') + ' · ' + c + ' tour' + (c > 1 ? 's' : '');
    g.querySelectorAll('.tour[open]').forEach(function (t) { t.open = false; });
  }
  open();
  if (!still) {                                   /* pour once */
    pour(0); g.classList.add('dry');
    var io = new IntersectionObserver(function (e) {
      if (!e[0].isIntersecting) return; io.disconnect(); if (!g.classList.contains('dry')) return;
      g.classList.remove('dry'); pour(+g.dataset.now || 0);
    }, { threshold: .9 });
    io.observe(g.querySelector('.bars-tabs'));
  }
  g.addEventListener('pick', function () {
    open();
    /* laptop: the glasses stay beside the list, so a new pick starts its list from the top */
    if (innerWidth >= 900 && list.getBoundingClientRect().top < 90) scrollTo({ top: list.getBoundingClientRect().top + scrollY - 114, behavior: still ? 'auto' : 'smooth' });
  });
})();
/* the Hahas: the photo tilts down as you scroll, and there it is */
(function () {
  var fr = document.querySelector('.ha-frame'), big = document.querySelector('.ha-big'); if (!fr) return;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches, cur = 0, run = false;
  function want() { if (still) return 1; var r = fr.getBoundingClientRect(), h = innerHeight; return Math.max(0, Math.min(1, (h * .36 - r.top) / (h * .3))); }
  function loop() { var t = want(); t = t * t * (3 - 2 * t); cur += (t - cur) * .12; if (Math.abs(t - cur) < .001) { cur = t; run = false; } else requestAnimationFrame(loop); fr.style.setProperty('--t', cur.toFixed(4)); big.classList.toggle('pop', cur > .72); }
  function kick() { if (!run) { run = true; requestAnimationFrame(loop); } }
  addEventListener('scroll', kick, { passive: true }); addEventListener('resize', kick); kick();
})();
/* the ghost pops up at the end, from the bottom edge */
(function () {
  var c = document.querySelector('.contact'); if (!c || !('IntersectionObserver' in window)) { if (c) c.classList.add('boo'); return; }
  new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { c.classList.add('boo'); o.disconnect(); } }, { threshold: .6 }).observe(c.querySelector('.info div:last-child') || c);
})();
/* the bottom bar steps aside while the page's own booking button is in view */
(function () {
  var dock = document.querySelector('.dock-main'), n = new Set(); if (!dock || !('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) n.add(e.target); else n.delete(e.target); }); document.body.classList.toggle('own-btn', n.size > 0); }, { rootMargin: '-60px 0px 0px' });
  document.querySelectorAll('main .btn').forEach(function (b) { if (b.href === dock.href) io.observe(b); });
})();