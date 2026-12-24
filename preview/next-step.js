/* Site Seen Studio: the "what happens next" panel at the very end of a preview site.
   One line per page, just before </body>:

   <script src="/preview/next-step.js" defer
     data-site="sweetgrasscharters.com"
     data-keep="Your FishingBooker and Boatsetter pages stay exactly how they are."></script>

   data-site  the owner's real web address (leave it out if they have none)
   data-keep  one true line about what stays the same (leave it out for the general line)

   It lives in its own shadow root, so it can't change the preview's styles and the preview can't change it.
   No price, no name, no video. It also counts visits (see "The visit count" below). */
(function () {
  var me = document.currentScript, d = document;
  if (!me || d.querySelector('ss-next-step')) return;

  var site = (me.getAttribute('data-site') || '').trim(),
      keep = (me.getAttribute('data-keep') || 'Your phone number, email and social pages stay the same.').trim(),
      from = 'siteseenstudio.com' + (location.pathname.match(/^.*?\/preview\/[^\/]+/) || [''])[0].replace(/\/[^\/]*\.html$/, ''),
      to = site || 'your own address',
      MAIL = 'alex@siteseenstudio.com';
  if (!/\/preview\//.test(location.pathname)) from = 'siteseenstudio.com/preview';

  /* The visit count. It waits for a real scroll, tap or key press, so link previews, scanners and automated checks
     aren't counted. When one of us opens a live preview, add ?mine to the link and that visit is left out.
     Nothing is saved on the visitor's phone. */
  var COUNTER = 'https://static.cloudflareinsights.com/beacon.min.js',
      SETTINGS = '{"token": "06e93a301a7948e6877346062781d6a1", "spa": false}',
      SIGNS = ['pointerdown', 'touchstart', 'wheel', 'keydown'];
  function count(e) {
    if (!e.isTrusted) return;
    SIGNS.forEach(function (k) { removeEventListener(k, count, true); });
    /* a plain script with this attribute: Cloudflare's file looks for its settings there, and a module without it counts nothing */
    var s = d.createElement('script'); s.setAttribute('data-cf-beacon', SETTINGS); s.src = COUNTER; d.head.appendChild(s);
  }
  if (/(^|\.)siteseenstudio\.com$/.test(location.hostname) && !navigator.webdriver && !/[?&]mine\b/.test(location.search) &&
      !d.querySelector('script[src*="cloudflareinsights.com/beacon"]')) {
    SIGNS.forEach(function (k) { addEventListener(k, count, { capture: true, passive: true }); });
  }

  /* the fonts have to be registered on the page itself; their names are ours alone */
  var face = d.createElement('style');
  face.textContent =
    '@font-face{font-family:"SS Anton";font-weight:400;font-display:swap;src:url(/assets/fonts/anton-latin.woff2) format("woff2")}' +
    '@font-face{font-family:"SS Bricolage";font-weight:400 700;font-stretch:100%;font-display:swap;src:url(/assets/fonts/bricolage-grotesque-latin.woff2) format("woff2")}';
  d.head.appendChild(face);

  var CSS = ''
  + ':host{all:initial;display:block;position:relative;z-index:1;clear:both;width:100%;contain:layout paint}'
  + '*{box-sizing:border-box;margin:0;padding:0}'
  + '.p{--cream:#efe6d6;--brown:#4a3426;--deep:#2a1d15;--soft:#5b4637;--blue:#a9cdea;--line:rgba(74,52,38,.22);'
  +   'background:var(--cream);color:var(--deep);font:400 17px/1.5 "SS Bricolage",system-ui,-apple-system,"Segoe UI",sans-serif;'
  +   'padding:52px 22px calc(20px + env(safe-area-inset-bottom,0px));-webkit-font-smoothing:antialiased;text-align:left;letter-spacing:0;overflow:hidden}'
  + '.in{max-width:1180px;margin:0 auto}'
  /* the address, held by the four corners of our logo */
  + '.f{position:relative;height:96px;display:grid;place-items:center;margin:0 0 34px}'
  + '.f i{position:absolute;width:26px;height:26px;border:0 solid var(--blue);transition:transform 1.1s cubic-bezier(.2,.8,.2,1)}'
  + '.f i:nth-of-type(1){left:0;top:0;border-width:5px 0 0 5px;border-top-left-radius:5px}'
  + '.f i:nth-of-type(2){right:0;top:0;border-width:5px 5px 0 0;border-top-right-radius:5px}'
  + '.f i:nth-of-type(3){left:0;bottom:0;border-width:0 0 5px 5px;border-bottom-left-radius:5px}'
  + '.f i:nth-of-type(4){right:0;bottom:0;border-width:0 5px 5px 0;border-bottom-right-radius:5px}'
  + '.w{position:relative;display:block;width:100%;height:1.5em;overflow:hidden;font-size:var(--fs,22px);line-height:1.5;font-weight:600;text-align:center;white-space:nowrap}'
  + '.w span{position:absolute;inset:0;display:block;transition:transform .9s cubic-bezier(.65,0,.15,1),opacity .5s}'
  + '.w .a{color:#8d7a68}'
  + '.w .b{color:var(--brown)}'
  /* before the change */
  + '.go .f i:nth-of-type(1){transform:translate(-12px,-12px)}.go .f i:nth-of-type(2){transform:translate(12px,-12px)}'
  + '.go .f i:nth-of-type(3){transform:translate(-12px,12px)}.go .f i:nth-of-type(4){transform:translate(12px,12px)}'
  + '.go .w .b{transform:translateY(110%)}'
  /* after it */
  + '.go.on .f i:nth-of-type(n){transform:none}'
  + '.go.on .w .a{transform:translateY(-110%);opacity:0}.go.on .w .b{transform:none}'
  + '.go.on .w span{transition-delay:.55s}'
  + '.still .w .a{display:none}'
  + 'h2{font:400 clamp(38px,12.1vw,64px)/1 "SS Anton",Impact,"Arial Narrow",sans-serif;text-transform:uppercase;color:var(--brown);text-wrap:balance;margin:0 0 24px}'
  + 'ul{list-style:none;border-top:1px solid var(--line);margin:0 0 24px}'
  + 'li{padding:14px 0 15px;border-bottom:1px solid var(--line)}'
  + 'b{display:block;font-weight:700;font-size:19px;line-height:1.3;color:var(--deep)}'
  + 'li span{display:block;color:var(--soft);margin-top:2px;text-wrap:balance}'
  + '.btn{display:flex;align-items:center;justify-content:center;min-height:56px;padding:12px 26px;border-radius:999px;background:var(--brown);color:var(--cream);font-weight:600;font-size:18px;line-height:1.2;text-decoration:none;text-align:center;-webkit-tap-highlight-color:transparent}'
  + 'a:focus-visible{outline:3px solid #2f6f9f;outline-offset:3px}'
  + '.n{color:var(--soft);font-size:15px;margin:14px 0 0;text-wrap:pretty}'
  + '.c{display:flex;align-items:center;flex-wrap:wrap;gap:0 14px;justify-content:space-between;margin:24px 0 0;padding:12px 0 0;border-top:1px solid var(--line);font-size:14px;color:var(--soft)}'
  + '.c a{color:var(--brown);display:inline-flex;align-items:center;min-height:44px;gap:10px;text-decoration:underline;text-decoration-color:rgba(74,52,38,.35);text-underline-offset:4px}'
  + '.c svg{display:block;width:34px;height:34px;border-radius:8px}'
  + '.c>a{text-decoration:none!important;font-weight:700}'
  + '@media(hover:hover) and (pointer:fine){.btn{transition:background .2s}.btn:hover{background:var(--deep)}.c a:hover{text-decoration-color:currentColor}}'
  + '@media(min-width:900px){.p{padding:76px 48px 28px}.f{height:164px;margin:0 0 60px}.f i{width:44px;height:44px;border-width:0}'
  +   '.f i:nth-of-type(1){border-width:8px 0 0 8px}.f i:nth-of-type(2){border-width:8px 8px 0 0}.f i:nth-of-type(3){border-width:0 0 8px 8px}.f i:nth-of-type(4){border-width:0 8px 8px 0}'
  +   '.g{display:grid;grid-template-columns:1fr 1fr;gap:0 72px;align-items:start}h2{font-size:clamp(64px,6.6vw,96px);margin:0}'
  +   '.l{display:flex;flex-direction:column;justify-content:space-between;height:100%;gap:32px}.btn{display:inline-flex;min-height:60px;padding:14px 34px}ul{margin:0}li:first-child{padding-top:20px}'
  +   '.c{margin-top:52px;font-size:15px}}'
  + '@media(prefers-reduced-motion:reduce){*{transition:none!important}}';

  var MARK = '<svg viewBox="0 0 512 512" aria-hidden="true"><rect width="512" height="512" fill="#4a3426"/>'
    + '<g fill="none" stroke="#a9cdea" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"><path d="M164 108H108V164"/><path d="M348 108H404V164"/><path d="M164 404H108V348"/><path d="M348 404H404V348"/></g>'
    + '<path fill="#efe6d6" d="M256.7 338.8Q240.5 338.8 228 334.8Q215.5 330.8 207.3 323Q199.2 315.2 195.8 303.8Q192.3 292.4 194.4 277.6L231.7 274.3Q231.4 284.8 234.1 292.5Q236.8 300.3 242.6 304.5Q248.4 308.6 257.5 308.6Q266.3 308.6 271.9 304.9Q277.4 301.3 277.4 293.4Q277.4 286.9 274.1 282.7Q270.7 278.6 263.9 275.4Q257 272.2 246.5 268.7Q235.5 265.2 225.8 261.5Q216.2 257.7 209 252.5Q201.7 247.2 197.7 239.5Q193.7 231.8 193.7 220.7Q193.7 205.9 201.1 195.2Q208.6 184.6 222.1 178.9Q235.7 173.2 254.2 173.2Q271.4 173.2 285.4 179Q299.4 184.8 307 197.4Q314.7 210.1 312.5 230.7L275.9 234.9Q276.9 225.6 274.2 218.7Q271.6 211.8 266.2 208Q260.8 204.2 252.7 204.2Q243.9 204.2 238.9 208.3Q234 212.4 234 218.8Q234 224.5 237.6 228.4Q241.2 232.2 248 235Q254.8 237.7 264.4 240.7Q273.4 243.5 282.9 247.3Q292.4 251.1 300.5 256.9Q308.5 262.7 313.4 271.4Q318.4 280 318.4 292.7Q318.4 306.3 311.4 316.8Q304.5 327.2 290.8 333Q277.2 338.8 256.7 338.8Z"/></svg>';

  function el(tag, cls, text) { var e = d.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function link(href, text, cls) { var a = el('a', cls, text); a.href = href; return a; }

  var host = d.createElement('ss-next-step'), root = host.attachShadow({ mode: 'open' });
  var st = el('style'); st.textContent = CSS; root.appendChild(st);

  var p = el('section', 'p still'); p.setAttribute('aria-label', 'What happens next');
  var wrap = el('div', 'in'); p.appendChild(wrap);

  var f = el('div', 'f'), w = el('div', 'w'), a = el('span', 'a', from), b = el('span', 'b', to);
  a.setAttribute('aria-hidden', 'true');
  for (var i = 0; i < 4; i++) f.appendChild(el('i'));
  w.appendChild(a); w.appendChild(b); f.appendChild(w); wrap.appendChild(f);

  var g = el('div', 'g'), l = el('div', 'l'), r = el('div', 'r');
  var h = el('h2', '', 'Want this as your real website?');
  var ul = el('ul');
  [['Say yes', 'Reply to the message this link came in.'],
   ['Keep what already works', keep],
   ['Get two rounds of changes', 'Nothing goes live until you approve it.']
  ].forEach(function (x) { var li = el('li'); li.appendChild(el('b', '', x[0])); li.appendChild(el('span', '', x[1])); ul.appendChild(li); });

  var subject = 'Yes to my new website' + (site ? ' (' + site + ')' : '');
  var btn = link('mailto:' + MAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent('I\u2019d like to use this site for my business. What\u2019s the next step?'), 'Yes, tell me the next step', 'btn');
  var note = el('p', 'n', 'One fixed price, agreed in writing before any work starts.');

  var tail = el('div'); tail.appendChild(btn); tail.appendChild(note);
  var phone = matchMedia('(max-width:899px)');
  function lay() { if (phone.matches) { r.appendChild(tail); } else { l.appendChild(tail); } }
  l.appendChild(h); r.appendChild(ul); lay();
  if (phone.addEventListener) phone.addEventListener('change', lay);
  g.appendChild(l); g.appendChild(r); wrap.appendChild(g);

  var c = el('div', 'c'), home = link('/', '', ''), c2 = el('div');
  home.innerHTML = MARK; home.appendChild(d.createTextNode('Site Seen Studio'));
  c.appendChild(home); c2.appendChild(link('mailto:' + MAIL, MAIL)); c.appendChild(c2); wrap.appendChild(c);
  root.appendChild(p);
  d.body.appendChild(host);

  /* fit the longer of the two addresses on one line, at any width */
  function fit() {
    var room = f.clientWidth - (innerWidth < 900 ? 34 : 130), cx = fit.c || (fit.c = d.createElement('canvas').getContext('2d'));
    cx.font = '600 100px "SS Bricolage",system-ui,sans-serif';
    function size(t, max) { return Math.max(12, Math.min(max, Math.floor(room / (cx.measureText(t).width / 100) * 10) / 10)); }
    var max = innerWidth < 900 ? 30 : 68, sb = size(to, max), sa = Math.min(sb, size(from, max));
    w.style.setProperty('--fs', sb + 'px'); a.style.fontSize = sa + 'px'; a.style.lineHeight = (sb * 1.5) + 'px';
  }
  /* a call/text bar the preview keeps at the bottom steps aside while this panel is on screen */
  var bars = [], shown = false;
  function bar() {
    bars = [].filter.call(d.body.children, function (e) {
      if (e === host) return false; var s = getComputedStyle(e);
      return s.position === 'fixed' && s.display !== 'none' && parseFloat(s.bottom) <= 28 &&
        e.offsetWidth >= innerWidth * .5 && e.offsetHeight > 0 && e.offsetHeight <= innerHeight * .4;
    });
    hide();
  }
  function hide() { bars.forEach(function (e) { e.style.visibility = shown ? 'hidden' : ''; }); }
  /* some previews leave empty space under the page for that bar: sit flush with the real bottom and sides */
  function flush() {
    var s = getComputedStyle(d.body), n = function (v) { return parseFloat(v) || 0; }, l = n(s.paddingLeft), r = n(s.paddingRight);
    host.style.marginBottom = -n(s.paddingBottom) + 'px';
    if (l || r) { host.style.marginLeft = -l + 'px'; host.style.width = 'calc(100% + ' + (l + r) + 'px)'; }
  }
  function both() { flush(); fit(); bar(); }
  both(); addEventListener('resize', both); addEventListener('load', both);
  if (d.fonts && d.fonts.load) d.fonts.load('600 20px "SS Bricolage"').then(fit, function () {});

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { shown = es[es.length - 1].isIntersecting; hide(); }, { rootMargin: '0px 0px -35% 0px' }).observe(host);
  }

  /* one movement, once: the preview address slides out and the owner's own address slides in */
  if (site && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    p.classList.remove('still'); p.classList.add('go');
    var io = new IntersectionObserver(function (es) {
      if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); setTimeout(function () { p.classList.add('on'); }, 350); }
    }, { threshold: .9 });
    io.observe(f);
  }
})();
