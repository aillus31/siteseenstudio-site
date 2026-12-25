(() => {
"use strict";
const gen = window.__gen = (window.__gen || 0) + 1, alive = () => window.__gen === gen;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement; root.classList.add("js"); root.classList.remove("leaving");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const ease = t => 1 - Math.pow(1 - t, 3);

// colors are mixed by hue (OKLCH), so coral to mint passes through yellow and never through mud
const lin = v => (v /= 255) <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4), gam = v => Math.round(255 * clamp(v <= .0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - .055, 0, 1));
const toLch = x => {
  const [r, g, b] = [1, 3, 5].map(i => lin(parseInt(x.substr(i, 2), 16))), l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  const a = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, q = .0259040371 * l + .7827717662 * m - .808675766 * s; return [.2104542553 * l + .793617785 * m - .0040720468 * s, Math.hypot(a, q), (Math.atan2(q, a) + 2 * Math.PI) % (2 * Math.PI)];
};
const toRgb = ([L, C, h]) => {
  const a = C * Math.cos(h), q = C * Math.sin(h), l = Math.pow(L + .3963377774 * a + .2158037573 * q, 3), m = Math.pow(L - .1055613458 * a - .0638541728 * q, 3), s = Math.pow(L - .0894841775 * a - 1.291485548 * q, 3);
  return `rgb(${gam(4.0767416621 * l - 3.3077115913 * m + .2309699292 * s)},${gam(-1.2684380046 * l + 2.6097574011 * m - .3413193965 * s)},${gam(-.0041960863 * l - .7034186147 * m + 1.707614701 * s)})`;
};

// what the visitor picked so far: kept in the window (one-file version), in the tab (folder version) and in the link (for a link somebody copies)
const none = () => ({ bars: [], gate: 0, guests: 0, pack: "" });
const pick = window.__cw = window.__cw || (() => { try { return Object.assign(none(), JSON.parse(sessionStorage.getItem("cw-pick") || "{}")); } catch (e) { return none(); } })();
const tail = p => { const t = [p.bars.join("+") || "any", p.gate ? "g" + Math.round(p.gate * 10) : "", p.guests ? "n" + p.guests : "", p.pack].filter(Boolean).join("-"); return t === "any" ? "" : "#" + t; };
const read = h => { const p = none(), b = h.replace(/^#/, "").split("-"); p.bars = b[0].split("+").filter(x => /^(chuglette|veedub|wander|blue|hummingbird|chugster|lady|hawk)$/.test(x)); b.slice(1).forEach(x => { if (/^g\d+$/.test(x)) p.gate = +x.slice(1) / 10; else if (/^n\d+$/.test(x)) p.guests = +x.slice(1); else if (/^(sip|gulp|guzzle)$/.test(x)) p.pack = x; }); return p; };
let atGate = null; // the gate fills this in: every button that names a bar sends exactly that bar
const what = a => a.hasAttribute("data-fitcta") && atGate ? Object.assign({}, pick, atGate()) : a.hasAttribute("data-pkcta") ? Object.assign({}, pick, { pack: a.dataset.pack || "" }) : a.dataset.bar ? Object.assign({}, pick, { bars: [a.dataset.bar] }) : pick;
const linkQuotes = () => $$("[data-quote]").forEach(a => a.setAttribute("href", "quote.html" + tail(what(a))));
const keep = p => { Object.assign(pick, p); try { sessionStorage.setItem("cw-pick", JSON.stringify(pick)); } catch (e) {} linkQuotes(); };
document.addEventListener("click", e => { const a = e.target.closest("a[data-quote]"); if (a) keep(what(a)); }, true);

// a bar shows up when its picture is there, never as loose wheels
const ready = w => { const im = $(".bd>img", w), ok = () => w.classList.add("in"); if (im.complete) ok(); else { im.addEventListener("load", ok, { once: true }); im.addEventListener("error", ok, { once: true }); } };
$$(".wg").forEach(ready);

// a wagon that moves x pixels turns each wheel by exactly x / radius
const wheelsOf = el => $$(".wh", el).map(w => ({ img: w.firstElementChild, r: +w.dataset.r }));
const roll = (ws, width, px) => { for (const w of ws) w.img.style.transform = `rotate(${(px / (w.r * width)).toFixed(4)}rad)`; };

/* ---- one scroll loop for everything that follows the page ---- */
const sizers = [], STREET = 1649 / 300; const jobs = []; let queued = false, vh = innerHeight, vw = root.clientWidth;
const run = () => { queued = false; if (!alive()) return; for (const j of jobs) j(); };
const ask = () => { if (!queued) { queued = true; requestAnimationFrame(run); } };
addEventListener("scroll", ask, { passive: true });
addEventListener("resize", () => { vh = innerHeight; vw = root.clientWidth; sizers.forEach(f => f()); ask(); });

const seen = (els, fn, opt) => { const o = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { fn(e.target); o.unobserve(e.target); } }), opt || { threshold: .3 }); els.forEach(e => o.observe(e)); };

/* ---- header takes the color of whatever is under it ---- */
const big1 = $("[data-herocta]"), hd = $(".hd"), blocks = $$("section[data-c],footer[data-c]");
jobs.push(() => {
  let on = blocks[0]; for (const b of blocks) if (b.getBoundingClientRect().top <= 34) on = b;
  const c = on.dataset.c, live = c === "hero";
  hd.classList.toggle("live", live); hd.style.setProperty("--hb", live ? "var(--c)" : c); hd.classList.toggle("dark", c === "#1d4c57"); hd.classList.toggle("light", c === "#fff8ec");
  if (big1) hd.classList.toggle("first", big1.getBoundingClientRect().bottom > 70); // the big quote button is still on screen: one is enough
});

/* ---- drawer ---- */
const menu = $(".menu.open"), shut = $(".menu.shut"), drawer = $("#drawer"), rest = $$("main,.ft");
const setMenu = o => {
  if (o) { drawer.hidden = false; void drawer.offsetWidth; }
  const was = document.body.classList.contains("menu-open"); document.body.classList.toggle("menu-open", o); root.classList.toggle("lock", o); menu.setAttribute("aria-expanded", o); rest.forEach(x => { x.inert = o; }); if (o !== was) (o ? shut : menu).focus({ preventScroll: true });
  if (!o) setTimeout(() => { if (alive() && !document.body.classList.contains("menu-open")) drawer.hidden = true; }, 600);
};
menu.addEventListener("click", () => setMenu(true)); shut.addEventListener("click", () => setMenu(false));
$("[data-close]").addEventListener("click", () => setMenu(false)); $("[data-close]").addEventListener("touchmove", e => e.preventDefault(), { passive: false }); root.classList.remove("lock");
drawer.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); }); $(".hq").addEventListener("click", () => setMenu(false));
document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });

seen($$(".lights").filter(l => !l.closest("[data-duo]")), l => setTimeout(() => l.classList.add("lit"), 250), { threshold: .1 });

