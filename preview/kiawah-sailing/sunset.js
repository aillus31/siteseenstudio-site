/* your sunset: real sunset time and direction at Bohicket Marina for any evening, worked out on the phone (NOAA's solar formulas, no network) */
(function () {
  var S = document.querySelector('.ys'); if (!S) return;
  var LAT = 32.607, LON = -80.157, TZ = 'America/New_York', R = Math.PI / 180, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cv = S.querySelector('canvas'), g = cv.getContext('2d'), rg = S.querySelector('input[type=range]'), dt = S.querySelector('input[type=date]'), tm = S.querySelector('.ys-t'), dy = S.querySelector('.ys-d'), wr = S.querySelector('.ys-w');
  function sun(ms) { /* one pass at local noon, one at the sunset it finds */
    var t = ms, o; for (var i = 0; i < 3; i++) {
      var T = (t / 864e5 + 2440587.5 - 2451545) / 36525, L = (280.46646 + T * (36000.76983 + T * .0003032)) % 360, M = 357.52911 + T * (35999.05029 - .0001537 * T), e = .016708634 - T * .000042037;
      var C = Math.sin(M * R) * (1.914602 - T * .004817) + Math.sin(2 * M * R) * .019993 + Math.sin(3 * M * R) * .000289, om = 125.04 - 1934.136 * T, la = L + C - .00569 - .00478 * Math.sin(om * R), ep = 23.439291 - .0130042 * T + .00256 * Math.cos(om * R);
      var de = Math.asin(Math.sin(ep * R) * Math.sin(la * R)), y = Math.pow(Math.tan(ep / 2 * R), 2), eq = 4 / R * (y * Math.sin(2 * L * R) - 2 * e * Math.sin(M * R) + 4 * e * y * Math.sin(M * R) * Math.cos(2 * L * R) - .5 * y * y * Math.sin(4 * L * R) - 1.25 * e * e * Math.sin(2 * M * R));
      var ha = Math.acos(Math.cos(90.833 * R) / (Math.cos(LAT * R) * Math.cos(de)) - Math.tan(LAT * R) * Math.tan(de)) / R, z = Math.floor(ms / 864e5) * 864e5;
      t = z + (720 - 4 * (LON - ha) - eq) * 6e4; o = { t: t, az: 360 - Math.acos((Math.sin(de) - Math.sin(LAT * R) * Math.sin(-.833 * R)) / (Math.cos(LAT * R) * Math.cos(-.833 * R))) / R };
    } return o; }
  var f = function (o) { o.timeZone = TZ; return new Intl.DateTimeFormat('en-US', o); }, ft = f({ hour: 'numeric', minute: '2-digit' }), iso = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' });
  var fd = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric' }), fm = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'short' });
  var now = Date.now(), t0 = Date.parse(iso.format(now) + 'T12:00:00Z'), day = 864e5; if (now > sun(t0).t) t0 += day;
  var first = iso.format(now) === new Date(t0).toISOString().slice(0, 10);
  dt.min = new Date(t0).toISOString().slice(0, 10); dt.max = new Date(t0 + 364 * day).toISOString().slice(0, 10);
  var mo = S.querySelector('.ys-m'); for (var i = 0; i < 4; i++) { var s = document.createElement('span'); s.textContent = fm.format(t0 + i * 121 * day); mo.append(s); }
  var az = sun(t0).az, taz = az, up = 1, tup = 0, drag = false, near = false, raf = 0, W, H, dpr, last = 0;
  function set(n, from) {
    n = Math.max(0, Math.min(364, Math.round(n))); var ms = t0 + n * day, o = sun(ms); rg.value = n; if (from !== 'date') dt.value = new Date(ms).toISOString().slice(0, 10);
    tm.textContent = ft.format(o.t); dy.textContent = n === 0 ? (first ? 'Tonight' : 'Tomorrow') + ', ' + fd.format(ms).replace(/^\w+, /, '') : fd.format(ms); taz = o.az;
    rg.setAttribute('aria-valuetext', dy.textContent + ', sunset ' + tm.textContent); wr.style.setProperty('--n', n / 364); kick();
  }
  function size() { dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; }
  var mix = function (a, b, k) { return 'rgb(' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * k); }) + ')'; };
  var boat = [new Path2D('M51 4V77L15 79C31 58 44 34 51 4Z'), new Path2D('M56 12C64 38 78 60 96 78L56 77Z'), new Path2D('M8 83L104 80C101 90 95 96 88 100H22C14 97 9 91 8 83Z')];
  function draw(t) {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); var hz = H * (W > 900 ? .74 : .7), r = Math.min(W * .115, 62), k = up, wide = W > 900, x = W * (wide ? .47 + .46 * (az - 240) / 60 : .13 + .74 * (az - 240) / 60), y = hz - r * (.12 + 2.3 * k);
    var s = g.createLinearGradient(0, 0, 0, hz); s.addColorStop(0, mix([49, 34, 86], [112, 170, 201], k)); s.addColorStop(.5, mix([176, 70, 98], [246, 206, 146], k)); s.addColorStop(1, mix([255, 152, 78], [255, 196, 112], k)); g.fillStyle = s; g.fillRect(0, 0, W, hz + 1);
    var a = g.createRadialGradient(x, y, r * .5, x, y, r * 5.5); a.addColorStop(0, 'rgba(255,226,140,.75)'); a.addColorStop(.35, 'rgba(255,170,90,.28)'); a.addColorStop(1, 'rgba(255,150,80,0)'); g.fillStyle = a; g.fillRect(0, 0, W, hz + 1);
    g.save(); g.beginPath(); g.rect(0, 0, W, hz); g.clip(); g.fillStyle = mix([255, 222, 122], [255, 243, 190], k); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    g.fillStyle = mix([70, 36, 74], [73, 100, 84], k); g.beginPath(); g.moveTo(0, hz); for (var i = 0; i <= 40; i++) { var u = i / 40, h = (u < .34 ? .034 * (1 - u / .36) + .006 : u > .72 ? .03 * (u - .7) / .3 : 0) * H; g.lineTo(u * W, hz - h - (h ? (Math.sin(i * 2.7) + 1) * 1.6 : 0)); } g.lineTo(W, hz); g.fill(); g.restore();
    s = g.createLinearGradient(0, hz, 0, H); s.addColorStop(0, mix([140, 66, 88], [84, 132, 140], k)); s.addColorStop(1, mix([38, 26, 62], [20, 62, 84], k)); g.fillStyle = s; g.fillRect(0, hz, W, H - hz);
    for (var j = 0; j < 46; j++) { var p = j / 46, yy = hz + 3 + Math.pow(p, 1.5) * (H - hz), sp = r * (.55 + p * 1.5), wv = Math.sin(t / 620 + j * 1.9), w = sp * (.35 + .65 * Math.abs(Math.sin(t / 900 + j * 2.4))); g.fillStyle = 'rgba(255,214,130,' + (.62 * (1 - p * .72) * (1 - .35 * k)).toFixed(2) + ')'; g.beginPath(); g.ellipse(x + wv * (3 + p * 16), yy, w, .8 + p * 1.7, 0, 0, 7); g.fill(); }
    var bs = Math.min(W * .24, 150) / 110, bx = wide ? (x > W * .7 ? W * .5 : W * .8) : x > W * .52 ? W * .2 : W * .6; bpos += (bx - bpos) * (still ? 1 : .025); g.save(); g.translate(bpos, hz - 92 * bs + Math.sin(t / 900) * 1.4); g.rotate(Math.sin(t / 1300) * .012); g.scale(bs, bs); g.fillStyle = mix([44, 26, 60], [255, 250, 238], k); g.fill(boat[0]); g.fill(boat[1]); g.fillStyle = mix([28, 18, 46], [18, 57, 76], k); g.fill(boat[2]); g.restore();
  }
  var bpos = 0;
  function tick(t) { raf = 0; if (!near) return; az += (taz - az) * (still ? 1 : .12); up += (tup - up) * (still ? 1 : tup > up ? .14 : .032); draw(still ? 0 : t); if (!still) raf = requestAnimationFrame(tick); }
  function kick() { if (!raf && near) raf = requestAnimationFrame(tick); }
  function hold(on) { drag = on; tup = on ? 1 : 0; S.classList.toggle('drag', on); if (on) S.classList.add('used'); kick(); }
  rg.addEventListener('input', function () { hold(true); set(+rg.value); clearTimeout(last); last = setTimeout(function () { hold(false); }, 420); });
  dt.addEventListener('change', function () { var v = Date.parse(dt.value + 'T12:00:00Z'); if (!v) return; hold(true); set((v - t0) / day, 'date'); setTimeout(function () { hold(false); }, 500); });
  var x0 = null, n0 = 0; cv.addEventListener('pointerdown', function (e) { x0 = e.clientX; n0 = +rg.value; try { cv.setPointerCapture(e.pointerId); } catch (_) {} hold(true); });
  cv.addEventListener('pointermove', function (e) { if (x0 !== null) set(n0 + (e.clientX - x0) / W * 200); });
  ['pointerup', 'pointercancel'].forEach(function (n) { cv.addEventListener(n, function () { if (x0 !== null) { x0 = null; hold(false); } }); });
  size(); bpos = W * (W > 900 ? .8 : .6); set(0); addEventListener('resize', function () { size(); kick(); if (still) draw(0); });
  new IntersectionObserver(function (e) { near = e[0].isIntersecting; if (near) { kick(); } }, { rootMargin: '80px' }).observe(cv);
  new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { o.disconnect(); up = 1; } }, { threshold: .5 }).observe(cv);
  window.__sun = sun;
})();
