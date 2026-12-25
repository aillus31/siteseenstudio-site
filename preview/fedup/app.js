(function () {
  'use strict';
  const gen = window.__gen = (window.__gen || 0) + 1, live = () => window.__gen === gen;
  const d = document, h = d.documentElement, $ = (s, r) => (r || d).querySelector(s), $$ = (s, r) => [...(r || d).querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  h.classList.add('js'); if (calm) h.classList.add('calm');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), map = (v, a, b) => clamp((v - a) / (b - a), 0, 1);
  const out = t => 1 - Math.pow(1 - t, 3), io = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, back = t => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2);
  const land = t => t < .62 ? Math.pow(t / .62, 2.1) : 1 - .075 * Math.sin((t - .62) / .38 * Math.PI) * (1 - (t - .62) / .38 * .4); // falls, hits, one small hop

  /* one loop, only while something needs it */
  const ticks = []; let vh = innerHeight, vw = innerWidth, last = 0;
  addEventListener('resize', () => { vh = innerHeight; vw = innerWidth });
  const loop = now => { if (!live()) return; const dt = clamp((now - last) / 1000 || .016, .001, .05); last = now; for (const t of ticks) if (t.on) t.f(now, dt); requestAnimationFrame(loop) };
  const watch = (el, f, m) => { const t = { on: false, f }; ticks.push(t); new IntersectionObserver(e => { const on = e[e.length - 1].isIntersecting; if (t.on && !on && live()) { f(performance.now(), 9); f(performance.now(), 9) } t.on = on }, { rootMargin: m || '10% 0px' }).observe(el); return t }; // leaving the screen settles everything into its end state

  /* phone menu */
  const fk = $('.fk'), full = $('.full'); let my = 0;
  addEventListener('scroll', () => { if (live() && full.classList.contains('on') && Math.abs(scrollY - my) > 70) menu(false) }, { passive: true }); // swipe the page away to close
  const menu = o => { full.classList.toggle('on', o); bar.classList.toggle('open', o); full.inert = !o; fk.setAttribute('aria-expanded', o); fk.firstElementChild.textContent = o ? 'Close' : 'More'; fk.setAttribute('aria-label', o ? 'Close' : 'More pages'); my = scrollY };
  fk.addEventListener('click', () => menu(!full.classList.contains('on')));
  addEventListener('keydown', e => { if (e.key === 'Escape' && live() && full.classList.contains('on')) { menu(false); fk.focus() } });
  full.addEventListener('click', e => { if (e.target.closest('a')) menu(false) });

  /* the tape in the bar: once the page's own button has left the screen */
  const tag = $('[data-tag]');
  if (tag) new IntersectionObserver(e => { const x = e[e.length - 1]; tag.classList.toggle('on', !x.isIntersecting && x.boundingClientRect.top <= 0) }).observe($('.hero .plate') || $('main header'));

  /* once the page has moved, the bar gets a torn black strip so it never sits on words */
  const bar = $('.bar'), hr = $('.hero'), filt = $('.filt');
  const away = v => { bar.classList.toggle('gone', v); if (filt) filt.classList.toggle('up', v) };
  const tint = () => { if (!live()) return; const o = full.classList.contains('on'), past = scrollY > (hr ? vh * .42 : 12); bar.classList.toggle('solid', !o && past); bar.classList.toggle('slim', !o && past && !filt); if (filt) filt.classList.toggle('held', filt.getBoundingClientRect().top <= bar.offsetHeight + 1); if (hr) bar.classList.toggle('top0', !o && !past) };
  let sy = scrollY, acc = 0;
  addEventListener('scroll', () => { tint(); if (!live()) return; const y = scrollY, dy = y - sy; sy = y; acc = dy * acc > 0 ? acc + dy : dy; if (y + vh > d.documentElement.scrollHeight - 140) away(false); else if (acc > 24 && y > vh * .3) away(true); else if (acc < -24 || y < vh * .3) away(false) }, { passive: true });
  new IntersectionObserver(e => bar.classList.toggle('foot', e[e.length - 1].isIntersecting), { rootMargin: '0px 0px -70% 0px' }).observe($('.ft'));
  bar.addEventListener('focusin', () => away(false)); fk.addEventListener('click', tint); setTimeout(tint, 0);

  /* pointer and phone tilt */
  let tx = 0, ty = 0, px = 0, py = 0;
  if (!calm) {
    addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { tx = e.clientX / vw - .5; ty = e.clientY / vh - .5 } }, { passive: true });
    if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission !== 'function') addEventListener('deviceorientation', e => { if (e.gamma == null) return; tx = clamp(e.gamma / 45, -.5, .5); ty = clamp((e.beta - 42) / 60, -.5, .5) }, { passive: true });
  }

  /* hero */
  const hero = $('.hero');
  if (hero && !calm) {
    const dish = $('.dish', hero), tilt = $('.tilt', hero), wall = $('.wall', hero), fed = $('.shout .fed', hero), up = $('.shout .up', hero), near = $$('.near', hero), img = $('.bowlimg', hero);
    const bits = $$('.bit', hero).map((el, i) => ({ el, x: +el.dataset.x / 100, y: +el.dataset.y / 100, z: +el.dataset.z, p: i * 1.9 })), t0 = performance.now(); let q = 0;
    watch(hero, now => {
      const s = clamp(scrollY / vh, 0, 1.2); q += (s - q) * .16; px += (tx - px) * .07; py += (ty - py) * .07;
      const D = dish.offsetWidth, T = (now - t0) / 1000;
      for (const b of bits) {
        const k = map(T, .55 + b.p % .22, 1.35 + b.p % .3), g = k <= 0 ? 0 : back(k), sp = g - 1 + q * b.z * .85;
        b.el.style.transform = `translate3d(${b.x * D * sp + px * -46 * b.z}px,${b.y * D * sp - q * b.z * D * .22 + py * -34 * b.z + Math.sin(T * .8 + b.p) * 5 * b.z}px,0) rotate(${q * 70 * (b.x > 0 ? 1 : -1) + Math.sin(T * .5 + b.p) * 4}deg) scale(${(.4 + .6 * Math.min(1, g)) * (1 + q * b.z * (vw < 1000 ? .35 : .06))})`;
        b.el.style.opacity = k > 0 ? 1 : 0;
      }
      tilt.style.transform = `translateY(${q * -8}%) rotateX(${py * -9}deg) rotateY(${px * 11}deg) scale(${1 + q * .1})`;
      if (T > 1.2) { img.style.animation = 'none'; img.style.transform = `rotate(${q * 26 + Math.sin(T * .35) * .8}deg)` }
      if (T > 1) { fed.style.animation = up.style.animation = 'none'; fed.style.transform = `translate3d(${q * -34 + px * 10}%,${q * 18}%,0) rotate(${q * -5}deg)`; up.style.transform = `translate3d(${q * -52 + px * 14}%,${q * 26}%,0) rotate(${q * 4}deg)` }
      wall.style.transform = `translate3d(${px * 18}px,${q * 60 + py * 12}px,0)`;
      near.forEach((n, i) => { n.style.transform = `translate3d(${(i ? -1 : 1) * q * 120 + px * -110}px,${q * -260 + py * -80 + Math.sin(T * .6 + i * 2) * 8}px,0) rotate(${q * 30}deg)` });
    });
  }

  /* dishes that drift, the truck, the word rows: tied to scroll */
  const scrub = (el, f) => { let v = null; watch(el.parentElement, () => { const r = el.parentElement.getBoundingClientRect(), p = (vh - r.top) / (vh + r.height); v = v === null ? p : v + (p - v) * .14; f(v, r) }, '20% 0px') };
  if (!calm) {
    $$('[data-drift]').forEach(el => { const k = +el.dataset.drift; scrub(el, p => { el.style.transform = `translate3d(${(p - .5) * k * 34}%,${(p - .5) * k * 190}%,0) rotate(${(p - .5) * k * 60}deg)` }) });
    $$('[data-slide]').forEach(el => { const k = +el.dataset.slide; scrub(el, p => { el.style.transform = `translate3d(${k > 0 ? -34 + p * 26 : -8 - p * 26}%,0,0)` }) });
    $$('[data-spin]').forEach(el => { const im = el.firstElementChild; scrub(el, p => { im.style.transform = `rotate(${(p - .5) * 95}deg)` }) });
  }

  /* things that arrive once */
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target) } }), { threshold: .01, rootMargin: '0px 0px -22% 0px' });
  $$('.tapes,.tc,.ch,.bh').forEach(n => seen.observe(n));

  /* the truck pulls up, parks, the hatch swings open and the lights come on. A tap shuts it, a tap opens it. */
  const parkw = $('[data-park]');
  if (parkw) {
    const park = $('.park', parkw), rig = $('.rig', park), cam = $('.cam', park), win = $('.win', park), hatch = $('.hatch', park), struts = $$('.strut', park), btn = $('.tapw', park), say = $('.tapit', park);
    const MAX = 104, AT = .15, dim = $('.dim', park); let q = 0, RW = 1; let th = calm ? MAX : 0, v = 0, hold = null, was = false, jolt = 0, z = 0, x = 1, H = 1, W = 1;
    const size = () => { H = win.offsetHeight; W = innerWidth; RW = rig.offsetWidth }; size(); addEventListener('resize', size); addEventListener('load', size);
    const pose = () => {
      hatch.style.transform = `rotateX(${th.toFixed(2)}deg)`; const a = th * Math.PI / 180, y = .56 * Math.cos(a) - .52, q = .56 * Math.sin(a), L = Math.hypot(y, q);
      struts.forEach(s => { s.style.transform = `rotateX(${(Math.atan2(-q, -y) * 180 / Math.PI).toFixed(2)}deg) scaleY(${(L / .52).toFixed(3)})`; s.style.opacity = th > 9 ? 1 : 0 });
    };
    const light = o => { if (o === park.classList.contains('lit')) return; park.classList.toggle('lit', o); park.classList.toggle('shut', !o && hold === false) };
    const tell = o => { btn.setAttribute('aria-pressed', o); btn.textContent = o ? 'Shut the serving window' : 'Open the serving window'; say.textContent = o ? 'Tap the window to shut it.' : 'Tap the window to open it.' };
    btn.addEventListener('click', () => { hold = !(hold === null ? was : hold); if (calm) { th = hold ? MAX : 0; was = hold; pose(); light(hold); tell(hold) } });
    if (calm) { was = true; pose(); light(true); tell(true) } else {
      park.classList.remove('lit'); pose();
      watch(parkw, (now, dt) => {
        const r = parkw.getBoundingClientRect(), p = -r.top / (r.height - vh), far = dt > 1; if (p < .1 || p > 1.25) hold = null;
        const want = hold === null ? p > AT : hold; if (want !== was) { was = want; tell(want) }
        // a hatch on gas struts: a push, a little bounce at the top, a slam at the bottom
        if (far) { th = want ? MAX : 0; v = 0 } else for (let k = 0, h = dt / 3; k < 3; k++) { v += ((want ? MAX - th : -th * 1.5 - 18) * 46 - v * (want ? 7.6 : 5)) * h; th += v * h; if (th < 0) { th = 0; if (v < -60) jolt = 1; v *= -.22 } }
        pose(); light(want ? th > 24 : th > 60);
        // drives in from the right, the camera walks up to the window, then along the side to their logo
        const inn = out(map(p, -.9, .14)), nx = (1 - inn) * W * 1.25; if (Math.abs(nx - x) > .4 || far) rig.style.transform = `translate3d(${nx}px,${Math.sin(nx / 19) * Math.min(2.2, nx / 60)}px,0)`; if (x > 3 && nx <= 3) jolt = .8; x = nx;
        const cz = io(map(p, .12, .5)), dq = io(map(p, .46, .9)); q += (dq - q) * (far ? 1 : Math.min(1, dt * 9)); park.classList.toggle('go', p > .74); park.classList.toggle('past', q > .12); dim.style.opacity = q > .01 ? .58 * (1 - q) : ''; const big = W >= 1000, S = 1 + z * (big ? .24 - q * .06 : .2 - q * .16); z += (cz - z) * (far ? 1 : Math.min(1, dt * 9)); jolt *= Math.exp(-dt * 8); const w = Math.sin(now / 21) * jolt;
        cam.style.transform = `translate3d(${-q * .3495 * RW * S * (big ? .95 : 1)}px,${w * 5 + (big ? z * vh * .065 : -q * (.035 * RW + (vh > 520 ? Math.max(0, 770 - vh) * .36 : 0)))}px,0) rotate(${w * .35}deg) scale(${S})`;
      }, '40% 0px');
    }
  }

  /* 2021: each line lands and presses the year flatter */
  const press = $('[data-press]');
  if (press && !calm) {
    press.dataset.n = 0; const go = () => { if (!live()) return; const r = press.getBoundingClientRect(), p = (vh * .64 - r.top) / (r.height * .72); press.dataset.n = clamp(Math.ceil(p * 4), 0, 4) };
    addEventListener('scroll', go, { passive: true }); addEventListener('resize', go); setTimeout(go, 80);
  }

  /* build the bowl */
  const build = $('[data-build]');
  if (build) {
    const pin = $('.pin', build), bowl = $('.bowl', build), jolt = $('.jolt', build), num = $('.num', build), hint = $('.hint', build), end = $('.end', build), rack = $('.rack', build), h2 = $('h2', build), fullImg = $('.whole', build);
    const front = d.createElement('div'), fj = d.createElement('div'); front.className = 'front'; front.setAttribute('aria-hidden', 'true'); front.append(fj);
    $$('[data-l="6"]', build).forEach(l => { const k = l.cloneNode(); k.removeAttribute('data-l'); fj.append(k) }); if (!calm) pin.append(front);
    const mid = () => { let x = bowl.offsetWidth / 2, y = bowl.offsetHeight / 2, n = bowl; while (n && n !== pin) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent } return [x, y] };
    const words = $$('.lock span', build), spear = $('.spear', build), cta = $('.plate', end), signs = $$('.sign', build), lis = signs.map(s => s.parentElement);
    const lay = signs.map((_, i) => $$(`[data-l="${i}"]`, build)), n = signs.length;
    const st = signs.map((_, i) => ({ a: 0, k: 0, want: false, off: false, hit: false, dir: i % 2 ? 1 : -1 }));
    const AT = [-.03, .13, .27, .305, .455, .455, .62], FIN = .78; const ROW = [0, 1, 2, 2, 3, 3, 4, 5]; let lift = 0, shake = 0, fin = 0, finHit = false, zoom = 0, shown = 0, full = 0;
    const from = [[0, -150, 0], [-34, -120, -26], [30, -125, 22], [8, -140, -34], null, null, [0, -120, 16]];
    const pose = (i, el, a, k) => {
      const s = st[i]; let t = '', o = 1;
      if (from[i]) { const g = land(clamp(a, 0, 1)), v = from[i]; t = `translate3d(${v[0] * (1 - g)}%,${v[1] * (1 - g)}%,0) rotate(${v[2] * (1 - g)}deg)`; o = a <= 0 ? 0 : 1 }
      else { const g = io(clamp(a, 0, 1)) * 130; el.style.webkitMaskImage = el.style.maskImage = a >= 1 ? 'none' : `linear-gradient(98deg,#000 ${g - 22}%,transparent ${g}%)`; o = a <= 0 ? 0 : 1 }
      if (k > 0) { const e = k * k; t = `translate3d(${s.dir * e * 150}%,${-120 * k * (1 - k) + e * 40}%,0) rotate(${s.dir * e * 75}deg) ` + t; o *= 1 - map(k, .7, 1) }
      el.style.transform = t; el.style.opacity = o;
    };
    signs.forEach((s, i) => s.addEventListener('click', () => {
      const x = st[i]; x.off = !x.off; s.setAttribute('aria-pressed', !x.off); const any = st.some(v => v.off);
      if (!x.off) { x.a = 0; x.hit = false }
      hint.textContent = x.off ? `No ${s.textContent.toLowerCase().replace('bbq', 'BBQ')}. Tap it to slap it back.` : any ? 'Slapped back.' : 'Fully loaded.';
      if (calm) { lay[i].forEach(l => { l.style.opacity = x.off ? 0 : 1 }); fullImg.style.opacity = any ? 0 : 1 }
    }));
    if (!calm) {
      fullImg.style.opacity = 0; lay.flat().forEach(l => { l.style.opacity = 0 });
      const T = watch(build, (now, dt) => {
        const r = build.getBoundingClientRect(), p = -r.top / (r.height - vh); let landed = 0;
        for (let i = 0; i < n; i++) {
          const s = st[i]; s.want = p > AT[i];
          s.a = clamp(s.a + (s.want ? dt / .62 : -dt / .3), 0, lay[i].length > 1 ? 1.4 : 1); s.k = clamp(s.k + (s.off ? dt / .55 : -dt / .01), 0, 1);
          lay[i].forEach((el, j) => pose(i, el, s.a - j * .2, s.k));
          const hit = s.a > .6 && s.want && !s.off; if (hit && !s.hit) shake = 1; s.hit = hit; if (s.want) landed++;
          // the sign: drops from above the screen, lands on the pile, falls off at the end
          const g = land(clamp(s.a * 1.12, 0, 1)), f = map(fin, .02 + (n - i) * .035, .42 + (n - i) * .035), e = f * f;
          lis[i].style.transform = `translate3d(${s.dir * e * 60}px,${(1 - g) * -vh * .95 + e * vh * .7}px,0) rotate(${(1 - g) * s.dir * 46 + e * s.dir * 70}deg)`; lis[i].style.visibility = s.a <= 0 || f >= 1 ? 'hidden' : 'visible';
        }
        const all = landed === n && st.every(s => !s.off && s.a >= 1); full = clamp(full + (all && st[6].a >= 1.38 ? dt / .3 : -dt / .12), 0, 1); fullImg.style.opacity = full;
        const left = st.filter(v => v.want && !v.off).length; if (left !== shown) { shown = left; num.textContent = left }
        // the last beat
        const F = p > FIN; fin = clamp(fin + (F ? dt / 1.05 : -dt / .5), 0, 1); zoom += ((F ? 1 : 0) - zoom) * (dt > 1 ? 1 : 1 - Math.exp(-dt * 7));
        if (F && fin > .8 && !finHit) { finHit = true; shake = 1.5 } if (!F) finHit = false;
        shake *= Math.exp(-dt * 7); const w = Math.sin(now / 23) * shake;
        jolt.style.transform = `translate3d(0,${Math.abs(w) * 9}px,0) rotate(${w * 1.5}deg)`;
        lift += ((1 - ROW[landed] / 5) * (vw < 1000 && vh > 520 ? rack.offsetHeight * .34 : 0) - lift) * Math.min(1, dt * 11); const B = bowl.offsetHeight, S = pin.offsetHeight, wide = vw >= 1000, sc = 1 + zoom * (wide ? .56 : .5), c = mid(), low = vh < 520 && vw > vh, c1 = S - B * sc * (low ? -.1 : wide ? .2 : .3);
        bowl.style.transform = `translate3d(${zoom * (vw / 2 - c[0])}px,${zoom * (c1 - c[1]) + lift * (1 - zoom)}px,0) scale(${sc})`;
        h2.style.opacity = hint.style.opacity = 1 - map(fin, 0, .25); num.style.opacity = (1 - map(fin, 0, .2)) * (landed ? 1 : 0); num.style.transform = `scale(${1 + shake * .12}) rotate(${w * 3}deg)`;
        words.forEach((el, i) => { const g = map(fin, .16 + i * .11, .4 + i * .11); el.style.opacity = g > 0 ? 1 : 0; el.style.transform = `scale(${1 + (1 - out(g)) * 1.1}) rotate(${(1 - out(g)) * (i % 2 ? 9 : -9)}deg)`; el.style.display = 'inline-block' });
        const g = map(fin, .66, .84); let tip = spear.offsetHeight, m = spear; while (m && m !== pin) { tip += m.offsetTop; m = m.offsetParent }
        const drop = c[1] + zoom * (c1 - c[1]) + lift * (1 - zoom) - B * sc * (low ? .13 : wide ? -.02 : .1) - tip; spear.style.transform = `translate(-50%,calc(${(1 - g * g) * -130}% + ${drop}px))`;
        front.style.left = c[0] - bowl.offsetWidth / 2 + 'px'; front.style.top = c[1] - B / 2 + 'px'; front.style.transform = bowl.style.transform; fj.style.transform = jolt.style.transform; front.style.visibility = g > .55 && st.every(v => !v.off) ? 'visible' : 'hidden'; spear.style.opacity = g > 0 ? 1 : 0;
        const u = map(fin, .84, 1); cta.style.opacity = u; cta.style.visibility = u > .02 ? 'visible' : 'hidden'; end.style.zIndex = F ? 3 : 0; rack.style.pointerEvents = F ? 'none' : '';
      }, '30% 0px');
    }
  }

  /* the picket line keeps walking until you grab it */
  const march = $('.march');
  if (march && !calm) {
    let x = 0, stop = 0, k = 1, rest = 3, from = 0, to = 0; const u = march.firstElementChild, m = u.children.length;
    [...u.children].forEach(n => { const c = n.cloneNode(true); c.setAttribute('aria-hidden', 'true'); u.append(c) });
    const hold = () => { stop = performance.now() + 5000; march.classList.add('rest') };
    ['pointerdown', 'touchstart', 'wheel', 'keydown', 'focusin'].forEach(t => march.addEventListener(t, hold, { passive: true }));
    watch(march, (now, dt) => {
      if (dt > 1) return; if (now < stop) { x = march.scrollLeft; k = 1; rest = 0; return }
      march.classList.remove('rest'); const half = u.scrollWidth / 2, w = half / m;
      if (k >= 1) { if ((rest -= dt) > 0) return; if (x >= half - 2) x -= half; from = x; to = (Math.floor(x / w + .02) + 1) * w; k = 0 }
      k = Math.min(1, k + dt / .9); x = from + (to - from) * io(k); if (k >= 1) rest = 3; march.scrollLeft = x;
    }, '0px 0px -25% 0px');
  }

  /* menu page: filters */
  const chips = $$('.chip');
  if (chips.length) {
    const its = $$('.it').map(el => ({ el, t: el.dataset.t.split(' ') })), grps = $$('.grp'), nEl = $('[data-n]'), lab = $('[data-lab]'), all = $('[data-clear]'), none = $('.none'), board = $('.board'), on = new Set(), fl = chips.filter(c => c !== all), jumps = $$('[data-jump]');
    const fits = (t, s) => [...s].every(k => t.includes(k));
    const paint = () => {
      let c = 0; its.forEach(o => { const y = fits(o.t, on); o.el.hidden = !y; if (y) c++ });
      grps.forEach(g => { const k = $$('.it:not([hidden])', g).length; $('.gn b', g).textContent = k; g.hidden = !k; const j = jumps.find(a => a.dataset.jump === g.id); j.lastElementChild.textContent = k; j.classList.toggle('nil', !k); k ? j.removeAttribute('tabindex') : j.setAttribute('tabindex', -1) });
      fl.forEach(b => { const k = b.dataset.f, s = new Set(on); s.add(k); const m = its.filter(o => fits(o.t, s)).length; b.lastElementChild.textContent = m; b.setAttribute('aria-pressed', on.has(k)); b.classList.toggle('nil', !m && !on.has(k)) });
      ['shrimp', 'pig', 'chx'].forEach(k => board.classList.toggle('hl-' + k, on.has(k)));
      nEl.textContent = c; lab.textContent = on.size ? 'of 29' : 'on the menu'; all.setAttribute('aria-pressed', !on.size); none.hidden = !!c; here();
    };
    const under = el => el.getBoundingClientRect().top + scrollY - filt.offsetHeight + 1, top = () => { const y = under(board); if (scrollY > y) scrollTo({ top: y, behavior: 'instant' }) };
    const here = () => { if (!live()) return; const y = filt.offsetHeight + vh * .3; let c = null; grps.forEach(g => { if (!g.hidden && g.getBoundingClientRect().top < y) c = g.id }); jumps.forEach(a => { const o = a.dataset.jump === c && board.getBoundingClientRect().bottom > y; a.classList.toggle('here', o); o ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current') }) };
    addEventListener('scroll', here, { passive: true }); setTimeout(here, 0);
    jumps.forEach(a => a.addEventListener('click', e => { e.preventDefault(); const g = d.getElementById(a.dataset.jump), y = under(g); scrollTo({ top: y - (y < scrollY ? bar.offsetHeight : 0), behavior: calm ? 'instant' : 'smooth' }) }));
    fl.forEach(b => b.addEventListener('click', () => { const k = b.dataset.f; on.has(k) ? on.delete(k) : on.add(k); paint(); top() }));
    all.addEventListener('click', () => { const n = on.size; on.clear(); paint(); n ? top() : scrollTo({ top: under(board), behavior: calm ? 'instant' : 'smooth' }) });
    /* let the fork pick */
    const pick = $('[data-pick]'), dart = $('.dart'); let lastPick = null;
    let busy = false;
    pick.addEventListener('click', () => {
      const all = its.filter(o => !o.el.hidden), rest = all.filter(o => o !== lastPick), pool = rest.length ? rest : all; if (busy || !pool.length) return;
      busy = true; $$('.it.won').forEach(n => n.classList.remove('won')); dart.classList.remove('go');
      const o = lastPick = pool[Math.floor(Math.random() * pool.length)], r = o.el.getBoundingClientRect(); o.el.append(dart); void dart.offsetWidth; scrollTo({ top: r.top + scrollY - vh * .42, behavior: calm ? 'instant' : 'smooth' });
      let py = -1, still = 0; const t0 = performance.now();
      const wait = now => {
        still = Math.abs(scrollY - py) < 1 ? still + 1 : 0; py = scrollY; if (!live()) return; if (!calm && still < 7 && now - t0 < 2500) return requestAnimationFrame(wait);
        dart.classList.add('go'); setTimeout(() => { o.el.classList.add('won'); busy = false; const w = $('[data-said]'); if (w) w.textContent = 'The fork picked ' + $('h3', o.el).textContent }, calm ? 0 : 260);
      };
      requestAnimationFrame(wait);
    });
  }

  /* catering: tall cards stick by their lower edge so every line can be read */
  const cards = $$('.card');
  if (cards.length) { const fit = () => cards.forEach((c, i) => c.style.setProperty('--top', Math.min(74 + i * 10, innerHeight - c.offsetHeight - 14) + 'px')); fit(); addEventListener('resize', fit); addEventListener('load', fit); setTimeout(fit, 600) }

  /* booking: the ticket fills in as you type, the fork spikes it when you send */
  const form = $('form.pad');
  if (form) {
    const tk = $('#ticket'), pv = $('.pv'), F = form.elements, today = (() => { const t = new Date(); return new Date(t - t.getTimezoneOffset() * 6e4).toISOString().slice(0, 10) })(); F.date.min = today;
    const nice = v => { const t = new Date(v + 'T12:00'); return isNaN(t) ? '' : t.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) };
    const fill = () => { tk.classList.toggle('has', [...F].some(x => x.value)); ['name', 'email', 'event', 'place', 'date', 'heads', 'more'].forEach(k => { $(`[data-o=${k}]`, tk).textContent = k === 'date' ? (F.date.value ? nice(F.date.value) : '') : F[k].value }) };
    const wrong = {
      email: () => !F.email.value.trim() ? 'We need an email so we can write back.' : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(F.email.value.trim()) ? 'That email looks off. Check it once more.' : '',
      date: () => F.date.validity.badInput ? 'That date looks off. Check it once more.' : F.date.value && F.date.value < today ? 'That day already happened. Pick one ahead.' : '',
      heads: () => F.heads.value.trim() && !(/^\d+$/.test(F.heads.value.trim()) && +F.heads.value > 0) ? 'Just a number, 1 or more.' : ''
    };
    const mark = (k, m) => { const el = $('#e-' + k); el.textContent = m; el.hidden = !m; if (m) { F[k].setAttribute('aria-invalid', 'true'); F[k].setAttribute('aria-describedby', 'e-' + k) } else { F[k].removeAttribute('aria-invalid'); F[k].removeAttribute('aria-describedby') } };
    form.addEventListener('input', () => { fill(); tk.classList.remove('sent'); pv.hidden = true; Object.keys(wrong).forEach(k => { if (F[k].hasAttribute('aria-invalid')) mark(k, wrong[k]()) }) });
    form.addEventListener('submit', e => {
      e.preventDefault(); fill(); const bad = Object.keys(wrong).filter(k => { const m = wrong[k](); mark(k, m); return m });
      if (bad.length) { const f = F[bad[0]]; f.focus({ preventScroll: true }); f.parentElement.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); return }
      pv.hidden = false; tk.classList.remove('sent'); void tk.offsetWidth; tk.classList.add('sent'); tk.focus({ preventScroll: true }); tk.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
    });
  }
  requestAnimationFrame(loop);

  /* what are you fed up with: the word drops onto the fork and stays there */
  const rant = $('[data-rant]');
  if (rant) {
    const sk = $('.skew', rant), fb = $('.fb', rant), ff = $('.ff', rant), box = $('.slips', rant), inp = $('input', rant), rsay = $('.rsay', rant);
    const SAY = ['Stabbed.', 'Feel better?', 'Keep going.', 'Get it all out.', 'Okay, you need a mac bowl.'], T = [-3.2, 2.4, -1.6, 3, -2.2];
    let slips = [], raf = 0, used = false;
    /* the fork shows in front of a slip only from its top edge down to where the prongs go in */
    const pierce = () => { const f0 = fb.offsetTop, w = fb.offsetWidth, P = slips.filter(s => s.k).map(s => `M-20 ${s.y - f0 - 4}H${w + 20}V${s.y - f0 + s.h * .2}H-20Z`).join(''); ff.style.clipPath = P ? `path("${P}")` : '' };
    const place = s => { s.el.style.transform = `translate(-50%,${s.y.toFixed(1)}px) rotate(${s.r.toFixed(2)}deg)` };
    const spot = i => { const h = slips[0] ? slips[0].h : 54, H = sk.clientHeight, step = Math.min(h + 5, (H - fb.offsetTop - 34 - h) / 4); return H - h - 12 - i * step };
    const run = now => {
      raf = 0; let busy = false;
      slips.forEach((s, i) => {
        if (s.done) return; busy = true; s.t0 = s.t0 || now;
        const t = (now - s.t0) / 1000, to = spot(i), tip = fb.offsetTop - s.h * .3;
        if (t < .2) { s.y = -s.h * 1.6 + (tip + s.h * 1.6) * (t / .2) * (t / .2); s.r = s.turn * 3 } // falls onto the tips
        else if (t < .29) { s.y = tip; s.r = s.turn * 2.4; if (!s.hit) { s.hit = 1; sk.classList.remove('hit'); void sk.offsetWidth; sk.classList.add('hit') } } // the prongs bite
        else { const u = clamp((t - .29) / .42, 0, 1), q = 1 - Math.pow(1 - u, 3); s.k = 1; s.y = tip + (to - tip) * q; s.r = s.turn * (2.4 - 1.4 * q); if (u >= 1) s.done = true }
        place(s);
      });
      pierce(); if (busy) raf = requestAnimationFrame(run);
    };
    const stab = w => {
      w = w.trim(); if (!w) return false;
      if (slips.length >= 5) { // a full fork gets shaken clean
        slips.forEach((s, i) => { s.el.animate([{ transform: s.el.style.transform }, { transform: `translate(${i % 2 ? 60 : -160}%,${s.y + 260}px) rotate(${i % 2 ? 50 : -50}deg)` }], { duration: calm ? 1 : 460, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards' }).onfinish = () => s.el.remove() });
        slips = [];
      }
      const el = d.createElement('div'); el.className = 'slip c' + slips.length % 3; el.textContent = w; box.appendChild(el);
      const h = el.offsetHeight, max = sk.clientWidth - 36; el.style.height = h + 'px';
      if (el.offsetWidth > max) el.style.fontSize = Math.floor(parseFloat(getComputedStyle(el).fontSize) * max / el.offsetWidth * .97) + 'px';
      const s = { el, h, y: -200, r: 0, k: 0, turn: T[slips.length] }; slips.push(s);
      if (calm) { s.k = 1; s.done = true; s.y = spot(slips.length - 1); s.r = s.turn; place(s); pierce() } else if (!raf) raf = requestAnimationFrame(run);
      rsay.textContent = SAY[slips.length - 1]; return true;
    };
    $('.rf', rant).addEventListener('submit', e => { e.preventDefault(); used = true; if (stab(inp.value)) { inp.value = ''; inp.blur() } else inp.focus() });
    $$('.rc button', rant).forEach(b => b.addEventListener('click', () => { used = true; stab(b.textContent) }));
    addEventListener('resize', () => { slips.forEach((s, i) => { if (s.done) { s.y = spot(i); place(s) } }); pierce() });
    new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); setTimeout(() => { if (!used) { stab('Cooking dinner'); rsay.textContent = 'Your turn.' } }, 500) } }, { threshold: .6 }).observe(sk);
  }
})();
