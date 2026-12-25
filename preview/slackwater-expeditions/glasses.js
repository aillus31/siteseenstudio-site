/* put the glasses on: polarized lenses take the glare off the captain's own photo and the redfish show up */
(function () {
  var S = document.querySelector('.gl'); if (!S) return;
  var cv = S.querySelector('canvas'), g = cv.getContext('2d'), hd = S.querySelector('.gl-h'), out = S.querySelector('.gl-n'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var A = new Image(), B = new Image(), ok = 0, IW = 1600, IH = 1066, W, H, dpr, z, ox, oy, u, near = false, raf = 0, used = false, end = 0;
  /* where the redfish are in the photo */
  var F = [[832, 380], [1222, 463], [1052, 568], [715, 825], [525, 818], [738, 752], [822, 773], [625, 860], [838, 882], [1062, 682], [325, 885], [1458, 633], [1195, 783]], T = [], x = 0, y = 0, tx, ty;
  var L = new Path2D('M-14 -30C-18 -41 -30 -44 -62 -44C-98 -44 -112 -40 -114 -26C-116 6 -104 38 -66 40C-32 41 -18 8 -14 -30Z'), Q = new Path2D('M14 -30C18 -41 30 -44 62 -44C98 -44 112 -40 114 -26C116 6 104 38 66 40C32 41 18 8 14 -30Z'), D = new Path2D('M-15 -30C-8 -38 8 -38 15 -30M-114 -30L-124 -36M114 -30L124 -36'), I = new Path2D('M-100 -30C-92 -36 -76 -37 -58 -37M28 -30C36 -36 52 -37 70 -37');
  function size() {
    dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; var wide = W > 900;
    z = Math.max(W / IW, H / IH, wide ? 0 : H / 760); ox = Math.min(0, Math.max(W - IW * z, W / 2 - (wide ? 800 : 800) * z)); oy = Math.min(0, Math.max(H - IH * z, H / 2 - 640 * z)); u = wide ? 1.7 : Math.min(1.36, W / 300);
    hd.style.width = 256 * u + 'px'; hd.style.height = 110 * u + 'px';
    var old = T; T = F.map(function (f, i) { return { x: ox + f[0] * z, y: oy + f[1] * z, i: i, on: old[i] ? old[i].on : 0, s: 0 }; }); busy = 1; T.forEach(function (t) { t.in = t.x > 26 && t.x < W - 26 && t.y > 40 && t.y < H - 30; }); if (!x) { x = tx = W * .5; y = ty = H * .42; } say();
  }
  function say() { var a = T.filter(function (t) { return t.in; }), n = a.filter(function (t) { return t.on; }).length; end = n === a.length && n; out.innerHTML = end ? '<b>All ' + n + '.</b> Good eyes.' : '<b>' + n + '</b> of ' + a.length + ' redfish spotted'; S.classList.toggle('all', !!end); }
  /* the water stays clear around every fish you've spotted */
  var M = document.createElement('canvas'), m = M.getContext('2d'), busy = 1;
  function clear(t) {
    var a = T.filter(function (f) { return f.on && f.in; }); if (!a.length) return; if (busy) {
      busy = 0; M.width = W; M.height = H; a.forEach(function (f) { var k = Math.min(1, (t - f.on) / 700), r = 62 * u * (.35 + .65 * (1 - Math.pow(1 - k, 3))); if (k < 1) busy = 1; var q = m.createRadialGradient(f.x, f.y, r * .45, f.x, f.y, r); q.addColorStop(0, 'rgba(0,0,0,' + k.toFixed(2) + ')'); q.addColorStop(1, 'rgba(0,0,0,0)'); m.fillStyle = q; m.fillRect(f.x - r, f.y - r, r * 2, r * 2); });
      m.globalCompositeOperation = 'source-in'; m.drawImage(B, ox, oy, IW * z, IH * z); m.globalCompositeOperation = 'source-over';
    } g.setTransform(dpr, 0, 0, dpr, 0, 0); g.drawImage(M, 0, 0, W, H); g.setTransform(z * dpr, 0, 0, z * dpr, ox * dpr, oy * dpr);
  }
  function draw(t) {
    var s = z * dpr; g.setTransform(s, 0, 0, s, ox * dpr, oy * dpr); g.drawImage(A, 0, 0, IW, IH);
    if (!still) { g.globalAlpha = .4 + .22 * Math.sin(t / 1100); g.drawImage(A, 14 * Math.sin(t / 2300) - 10, 5 * Math.sin(t / 1700) - 6, IW + 20, IH + 12); g.globalAlpha = 1; }
    clear(t); if (end) { fade = Math.min(1, fade + .02); g.globalAlpha = fade; g.drawImage(B, 0, 0, IW, IH); g.globalAlpha = 1; }
    g.save(); g.setTransform(u * dpr, 0, 0, u * dpr, x * dpr, y * dpr); g.rotate(tilt); var c = new Path2D(); c.addPath(L); c.addPath(Q); g.clip(c); g.setTransform(s, 0, 0, s, ox * dpr, oy * dpr); g.drawImage(B, 0, 0, IW, IH); g.restore();
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.setTransform(u * dpr, 0, 0, u * dpr, x * dpr, y * dpr); g.rotate(tilt); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 14 * dpr; g.shadowOffsetY = 7 * dpr; g.lineJoin = g.lineCap = 'round'; g.strokeStyle = '#141c19'; g.lineWidth = 7.5; g.stroke(L); g.stroke(Q); g.stroke(D); g.shadowColor = 'transparent'; g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 2; g.stroke(I);
  }
  var tilt = 0, fade = 0;
  function tick(t) {
    raf = 0; if (!near || ok < 2) return;
    if (!used && !still) { tx = W * (.5 + .07 * Math.sin(t / 1500)); ty = H * (.5 + .12 * Math.sin(t / 2100 + 1)); }
    var px = x; x += (tx - x) * (still ? 1 : used ? .32 : .05); y += (ty - y) * (still ? 1 : used ? .32 : .05); tilt += (Math.max(-.16, Math.min(.16, (x - px) * .012)) - tilt) * .15; hd.style.transform = 'translate(' + (x - 128 * u) + 'px,' + (y - 58 * u) + 'px)';
    if (used) T.forEach(function (f) { if (f.on || !f.in) return; var dx = (f.x - x) / u, dy = (f.y - y) / u, hit = Math.abs(Math.abs(dx) - 63) < 46 && Math.abs(dy + 2) < 36; f.s = hit ? f.s + 1 : 0; if (f.s > 4 || hit && still) { f.on = t; busy = 1; say(); } });
    draw(t); if (!still) kick();
  }
  function kick() { if (!raf && near) raf = requestAnimationFrame(tick); }
  function to(e) { var r = cv.getBoundingClientRect(); tx = Math.max(20, Math.min(W - 20, e.clientX - r.left - gx)); ty = Math.max(20, Math.min(H - 20, e.clientY - r.top - gy)); kick(); }
  var held = false, gx = 0, gy = 0; [hd, cv].forEach(function (el) { el.addEventListener('pointerdown', function (e) { var r = cv.getBoundingClientRect(); held = true; mv = 0; gx = e.clientX - r.left - x; gy = e.clientY - r.top - y; if (el === hd) { used = true; S.classList.add('used'); tx = x; ty = y; } try { el.setPointerCapture(e.pointerId); } catch (_) {} });
    el.addEventListener('pointermove', function (e) { if (!held) return; mv++; if (mv > 2) { used = true; S.classList.add('used'); to(e); } }); ['pointerup', 'pointercancel'].forEach(function (n) { el.addEventListener(n, function () { held = false; }); }); }); var mv = 0;
  cv.addEventListener('click', function (e) { if (mv > 3) return; used = true; S.classList.add('used'); gx = gy = 0; to(e); });
  hd.addEventListener('keydown', function (e) { var k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!k) return; e.preventDefault(); used = true; S.classList.add('used'); tx = Math.max(20, Math.min(W - 20, tx + k[0] * 30)); ty = Math.max(20, Math.min(H - 20, ty + k[1] * 30)); kick(); });
  var load = function () { if (load.d) return; load.d = 1;[[A, 'glare'], [B, 'clear']].forEach(function (p) { p[0].onload = function () { ok++; kick(); }; }); A.src = 'img/glare.webp'; B.src = 'img/clear.webp'; };
  size(); addEventListener('resize', function () { size(); kick(); });
  new IntersectionObserver(function (e) { near = e[0].isIntersecting; if (near) { load(); kick(); } }, { rootMargin: '600px' }).observe(cv);
})();
