(() => {
const gen = window.__gen = (window.__gen || 0) + 1, alive = () => window.__gen === gen;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const wide = () => innerWidth >= 900;

/* ---- letters that can be squashed: natural widths at five settings of the width axis ---- */
const AX = [50, 75, 100, 125, 150], cache = {}; let cap = .67, desc = .2, base = .8;
const ruler = document.createElement("span");
ruler.style.cssText = "position:absolute;left:0;top:-999px;visibility:hidden;white-space:pre;font:900 200px/1 Anybody"; ruler.setAttribute("aria-hidden", "true");
function metrics() {
  document.body.append(ruler);
  const c = document.createElement("canvas").getContext("2d"); c.font = "900 200px Anybody";
  const m = c.measureText("H"), g = c.measureText("g");
  cap = m.actualBoundingBoxAscent / 200; desc = g.actualBoundingBoxDescent / 200;
  base = (200 - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 / 200 + m.fontBoundingBoxAscent / 200;
}
const N = t => cache[t] || (cache[t] = (ruler.textContent = t, AX.map(v => (ruler.style.fontVariationSettings = `"wdth" ${v}`, ruler.getBoundingClientRect().width / 200))));
function natural(t, v) { const n = N(t), i = clamp(Math.floor((v - 50) / 25), 0, 3); return lerp(n[i], n[i + 1], (v - 50) / 25 - i); }
function solve(t, em) { const n = N(t); if (em <= n[0]) return 50; if (em >= n[4]) return 150; let i = 0; while (n[i + 1] < em) i++; return 50 + 25 * (i + (em - n[i]) / (n[i + 1] - n[i])); }
/* put el's capitals in a box: left x, baseline y, width w, height h, at width-axis v */
function put(el, t, fs, v, x, y, w, h) {
  const sx = w / (natural(t, v) * fs), sy = h / (cap * fs);
  el.style.fontVariationSettings = `"wdth" ${v.toFixed(1)}`;
  el.style.transform = `translate(${x.toFixed(2)}px,${(y - base * fs * sy).toFixed(2)}px) scale(${sx.toFixed(4)},${sy.toFixed(4)})`;
}

/* ---- the smash ---- */
function smashHero() {
  const root = $(".smash"); if (!root) return;
  const D = JSON.parse(root.dataset.b), stage = $(".stage", root), w1 = $(".w1", root), w2 = $(".w2", root), press = $(".press", root), fx = $(".fx", root),
    flood = $(".flood", root), btn = $(".btn", root), price = $(".price", root), ing = $(".ing", root), live = $("#live"), nudge = $(".nudge", root), boom = $(".boom", root), lap = $(".lap", root), seen = new Set(), deck = $(".deck", root);
  const img = D.map(d => $(`.brg img[data-k="${d.k}"]`, root));
  let lapped = 0, cur = 0, G = {}, s = 0, yc = null, run = 0, phase = "", hits = 0;

  function geo() {
    const W = stage.clientWidth, H = stage.clientHeight, big = wide(), d = D[cur], im = img[cur], asp = im.naturalWidth / im.naturalHeight || +im.getAttribute("width") / +im.getAttribute("height");
    const a = d.a.toUpperCase(), b = d.b.toUpperCase(), g = { W, H, big, a, b }; g.x = big ? 30 : 12; g.tw = W - g.x * 2;
    g.Bh = Math.min(H * (big ? .76 : .6), W * (big ? .54 : 1.12) / asp) * d.z; g.ov1 = g.Bh * (big ? .22 : .2); g.ov2 = g.Bh * (big ? .17 : .125);
    const rest = H - 28 - g.Bh + g.ov1 + g.ov2; g.H1 = rest * .54; g.H2 = rest * .46;
    const fit = (t, h) => { const v = solve(t, g.tw / (h / cap)); return [v, v > 50 ? h / cap : g.tw / natural(t, 50)]; };
    [g.v1, g.fs1] = fit(g.a, g.H1); [g.v2, g.fs2] = fit(g.b, g.H2);
    g.f1 = big ? g.H1 * .3 : cap * g.tw / natural(g.a, 150); g.f2 = big ? g.H2 * .3 : cap * g.tw / natural(g.b, 150);
    g.Bw = g.Bh * asp;
    w1.style.fontSize = g.fs1 + "px"; w1.textContent = w1.dataset.t = g.a; w2.style.fontSize = g.fs2 + "px"; w2.textContent = w2.dataset.t = g.b;
    img.forEach((i, k) => i.hidden = k !== cur); im.style.width = g.Bw + "px"; im.style.height = g.Bh + "px";
    g.PW = W * 1.04; g.PH = Math.min(g.PW * 250 / 440, H * .84); press.style.width = g.PW + "px"; press.style.height = g.PH + "px";
    g.top0 = topAt(g, 0); g.top1 = topAt(g, 1); G = g;
    const r = parts(g, 0); root.style.setProperty("--mid", ((r.y1 + r.y2 - r.h2) / 2).toFixed(0) + "px"); root.style.setProperty("--half", (g.Bw / 2).toFixed(0) + "px");
  }
  function parts(g, s) {
    const k = clamp(s), sq = Math.max(.12, lerp(1, .27, s)), bx = lerp(1, g.big ? 1.3 : 1.13, s), h2 = Math.max(6, lerp(g.H2, g.f2, s)), h1 = Math.max(8, lerp(g.H1, g.f1, s));
    const y2 = g.H - 13, yb = y2 - h2 + lerp(g.ov2, g.ov2 * .3, s), bt = yb - g.Bh * sq, y1 = bt + lerp(g.ov1, g.ov1 * .32, s);
    return { v: lerp(g.v1, 150, k), u: lerp(g.v2, 150, k), sq, bx, h1, h2, y1, y2, yb, bt };
  }
  const topAt = (g, s) => { const p = parts(g, s); return p.y1 - p.h1; };
  function draw() {
    const g = G, p = parts(g, s);
    put(w1, g.a, g.fs1, p.v, g.x, p.y1, g.tw * lerp(1, 1.02, clamp(s)), p.h1);
    put(w2, g.b, g.fs2, p.u, g.x, p.y2, g.tw * lerp(1, 1.02, clamp(s)), p.h2);
    img[cur].style.transform = `translate(${(g.W / 2 - g.Bw / 2).toFixed(1)}px,${(p.yb - g.Bh).toFixed(1)}px) scale(${p.bx.toFixed(3)},${p.sq.toFixed(3)})`;
    if (yc === null) press.style.visibility = "hidden";
    else { press.style.visibility = "visible"; press.style.transform = `translate(${(g.W / 2 - g.PW / 2).toFixed(1)}px,${(yc - g.PH * .9).toFixed(1)}px)`; }
  }
  function look() { const d = D[cur]; root.style.setProperty("--bg", d.bg); root.style.setProperty("--dome", d.dome); root.style.setProperty("--ink", d.ink); price.textContent = "$" + d.p; ing.textContent = d.d; }

  const BL = ["M67.6 50.0L67.6 50.9L68.5 51.8L73.4 53.4L85.0 56.8L91.3 60.2L82.2 59.6L71.0 57.4L66.7 56.8L65.6 57.3L65.1 57.9L64.5 58.5L63.9 59.1L63.2 59.6L62.6 60.1L62.0 60.6L61.4 61.1L60.9 61.7L61.0 63.0L62.4 66.2L65.4 72.4L68.1 79.1L67.5 81.5L63.7 77.7L59.6 72.0L57.1 68.6L55.9 68.0L55.2 69.2L54.7 71.4L54.1 73.9L53.1 75.5L51.8 75.4L50.6 73.9L49.5 72.1L48.5 70.9L47.5 70.3L46.6 69.8L45.7 69.3L44.9 68.8L44.0 68.4L42.5 69.8L38.5 76.3L32.4 85.6L30.0 85.9L34.1 75.6L38.5 66.7L39.8 63.3L39.7 62.2L39.3 61.6L38.8 61.0L38.2 60.4L37.7 59.9L37.1 59.3L36.6 58.8L36.0 58.3L35.3 57.7L34.4 57.2L32.3 57.2L27.1 58.0L19.2 59.2L13.7 58.9L15.9 56.7L23.2 53.9L29.0 52.0L31.5 50.9L32.2 50.0L32.3 49.1L32.4 48.3L32.5 47.4L32.3 46.5L30.8 45.3L26.8 43.1L20.2 39.5L15.4 35.9L16.9 34.6L23.4 36.0L29.7 38.1L33.1 38.9L34.2 38.6L34.2 37.3L33.4 35.3L32.0 32.4L31.0 29.6L31.7 28.3L34.0 29.1L36.8 30.9L39.1 32.4L40.6 33.1L41.8 33.3L42.8 33.4L43.7 33.5L44.7 33.6L45.5 33.4L46.1 32.6L46.7 30.8L47.5 29.1L48.5 28.9L49.5 30.7L50.4 33.0L51.1 34.4L51.8 34.9L52.6 34.7L54.1 31.6L57.9 21.1L62.7 11.0L62.2 17.7L59.0 29.4L58.1 33.7L58.8 34.2L59.7 34.3L60.7 34.5L61.6 34.8L62.5 35.2L63.3 35.7L64.0 36.3L64.7 37.0L65.7 37.4L68.0 37.0L72.5 35.3L77.5 33.8L78.5 35.0L74.6 38.6L70.1 41.8L67.8 43.7L67.3 44.8L67.3 45.7L67.3 46.6L67.4 47.5L67.5 48.3L67.5 49.2zM85.6 59.6a4.1 4.1 0 1 0 8.2 0a4.1 4.1 0 1 0 -8.2 0zM95.6 61.7a2.5 2.5 0 1 0 5.0 0a2.5 2.5 0 1 0 -5.0 0zM64.5 81.4a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0 -7.2 0zM69.2 87.5a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0 -4.6 0zM26.7 86.1a4.1 4.1 0 1 0 8.2 0a4.1 4.1 0 1 0 -8.2 0zM24.7 92.7a2.5 2.5 0 1 0 5.0 0a2.5 2.5 0 1 0 -5.0 0zM11.1 58.4a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0 -7.2 0zM4.7 60.5a1.3 1.3 0 1 0 2.7 0a1.3 1.3 0 1 0 -2.7 0zM13.1 35.7a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0 -7.2 0zM9.7 33.4a1.5 1.5 0 1 0 3.0 0a1.5 1.5 0 1 0 -3.0 0zM30.4 30.4a2.5 2.5 0 1 0 5.0 0a2.5 2.5 0 1 0 -5.0 0zM58.8 11.2a4.1 4.1 0 1 0 8.2 0a4.1 4.1 0 1 0 -8.2 0zM64.1 2.1a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0zM73.8 35.2a3.0 3.0 0 1 0 6.0 0a3.0 3.0 0 1 0 -6.0 0zM81.8 31.6a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0z", "M64.4 50.0L64.1 50.7L63.9 51.3L63.7 52.0L63.7 52.7L64.5 53.6L67.3 55.2L73.0 58.1L80.5 62.4L85.5 66.5L84.1 67.9L77.4 66.1L70.3 63.3L65.8 61.5L63.9 61.1L63.2 61.7L62.8 62.5L62.4 63.3L61.9 64.1L61.3 64.8L60.6 65.4L60.2 66.4L60.5 68.9L62.2 74.7L64.0 82.2L63.3 85.1L59.8 80.2L56.2 72.7L54.0 67.9L52.8 66.1L51.9 65.6L51.1 65.2L50.4 65.0L49.6 64.8L48.9 64.9L48.1 65.7L47.0 67.7L45.5 70.5L43.9 72.5L42.8 72.0L42.7 69.3L42.9 66.4L42.8 64.5L42.4 63.6L41.8 63.1L41.1 62.8L40.3 62.7L38.7 63.4L35.2 65.9L29.0 70.5L21.9 74.9L18.4 75.3L21.1 71.0L27.3 64.9L32.5 60.3L35.1 57.8L35.6 56.7L34.6 56.3L30.5 56.9L23.4 57.9L21.3 57.1L26.9 54.5L31.7 52.7L32.9 51.7L32.7 50.8L32.4 50.0L32.2 49.1L32.0 48.3L32.0 47.4L31.8 46.4L31.1 45.4L29.6 43.9L28.1 42.3L28.2 41.1L30.4 40.9L33.2 41.2L35.3 41.3L36.5 41.2L37.5 40.9L38.3 40.6L38.8 40.1L38.5 38.8L36.5 35.5L32.8 29.6L30.2 24.1L31.7 23.4L36.3 27.9L40.7 33.2L43.2 36.2L44.3 36.9L44.9 36.6L45.5 36.0L46.0 35.4L46.6 34.8L47.3 34.1L47.9 32.8L48.6 30.4L49.4 26.7L50.6 24.0L51.9 24.5L52.7 27.6L53.3 30.7L53.9 32.4L54.6 33.1L55.3 33.6L56.1 34.0L56.8 34.4L57.5 34.9L58.1 35.4L58.7 36.0L59.3 36.5L60.0 36.9L60.9 37.0L63.1 35.9L65.9 34.5L65.8 36.0L64.1 38.7L63.5 40.2L63.8 40.9L64.3 41.6L64.9 42.2L66.2 42.5L68.8 42.3L72.2 42.2L74.0 42.8L72.4 44.5L69.0 46.3L66.4 47.6L65.2 48.5L64.7 49.3zM81.2 67.1a4.1 4.1 0 1 0 8.2 0a4.1 4.1 0 1 0 -8.2 0zM91.1 70.7a1.5 1.5 0 1 0 2.9 0a1.5 1.5 0 1 0 -2.9 0zM58.9 82.2a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0 -7.2 0zM63.2 88.1a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0zM40.7 73.4a2.5 2.5 0 1 0 5.0 0a2.5 2.5 0 1 0 -5.0 0zM15.5 74.7a4.1 4.1 0 1 0 8.2 0a4.1 4.1 0 1 0 -8.2 0zM13.8 78.4a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0 -2.6 0zM19.0 57.4a3.0 3.0 0 1 0 6.0 0a3.0 3.0 0 1 0 -6.0 0zM12.8 59.3a1.8 1.8 0 1 0 3.5 0a1.8 1.8 0 1 0 -3.5 0zM26.0 22.0a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0 -7.2 0zM22.7 15.9a2.5 2.5 0 1 0 5.0 0a2.5 2.5 0 1 0 -5.0 0zM48.5 25.7a2.5 2.5 0 1 0 5.0 0a2.5 2.5 0 1 0 -5.0 0zM70.8 43.0a2.5 2.5 0 1 0 5.0 0a2.5 2.5 0 1 0 -5.0 0z", "M64.7 50.0L64.6 50.7L64.6 51.4L64.7 52.1L64.8 52.9L64.9 53.7L65.1 54.5L65.2 55.4L65.4 56.3L65.5 57.2L65.6 58.2L65.7 59.3L66.9 61.1L72.2 66.1L81.0 74.9L82.8 79.0L74.1 73.5L66.1 67.3L62.9 65.3L61.8 65.4L60.9 65.7L59.9 66.0L59.0 66.1L58.0 66.2L57.1 66.2L56.1 66.1L55.2 66.0L54.3 65.9L53.5 65.8L52.7 65.9L52.1 66.9L51.5 70.4L50.6 74.3L49.4 73.1L48.6 68.7L48.0 66.2L47.3 65.7L46.6 65.6L45.8 65.5L45.0 65.4L44.2 65.3L43.4 65.1L42.6 65.0L41.6 65.2L40.0 66.1L37.6 67.9L35.1 69.5L33.7 69.4L34.1 67.1L35.5 64.2L36.6 61.9L37.0 60.5L36.7 59.6L36.2 59.0L35.5 58.5L34.0 58.4L31.4 58.7L28.8 58.6L28.3 57.6L29.9 56.0L31.3 54.6L31.7 53.6L31.5 52.7L31.1 51.8L30.9 50.9L30.8 50.0L30.8 49.1L30.9 48.1L31.1 47.2L31.5 46.4L32.0 45.6L32.4 44.7L31.7 43.6L29.6 41.7L29.6 40.5L33.1 41.1L35.9 41.7L37.1 41.5L37.7 41.1L37.9 40.3L36.8 38.3L33.7 34.1L29.7 28.2L27.9 23.8L30.3 24.3L35.2 28.6L39.4 33.0L41.8 35.2L42.8 35.5L43.5 35.1L44.1 34.4L44.7 33.7L45.2 32.3L45.4 29.1L45.5 23.5L46.2 18.6L47.8 19.0L49.4 24.1L50.5 28.9L51.4 31.1L52.2 31.8L53.0 32.2L53.9 32.5L54.7 32.8L55.5 33.2L56.2 33.6L57.0 34.0L57.7 34.4L58.6 34.6L59.8 34.2L61.9 32.8L65.3 30.0L69.2 27.3L71.5 26.9L70.9 29.6L68.4 33.7L66.2 37.0L65.2 38.9L65.6 39.8L67.5 39.7L71.0 39.0L75.3 38.2L78.3 38.5L77.8 40.2L74.4 42.7L70.2 45.0L67.1 46.6L65.6 47.7L65.0 48.5L64.8 49.3zM76.3 76.3a4.1 4.1 0 1 0 8.2 0a4.1 4.1 0 1 0 -8.2 0zM85.5 81.8a1.2 1.2 0 1 0 2.5 0a1.2 1.2 0 1 0 -2.5 0zM47.7 75.3a2.5 2.5 0 1 0 5.0 0a2.5 2.5 0 1 0 -5.0 0zM31.4 69.5a2.5 2.5 0 1 0 5.0 0a2.5 2.5 0 1 0 -5.0 0zM23.7 22.6a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0 -7.2 0zM21.7 17.8a1.7 1.7 0 1 0 3.3 0a1.7 1.7 0 1 0 -3.3 0zM43.9 20.2a3.0 3.0 0 1 0 6.0 0a3.0 3.0 0 1 0 -6.0 0zM44.5 12.3a1.6 1.6 0 1 0 3.3 0a1.6 1.6 0 1 0 -3.3 0zM67.3 28.0a3.0 3.0 0 1 0 6.0 0a3.0 3.0 0 1 0 -6.0 0zM72.3 23.6a2.0 2.0 0 1 0 4.1 0a2.0 2.0 0 1 0 -4.1 0zM74.9 39.1a3.0 3.0 0 1 0 6.0 0a3.0 3.0 0 1 0 -6.0 0zM80.7 37.1a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0 -4.8 0z", "M66.7 50.0L66.2 50.8L65.9 51.5L65.5 52.3L65.2 53.0L64.8 53.7L64.5 54.3L64.2 55.0L64.0 55.7L63.9 56.5L64.4 57.5L65.5 59.1L67.1 61.2L67.9 63.0L67.2 63.8L65.4 63.6L63.7 63.4L62.6 63.6L62.1 64.3L61.7 65.3L61.6 66.7L61.9 69.2L62.6 72.6L62.6 75.5L61.3 76.0L59.1 74.0L56.9 71.3L55.3 69.5L54.1 68.7L53.1 68.3L52.2 68.0L51.3 67.7L50.4 67.3L49.6 66.9L48.8 66.5L48.0 66.8L46.4 71.1L42.8 82.6L39.3 89.1L40.4 79.4L43.0 68.5L43.6 64.8L43.0 64.2L42.3 63.9L41.5 63.7L40.8 63.4L40.0 63.1L39.2 62.8L37.7 63.3L34.8 64.8L32.9 65.2L34.0 62.9L35.5 60.5L35.8 59.3L35.4 58.6L35.1 57.8L34.7 57.1L34.1 56.5L30.4 56.9L18.8 59.3L9.3 60.0L17.7 56.3L29.0 53.1L32.3 51.7L32.4 50.9L32.1 50.0L31.3 49.1L28.4 47.9L20.8 45.7L10.6 42.3L7.4 39.5L15.0 39.6L25.0 41.2L30.4 42.0L32.3 41.8L33.1 41.1L33.7 40.4L34.3 39.7L34.6 38.8L33.8 37.0L31.8 33.9L29.6 30.1L29.4 27.8L32.1 28.7L36.2 31.9L39.5 34.8L41.4 36.1L41.9 35.5L41.6 33.0L41.2 29.7L41.6 27.9L43.1 28.9L45.0 31.5L46.3 33.4L47.3 34.0L48.0 33.8L48.8 33.4L49.6 32.9L50.4 32.2L51.4 30.3L52.9 26.2L54.6 23.0L55.5 25.0L55.6 29.3L56.0 31.6L56.7 32.4L57.5 32.8L58.2 33.3L59.0 33.9L59.7 34.5L60.3 35.1L60.9 35.7L61.5 36.4L62.1 37.0L63.0 37.4L65.1 36.7L68.0 35.6L68.3 36.7L66.4 39.3L65.4 40.9L65.6 41.8L66.3 42.4L67.8 42.7L71.4 42.5L76.7 42.0L80.5 42.5L79.2 44.3L74.2 46.5L69.8 48.1L67.5 49.2zM58.3 73.2a2.5 2.5 0 1 0 5.0 0a2.5 2.5 0 1 0 -5.0 0zM35.4 89.1a4.1 4.1 0 1 0 8.2 0a4.1 4.1 0 1 0 -8.2 0zM34.9 96.7a2.6 2.6 0 1 0 5.1 0a2.6 2.6 0 1 0 -5.1 0zM6.6 59.7a4.1 4.1 0 1 0 8.2 0a4.1 4.1 0 1 0 -8.2 0zM1.7 61.4a2.0 2.0 0 1 0 3.9 0a2.0 2.0 0 1 0 -3.9 0zM6.5 40.7a4.1 4.1 0 1 0 8.2 0a4.1 4.1 0 1 0 -8.2 0zM-0.2 38.6a2.1 2.1 0 1 0 4.1 0a2.1 2.1 0 1 0 -4.1 0zM26.5 27.8a3.0 3.0 0 1 0 6.0 0a3.0 3.0 0 1 0 -6.0 0zM21.7 21.7a2.0 2.0 0 1 0 4.0 0a2.0 2.0 0 1 0 -4.0 0zM38.4 26.1a2.5 2.5 0 1 0 5.0 0a2.5 2.5 0 1 0 -5.0 0zM52.0 24.8a2.5 2.5 0 1 0 5.0 0a2.5 2.5 0 1 0 -5.0 0zM76.4 43.1a3.0 3.0 0 1 0 6.0 0a3.0 3.0 0 1 0 -6.0 0zM85.7 41.3a1.3 1.3 0 1 0 2.5 0a1.3 1.3 0 1 0 -2.5 0z"];
  const R = (a, b) => a + Math.random() * (b - a);
  function blob(cols, i, stick, stay = 1900) {
    const g = G, p = parts(g, 1), y = p.yb - g.Bh * .1, half = g.Bw * p.bx / 2, k = g.big ? 1.9 : 1, side = i % 2 ? 1 : -1, held_ = stay > 1900, z = (stick ? R(58, held_ ? 168 : 124) : R(16, 34)) * k, el = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    el.setAttribute("viewBox", "0 0 100 100"); el.innerHTML = `<path d="${BL[i % 4]}" fill="${cols[i % cols.length]}"/>`; el.style.width = el.style.height = z + "px";
    el.style.left = g.W / 2 + side * half * .7 - z / 2 + "px"; el.style.top = y - z / 2 + "px"; fx.append(el);
    const x0 = g.W / 2 + side * half * .7, dx = stick ? g.W * (side > 0 ? R(held_ ? .5 : .62, .96) : R(.04, held_ ? .5 : .38)) - x0 : side * R(20, g.W * .46), dy = -R(20, g.H * (held_ ? .94 : stick ? .62 : .66)), r = R(-90, 90);
    const a = stick
      ? el.animate([{ transform: "scale(.1)", easing: "cubic-bezier(.1,.8,.3,1)" }, { transform: `translate(${dx}px,${dy}px) rotate(${r}deg) scale(1.15,.8)`, offset: .12 }, { transform: `translate(${dx}px,${dy}px) rotate(${r}deg)`, offset: .2, opacity: 1 }, { transform: `translate(${dx}px,${dy + 16}px) rotate(${r}deg) scale(.96,1.12)`, offset: .78, opacity: 1 }, { transform: `translate(${dx}px,${dy + 34}px) rotate(${r}deg) scale(.8,1.1)`, opacity: 0 }], { duration: stay, fill: "forwards" })
      : el.animate([{ transform: "scale(.4)", easing: "cubic-bezier(.1,.7,.4,1)" }, { transform: `translate(${dx}px,${dy}px) rotate(${r}deg)`, offset: .5, easing: "cubic-bezier(.5,0,.9,.6)" }, { transform: `translate(${dx * 1.35}px,${dy + g.H * .7}px) rotate(${r * 3}deg)` }], { duration: R(620, 980), fill: "forwards" });
    a.onfinish = () => el.remove();
  }
  function splat(cols) { fx.replaceChildren(); for (let i = 0; i < 22; i++) blob(cols, i, i < 8); }
  function contact(next) {
    const d = D[next], y = G.top1 / G.H * 100;
    navigator.vibrate && hits && navigator.vibrate(16);
    [stage, deck].forEach(e => e.animate([{ transform: "none" }, { transform: "translateY(20px) rotate(.8deg) scale(1.035)" }, { transform: "translateY(-11px) rotate(-.6deg) scale(1.015)" }, { transform: "translateY(6px) rotate(.3deg)" }, { transform: "translateY(-3px)" }, { transform: "none" }], { duration: 430, easing: "ease-out" }));
    boom.animate([{ transform: "scale(.12) rotate(0deg)", opacity: .95 }, { transform: "scale(.75) rotate(5deg)", opacity: .8, offset: .45 }, { transform: "scale(1.1) rotate(8deg)", opacity: 0 }], { duration: 520, easing: "cubic-bezier(.1,.75,.3,1)" });
    seen.add(cur); if (hits && seen.size === D.length && !lapped) { lapped = 1; setTimeout(() => { if (!alive()) return; lap.hidden = false; lap.animate([{ transform: "translate(-50%,-50%) rotate(-14deg) scale(3.2)", opacity: 0 }, { transform: "translate(-50%,-50%) rotate(-6deg) scale(.92)", opacity: 1, offset: .7 }, { transform: "translate(-50%,-50%) rotate(-6deg) scale(1)" }], { duration: 300, easing: "cubic-bezier(.4,0,.9,.5)" }); }, 950); }
    flood.style.background = d.bg;
    flood.animate([{ clipPath: `circle(0% at 50% ${y}%)` }, { clipPath: `circle(145% at 50% ${y}%)` }], { duration: 430, easing: "cubic-bezier(.25,.7,.3,1)", fill: "none" }).onfinish = () => { root.style.setProperty("--bg", d.bg); };
    splat(D[cur].sp);
    root.style.setProperty("--dome", d.dome); root.style.setProperty("--ink", d.ink);
  }
  function swap(next) {
    root.style.setProperty("--bg", D[next].bg); cur = next; geo();
    price.textContent = "$" + D[cur].p; ing.textContent = D[cur].d;
    [price, ing].forEach((e, i) => e.animate([{ transform: "scaleY(.1)", transformOrigin: "0 100%" }, { transform: "scaleY(1.12)", transformOrigin: "0 100%", offset: .6 }, { transform: "none", transformOrigin: "0 100%" }], { duration: 300, delay: i * 50, easing: "ease-out", fill: "backwards" }));
    if (hits) live.textContent = `${D[cur].n}, $${D[cur].p}. ${D[cur].d}.`;
  }
  const FALL = 210, HOLD = 130, MOST = 2400; let held = false, again = false;
  const has = k => img[k].complete && img[k].naturalWidth, after = () => { for (let k = 1; k < D.length; k++) { const j = (cur + k) % D.length; if (has(j)) return j; } return cur; }; // never pop up a burger whose photo is still on its way
  function smash(next = after()) {
    if (still) { swap(next); look(); s = 0; draw(); return; }
    if (phase === "fall" || phase === "hold") { again = true; return; }   // mid-hit: this tap gets the next one
    again = false; const id = ++run, from = yc === null ? -30 : yc, s0 = s; let t0 = null, hit = 0, up = 0, spit = 0; phase = "fall";
    btn.classList.add("dn"); setTimeout(() => held || btn.classList.remove("dn"), 150);
    requestAnimationFrame(function f(now) {
      if (!alive() || id !== run) return; t0 ??= now; const t = now - t0;
      if (t < FALL) { yc = lerp(from, G.top1, (t / FALL) ** 2.4); s = Math.max(Math.min(s0, 0) * (1 - t / FALL), clamp((yc - G.top0) / (G.top1 - G.top0))); }
      else if (!up && (t < FALL + HOLD || (held && t < FALL + MOST))) {
        if (!hit) { hit = 1; phase = "hold"; contact(next); }
        const k = clamp((t - FALL - HOLD) / MOST); s = 1 + .05 * Math.sin(t / 9) * clamp(1 - (t - FALL) / HOLD) + .1 * k + (k > 0 ? .006 * Math.sin(t / 11) : 0); yc = G.top1 + G.H * .02 * k;
        if (k > 0 && now - spit > 70) { spit = now; const n = Math.floor(R(0, 60)); blob(D[cur].sp, n, true, 3000); blob(D[cur].sp, n + 1, true, 3000); }
      } else {
        if (!hit) { hit = 1; contact(next); }
        if (!up) { up = now; phase = "up"; swap(next); }
        if (again && now - up > 140) { again = false; phase = ""; smash(); return; }
        const u = (now - up) / 1000, k = clamp(u / .3); yc = lerp(G.top1, -20, k * k * (3 - 2 * k)); if (k >= 1) yc = null;
        const sp = Math.exp(-6.6 * u) * Math.cos(13.5 * u); s = yc === null ? sp : Math.max(sp, clamp((yc - G.top0) / (G.top1 - G.top0)));
        if (u > 1.05) { s = 0; yc = null; phase = ""; draw(); return; }
      }
      draw(); requestAnimationFrame(f);
    });
  }
  const press1 = () => { hits++; lap.hidden = true; nudge.classList.remove("on"); smash(); if (hits === 3 && !still) setTimeout(() => { if (alive() && hits === 3) { nudge.textContent = "Now hold it"; nudge.classList.add("on"); } }, 1300); };
  let byPointer = false; const let_go = () => { held = false; btn.classList.remove("dn"); setTimeout(() => { byPointer = false; }, 60); };
  btn.addEventListener("pointerdown", e => { if (e.button) return; byPointer = true; held = true; try { btn.setPointerCapture(e.pointerId); } catch (_) {} press1(); });
  ["pointerup", "pointercancel"].forEach(n => btn.addEventListener(n, let_go)); btn.addEventListener("contextmenu", e => e.preventDefault());
  btn.addEventListener("click", () => { if (byPointer) { byPointer = false; return; } press1(); }); stage.addEventListener("click", e => { if (!e.target.closest(".lap")) press1(); });
  let rw = 0; addEventListener("resize", () => { if (!alive() || (innerWidth === rw && !wide())) return; rw = innerWidth; geo(); draw(); }); rw = innerWidth;

  geo(); look(); draw(); root.classList.add("ready");
  /* the name stands there as soon as the lettering is in; the burger drops in front of it the moment its photo is */
  const first = () => { if (!alive()) return; img[0].style.opacity = ""; img.forEach(i => { i.loading = "eager"; }); if (still) return;
    img[0].parentElement.animate([{ transform: `translateY(${-G.H}px)` }, { transform: "none" }], { duration: 230, easing: "cubic-bezier(.5,0,.85,.55)" });
    setTimeout(() => { if (alive() && !hits) smash(0); }, 800); setTimeout(() => { if (alive() && !hits) nudge.classList.add("on"); }, 2700); };
  if (has(0)) first(); else { img[0].style.opacity = 0; img[0].addEventListener("load", first, { once: true }); }
}

/* ---- headings: slabs of type land on each other from the bottom up and get flattened ---- */
let late = null; // the last words of the drive wait for the trailer
function headings() {
  const all = $$(".hd").map(el => {
    const H = { el, lines: [], q: el.classList.contains("q"), done: still };
    H.build = () => {
      const parts = (wide() ? el.dataset.d : el.dataset.m).split("|"), cs = getComputedStyle(el), Hf = parseFloat(cs.getPropertyValue("--h")) || 54, gap = parseFloat(cs.getPropertyValue("--g")) || 10, W = el.clientWidth;
      el.replaceChildren(); H.lines = parts.map((p, i) => {
        const t = H.q ? p : p.toUpperCase(), l = document.createElement("span"), b = document.createElement("b"); l.className = "l"; b.textContent = t; l.append(b); el.append(l, i < parts.length - 1 ? " " : "");
        let fs = Hf / cap, v = solve(t, W / fs), w = natural(t, v) * fs;
        if (w > W) { fs *= W / w; w = W; } else if (w < W) { const k = Math.min(W / w, 1.5); fs *= k; w *= k; }
        const h = cap * fs, d = /[gjpqy,]/.test(t) ? desc * fs * .86 : 0; b.style.fontSize = fs + "px"; l.style.height = h + d + (i < parts.length - 1 ? gap : 0) + "px";
        return { l, b, t, fs, v, w, h, d, m: 1, f: 0, on: H.done };
      });
      H.gap = gap; H.draw();
    };
    H.draw = () => {
      let shift = 0; // how far the slabs above sink because the ones below are squashed
      for (let i = H.lines.length - 1; i >= 0; i--) { const L = H.lines[i];
        L.b.style.visibility = L.on ? "visible" : "";
        const h = L.h * L.m, v = clamp(L.v + (L.m > 1 ? -(L.m - 1) * 55 : (1 - L.m) * 90), 50, 150);
        put(L.b, L.t, L.fs, v, 0, L.h + shift - L.f, L.w, h); if (L.on && L.f === 0) shift += L.h - h; }
    };
    H.play = () => {
      if (H.done) return; H.done = true; const n = H.lines.length, step = n > 4 ? 105 : 130; let t0 = null;
      requestAnimationFrame(function f(now) {
        if (!alive()) return; t0 ??= now; let busy = false; const t = now - t0, land = i => (n - 1 - i) * step + 140;
        H.lines.forEach((L, i) => {
          const u = t - (n - 1 - i) * step; if (u < 0) { busy = true; return; } L.on = true;
          if (u < 140) { L.f = lerp(innerHeight * .2 + L.h, 0, (u / 140) ** 2); L.m = 2.3; busy = true; }
          else { L.f = 0; const k = (u - 140) / 1000; let m = 1 - .5 * Math.exp(-9 * k) * Math.cos(17 * k); if (u < 175) m = lerp(2.3, .5, (u - 140) / 35);
            for (let j = i - 1; j >= 0; j--) { const q = (t - land(j)) / 1000; if (q > 0) m *= 1 - .2 * Math.exp(-11 * q) * Math.cos(19 * q); }
            L.m = m; if (t < land(0) + 620) busy = true; else L.m = 1; }
        });
        H.draw(); if (busy) requestAnimationFrame(f);
      });
    };
    if (!H.done) el.classList.add("wait"); H.build(); return H;
  });
  const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { io.unobserve(x.target); all.find(h => h.el === x.target).play(); } }), { rootMargin: "0px 0px -16% 0px", threshold: .2 });
  all.forEach(h => h.el.classList.contains("late") && !still ? late = h : io.observe(h.el));
  let rw = innerWidth; addEventListener("resize", () => { if (alive() && innerWidth !== rw) { rw = innerWidth; all.forEach(h => { h.build(); h.lines.forEach(l => l.on = h.done); h.draw(); }); } });
}