/* ---- hero: the fleet drives by ---- */
const hero = $("[data-hero]");
if (hero) {
  const stage = $(".stage", hero), slots = $$(".slot", hero), names = $$(".nm", hero), N = slots.length, cta = $("[data-herocta] [data-the]"), ctaA = $("[data-herocta]"), spec = $(".spec", hero), pv = $(".prev span", hero), nx = $(".next span", hero);
  const lch = slots.map(s => toLch(s.dataset.c)), Z = slots.map(s => +s.dataset.z), wg = slots.map(s => $(".wg", s)), bd = slots.map(s => $(".bd", s)), wh = slots.map(wheelsOf);
  const street = $(".street", stage), dash = $(".dashes", stage); let tile = 1500, gap = 300, U = 340, W_ = [], X1 = [], pos = 0, vel = 0, target = 0, tilt = 0, tv = 0, cur = -1, going = false, last = 0, k = 58, c = 12.5, drag = null, visible = true;
  const mod = i => ((i % N) + N) % N;
  const size = () => {
    U = slots[0].offsetWidth; tile = street.offsetHeight * STREET; const sw = stage.clientWidth, sh = stage.clientHeight, road = parseFloat(getComputedStyle(slots[0]).bottom) || 26;
    gap = vw < 900 ? sw * .775 : Math.max(sw * .5, U * .98); const room = vw < 900 ? .82 : vh < 800 ? .7 : .76;
    wg.forEach((w, i) => { const ar = w.offsetHeight / Math.max(1, w.offsetWidth) || .7, max = (sh - road) * room; let ww = U * Z[i]; if (ww * ar > max) ww = max / ar; w.style.width = ww + "px"; W_[i] = ww;
      const nh = names[i].offsetHeight, wt = sh - road - ww * ar; names[i].style.top = Math.max(wt - nh * (vw < 900 ? .62 : .57), -nh * (vw < 600 ? .1 : vw < 900 ? -.04 : .02)) + "px"; const n = ww * .8; X1[i] = vw < 900 ? sw / 2 - Math.min(38, n * .3) + n / 2 : sw / 2 - n * .46 + n / 2; });
    draw();
  };
  const draw = () => {
    const sw = stage.clientWidth;
    for (let i = 0; i < N; i++) {
      let d = i - pos; d -= Math.round(d / N) * N; const a = Math.abs(d), on = a < 1.65;
      slots[i].style.visibility = on ? "visible" : "hidden"; names[i].style.opacity = a < .62 ? (1 - a * 1.6).toFixed(3) : 0;
      if (!on) continue;
      const s = 1 - .2 * Math.min(1, a), x = Math.sign(d) * (Math.min(1, a) * X1[i] + Math.max(0, a - 1) * gap); slots[i].style.transform = `translate3d(${x.toFixed(2)}px,${(-14 * Math.min(1, a)).toFixed(2)}px,0) scale(${s.toFixed(4)})`; slots[i].style.transformOrigin = "50% 100%"; slots[i].style.zIndex = a < .5 ? 2 : 1;
      roll(wh[i], W_[i] * s, x); bd[i].style.transform = `rotate(${(tilt * .5).toFixed(3)}deg)`;
      names[i].style.transform = `translateX(calc(-50% + ${(d * sw * .9).toFixed(1)}px))`;
    }
    const far = pos * gap; street.style.transform = `translate3d(${(-(((far * .42 + tile * (vw < 900 ? .19 : .108)) % tile) + tile) % tile).toFixed(1)}px,0,0)`; dash.style.transform = `translate3d(${(-((far % 92) + 92) % 92).toFixed(1)}px,0,0)`;
    const f = Math.floor(pos), t = pos - f, A = lch[mod(f)], B = lch[mod(f + 1)]; const lift = Math.sin(Math.PI * t) * Math.min(1, Math.abs(A[2] - B[2]) / 1.5); root.style.setProperty("--c", toRgb(A.map((v, i) => lerp(v, B[i], t) + [.055, .032, 0][i] * lift)));
    const n = mod(Math.round(pos)); if (n !== cur) { cur = n; label(); }
  };
  const label = () => {
    const s = slots[cur].dataset; cta.textContent = s.the; spec.innerHTML = `<b>${s.n}</b><span>${s.spec.split("|").map(x => `<i>${x}</i>`).join("")}</span>`; pv.textContent = slots[mod(cur - 1)].dataset.n; nx.textContent = slots[mod(cur + 1)].dataset.n; ctaA.dataset.bar = s.s; linkQuotes();
  };
  const tick = now => {
    if (!alive()) return; const dt = Math.min(.032, (now - last) / 1000 || .016); last = now; const v0 = vel;
    if (!drag) { vel += (-k * (pos - target) - c * vel) * dt; pos += vel * dt; }
    const acc = (vel - v0) / dt; tv += (-150 * tilt - 11 * tv + clamp(acc, -14, 14) * 5.5) * dt; tilt = clamp(tilt + tv * dt, -2.4, 2.4);
    if (!drag && Math.abs(pos - target) < .0006 && Math.abs(vel) < .002 && Math.abs(tilt) < .01) { pos = target; vel = tilt = tv = 0; going = false; k = 58; c = 12.5; draw(); return; }
    draw(); requestAnimationFrame(tick);
  };
  const go = () => { if (!going) { going = true; last = performance.now(); requestAnimationFrame(tick); } };
  const chose = () => keep({ bars: [slots[mod(Math.round(target))].dataset.s] });
  const to = n => { target = n; chose(); if (calm) { pos = n; draw(); } else go(); };
  $(".prev", hero).addEventListener("click", () => to(Math.round(target) - 1)); $(".next", hero).addEventListener("click", () => to(Math.round(target) + 1));
  stage.addEventListener("pointerdown", e => { if (e.button) return; drag = { x: e.clientX, y: e.clientY, p: pos, moved: false, id: e.pointerId, lx: e.clientX, lt: e.timeStamp, v: 0 }; if (going && Math.abs(vel) < .3) vel = 0; });
  stage.addEventListener("pointermove", e => {
    if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x;
    if (!drag.moved) { if (Math.abs(dx) < 7) return; drag.moved = true; drag.x = e.clientX; drag.p = pos; stage.setPointerCapture(e.pointerId); stage.classList.add("drag"); go(); return; }
    const dt = Math.max(1, e.timeStamp - drag.lt); drag.v = lerp(drag.v, -(e.clientX - drag.lx) / gap / dt * 1000, .5); drag.lx = e.clientX; drag.lt = e.timeStamp;
    const np = drag.p - (e.clientX - drag.x) / gap; vel = drag.v; pos = np;
  });
  // tap the bar in the middle and it says hello, in the words of its own page
  const beep = $(".beep", stage), CAB = { chuglette: .2, chugster: .22, blue: .62, veedub: .3, wander: .5, lady: .5, hummingbird: .5, hawk: .3 };
  const honk = (y, words) => {
    const w = wg[cur], top = stage.clientHeight - (parseFloat(getComputedStyle(slots[0]).bottom) || 26) - w.offsetHeight; if (y < top - 10 || Math.abs(pos - target) > .1) return;
    beep.textContent = words || slots[cur].dataset.hi; const bw = beep.offsetWidth / 2 + 10, sw = stage.clientWidth; beep.style.left = clamp(sw / 2 + (CAB[slots[cur].dataset.s] - .5) * w.offsetWidth, bw, sw - bw) + "px"; beep.style.top = Math.max(4, top - beep.offsetHeight * (beep.offsetHeight < 40 ? .3 : .62)) + "px";
    beep.classList.remove("go1", "go2"); void beep.offsetWidth; beep.classList.add(words ? "go1" : "go2"); stage.classList.add("hi"); clearTimeout(beep.t); beep.t = setTimeout(() => stage.classList.remove("hi"), words ? 1250 : 2350); // the name steps aside while the bar talks
    if (!calm) { tv = tv > 0 ? 46 : -46; bd[cur].parentElement.animate([{ translate: "0 0" }, { translate: "0 -13px", offset: .28, easing: "ease-in" }, { translate: "0 0", offset: .55 }, { translate: "0 -4px", offset: .74 }, { translate: "0 0" }], { duration: 520, easing: "ease-out" }); go(); }
  };
  const up = e => {
    if (!drag) return; const d = drag; drag = null; stage.classList.remove("drag");
    if (d.moved) { target = clamp(Math.round(pos + clamp(d.v, -6, 6) * .22), Math.round(d.p) - 2, Math.round(d.p) + 2); if (calm) to(target); else { chose(); go(); } }
    else if (e.type === "pointerup") { const r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width; if (x < .16 || (vw >= 900 && x < .27)) to(Math.round(target) - 1); else if (x > .84 || (vw >= 900 && x > .73)) to(Math.round(target) + 1); else honk(e.clientY - r.top); }
  };
  stage.addEventListener("pointerup", up); stage.addEventListener("pointercancel", up);
  sizers.push(size); size(); if (document.fonts) document.fonts.ready.then(() => alive() && size());
  const start = Math.max(0, slots.findIndex(s => s.dataset.s === pick.bars[0]));
  if (calm) { pos = target = start; draw(); } else { pos = start - 2; target = start; k = 9; c = 5.6; draw();
    const first = $(".bd>img", slots[start]), roll1 = () => { if (!alive() || going) return; go(); const t = setInterval(() => { if (!alive() || drag || target !== start) { clearInterval(t); return; } if (!going) { clearInterval(t); if (scrollY < vh * .4) honk(1e4, "beep beep!"); } }, 120); };
    const wait = setTimeout(roll1, 6000), set = () => { clearTimeout(wait); setTimeout(roll1, 300); }; if (first.complete) set(); else first.addEventListener("load", set, { once: true }); // drive only when the bar itself has arrived
  }
}

