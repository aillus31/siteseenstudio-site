/* How high can you stack? A scoop swings over the cone, a tap drops it. The dashed lines are what each cart carries. */
(function () {
  var sec = document.querySelector('.stk'); if (!sec || !window.OSG) return;
  var bt = sec.querySelector('.stk-b'), w = sec.querySelector('.stk-w'), say = sec.querySelector('.stk-say'), use = sec.querySelector('.stk-use'), re = sec.querySelector('.stk-re'), O = window.OSG;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, MAX = 9, STEP = .5;
  var FIRST = ['Pistachio', 'Unicorn', 'Limoncello Sorbet', 'Triple Chocolate', 'Lavender and Honey', 'Passion Fruit', 'Fresh Mint Cookie', 'Salted Caramel Pecan', 'Raspberry Cheesecake'];
  function idx(t) { for (var i = 0; i < O.all.length; i++) if (O.all[i][0] === t) return i; return -1; }
  var order = FIRST.map(idx).filter(function (i) { return i >= 0; }), W, H, U, cam = 0, st = [], cur = null, drop = null, gone = [], wob = 0, state = 'play', t0 = 0, last = 0, on = false, raf = 0;
  w.innerHTML = '<span class="stk-l" data-n="3"><b>Lina, 3</b></span><span class="stk-l" data-n="4"><b>Doris Daisy, 4</b></span><span class="stk-l" data-n="9"><b>Rocco, 9</b></span><span class="stk-c"><svg viewBox="0 0 100 116"><path d="M6 6L94 6L55 108C53 113 47 113 45 108Z" fill="#e2b170" stroke="#20222b" stroke-width="6" stroke-linejoin="round"/><path d="M14 22L52 104M30 9L66 78M52 9L79 52M72 9L87 28M86 22L48 104M70 9L34 78M48 9L21 52M28 9L13 28" stroke="#20222b" stroke-width="3.4" fill="none"/></svg></span>';
  var cone = w.querySelector('.stk-c'), num = bt.querySelector('.stk-n'), lines = [].slice.call(w.querySelectorAll('.stk-l'));
  function size() { W = bt.clientWidth; H = bt.clientHeight; U = Math.min(W * .34, H * .3, 190); cone.style.width = U * .84 + 'px'; [cur, drop].concat(st, gone).forEach(function (s) { if (s) s.el.style.width = U + 'px'; }); }
  /* heights are in scoops: 0 is the rim of the cone */
  function baseY() { return H - U * .84 * 1.16 - 6; }
  function yOf(k) { return baseY() - U * .62 - k * U * STEP; }
  function make() { var f = order[st.length], el = document.createElement('span'); el.className = 'stk-s'; el.innerHTML = O.art(O.all[f]); el.style.width = U + 'px'; el.style.zIndex = 5 + st.length; w.appendChild(el); return { f: f, el: el, x: 0, y: 0, r: 0 }; }
  function put(s, x, y, r, sq) { s.el.style.transform = 'translate(' + (W / 2 + x * U - U / 2).toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + (r || 0).toFixed(2) + 'deg)' + (sq ? ' scale(' + (1 + sq).toFixed(3) + ',' + (1 - sq).toFixed(3) + ')' : ''); }
  function text(k) { return k === 1 ? 'One. Keep going.' : k === 2 ? 'Two flavors.' : k === 3 ? 'Three. That fills Lina.' : k === 4 ? 'Four. That fills Doris Daisy.' : k < 9 ? k + ' flavors. Only Rocco carries that many.' : 'All nine. That’s a full Rocco!'; }
  function end(k) { state = k >= MAX ? 'won' : 'over'; if (k >= MAX) { var tall = H - yOf(MAX - 1) + 34; w.style.transform = 'scale(' + Math.min(1, H / tall).toFixed(3) + ')'; } /* step back and see the whole thing */ if (state === 'over') say.textContent = !k ? 'Splat. Try again.' : 'Splat! You stacked ' + k + (k === 1 ? ' flavor.' : ' flavors.'); use.disabled = !k; }
  function tap() { if (state === 'over' && !gone.length || state === 'won') return state === 'over' && reset(); if (state !== 'play' || !cur) return; drop = cur; cur = null; drop.v = 0; }
  function reset() { w.style.transform = ''; st.concat(gone, cur ? [cur] : [], drop ? [drop] : []).forEach(function (s) { s.el.remove(); }); st = []; gone = []; drop = null; wob = 0; state = 'play'; num.textContent = 0; use.disabled = true; say.textContent = 'Tap to drop a scoop.'; lines.forEach(function (l) { l.classList.remove('on'); }); cur = make(); go(); }
  function frame(t) {
    raf = 0; var dt = Math.min(.034, (t - last) / 1000 || .016); last = t; t0 += dt; var k = st.length;
    var want = state === 'won' ? 0 : Math.max(0, (k - Math.max(1, (H - U * 2.3) / (U * STEP) - .2)) * U * STEP); cam += (want - cam) * Math.min(1, dt * 5); wob *= Math.pow(.12, dt);
    var lean = st.length ? st[st.length - 1].x : 0, sway = function (i) { return (Math.sin(t0 * 2.1) * (.0028 + Math.abs(lean) * .006) + wob * Math.sin(t0 * 13) * .012) * i * i * .5; };
    cone.style.transform = 'translate(' + (W / 2 - U * .42) + 'px,' + (baseY() + cam) + 'px)';
    lines.forEach(function (l) { var ly = yOf(+l.dataset.n - 1) + cam + U * .04; l.style.transform = 'translateY(' + ly.toFixed(1) + 'px)'; l.classList.toggle('up', state !== 'won' && ly < U * 1.12); });
    st.forEach(function (s, i) { s.sq = (s.sq || 0) * Math.pow(.002, dt); put(s, s.x + sway(i + 1), yOf(i) + cam, sway(i + 1) * 30, s.sq); });
    if (cur) { var sp = 1.55 + k * .13, amp = Math.min(1.12, (W / U - 1.02) / 2); cur.x = calm ? Math.sin(t0 * .9) * amp : Math.sin(t0 * sp) * amp; cur.y = U * .1; cur.r = -Math.cos(t0 * sp) * 7; put(cur, cur.x, cur.y, cur.r); }
    if (drop) { drop.v += dt * H * 5.2; drop.y += drop.v * dt; var ty = yOf(k) + cam, tx = k ? st[k - 1].x + sway(k) : 0, d = drop.x - tx;
      if (drop.y >= ty) { if (Math.abs(d) < (k ? .46 : .4)) { drop.y = ty; drop.x = (k ? st[k - 1].x : 0) + (Math.abs(d) < .09 ? 0 : d); drop.sq = .16; wob = Math.min(1.4, .35 + Math.abs(d) * 2.4); st.push(drop); drop = null; k = st.length; num.textContent = k; say.textContent = text(k); lines.forEach(function (l) { l.classList.toggle('on', k >= +l.dataset.n); }); if (navigator.vibrate) try { navigator.vibrate(12); } catch (e) { } if (k >= MAX) end(k); else { cur = make(); use.disabled = false; } }
        else { drop.vx = d * 3.4; drop.vr = d * 420; drop.v *= Math.abs(d) < .95 ? -.12 : 1; gone.push(drop); drop = null; end(k); } }
      else put(drop, drop.x, drop.y, 0, -.05); }
    gone = gone.filter(function (g) { g.v += dt * H * 3.4; g.y += g.v * dt; g.x += g.vx * dt; g.r += g.vr * dt; put(g, g.x, g.y, g.r); if (g.y < H + U) return true; g.el.remove(); return false; });
    if (state === 'over' && !gone.length && say.textContent.slice(-4) !== 'ain.') say.textContent += ' Tap to try again.';
    if (on) go();
  }
  function go() { if (!raf && on) raf = requestAnimationFrame(frame); }
  bt.addEventListener('click', tap); re.addEventListener('click', reset);
  use.addEventListener('click', function () { O.use(st.map(function (s) { return s.f; })); var y = document.getElementById('services').getBoundingClientRect().top + scrollY; scrollTo({ top: y - (innerWidth < 900 ? 64 : 90), behavior: calm ? 'auto' : 'smooth' }); });
  size(); cur = make(); addEventListener('resize', size);
  new IntersectionObserver(function (e) { on = e[0].isIntersecting; last = performance.now(); go(); }, { rootMargin: '80px' }).observe(bt);
})();