/* ---- names that widen or narrow to fill their row ---- */
function fitNames() {
  const go = () => {
    $$(".row .nm").forEach(n => { const t = n.textContent.toUpperCase(), fs = parseFloat(getComputedStyle(n).fontSize); n.style.fontVariationSettings = `"wdth" ${solve(t, (n.parentElement.clientWidth - (wide() ? 104 : 74)) / fs).toFixed(1)}`; });
    $$(".burgers h3 span").forEach(n => { const t = n.textContent.toUpperCase(), W = n.parentElement.clientWidth, Hc = n.closest(".hot") ? (wide() ? 104 : 62) : (wide() ? 46 : 32); let fs = Hc / cap, v = solve(t, W / fs); if (natural(t, v) * fs > W) fs = W / natural(t, v); n.style.fontSize = fs.toFixed(1) + "px"; n.style.fontVariationSettings = `"wdth" ${v.toFixed(1)}`; });
  }; go(); let rw = innerWidth; addEventListener("resize", () => { if (alive() && innerWidth !== rw) { rw = innerWidth; go(); } });
}

/* ---- the drive from Michigan to South Carolina: pinned, your thumb is the gas pedal. On arrival night falls and their lights come on ---- */
function road() {
  const sec = $(".road"); if (!sec) return; const d = $(".drive", sec), pin = $(".pin", sec), rig = $(".rig", d), bob = $(".bob", d), scene = $(".scene", d); let p = -1, dark = false, landed = 0;
  $$(".nite img", sec).forEach(i => { i.loading = "eager"; });
  const night = on => { if (on !== dark) { dark = on; sec.classList.toggle("nite-on", on); } };
  const set = v => {
    const W = innerWidth, travel = scene.offsetWidth - W, rw = rig.offsetWidth, e = v * v * (3 - 2 * v), x0 = wide() ? Math.min(W * .62, W - rw * .9) : W * .93, x1 = (W - rw) / 2, q = clamp((v - .1) / .82), x = lerp(x0, x1, q * q * (3 - 2 * q)), go = travel * e + x0 - x;
    scene.style.transform = `translateX(${(-travel * (1 - e)).toFixed(1)}px)`; rig.style.transform = `translateX(${x.toFixed(1)}px)`;
    bob.style.transform = `translateY(${(-Math.abs(Math.sin(go / 46)) * 2.4 * clamp((1 - v) * 9)).toFixed(2)}px)`;
    d.style.setProperty("--rx", (travel * e % 96).toFixed(1) + "px"); d.style.setProperty("--a", (-go / (rw * .068)).toFixed(3) + "rad");
  };
  if (still) { set(1); night(true); return; }
  const flat = () => getComputedStyle(pin).position !== "sticky"; // a phone on its side: nothing is pinned, the scene plays as it goes by
  const at = () => flat() ? clamp((innerHeight * 1.02 - d.getBoundingClientRect().top) / (innerHeight * .95)) : clamp((innerHeight * .3 - sec.getBoundingClientRect().top) / (sec.offsetHeight - pin.offsetHeight + innerHeight * .16));
  let on = false, busy = false; new IntersectionObserver(e => { on = e[0].isIntersecting; sec.classList.toggle("away", !on); if (on) loop(); }).observe(sec);
  function loop() { if (busy) return; busy = true; requestAnimationFrame(function f(now) {
    if (!alive()) return; const t = at(); p = p < 0 ? t : p + (t - p) * .16; if (Math.abs(t - p) < .0004) p = t; const v = clamp(p / .6); set(v);
    if (v > .93 && late) { late.play(); late = null; landed = now; setTimeout(() => { if (alive()) [$(".two", sec), d].forEach(e => e.animate([{ transform: "none" }, { transform: "translateY(8px)" }, { transform: "translateY(-5px)" }, { transform: "none" }], { duration: 280, easing: "ease-out" })); }, 262); }
    if (v >= .995 && now - landed > 640) night(true); else if (v < .9) night(false);
    if (on) requestAnimationFrame(f); else busy = false; }); }
}

