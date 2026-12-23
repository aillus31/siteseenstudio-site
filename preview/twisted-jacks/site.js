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
/* The pretzel: one rope of dough in 3D. It rolls, twists, folds, gets salted and bakes into the photo of their own pretzel. */
(function () {
  /* two more menu links, for the parts of this page only this site has */
  document.querySelectorAll('.nav,.menu nav').forEach(function (n) { var last = n.querySelector('a[href$="#contact"]'); [['Find us', '#shack'], ['Book the Shack', '#book'], ['Our story', '#story']].forEach(function (x) { var a = document.createElement('a'); a.href = x[1]; a.textContent = x[0]; a.addEventListener('click', function () { if (document.body.classList.contains('menu-open')) document.querySelector('.menu-btn').click(); }); n.insertBefore(a, last); }); });
  /* closing section: the line is about events, so booking comes first. Phone and email stay as plain rows below */
  var cb = document.querySelector('.contact .btns');
  if (cb) { var bk = document.createElement('a'); bk.className = 'btn'; bk.href = 'https://www.twisted-jacks.com/food-truck'; bk.target = '_blank'; bk.rel = 'noopener'; bk.innerHTML = '<span>Book the Shack</span>'; [].slice.call(cb.children, 1).forEach(function (x) { x.remove(); }); cb.firstChild.classList.add('btn-line'); cb.insertBefore(bk, cb.firstChild); }
  var ft = document.querySelector('.foot'); if (ft) { var jk = new Image(); jk.src = 'img/jack.webp'; jk.alt = 'Jack the golden retriever with a pretzel in his mouth'; jk.width = 520; jk.height = 545; jk.loading = 'lazy'; jk.className = 'jack'; ft.appendChild(jk); }
  /* no floating bar while the same button is already on the screen */
  var dm = document.querySelector('.dock-main'), seen = new Set();
  if (dm && window.IntersectionObserver) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { seen[e.isIntersecting ? 'add' : 'delete'](e.target); }); document.body.classList.toggle('dock-off', seen.size > 0); }, { threshold: .6 }); document.querySelectorAll('main a.btn').forEach(function (a) { if (a.href === dm.href || a.closest('#book')) io.observe(a); }); }
  function atTop() { document.body.classList.toggle('at-top', scrollY < 60); } addEventListener('scroll', atTop, { passive: true }); atTop();
  var sec = document.querySelector('.twist'); if (!sec) return;
  var cv = sec.querySelector('canvas'), photo = sec.querySelector('.tw-real'), words = sec.querySelectorAll('.tw-words li'), note = sec.querySelector('.tw-note');
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]shot=/.test(location.search), gl = null;
  try { gl = !calm && cv.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true }); } catch (e) { }
  var N = 120, BW = 1260, ZS = 74, RINGS = 264, SEG = 34;
  /* x, y, height, thickness: traced over the real pretzel in the photo */
  var FIN = [[925,744,1.1,58],[870,728,1.2,74],[785,742,.95,80],[690,765,.4,82],[612,712,.5,88],[596,630,1.35,92],[655,535,1.75,94],[722,445,1.4,94],[715,350,.5,94],[640,258,.1,96],[540,184,.15,100],[420,152,.2,103],[275,185,.15,106],[166,300,.05,108],[146,470,0,110],[200,650,0,110],[320,800,0,106],[480,888,0,102],[660,918,0,98],[840,892,0,102],[980,800,0,107],[1070,660,0,110],[1100,500,0,112],[1085,330,.05,110],[1010,198,.2,106],[890,150,.5,103],[772,188,1.1,100],[682,288,1.7,96],[618,400,1.65,94],[596,500,1.1,93],[640,585,.5,92],[706,640,1,92],[712,725,1.75,90],[640,785,1.7,80],[555,776,1.6,70],[485,746,1.5,58]];
  /* one round, floury ball of dough to start: close to the same amount of dough as the finished rope */
  var LOG = [[323,556,0,288],[479,556,0,300],[635,556,0,306],[791,556,0,300],[947,556,0,288]];
  var LONG = [[50,590,0,52],[240,566,0,61],[440,552,0,65],[635,548,0,66],[830,552,0,65],[1030,566,0,61],[1220,590,0,52]];
  var UU = [[270,-230,0,54],[205,60,0,68],[215,400,0,76],[350,720,0,80],[635,860,0,82],[920,720,0,80],[1055,400,0,76],[1065,60,0,68],[1000,-230,0,54]];
  var CROSS = [[985,-390,1,56],[860,-200,.9,74],[660,50,.7,86],[400,220,.3,94],[180,440,0,98],[240,740,0,98],[430,890,0,96],[640,925,0,94],[850,890,0,96],[1030,740,0,98],[1090,440,0,98],[870,220,-.4,94],[610,50,-.9,86],[410,-200,-1,74],[285,-390,-1,56]];
  function spl(P, t) { var n = P.length - 1, f = Math.min(t * n, n - 1e-6), i = Math.floor(f), u = f - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)], o = []; for (var k = 0; k < 4; k++) o.push(.5 * ((2 * b[k]) + (-a[k] + c[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (-a[k] + 3 * b[k] - 3 * c[k] + d[k]) * u * u * u)); return o; }
  function even(P) { var M = 1400, q = [], L = [0], i, o = [], j = 0; for (i = 0; i <= M; i++) { q.push(spl(P, i / M)); if (i) L.push(L[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); } for (i = 0; i < N; i++) { var w = L[M] * i / (N - 1); while (j < M && L[j + 1] < w) j++; o.push(q[Math.min(M, j + 1)].slice()); } o.forEach(function (p) { p[2] *= ZS; }); return o; }
  var P5 = even(FIN), P0 = even(LOG), P1 = even(LONG), P2 = even(UU), P3 = even(CROSS), iL = 0, iR = N - 1, bl = 1e9, br = 1e9;
  P5.forEach(function (p, i) { if (i < N / 2 && p[1] < bl) { bl = p[1]; iL = i; } if (i > N / 2 && p[1] < br) { br = p[1]; iR = i; } });
  function fold(th) { /* the twisted ends come up and over toward you, the tip trailing */
    var Y = [0], Z = [0], M = 80, h = 700 / M, lag = 1.75 * Math.sin(th); function ang(u) { return th - lag * Math.min(1, u / 520); }
    for (var i = 1; i <= M; i++) { var a = ang((i - .5) * h); Y.push(Y[i - 1] + Math.cos(a) * h); Z.push(Z[i - 1] + Math.sin(a) * h); }
    return P5.map(function (p, i) { if (i >= iL && i <= iR) return p; var YF = i < N / 2 ? bl : br, up = Math.max(0, p[1] - YF), f = Math.min(M - 1e-3, up / h), k = Math.floor(f), u = f - k, a = ang(up), jn = Math.min(1, up / 150), a0 = Math.PI + (a - Math.PI) * jn * jn * (3 - 2 * jn), zz = -p[2], z = Z[k] + (Z[k + 1] - Z[k]) * u + zz * Math.cos(a0), y = YF - (Y[k] + (Y[k + 1] - Y[k]) * u) + zz * Math.sin(a0) * .6, s = 1 + Math.max(0, z - 150) * .0007; return [635 + (p[0] - 635) * s, y, z, p[3] * s]; }); }
  function mix(A, B, t) { return A.map(function (a, i) { var b = B[i]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t]; }); }
  function seg(p, a, b) { var t = Math.max(0, Math.min(1, (p - a) / (b - a))); return t * t * (3 - 2 * t); }
  function pose(p) { return p < .2 ? mix(P0, P1, seg(p, .02, .19)) : p < .33 ? mix(P1, P2, seg(p, .2, .33)) : p < .43 ? mix(P2, P3, seg(p, .33, .43)) : p < .51 ? mix(P3, fold(0), seg(p, .43, .51)) : fold(Math.PI * seg(p, .5, .66)); }
  var rs = 11; function rnd() { rs = (rs * 16807) % 2147483647; return rs / 2147483647; }
  var SALT = []; for (var g = 0; g < 170; g++) { var jit = []; for (var h = 0; h < 24; h++) jit.push(.55 + rnd() * .6); SALT.push({ i: .02 + .96 * rnd(), a: (rnd() - .5) * 2.2, r: rnd() * 6.3, q: rnd() * 6.3, k: 3.6 + rnd() * 4, d: rnd(), j: jit }); }
  var prog, bT, bS, uM, uB, uK, idx, tube = new Float32Array(RINGS * (SEG + 1) * 10), salt = new Float32Array(SALT.length * 36 * 10);
  if (gl) {
    var VS = 'attribute vec3 p;attribute vec3 n;attribute vec4 t;uniform vec4 m;varying vec3 N;varying vec4 T;void main(){N=n;T=t;gl_Position=vec4(p.x*m.x+m.z,p.y*m.y+m.w,-p.z/2400.,1.);}';
    var FS = 'precision highp float;varying vec3 N;varying vec4 T;uniform float b;uniform vec3 k;float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5);}float v(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}'
      + 'void main(){vec3 n=normalize(N),L=normalize(vec3(-.42,-.66,.68)),H=normalize(L+vec3(0,0,1));float o=T.z,d=max(0.,(dot(n,L)+.3)/1.3),s=max(0.,dot(n,H));vec3 c;'
      + 'if(T.x<0.){c=mix(vec3(.72,.66,.58),vec3(1.,.99,.96),d);}else{float w=abs(fract(T.y/6.28318)*2.-1.)*3.1416;vec2 q=vec2(T.x*k.x,w*1.4*k.y*T.w);float g=v(q)*.6+v(q*3.2)*.4;float f=1.-n.z;'
      + 'vec3 a=mix(vec3(.6,.43,.26),vec3(.93,.81,.6),smoothstep(0.,.62,d));a=mix(a,vec3(.99,.94,.83),smoothstep(.6,1.,d));a*=.93+.12*g;a*=mix(vec3(1.),vec3(.91,.82,.68),o*o*o);a+=pow(s,18.)*.05;float du=max(0.,(k.z-.25)/.75);float fl=smoothstep(.42-.16*du,.8,v(q*.55+7.3)*.7+v(q*2.6)*.3)*smoothstep(.2,.75,d)*(.55+.45*v(q*15.));a=mix(a,vec3(1.,.985,.95),fl*(.25+.6*du));a=mix(a,vec3(1.,.99,.965),du*smoothstep(.6,.82,v(q*9.)*.45+v(q*21.)*.55)*.75*smoothstep(.1,.5,d));a*=.975+.05*v(q*24.);'
      + 'vec3 e=mix(vec3(.13,.035,.012),vec3(.45,.165,.06),smoothstep(.05,.7,d));e=mix(e,vec3(.7,.36,.17),smoothstep(.62,1.,d)*.7);e*=.8+.36*g;e=mix(e,vec3(.86,.62,.32)*(.35+.7*d),smoothstep(.3,.95,o)*.55);e*=mix(1.,.72,o);e+=vec3(1.,.82,.62)*(pow(s,34.)*.42+pow(s,9.)*.08);'
      + 'c=mix(a,e,b);c*=1.-.35*pow(f,3.);}gl_FragColor=vec4(c,1.);}';
    var mk = function (t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    prog = gl.createProgram(); gl.attachShader(prog, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, mk(gl.FRAGMENT_SHADER, FS)); ['p', 'n', 't'].forEach(function (a, i) { gl.bindAttribLocation(prog, i, a); }); gl.linkProgram(prog); gl.useProgram(prog); uM = gl.getUniformLocation(prog, 'm'); uB = gl.getUniformLocation(prog, 'b'); uK = gl.getUniformLocation(prog, 'k');
    var I = []; for (var r = 0; r < RINGS - 1; r++) for (var s = 0; s < SEG; s++) { var a = r * (SEG + 1) + s, b = a + SEG + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
    idx = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idx); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW); idx.n = I.length; bT = gl.createBuffer(); bS = gl.createBuffer(); [0, 1, 2].forEach(function (i) { gl.enableVertexAttribArray(i); }); gl.enable(gl.DEPTH_TEST);
    cv.addEventListener('webglcontextlost', function () { gl = null; draw(1); });
  }
  function bind(b, d) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); [0, 1, 2].forEach(function (i) { gl.vertexAttribPointer(i, i === 2 ? 4 : 3, gl.FLOAT, false, 40, i * 12); }); }
  function norm(v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  var CUBE = [[0,0,1],[0,0,-1],[1,0,0],[-1,0,0],[0,1,0],[0,-1,0]];
  function draw(p) {
    var W = cv.width, H = cv.height, full = Math.min(W * .9 / 1180, H * .86 / 985), lift = innerWidth < 900 ? Math.max(0, Math.min(H * .08, H / 2 - 500 * full)) : 0, mY = H / 2 - lift, show = gl ? seg(p, .84, .885) : 1;
    /* the photo sits exactly where the drawn pretzel ends */
    var dpr = W / cv.clientWidth; photo.style.width = BW * full / dpr + 'px'; photo.style.left = (W / 2 - 626 * full) / dpr + 'px'; photo.style.top = (mY - 527 * full) / dpr + 'px'; photo.style.opacity = show; if (note) note.style.top = (mY + 450 * full) / dpr + 24 + 'px';
    var m = p < .19 ? 0 : p < .66 ? 1 : p < .81 ? 2 : 3; if (!gl) m = 3; words.forEach(function (w, i) { w.classList.toggle('on', i === m); w.classList.toggle('was', i < m); }); if (note) note.classList.toggle('on', p > .9 || !gl);
    if (!gl) { cv.style.visibility = 'hidden'; return; }
    gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); if (show >= 1) return;
    var P = pose(p), x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, i, j;
    P.forEach(function (q) { x0 = Math.min(x0, q[0] - q[3]); x1 = Math.max(x1, q[0] + q[3]); y0 = Math.min(y0, q[1] - q[3]); y1 = Math.max(y1, q[1] + q[3]); });
    var sc = Math.min(full, W * .92 / (x1 - x0), H * .95 / (y1 - y0)), k = seg(p, .56, .66), cx = (x0 + x1) / 2 * (1 - k) + 626 * k, cy = (y0 + y1) / 2 * (1 - k) + 527 * k, up = Math.max(0, Math.min(lift, H / 2 - (y1 - y0) / 2 * sc));
    /* rings along the rope */
    var L = [0]; for (i = 1; i < N; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2])); var T = L[N - 1], C = [], cap = 26; j = 0;
    for (i = 0; i < RINGS; i++) { var R0 = P[0][3] * .95, R1 = P[N - 1][3] * .95, w; if (i < cap) w = R0 * (1 - Math.cos(Math.PI / 2 * i / cap)); else if (i > RINGS - 1 - cap) w = T - R1 * (1 - Math.cos(Math.PI / 2 * (RINGS - 1 - i) / cap)); else w = R0 + (T - R0 - R1) * (i - cap) / (RINGS - 1 - 2 * cap); while (j < N - 2 && L[j + 1] < w) j++; var t = (w - L[j]) / (L[j + 1] - L[j] || 1), a = P[Math.max(0, j - 1)], b = P[j], c = P[j + 1], d = P[Math.min(N - 1, j + 2)], o = []; for (var z = 0; z < 4; z++) o.push(.5 * ((2 * b[z]) + (-a[z] + c[z]) * t + (2 * a[z] - 5 * b[z] + 4 * c[z] - d[z]) * t * t + (-a[z] + 3 * b[z] - 3 * c[z] + d[z]) * t * t * t)); o.k = 0; if (w < R0) { o.k = -(R0 - w) / R0; } else if (T - w < R1) { o.k = (R1 - T + w) / R1; } o.w = w / T; C.push(o); }
    /* round ends: the last stretch runs straight so the caps stay clean */
    [[cap, 1], [RINGS - 1 - cap, -1]].forEach(function (z) { var e = z[0], s = z[1], a = C[e], b = C[e + 6 * s], d = norm([a[0] - b[0], a[1] - b[1], a[2] - b[2]]); for (var i = e - s; i >= 0 && i < RINGS; i -= s) { var l = Math.abs(C[i].w - a.w) * T; C[i][0] = a[0] + d[0] * l; C[i][1] = a[1] + d[1] * l; C[i][2] = a[2] + d[2] * l; C[i][3] = a[3]; } });
    var n = null, F = []; for (i = 0; i < RINGS; i++) { var A = C[Math.max(0, i - 2)], B = C[Math.min(RINGS - 1, i + 2)], tg = norm([B[0] - A[0], B[1] - A[1], B[2] - A[2]]); if (!n) n = norm(cross(tg, [0, 0, 1])); var dt = n[0] * tg[0] + n[1] * tg[1] + n[2] * tg[2]; n = norm([n[0] - tg[0] * dt, n[1] - tg[1] * dt, n[2] - tg[2] * dt]); F.push([tg, n, cross(tg, n)]); }
    var v = 0, roll = seg(p, 0, .19) * 9, lump = (1 - .86 * seg(p, .02, .19)) * (1 - seg(p, .6, .8)), mid = T / 2;
    /* hand-shaped, not machine-made: soft dents that smooth out as the rope is rolled */
    function dent(x, a) { return 10 * Math.sin(x * .0072 + 1.1) * Math.cos(a * 2 + .7) + 6 * Math.sin(x * .0118 + a * 2 + 2.1) + 3 * Math.sin(x * .019 - a * 3 + .5) + 1.2 * Math.sin(x * .036 + a * 4 + 4); }
    for (i = 0; i < RINGS; i++) { var c0 = C[i], f = F[i], q = Math.sqrt(Math.max(0, 1 - c0.k * c0.k)), rr = c0[3] * q, near = []; for (j = 0; j < RINGS; j += 5) { var e = C[j]; if (Math.abs(e.w - c0.w) * T < c0[3] * 2.4) continue; var dx = e[0] - c0[0], dy = e[1] - c0[1], dz = e[2] - c0[2], lim = c0[3] + e[3] * 1.7; if (dx * dx + dy * dy + dz * dz < lim * lim) near.push(e); }
      for (var u = 0; u <= SEG; u++) { var an = u / SEG * 6.28319, ca = Math.cos(an), sa = Math.sin(an), nx = f[1][0] * ca + f[2][0] * sa, ny = f[1][1] * ca + f[2][1] * sa, nz = f[1][2] * ca + f[2][2] * sa, xw = c0.w * T - mid, la = lump * q * .7, de = dent(xw, an) * la, dl = (dent(xw + 3, an) - dent(xw - 3, an)) / 6 * la, dr = (dent(xw, an + .04) - dent(xw, an - .04)) / .08 / Math.max(60, c0[3]) * la, px = c0[0] + nx * (rr + de), py = c0[1] + ny * (rr + de), pz = c0[2] + nz * (rr + de), oc = 0; for (j = 0; j < near.length; j++) { var e2 = near[j], dd = Math.hypot(e2[0] - px, e2[1] - py, e2[2] - pz) / e2[3], x = (1.62 - dd) / .62; if (x > oc) oc = x; } oc = Math.min(1, oc);
        tube[v++] = px; tube[v++] = py; tube[v++] = pz; tube[v++] = nx * q + f[0][0] * (c0.k - dl) + (f[1][0] * sa - f[2][0] * ca) * dr; tube[v++] = ny * q + f[0][1] * (c0.k - dl) + (f[1][1] * sa - f[2][1] * ca) * dr; tube[v++] = nz * q + f[0][2] * (c0.k - dl) + (f[1][2] * sa - f[2][2] * ca) * dr; tube[v++] = c0.w; tube[v++] = an + roll; tube[v++] = oc * oc * (3 - 2 * oc); tube[v++] = q; } }
    gl.uniform4f(uM, sc * 2 / W, -sc * 2 / H, -cx * sc * 2 / W, cy * sc * 2 / H + up * 2 / H); gl.uniform1f(uB, seg(p, .805, .875)); gl.uniform3f(uK, T / 71, P[N >> 1][3] / 95, 1 - .75 * seg(p, .05, .28)); bind(bT, tube); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idx); gl.drawElements(gl.TRIANGLES, idx.n, gl.UNSIGNED_SHORT, 0);
    var fall = (p - .665) / .14; if (fall > 0) { v = 0; SALT.forEach(function (s) { var tt = Math.max(0, Math.min(1, (fall - s.d * .7) / .3)); if (!tt) return; var ri = Math.round(s.i * (RINGS - 1)), c1 = C[ri], f1 = F[ri], cr = Math.cos(s.a), sr = Math.sin(s.a), sd = norm([f1[0][1], -f1[0][0], 0]), nr = [sd[0] * sr, sd[1] * sr, cr], q1 = Math.sqrt(Math.max(0, 1 - c1.k * c1.k)), X = c1[0] + nr[0] * c1[3] * q1, Y = c1[1] + nr[1] * c1[3] * q1 - (1 - tt * tt) * 620, Zz = c1[2] + nr[2] * c1[3] * q1 + (1 - tt) * 300, a1 = s.r + (1 - tt) * 5, a2 = s.q + (1 - tt) * 4, c2 = Math.cos(a1), s2 = Math.sin(a1), c3 = Math.cos(a2), s3 = Math.sin(a2); function rot(q) { var x = q[0] * c2 - q[1] * s2, y = q[0] * s2 + q[1] * c2, z = q[2]; return [x, y * c3 - z * s3, y * s3 + z * c3]; }
      CUBE.forEach(function (fn, fi) { var ax = fi < 2 ? [1, 0, 0] : fi < 4 ? [0, 1, 0] : [0, 0, 1], bx = cross(fn, ax), nn = rot(fn); [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]].forEach(function (e) { var o0 = fn[0] + ax[0] * e[0] + bx[0] * e[1], o1 = fn[1] + ax[1] * e[0] + bx[1] * e[1], o2 = fn[2] + ax[2] * e[0] + bx[2] * e[1], cn = ((o0 > 0 ? 1 : 0) + (o1 > 0 ? 2 : 0) + (o2 > 0 ? 4 : 0)) * 3, l = rot([o0 * s.k * 1.35 * s.j[cn], o1 * s.k * s.j[cn + 1], o2 * s.k * s.j[cn + 2]]); salt[v++] = X + l[0]; salt[v++] = Y + l[1]; salt[v++] = Zz + l[2]; salt[v++] = nn[0]; salt[v++] = nn[1]; salt[v++] = nn[2]; salt[v++] = -1; salt[v++] = 0; salt[v++] = 0; salt[v++] = 1; }); }); }); if (v) { bind(bS, salt.subarray(0, v)); gl.drawArrays(gl.TRIANGLES, 0, v / 10); } }
  }
  function size() { var d = Math.min(2, devicePixelRatio || 1); cv.width = Math.max(1, Math.round(cv.clientWidth * d)); cv.height = Math.max(1, Math.round(cv.clientHeight * d)); }
  var cur = -1, run = false;
  function target() { if (!gl) return 1; var q = sec.getBoundingClientRect(), len = q.height - innerHeight; return len > 0 ? Math.max(0, Math.min(1, -q.top / len)) : 1; }
  function loop() { var t = target(); if (cur < 0) cur = t; cur += (t - cur) * .16; if (Math.abs(t - cur) < .0006) { cur = t; run = false; } else requestAnimationFrame(loop); draw(cur); }
  function kick() { if (run) return; var q = sec.getBoundingClientRect(); if (cur >= 0 && (q.bottom < -200 || q.top > innerHeight + 200)) return; run = true; requestAnimationFrame(loop); }
  if (!gl) sec.classList.add('still');
  addEventListener('scroll', kick, { passive: true }); var lw = 0; (window.ResizeObserver ? function (f) { new ResizeObserver(f).observe(cv); } : function (f) { addEventListener('resize', f); })(function () { if (innerWidth === lw && Math.abs(cv.clientHeight * Math.min(2, devicePixelRatio || 1) - cv.height) < 2) return; lw = innerWidth; size(); cur = -1; kick(); }); size(); kick();
  /* quiet header while the dark twist is behind it */
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { document.body.classList.toggle('dark-top', e[0].isIntersecting); }, { rootMargin: '-34px 0px -' + 95 + '% 0px' }).observe(sec);
})();