/* ---- the garden gate: drag it, and whatever fits drives in ---- */
const fit = $("[data-fit]");
if (fit) {
  const yard = $("[data-gate]", fit), gr = $("[name=gate]", fit), ng = $("[name=guests]", fit), wide = $("[data-wide]", fit), verdict = $("[data-verdict]", fit), more = $("[data-more]", fit), label = $("[data-fitlabel]", fit), foot1 = $(".tape i", yard);
  const T = {}; $$("[data-pick]", fit).forEach(b => { T[b.dataset.pick] = { b, need: +b.dataset.need, the: b.dataset.the }; });
  const car = el => ({ el, s: el.dataset.y || el.dataset.two, two: !!el.dataset.two, ws: wheelsOf(el), need: parseFloat(el.style.getPropertyValue("--need")), dir: (el.dataset.y || el.dataset.two) === "blue" ? -1 : 1, x: 0, v: 0, on: false, w: 1, base: 0, knock: 0 });
  const cars = $$(".yw", yard).map(car);
  let f = 36, want = 6, shown = 6, chosen = "chuglette", wish = "", second = "", going = false, last = 0, intro = true;
  const half = () => shown * f / 2;
  let tall = 390, pair = 0, read = 0, wmax = 1, side = 195, sw = 62; const scale = c => c.two ? 1 : Math.min(clamp(shown / c.need, .9, 1.3), tall * .49 / c.h) * (1 - .15 * pair); // wagons are drawn 1.3x and scaled down, so they stay sharp
  const off = c => half() + c.w * scale(c) * .62 + 12;
  const paint = () => {
    yard.style.setProperty("--w", (shown * f).toFixed(1) + "px"); const n = Math.round(shown * 2) / 2; if (n !== read) { read = n; wide.innerHTML = Math.floor(n) + (n % 1 ? "<small>.5</small>" : "") + " ft"; }
    const room = side - shown * f / 2, big = sw > 80; yard.style.setProperty("--o", clamp(room / sw, 0, 1).toFixed(3)); yard.style.setProperty("--l", clamp((room - (big ? 18 : 8)) / (big ? 72 : 48), 0, 1).toFixed(3));
    wide.style.transform = `translateX(-50%) scale(${clamp(shown * f * .92 / wmax, .2, 1.05).toFixed(3)})`;
    cars.forEach(c => {
      const o = off(c), hid = !c.on && !c.knock && Math.abs(c.x) >= o - 1; c.el.classList.toggle("on", !hid); if (hid) return;
      const k = scale(c), b = (c.two ? Math.min(c.base, .49 - c.w / 2 / (shown * f)) : c.base * pair) * shown * f; c.el.style.transform = `translate3d(${(c.x + b).toFixed(1)}px,0,0) scale(${(k / 1.3).toFixed(4)})`; roll(c.ws, c.w * k, c.x);
    });
  };
  const tick = now => {
    if (!alive()) return; const dt = Math.min(.032, (now - last) / 1000 || .016); last = now; let busy = false;
    const g = want - shown; if (Math.abs(g) > .004) { shown += g * Math.min(1, dt * 16); busy = true; } else shown = want;
    const q = (cars.some(c => c.two && c.on) ? 1 : 0) - pair; if (Math.abs(q) > .004) { pair += q * Math.min(1, dt * 7); busy = true; } else pair += q;
    for (const c of cars) {
      if (c.knock) { // too wide: drive up, bump the post, back out
        const was = c.knock; c.knock += dt / 1.5; const t = c.knock - 1, o = off(c), k = c.w * scale(c), stop = half() + k / 2 - Math.min(k * .2, half() * .62), p = t < .3 ? ease(t / .3) : t < .6 ? 1 : 1 - Math.pow((t - .6) / .4, 2);
        c.x = c.dir * (lerp(o, stop, clamp(p, 0, 1)) + (t > .3 && t < .6 ? Math.sin((t - .3) * 80) * 6 * (.6 - t) / .3 : 0)); c.v = 0; if (was - 1 < .26 && t >= .26) yard.animate([{ transform: "none" }, { transform: `translateX(${-7 * c.dir}px)` }, { transform: `translateX(${5 * c.dir}px)` }, { transform: `translateX(${-3 * c.dir}px)` }, { transform: "none" }], { duration: 380 });
        if (t >= 1) { c.knock = 0; c.x = c.dir * o; c.el.classList.remove("knock"); } busy = true; continue;
      }
      const goal = c.on ? 0 : -c.dir * off(c); if (!c.on && Math.abs(c.x) >= off(c) - 1) continue;
      c.v += (-34 * (c.x - goal) - 10.2 * c.v) * dt; c.x += c.v * dt;
      if (Math.abs(c.x - goal) > .3 || Math.abs(c.v) > 3) busy = true; else { c.x = goal; c.v = 0; }
    }
    paint(); if (busy) requestAnimationFrame(tick); else going = false;
  };
  const go = () => {
    if (calm) { shown = want; pair = cars.some(c => c.two && c.on) ? 1 : 0; cars.forEach(c => { c.x = c.on ? 0 : off(c) * 2; }); paint(); return; }
    if (!going) { going = true; last = performance.now(); requestAnimationFrame(tick); }
  };
  const best = g => g >= 8 ? "wander" : g >= 6 ? "chuglette" : g >= 3.5 ? "hummingbird" : "";
  const say = () => {
    const g = +gr.value, n = +ng.value, sorry = wish && T[wish].need > g ? wish : ""; chosen = wish && !sorry ? wish : best(g);
    second = n > 150 && chosen ? (chosen === "hummingbird" ? "hawk" : "hummingbird") : "";
    cars.forEach(c => {
      const on = c.two ? c.s === second : c.s === chosen; if (on && c.knock) { c.knock = 0; c.el.classList.remove("knock"); } c.base = c.two ? .29 : -.075;
      if (on && !c.on && (Math.abs(c.x) >= off(c) - 1 || !c.el.classList.contains("on"))) { c.x = c.dir * off(c); c.v = 0; }
      c.on = on;
    });
    for (const s in T) { const t = T[s], no = t.need > g; t.b.classList.toggle("no", no); t.b.setAttribute("aria-pressed", s === chosen); t.b.querySelector("small").textContent = (no ? "needs " : "") + t.need + " ft"; }
    $("[data-gn]", fit).textContent = n; gr.setAttribute("aria-valuetext", g + " feet");
    const cap = t => t.charAt(0).toUpperCase() + t.slice(1), who = chosen ? T[chosen].the : "", ft = v => String(v).replace(".5", "½").replace(/^0/, "");
    const fits = Object.values(T).filter(t => t.need <= g).length - 1, both = second ? ` and ${T[second].the}` : fits > 0 && !sorry ? ` and ${fits} more` : "";
    verdict.textContent = (sorry ? `${cap(T[sorry].the)} needs ${ft(T[sorry].need)} ft, yours is ${ft(g)}. ` : "") + (chosen ? `${cap(who)}${both} ${both ? "roll" : "rolls"} right in.` : sorry ? "" : "The tap bikes need 3½ ft. Not sure? Please send photos.");
    more.textContent = n < 50 ? "Under 50 guests, ask about the Itty Bitty." : n < 200 ? "Over 150 guests, a second bar is highly recommended." : "200 guests or more requires a second bar.";
    label.textContent = !chosen ? "Ask us about your space" : second ? "Get a quote with both bars" : "Get a quote with " + who; want = g;
    if (!intro) keep(atGate()); else linkQuotes();
    go();
  };
  atGate = () => { const b = { bars: [chosen, second].filter(Boolean) }; return intro ? b : Object.assign(b, { gate: +gr.value, guests: +ng.value }); };
  const mine = () => { intro = false; };
  const bump = s => { const c = cars.find(x => !x.two && x.s === s); if (calm || c.on || c.knock) return; c.x = c.dir * off(c); c.knock = 1; c.el.classList.add("knock"); go(); };
  gr.addEventListener("input", () => { mine(); say(); }); ng.addEventListener("input", () => { mine(); say(); });
  $$("[data-pick]", fit).forEach(b => b.addEventListener("click", () => {
    mine(); wish = b.dataset.pick; say(); if (T[wish].need > +gr.value) bump(wish); // the gate keeps the width they set
    if (yard.getBoundingClientRect().bottom < 240) yard.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
  }));
  let d = null;
  yard.addEventListener("pointerdown", e => { const r = yard.getBoundingClientRect(); d = { x: e.clientX, f: +gr.value, s: e.clientX > r.left + r.width / 2 ? 1 : -1, on: false }; });
  yard.addEventListener("pointermove", e => {
    if (!d) return; const dx = e.clientX - d.x;
    if (!d.on) { if (Math.abs(dx) < 5) return; d.on = true; yard.setPointerCapture(e.pointerId); mine(); d.x = e.clientX; }
    const v = clamp(d.f + (e.clientX - d.x) * d.s * 2 / f, 3, 10); gr.value = v; say(); want = v; go();
  });
  const drop = () => { if (d && d.on) { want = +gr.value; go(); } d = null; };
  yard.addEventListener("pointerup", drop); yard.addEventListener("pointercancel", drop);
  const size = () => { f = foot1.offsetWidth; tall = yard.clientHeight; sw = $(".side", yard).offsetWidth; side = yard.clientWidth / 2 - parseFloat(getComputedStyle(yard).getPropertyValue("--t")); wmax = Math.max(...[4, 6, 8, 9].map(n => { wide.innerHTML = n + "<small>.5</small> ft"; return wide.offsetWidth; })); read = 0; cars.forEach(c => { c.w = c.el.offsetWidth / 1.3; c.h = c.el.offsetHeight / 1.3 || 1; }); paint(); };
  sizers.push(size); size();
  if (pick.gate) { intro = false; gr.value = pick.gate; ng.value = pick.guests || 120; shown = want = pick.gate; wish = pick.bars[0] && T[pick.bars[0]] ? pick.bars[0] : ""; cars.forEach(c => { c.x = c.dir * 9999; }); say(); }
  else if (calm) say(); else {
    gr.value = 3; shown = want = 3; chosen = ""; cars.forEach(c => { c.x = c.dir * 9999; }); say();
    seen([yard], () => {
      const s = performance.now();
      const step = now => {
        if (!alive() || !intro) return; const p = clamp((now - s) / 2300, 0, 1); gr.value = 3 + 3 * p; say(); want = 3 + 3 * p;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, { threshold: .45 });
  }
}

/* ---- glasses fill when they arrive ---- */
if (!calm) { const g = $$(".glasses .pint"); g.forEach(x => x.classList.add("pour-wait")); seen(g, x => setTimeout(() => x.classList.remove("pour-wait"), g.indexOf(x) * 220), { threshold: .5 }); }

/* ---- boards carried in by the wagons ---- */
$$("[data-sign]").forEach((t, i) => {
  if (calm) return; const w = $(".wg", t), ws = wheelsOf(w); let ww = 1, lead = 0;
  const size = () => { ww = w.offsetWidth; lead = t.offsetTop - t.parentElement.offsetTop; }; sizers.push(size); size();
  jobs.push(() => {
    const phone = vw < 900, top = t.parentElement.getBoundingClientRect().top + (phone ? t.offsetTop - t.parentElement.offsetTop : 0);
    if (top > vh + 300 || top < -900) return;
    const p = clamp((vh * 1.04 - top) / (vh * (phone ? .5 : .62)) - (phone ? 0 : i * .22), 0, 1), x = (1 - ease(p)) * vw * .96;
    t.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`; roll(ws, ww, x);
  });
});

/* ---- two rigs roll in from both sides, stop nose to nose, and the lights go on ---- */
const duo = $("[data-duo]");
if (duo) {
  const L = $(".ml", duo), R = $(".mr", duo), wl = wheelsOf($(".wg", L)), wr = wheelsOf($(".wg", R)), li = $(".lights", duo), street = $(".street", duo); let ww = 1, wd = 1, met = false;
  const meet = () => { if (met) return; met = true; duo.classList.add("met"); li.classList.add("lit"); if (!calm) [L, R].forEach((x, i) => $(".bd", x).animate([{ translate: "0 0" }, { translate: `${i ? 7 : -7}px 0`, offset: .3 }, { translate: "0 0", offset: .62 }, { translate: "0 -5px", offset: .8 }, { translate: "0 0" }], { duration: 560, easing: "ease-out" })); };
  if (calm) meet(); else {
    const size = () => { ww = L.offsetWidth; wd = R.offsetWidth; }; sizers.push(size); size();
    jobs.push(() => {
      const b = duo.getBoundingClientRect(); if (b.top > vh + 100 || b.bottom < -200) return;
      const stage = $(".meet", duo).getBoundingClientRect(), p = clamp((vh * 1.12 - stage.bottom + stage.height * .5) / (vh * .52), 0, 1), x = (1 - ease(p)) * vw * .92;
      L.style.transform = `translate3d(${(-x).toFixed(1)}px,0,0)`; R.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`; roll(wl, ww, -x); roll(wr, wd, x); street.style.transform = `translate3d(${(-60 - 40 * p).toFixed(1)}px,0,0)`; if (p > .985) meet();
    });
  }
}

/* ---- parades ---- */
$$("[data-parade]").forEach(p => {
  const r = $(".pr", p), street = $(".street", p), cars = $$(".wg", r).map(w => ({ w, ws: wheelsOf(w), wd: 1 })); let W = 1; const size = () => { W = r.scrollWidth; cars.forEach(c => { c.wd = c.w.offsetWidth; }); }; sizers.push(size); size();
  if (calm) return;
  jobs.push(() => { const b = p.getBoundingClientRect(); if (b.top > vh + 100 || b.bottom < -100) return; const top = b.top + scrollY, max = root.scrollHeight - vh, s = Math.max(0, top - vh), e = Math.max(s + 1, Math.min(max, top + b.height * .6)); const t = clamp((scrollY - s) / (e - s), 0, 1), over = Math.max(vw * .22, W - vw); const x = W > vw ? lerp(0, -over, t) + (s === 0 ? 0 : vw * .12 * (1 - t)) : lerp(over, (vw - W) / 2, ease(t)); r.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`; cars.forEach(c => roll(c.ws, c.wd, x)); street.style.transform = `translate3d(${(x * .3 - 40).toFixed(1)}px,0,0)`; });
});

/* ---- photos drift a little inside their frames ---- */
$$("[data-drift]").forEach(im => { if (calm) return; const f = im.parentElement; jobs.push(() => { const r = f.getBoundingClientRect(); if (r.top > vh + 60 || r.bottom < -60) return; const t = clamp((vh - r.top) / (vh + r.height), 0, 1); im.style.transform = `translate3d(0,${(-t * (im.offsetHeight - f.offsetHeight)).toFixed(1)}px,0)`; }); });

/* ---- fleet: the real place blooms around each wagon ---- */
$$("[data-bloom]").forEach(b => {
  const btn = $(".wild", b), t = $("span", btn); let by = false;
  const set = o => { b.classList.toggle("wildon", o); btn.setAttribute("aria-pressed", o); t.textContent = o ? "Just the wagon" : "See it out in the wild"; };
  btn.addEventListener("click", () => { by = true; set(!b.classList.contains("wildon")); });
  $(".plot", b).addEventListener("click", e => { if (!e.target.closest(".wild")) { by = true; set(!b.classList.contains("wildon")); } });
  const im = $(".real", b), o = new IntersectionObserver(l => { if (!l[0].isIntersecting || by) return; o.disconnect(); const f = () => setTimeout(() => { if (alive() && !by) set(true); }, 300); im.complete ? f() : im.addEventListener("load", f, { once: true }); }, { threshold: .5 }); o.observe($(".plot", b));
  const ws = wheelsOf($(".cut", b)), c = $(".cut .wg", b);
  if (!calm) { c.style.transform = `translateX(${vw * .7}px)`; seen([$(".plot", b)], () => { const s = performance.now(), x0 = vw * .7, wd = c.offsetWidth; const step = n => { if (!alive()) return; const p = clamp((n - s) / 1150, 0, 1), x = x0 * Math.pow(1 - p, 3); c.style.transform = `translateX(${x.toFixed(1)}px)`; roll(ws, wd, x); if (p < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }, { threshold: .3 }); }
});

/* ---- packages: one glass, three pours ---- */
const pk = $("[data-pour]");
if (pk) {
  const tabs = $$("[role=tab]", pk), arts = $$(".panes article", pk), nm = ["the Sip", "the Gulp", "the Guzzle"];
  const set = i => { pk.dataset.l = i + 1; tabs.forEach((t, j) => { t.setAttribute("aria-selected", i === j); t.tabIndex = i === j ? 0 : -1; }); arts.forEach((a, j) => a.classList.toggle("on", i === j)); $("[data-pk]", pk).textContent = nm[i]; $("[data-pkcta]", pk).dataset.pack = nm[i].slice(4).toLowerCase(); linkQuotes(); };
  tabs.forEach((t, i) => { t.addEventListener("click", () => { set(i); pk.classList.add("touched"); }); t.addEventListener("keydown", e => { const d = e.key === "ArrowUp" || e.key === "ArrowRight" ? 1 : e.key === "ArrowDown" || e.key === "ArrowLeft" ? -1 : 0; if (d) e.preventDefault(); if (d) { const n = (i + d + 3) % 3; set(n); tabs[n].focus(); } }); });
  const h = (location.hash || window.__pkhash || "").slice(1), n = ["sip", "gulp", "guzzle"].indexOf(h || pick.pack); set(Math.max(0, n));
}
$$('a[href^="packages.html#"]').forEach(a => a.addEventListener("click", () => { window.__pkhash = "#" + a.getAttribute("href").split("#")[1]; }, true));

/* ---- how we roll: Blue drives the road ---- */
const rd = $("[data-roll]");
if (rd) {
  const box = $(".rd", rd), li = $$("li", box), rider = $(".rider", rd), w = $(".wg", rider), ws = wheelsOf(w);
  jobs.push(() => {
    const b = box.getBoundingClientRect(); if (b.top > vh + 200 || b.bottom < -200) return; const ww = rider.offsetWidth, foot = parseFloat(getComputedStyle(w).getPropertyValue("--foot")) / 100 * w.offsetHeight, wide = innerWidth >= 900, pad = b.left;
    let x, y;
    if (wide) { const t = clamp((vh * .82 - b.top) / (vh * .62), 0, 1); x = lerp(-pad * .2, b.width - ww * .92, t); y = -w.offsetHeight + foot; }
    else { let k = 0, t = 0; li.forEach((l, i) => { const r = l.getBoundingClientRect(), q = (vh * .74 - r.bottom) / r.height + 1; if (q > 0) { k = i; t = clamp(q, 0, 1); } }); const r = li[k].getBoundingClientRect(); x = lerp(-ww - pad, k === li.length - 1 ? b.width * .5 : b.width + pad, t); y = r.bottom - b.top - w.offsetHeight + foot - 3; }
    if (calm) x = 0; rider.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`; roll(ws, ww, x);
  });
}

/* ---- quote form ---- */
const qf = $("[data-quoteform]");
if (qf) {
  const form = $("form", qf), sets = $$("fieldset", form), prog = $$(".prog li", form), err = $("[data-err]", form), spots = $("[data-spots]", qf), none0 = $("[data-none]", qf), boxes = $$("[name=bar]", form), done = $("[data-done]", qf), tip = $("[data-tip]", form), sofar = $("[data-sofar]", form);
  let step = 0; const Zs = { veedub: .8, hummingbird: .62, lady: .7 }, NEED = { blue: 8, wander: 8, hummingbird: 3.5, hawk: 3.5, lady: 0, help: 0 };
  const from = window.__gen === 1 && location.hash.length > 2 ? read(location.hash) : pick, E = form.elements;
  const picked = () => boxes.filter(b => b.checked), name = b => $(".nmx", b.parentElement).textContent, names = () => picked().map(name).join(" + ");
  const park = () => {
    const p = picked().filter(b => b.value !== "help"), have = $$(".sp", spots); none0.style.opacity = p.length ? 0 : 1;
    have.forEach(s => { if (!p.some(b => b.value === s.dataset.s)) s.remove(); });
    p.forEach(b => {
      if (b.value === "help" || $(`[data-s="${b.value}"]`, spots)) return;
      const s = document.createElement("div"), w = $(".wg", b.parentElement).cloneNode(true); s.className = "sp"; s.dataset.s = b.value; w.classList.remove("in"); s.append(w); $$("img", s).forEach(i => i.removeAttribute("loading")); spots.append(s); ready(w);
      if (!calm) $$(".wh img", s).forEach(i => i.animate && i.animate([{ transform: "rotate(16rad)" }, { transform: "rotate(0)" }], { duration: 1100, easing: "cubic-bezier(.22,.8,.26,1)" }));
    });
    const U = Object.fromEntries(p.map(b => [b.value, +b.dataset.u])), sum = Object.values(U).reduce((a, b) => a + b, 0);
    $$(".sp", spots).forEach(s => { const u = U[s.dataset.s]; s.style.setProperty("--sw", (p.length > 1 ? u / sum * 94 : 72 * (Zs[s.dataset.s] || 1)).toFixed(1)); });
    const g = E.gate.value.trim(), n = E.guests.value; sofar.hidden = !picked().length;
    $("span", sofar).textContent = [names(), g ? (/[a-z]/i.test(g) ? g : g + " ft") + " gate" : "", n ? n + " guests" : ""].filter(Boolean).join(", ");
  };
  const head = () => scrollTo({ top: form.getBoundingClientRect().top + scrollY - (vw < 900 ? 84 : 104), behavior: calm ? "auto" : "smooth" });
  const show = (n, move) => {
    step = n; sets.forEach((s, i) => { s.classList.remove("on"); if (i === n) { void s.offsetWidth; s.classList.add("on"); } });
    prog.forEach((l, i) => { l.classList.toggle("on", i <= n); $("button", l).setAttribute("aria-current", i === n ? "step" : "false"); }); err.textContent = ""; park(); if (move) head();
  };
  // one short, kind line right under the field that needs it
  const day = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
  const why = f => {
    const v = f.value.trim();
    if (f.validity && f.validity.badInput) return f.type === "date" ? "Please check that date" : "Numbers only, please";
    if (!v) return f.required ? "Please fill this in" : "";
    if (f.type === "email" && !/^\S+@\S+\.\S{2,}$/.test(v)) return "That email doesn't look right";
    if (f.type === "tel" && v.replace(/\D/g, "").length < 10) return "A phone number needs at least 10 digits";
    if (f.type === "date" && v < day()) return "That day has already passed";
    if (f.name === "guests" && !(+v >= 1)) return "At least 1 guest, please";
    return "";
  };
  const mark = f => { const m = why(f), l = f.closest("label"); f.classList.toggle("bad", !!m); f.setAttribute("aria-invalid", !!m); if (m) l.dataset.why = m; else l.removeAttribute("data-why"); return m; };
  const bad = n => {
    if (n === 0) return picked().length ? "" : "Pick at least one bar, or tap Help me pick.";
    const m = $$("input:not([type=checkbox]),select", sets[n]).map(mark).filter(Boolean);
    return m.length ? (m.length > 1 ? "A few answers need a second look." : m[0] + ".") : "";
  };
  const fix = () => { const f = $(".st.on .bad", form); if (!f) return; const t = f.closest("label").getBoundingClientRect().top; f.focus({ preventScroll: true }); if (t < 80 || t > vh - 150) scrollTo({ top: t + scrollY - 104, behavior: calm ? "auto" : "smooth" }); };
  const stopAt = n => { for (let j = 0; j < n; j++) { const e = bad(j); if (e) { if (step !== j) show(j, j === 0); err.textContent = e; fix(); return true; } } return false; };
  E.date.min = day();
  form.addEventListener("input", e => { const f = e.target; if (f.classList.contains("bad")) { if (!why(f)) mark(f); if (!$(".bad", form)) err.textContent = ""; } });
  form.addEventListener("focusout", e => { const f = e.target; if (f.value && f.type !== "checkbox" && f.tagName !== "TEXTAREA" && f.closest(".fld label")) mark(f); });
  boxes.forEach(b => b.addEventListener("change", () => {
    if (picked().length > 3) { b.checked = false; err.textContent = "Three favorites is the limit. Unpick one first."; return; }
    err.textContent = ""; park(); keep({ bars: picked().map(x => x.value).filter(v => v !== "help") }); tips();
  }));
  $$(".nxt", form).forEach((b, i) => b.addEventListener("click", () => { if (!stopAt(i + 1)) show(i + 1, true); }));
  $$("[data-step]", form).forEach(b => b.addEventListener("click", () => { const n = +b.dataset.step; if (n <= step || !stopAt(n)) show(n, !b.closest(".prog")); }));
  const tips = () => {
    const n = +E.guests.value, g = parseFloat(E.gate.value), two = picked().length > 1;
    let t = !n ? "" : n >= 200 ? (two ? "" : "200 guests or more requires a second bar.") : n > 150 ? (two ? "" : "Over 150 guests, a second bar is highly recommended.") : n < 50 ? "Under 50 guests? Ask about the Itty Bitty." : "";
    if (g) { const no = picked().filter(b => (NEED[b.value] ?? 6) > g); if (no.length) t = (t ? t + " " : "") + no.map(b => `${name(b)} needs ${NEED[b.value] ?? 6} ft`).join(", ").replace("3.5", "3½") + ". Please send photos if you're not sure."; }
    tip.textContent = t; tip.hidden = !t;
  };
  E.guests.addEventListener("input", tips); E.gate.addEventListener("input", tips);
  boxes.forEach(b => { b.checked = from.bars.includes(b.value) || (b.value === "help" && !from.bars.length && from.gate > 0); });
  if (from.gate) E.gate.value = from.gate + " ft";
  if (from.guests) E.guests.value = from.guests;
  if (from.pack) { const o = [...E.drinks.options].find(o => o.text.toLowerCase().startsWith("the " + from.pack)); if (o) E.drinks.value = o.value || o.text; }
  tips();
  if (picked().length) show(1); else park(); // a bar is already picked: go straight to the event
  form.addEventListener("submit", e => {
    e.preventDefault(); if (stopAt(3)) return;
    const f = E, adds = $$("[name=add]:checked", form).map(x => x.value);
    const rows = [["Bars", names()], ["Event", f.type.value], ["Date", f.date.value ? new Date(f.date.value + "T12:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) : ""], ["Venue", f.venue.value], ["Guests", f.guests.value], ["Hours", f.hours.value], ["Gate", f.gate.value], ["Drinks", [f.drinks.value].concat(adds).filter(Boolean).join(", ")], ["Name", f.name.value], ["Email", f.email.value], ["Phone", f.phone.value], ["Heard via", f.heard.value], ["Comments", f.comments.value]].filter(r => r[1]);
    const dl = $("[data-sum]", qf); dl.textContent = "";
    rows.forEach(([a, b]) => { const d = document.createElement("div"), t = document.createElement("dt"), v = document.createElement("dd"); t.textContent = a; v.textContent = b; d.append(t, v); dl.append(d); });
    form.hidden = true; done.hidden = false; done.focus({ preventScroll: true }); scrollTo({ top: done.getBoundingClientRect().top + scrollY - 100, behavior: calm ? "auto" : "smooth" });
  });
  $(".again", qf).addEventListener("click", () => { done.hidden = true; form.hidden = false; show(0); scrollTo({ top: form.getBoundingClientRect().top + scrollY - 100, behavior: "instant" }); });
}


/* ---- hold the tap and pour: how far you go picks the package ---- */
(() => {
  const box = $("[data-tap]"); if (!box) return;
  const cv = $("canvas", box), c = cv.getContext("2d"), hb = $(".hold", box), say = $(".psay", box), out = $(".pfoam", box), again = $(".pagain", box), names = $$(".pw span", box), more = $(".pmore", box);
  const P = [["Sip it.", "The Sip", "Beer + Wine", "sip", .3], ["Gulp it.", "The Gulp", "Full Bar", "gulp", .6], ["Guzzle it.", "The Guzzle", "Elevated Full Bar", "guzzle", .9]];
  const N = 36, y = new Float32Array(N), v = new Float32Array(N); let w = 0, h = 0, g = {}, lvl = 0, foam = 0, down = false, flow = 0, tilt = 0, over = 0, full = false, stage = -1, on = false, last = 0, T = 0, bub = [], drip = [], cloud = [], fallY = 0;
  const size = () => { w = box.clientWidth; h = box.clientHeight; const k = Math.min(devicePixelRatio || 1, 2); cv.width = w * k; cv.height = h * k; c.setTransform(k, 0, 0, k, 0, 0);
    const wide = w >= 900, top = $(".pw", box).offsetTop + $(".pw", box).offsetHeight, bot = hb.offsetTop, a0 = wide ? 90 : top + 8, room = (wide ? h - 60 : bot - 30) - a0, th = room * .3, gh = room * .7;
    const gw = Math.min(gh * .66, wide ? 330 : w * .54); g = { x: wide ? w * .735 : w * .64, t: a0 + th, b: a0 + room, w: gw, k: .74, ty: a0 + th * .62, a0, th }; cloud = Array.from({ length: 46 }, (_, i) => ({ x: (i + .5) / 46 * w, r: 16 + 26 * Math.abs(Math.sin(i * 12.9)), o: 20 * Math.sin(i * 7.7) })); if (calm || !on) draw(); };
  const half = Y => { const q = (Y - g.t) / (g.b - g.t); return g.w / 2 * (1 - (1 - g.k) * q); };
  const cup = () => { const r = 14, b = half(g.b); c.beginPath(); c.moveTo(g.x - g.w / 2, g.t); c.lineTo(g.x - b, g.b - r); c.quadraticCurveTo(g.x - b, g.b, g.x - b + r, g.b); c.lineTo(g.x + b - r, g.b); c.quadraticCurveTo(g.x + b, g.b, g.x + b, g.b - r); c.lineTo(g.x + g.w / 2, g.t); };
  const surf = () => g.b - (g.b - g.t) * lvl;
  function draw() {
    c.clearRect(0, 0, w, h); const S = surf(), INK = "#3b2a24", GH = g.b - g.t;
    // counter
    c.fillStyle = "#b7802a"; c.fillRect(0, g.b + 3, w, 5); c.fillStyle = "rgba(183,128,42,.28)"; c.beginPath(); c.ellipse(g.x, g.b + 15, g.w * .62, 8, 0, 0, 7); c.fill();
    // beer, foam
    c.save(); cup(); c.closePath(); c.fillStyle = "rgba(255,253,247,.55)"; c.fill(); cup(); c.lineTo(g.x + g.w / 2 + 6, g.t - 90); c.lineTo(g.x - g.w / 2 - 6, g.t - 90); c.closePath(); c.clip();
    if (lvl > .002) {
      const gr = c.createLinearGradient(0, g.t, 0, g.b); gr.addColorStop(0, "#f7bb45"); gr.addColorStop(1, "#df8a17"); c.fillStyle = gr; c.beginPath(); c.moveTo(g.x - g.w, g.b + 9);
      for (let i = 0; i < N; i++) c.lineTo(g.x - g.w / 2 + g.w * i / (N - 1), S + y[i]); c.lineTo(g.x + g.w, g.b + 9); c.fill();
      c.fillStyle = "rgba(255,240,200,.75)"; for (const b of bub) { c.beginPath(); c.arc(b.x, b.y, b.r, 0, 7); c.fill(); }
      const F = foam * GH, m = 11; c.fillStyle = "#fffdf7"; c.beginPath(); c.moveTo(g.x - g.w, S + y[0] + 3);
      for (let i = 0; i < N; i++) c.lineTo(g.x - g.w / 2 + g.w * i / (N - 1), S + y[i] + 3); c.lineTo(g.x + g.w, S - F); c.lineTo(g.x - g.w, S - F); c.fill();
      if (F > 1) for (let i = 0; i <= m; i++) { c.beginPath(); c.arc(g.x - g.w / 2 + g.w * i / m, S - F + y[Math.min(N - 1, i * 3)] * .7, g.w / m * (.62 + .2 * Math.sin(i * 5.1 + T * .9)), 0, 7); c.fill(); }
    }
    if (flow > .02) { const x0 = g.x, y0 = g.ty + 4, y1 = Math.min(fallY, lvl > .01 ? S - foam * GH + 6 : g.b), ww = 11 * flow; c.fillStyle = "#f3ab30"; c.beginPath(); c.moveTo(x0 - ww / 2, y0); c.lineTo(x0 + ww / 2, y0); c.lineTo(x0 + ww * .36, y1); c.lineTo(x0 - ww * .36, y1); c.fill(); c.fillStyle = "rgba(255,244,205,.8)"; c.fillRect(x0 - ww * .22, y0, 2.2, Math.max(0, y1 - y0)); }
    c.restore();
    if (flow > .02) { const ww = 11 * flow, y1 = Math.min(fallY, g.t + 1); c.fillStyle = "#f3ab30"; c.fillRect(g.x - ww / 2, g.ty, ww, Math.max(0, y1 - g.ty)); c.fillStyle = "rgba(255,244,205,.8)"; c.fillRect(g.x - ww * .22, g.ty, 2.2, Math.max(0, y1 - g.ty)); }
    // marks
    c.textBaseline = "middle"; c.textAlign = "right"; const fs = w < 900 ? 19 : 26; c.font = `400 ${fs}px Shrikhand, Georgia, serif`;
    P.forEach((p, i) => { const Y = g.b - GH * p[4], hit = lvl >= p[4] - .004, hw = half(Y); c.strokeStyle = hit ? INK : "rgba(59,42,36,.45)"; c.lineWidth = hit ? 4 : 3; c.lineCap = "round"; c.beginPath(); c.moveTo(g.x - hw - 14, Y); c.lineTo(g.x - hw + (hit ? 22 : 12), Y); c.stroke(); c.fillStyle = hit ? INK : "rgba(59,42,36,.5)"; c.fillText(p[1].slice(4), g.x - hw - 22, Y + 1); });
    // glass
    cup(); c.strokeStyle = INK; c.lineWidth = 5; c.lineJoin = "round"; c.stroke(); c.strokeStyle = "rgba(255,255,255,.62)"; c.lineWidth = 7; c.lineCap = "round"; c.beginPath(); const q = g.t + GH * .1, q2 = g.t + GH * .72; c.moveTo(g.x + half(q) - 17, q); c.lineTo(g.x + half(q2) - 16, q2); c.stroke();
    if (over > 0) { c.fillStyle = "#fffdf7"; for (let i = 0; i < 13; i++) { const a = i / 12, X = g.x - g.w / 2 - 6 + (g.w + 12) * a; c.beginPath(); c.arc(X, g.t - 6 - Math.sin(a * 3.14) * 26 * Math.min(1, over * 3), 15 + 5 * Math.sin(i * 3 + T * 2), 0, 7); c.fill(); }
      for (const d of drip) { c.lineWidth = d.w; c.strokeStyle = "#fffdf7"; c.beginPath(); c.moveTo(d.x, g.t); c.lineTo(d.x + d.s * (d.l * (1 - g.k) * -.36), g.t + d.l); c.stroke(); } }
    // tap: brass pipe from the wall, wooden handle
    const X = g.x, Y = g.ty, u = Math.min(1.25, g.th / 105); c.save(); c.translate(X, Y); c.scale(u, u); c.fillStyle = "#c9953a"; c.strokeStyle = INK; c.lineWidth = 4; c.lineJoin = "round";
    c.beginPath(); c.moveTo(-9, 2); c.lineTo(-9, -22); c.quadraticCurveTo(-9, -40, 10, -40); c.lineTo((w - X) / u + 20, -40); c.lineTo((w - X) / u + 20, -20); c.lineTo(15, -20); c.quadraticCurveTo(9, -20, 9, -12); c.lineTo(9, 2); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.roundRect(24, -47, 20, 34, 5); c.fill(); c.stroke(); c.translate(34, -47); c.rotate(tilt * .8); c.beginPath(); c.roundRect(-5, -14, 10, 14, 2); c.fill(); c.stroke();
    c.fillStyle = "#8a4b2a"; c.beginPath(); c.moveTo(-8, -14); c.bezierCurveTo(-17, -40, -15, -60, -7, -66); c.quadraticCurveTo(0, -71, 7, -66); c.bezierCurveTo(15, -60, 17, -40, 8, -14); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = "rgba(255,226,180,.5)"; c.lineWidth = 3; c.beginPath(); c.moveTo(-6, -26); c.quadraticCurveTo(-9, -44, -4, -58); c.stroke(); c.restore();
    // the flood
    if (over > .25) { const k = clamp((over - .25) / .75, 0, 1), e = k * k * (3 - 2 * k), Y0 = h + 60 - (h + 130) * e; c.fillStyle = "#fffdf7"; c.fillRect(0, Y0, w, h + 220); for (const p of cloud) { c.beginPath(); c.arc(p.x, Y0 + p.o * .5 + Math.sin(T * 1.6 + p.x) * 4, p.r, 0, 7); c.fill(); } c.strokeStyle = "rgba(183,128,42,.2)"; c.lineWidth = 2; for (let i = 0; i < 40; i++) { const X = (i * 97.3) % w, Y = Y0 + 40 + (i * 61.7) % h; if (Y < h) { c.beginPath(); c.arc(X, Y, 3 + i % 6 * 1.7, 0, 7); c.stroke(); } } }
  }
  const setStage = s => { if (s === stage) return; stage = s; box.dataset.st = s; names.forEach((n, i) => n.classList.toggle("on", i === Math.max(0, s + 1 > 2 ? 2 : s < 0 ? 0 : s) && s >= 0 || s < 0 && i === 3)); if (s >= 0) { say.innerHTML = `<b>${P[s][1]}</b> ${P[s][2]}`; more.firstChild.textContent = "What's in " + P[s][1].replace("The", "the"); more.href = "packages.html#" + P[s][3]; } else say.textContent = "Let go when you've had enough."; };
  const tick = t => {
    if (!alive() || !on) return; requestAnimationFrame(tick); const dt = Math.min(.04, last ? (t - last) / 1000 : .016); last = t; T += dt;
    const open = down && !full; tilt += ((open ? 1 : 0) - tilt) * (1 - Math.exp(-dt * 14)); flow += ((open ? 1 : 0) - flow) * (1 - Math.exp(-dt * (open ? 9 : 18)));
    if (flow > .05) fallY = Math.min(g.b, Math.max(fallY, g.ty) + dt * 900); else fallY = g.ty;
    if (open && fallY > surf() - 30) { lvl = Math.min(1, lvl + dt / 4.6); foam = Math.min(.12, foam + dt * .06); v[(N / 2 | 0) + (Math.random() * 5 - 2 | 0)] += 150 * dt * 14 * (Math.random() * .8 + .5); if (Math.random() < .6) bub.push({ x: g.x + (Math.random() - .5) * 36, y: Math.min(g.b - 4, surf() + 30 + Math.random() * 60), r: 1 + Math.random() * 2.2, s: 40 + Math.random() * 50 }); }
    else foam = Math.max(lvl > .05 ? .035 : 0, foam - dt * .012);
    if (lvl > .06 && Math.random() < .12) bub.push({ x: g.x + (Math.random() - .5) * g.w * .6, y: g.b - 6, r: .8 + Math.random() * 1.5, s: 30 + Math.random() * 40 });
    const S = surf(); bub = bub.filter(b => (b.y -= b.s * dt, b.x += Math.sin(T * 5 + b.s) * .3, b.y > S + 4));
    for (let r = 0; r < 2; r++) { for (let i = 0; i < N; i++) { const l = y[i ? i - 1 : 0], q = y[i < N - 1 ? i + 1 : i]; v[i] += ((l + q - 2 * y[i]) * 420 - y[i] * 30 - v[i] * 2.6) * dt / 2; } for (let i = 0; i < N; i++) y[i] = clamp(y[i] + v[i] * dt / 2, -14, 14); }
    setStage(lvl >= P[2][4] ? 2 : lvl >= P[1][4] ? 1 : lvl >= P[0][4] ? 0 : -1);
    if (lvl >= 1 && !full) { full = true; down = false; hb.classList.remove("dn"); drip = Array.from({ length: 7 }, (_, i) => ({ x: g.x + (i % 2 ? 1 : -1) * (g.w / 2 + 2), s: i % 2 ? 1 : -1, l: 0, m: 60 + i * 34, w: 15 - i })); box.classList.add("spill"); }
    if (full && over < 1) { over = Math.min(1, over + dt / 2.4); drip.forEach(d => d.l = Math.min(d.m, d.l + dt * 130)); if (over >= .93 && !box.classList.contains("done")) { box.classList.add("done"); out.removeAttribute("inert"); } }
    box.classList.toggle("can", !down && stage >= 0 && !full); draw();
  };
  const press = e => { if (full) return; if (e) e.preventDefault(); down = true; hb.classList.add("dn"); }, rel = () => { down = false; hb.classList.remove("dn"); };
  hb.addEventListener("pointerdown", e => { if (e.button) return; try { hb.setPointerCapture(e.pointerId); } catch (x) {} press(e); }); ["pointerup", "pointercancel", "lostpointercapture"].forEach(n => hb.addEventListener(n, rel)); hb.addEventListener("contextmenu", e => e.preventDefault());
  hb.addEventListener("keydown", e => { if ((e.key === " " || e.key === "Enter") && !e.repeat) press(e); }); hb.addEventListener("keyup", rel); hb.addEventListener("blur", rel);
  again.addEventListener("click", () => { lvl = foam = over = 0; full = false; bub = []; out.setAttribute("inert", ""); box.classList.remove("spill", "done"); setStage(-1); if (calm) draw(); });
  if ("IntersectionObserver" in window) new IntersectionObserver(es => { const s = es[es.length - 1].isIntersecting; if (s && !on) { on = true; last = 0; requestAnimationFrame(tick); } else if (!s) { on = false; rel(); } }).observe(box); else { on = true; requestAnimationFrame(tick); }
  setStage(-1); sizers.push(size); size(); if (document.fonts) document.fonts.ready.then(() => alive() && size());
})();

linkQuotes(); addEventListener("load", () => { if (alive()) { sizers.forEach(f => f()); ask(); } }); ask();
if (location.hash && document.getElementById(location.hash.slice(1))) setTimeout(() => alive() && document.getElementById(location.hash.slice(1)).scrollIntoView(), 60);
})();