/* ---- find page: the truck rolls past the two signs while that block goes by ---- */
function pass() {
  const m = $(".mini"); if (!m || still) return; const sec = m.closest("section"); let on = false, busy = false, p = -1;
  const loop = () => { if (busy) return; busy = true; requestAnimationFrame(function f() {
    if (!alive()) return; const r = sec.getBoundingClientRect(), t = clamp((innerHeight * .8 - r.top) / (r.height + innerHeight * .5)); p = p < 0 ? t : p + (t - p) * .14;
    const w = m.offsetWidth, x = lerp(innerWidth + w * .95, -w * 1.1, p); m.style.transform = `translateX(${x.toFixed(1)}px)`; m.style.setProperty("--a", (x / (w * .068)).toFixed(3) + "rad");
    if (on) requestAnimationFrame(f); else busy = false; }); };
  new IntersectionObserver(e => { on = e[0].isIntersecting; if (on) loop(); }).observe(sec);
}

/* ---- list of burgers: tap a name and it gets smashed ---- */
function list() {
  const rows = $$(".row"), show = $(".show"); if (!rows.length) return; let now = null;
  const pic = r => { if (!show || !wide() || now === r) return; now = r; const c = $("img,svg", r.nextElementSibling).cloneNode(true); show.replaceChildren(c); if (!still) c.animate([{ transform: "scale(1.25,.12)" }, { transform: "scale(.96,1.08)", offset: .55 }, { transform: "none" }], { duration: 420, easing: "ease-out" }); };
  const open = (r, v) => { r.setAttribute("aria-expanded", v); const i = r.nextElementSibling; i.parentElement.classList.toggle("open", v); i.style.height = v ? i.scrollHeight + "px" : "0px"; i.inert = !v; };
  rows.forEach(r => { r.addEventListener("click", () => { const v = r.getAttribute("aria-expanded") !== "true"; rows.forEach(o => o !== r && open(o, false)); open(r, v); pic(r); }); r.addEventListener("pointerenter", e => e.pointerType === "mouse" && pic(r)); open(r, false); });
  open(rows[0], true); pic(rows[0]);
  addEventListener("resize", () => { if (alive()) rows.forEach(r => r.getAttribute("aria-expanded") === "true" && open(r, true)); });
}

/* ---- menu drawings: they arrive shut and float apart; tap one and it slams shut, then opens again ---- */
function drawings() {
  const all = $$(".draw"), shots = $$(".shot"); if (!all.length) return;
  const hit = b => { b.classList.remove("sm"); void b.offsetWidth; b.classList.add("sm"); };
  const slam = b => { clearTimeout(b.t); b.classList.add("shut"); setTimeout(() => { if (!alive()) return; b.classList.remove("thud"); void b.offsetWidth; b.classList.add("thud"); }, 120); b.t = setTimeout(() => { if (alive()) b.classList.remove("shut"); }, 760); };
  all.forEach(b => b.addEventListener("click", () => still || slam(b)));
  shots.forEach(b => { b.addEventListener("click", () => hit(b)); $("img", b).addEventListener("animationend", () => b.classList.remove("sm")); });
  if (still) return; all.forEach(b => b.classList.add("shut"));
  const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { io.unobserve(x.target); x.target.classList.remove("shut"); } }), { rootMargin: "0px 0px -22% 0px", threshold: .3 });
  all.forEach(b => io.observe(b));
}

function form() {
  const f = $(".slip"); if (!f) return; const done = $(".done", f), body = [...f.children].filter(c => c !== done), day = $("input[type=date]", f);
  const n = new Date(), today = new Date(n - n.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); day.min = today;
  const why = i => { const v = i.value.trim();
    if (i.name === "name" && !v) return "We need a name to ask for."; if (i.name === "place" && !v) return "Where should we pull up?";
    if (i.name === "phone") { if (!v) return "We need a number to call you back."; if (v.replace(/\D/g, "").length < 10) return "That number looks short. Add the area code too."; }
    if (i.name === "date") { if (!v) return "Pick the day you want us there."; if (v < today) return "That day has already passed. Pick a later one."; } return ""; };
  const mark = i => { const w = why(i), box = i.closest(".f"); box.classList.toggle("bad", !!w); i.setAttribute("aria-invalid", !!w); return w; };
  const say = (i, w) => { $$(".err", f).forEach(e => e.remove()); $$("input", f).forEach(o => o.removeAttribute("aria-describedby")); if (!w) return; const e = document.createElement("b"); e.className = "err"; e.id = "why"; e.setAttribute("role", "alert"); e.textContent = w; i.closest(".f").append(e); i.setAttribute("aria-describedby", "why"); };
  f.addEventListener("submit", e => { e.preventDefault(); const bad = $$("input", f).filter(mark);
    if (bad.length) { say(bad[0], why(bad[0])); bad[0].focus({ preventScroll: true }); bad[0].closest(".f").scrollIntoView({ block: "center", behavior: still ? "auto" : "smooth" }); return; }
    say(); body.forEach(c => c.hidden = true); done.hidden = false; done.focus({ preventScroll: true }); f.scrollIntoView({ block: "center", behavior: still ? "auto" : "smooth" }); });
  $$("input", f).forEach(i => i.addEventListener("input", () => { if (i.closest(".f").classList.contains("bad") && !mark(i)) say(); }));
  $("[data-again]", f).addEventListener("click", () => { f.reset(); say(); body.forEach(c => c.hidden = false); done.hidden = true; $("input", f).focus(); });
}

function seen() {
  const pops = $(".pops"); if (pops && !still) { pops.classList.add("wait"); new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); pops.classList.remove("wait"); } }, { threshold: .45 }).observe(pops); }
  const nt = $$(".night"); if (nt.length) { const io = new IntersectionObserver(es => es.forEach(x => x.target.classList.toggle("on", x.isIntersecting))); nt.forEach(n => io.observe(n)); }
}

const ready = document.fonts.load("900 100px Anybody");
Promise.race([ready, new Promise(r => setTimeout(r, 2600))]).then(() => { if (!alive()) return; metrics(); headings(); fitNames(); list(); smashHero(); road(); pass(); drawings(); form(); seen(); });
})();
