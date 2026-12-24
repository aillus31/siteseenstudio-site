/* Design Concepts Custom Spaces — mockup C. Header, scroll reveal, before/after slider, phone menu, forms (Web3Forms). */
(function () {
  var hd = document.getElementById('hd'), nav = document.getElementById('nav'), mb = document.querySelector('.menu-btn');
  var hero = document.querySelector('.hero');
  function solid() {
    var open = nav && nav.classList.contains('open');
    hd.classList.toggle('solid', !hero || open || window.scrollY > hero.offsetHeight * 0.75);
  }
  var bar = document.querySelector('.mbar');
  function showBar() { if (bar) bar.classList.toggle('show', !hero || window.scrollY > hero.offsetHeight - 220); }
  window.addEventListener('scroll', showBar, { passive: true });
  window.addEventListener('resize', showBar);
  showBar();
  window.addEventListener('scroll', solid, { passive: true });
  window.addEventListener('resize', solid);
  solid();

  if (mb && nav) {
    mb.addEventListener('click', function () {
      var o = nav.classList.toggle('open');
      mb.setAttribute('aria-expanded', o ? 'true' : 'false');
      solid();
    });
    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { nav.classList.remove('open'); mb.setAttribute('aria-expanded', 'false'); solid(); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { nav.classList.remove('open'); mb.setAttribute('aria-expanded', 'false'); solid(); mb.focus(); }
    });
  }

  var els = document.querySelectorAll('.rv');
  var still = location.search.indexOf('shot') > -1 || !('IntersectionObserver' in window);
  if (still) { els.forEach(function (el) { el.classList.add('in'); }); }
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  document.querySelectorAll('.ba').forEach(function (b) {
    var r = b.querySelector('input');
    function set() { b.style.setProperty('--x', r.value + '%'); }
    r.addEventListener('input', set); r.addEventListener('change', set); set();
    /* Drag from anywhere on the photo, not only the handle (Alex, Dec 20). A sideways drag moves the line with the
       finger, a tap jumps it there, and an up-and-down swipe still scrolls the page (touch-action: pan-y). The range
       input stays for the keyboard. */
    if (!window.PointerEvent) return;
    var id = null, x0 = 0, y0 = 0, drag = false;
    function to(cx) { var q = b.getBoundingClientRect(); r.value = Math.max(0, Math.min(100, (cx - q.left) / q.width * 100)).toFixed(1); set(); }
    b.addEventListener('pointerdown', function (e) {
      if (e.button > 0) return;
      id = e.pointerId; x0 = e.clientX; y0 = e.clientY; drag = e.pointerType === 'mouse';
      if (drag) { to(e.clientX); try { b.setPointerCapture(id); } catch (_) {} e.preventDefault(); }
    });
    b.addEventListener('pointermove', function (e) {
      if (e.pointerId !== id) return;
      if (!drag) {
        var dx = Math.abs(e.clientX - x0), dy = Math.abs(e.clientY - y0);
        if (dx > 6 && dx > dy) { drag = true; try { b.setPointerCapture(id); } catch (_) {} } else if (dy > 10) { id = null; return; } else return;
      }
      to(e.clientX);
    });
    function end(e) { if (e.pointerId !== id) return; if (!drag && e.type === 'pointerup') to(e.clientX); id = null; drag = false; }
    b.addEventListener('pointerup', end); b.addEventListener('pointercancel', function (e) { if (e.pointerId === id) { id = null; drag = false; } });
  });


  /* Forms send through Web3Forms. For now they go to Site Seen Studio's inbox; switch the key to Dave's when he says yes. */
  var W3F_KEY = 'e842d193-0e8c-4f1a-9d2d-fc0c11f3e5be';
  function sendForm(form, subject) {
    var data = { access_key: W3F_KEY, subject: subject, from_name: 'DCC Spaces website', botcheck: false };
    new FormData(form).forEach(function (v, k) {
      if (typeof v !== 'string' || !v.trim()) return;
      data[k] = data[k] ? data[k] + ', ' + v : v;
    });
    if (data.email) data.replyto = data.email;
    if (data.name) data.subject = subject + ': ' + data.name;
    data.page = location.pathname.split('/').pop() || 'index.html';
    return fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (!j.success) throw new Error(j.message || 'send failed'); return j; });
  }
  var FAIL = 'Sorry, that didn\u2019t send. Please call us at (708) 293-1700 or email Dave@DCCSpaces.com.';

  document.querySelectorAll('form.est').forEach(function (f) {
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var note = f.querySelector('.fn'), b = f.querySelector('[type=submit]');
      if (!f.checkValidity()) { f.reportValidity(); return; }
      if (b) b.disabled = true; note.textContent = 'Sending\u2026';
      sendForm(f, 'New note from the website').then(function () {
        note.textContent = 'Thanks. Your note is on its way to us, and we\u2019ll be in touch soon.'; f.reset();
      }).catch(function () { note.textContent = FAIL; }).then(function () { if (b) b.disabled = false; });
    });
  });

  var full = document.getElementById('estimate-form');
  if (full) {
    var loc = document.getElementById('f-loc'), job = document.getElementById('job-address');
    if (loc && job) loc.addEventListener('change', function () { job.hidden = loc.value !== 'different'; });
    full.querySelectorAll('.grp').forEach(function (d) {
      var c = d.querySelector('.count');
      d.addEventListener('change', function () { var n = d.querySelectorAll('input:checked').length; c.textContent = n ? n + ' selected' : ''; });
    });
    // One fieldset at a time, with Back and Next. Without this script every fieldset simply shows.
    var sets = [].slice.call(full.querySelectorAll('fieldset')), foot = full.querySelector('.form-foot'), nav = document.createElement('ol'), at = 0;
    function firstBad(root) { return [].filter.call(root.querySelectorAll('input,select,textarea'), function (el) { return !el.checkValidity(); })[0]; }
    function go(i, move) {
      at = i;
      sets.forEach(function (fs, n) { fs.hidden = n !== i; });
      [].forEach.call(nav.children, function (li, n) {
        li.className = n === i ? 'on' : (n < i ? 'done' : '');
        if (n === i) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
      });
      foot.hidden = i !== sets.length - 1;
      if (move) { full.scrollIntoView({ block: 'start' }); var f = sets[i].querySelector('input,select,textarea,summary'); if (f) f.focus({ preventScroll: true }); }
    }
    function btn(cls, text, fn) { var x = document.createElement('button'); x.type = 'button'; x.className = cls; x.textContent = text; x.addEventListener('click', fn); return x; }
    nav.className = 'stepnav'; nav.setAttribute('aria-label', 'Steps');
    sets.forEach(function (fs, i) {
      var li = document.createElement('li'), sp = document.createElement('span');
      sp.textContent = fs.querySelector('legend').textContent.replace(/^\s*\d+/, ''); li.appendChild(sp); nav.appendChild(li);
      if (i < sets.length - 1) {
        var row = document.createElement('div'); row.className = 'step-row';
        if (i) row.appendChild(btn('back', 'Back', function () { go(i - 1, true); }));
        row.appendChild(btn('btn m', 'Next', function () { var bad = firstBad(fs); if (bad) { bad.reportValidity(); return; } go(i + 1, true); }));
        fs.appendChild(row);
      }
    });
    foot.insertBefore(btn('back', 'Back', function () { go(sets.length - 2, true); }), foot.firstChild);
    full.insertBefore(nav, sets[0]); full.classList.add('stepped'); go(0, false);
    full.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = firstBad(full);
      if (bad) { go(sets.indexOf(bad.closest('fieldset')), true); bad.reportValidity(); return; }
      var s = document.getElementById('sent'), b = full.querySelector('[type=submit]');
      if (b) b.disabled = true;
      sendForm(full, 'New estimate request').then(function () {
        s.innerHTML = '<b>Thank you. Your request is on its way to us.</b> We\u2019ll call you back to set up your free estimate.';
      }).catch(function () { s.innerHTML = '<b>Sorry, that didn\u2019t send.</b> ' + FAIL.replace('Sorry, that didn\u2019t send. ', ''); if (b) b.disabled = false; })
        .then(function () { s.classList.add('on'); s.focus(); s.scrollIntoView({ block: 'center' }); });
    });
  }
})();

/* Work page: gallery categories and a larger view of each photo */
(function () {
  var gal = document.querySelector('.gal'); if (!gal) return;
  var pills = [].slice.call(gal.querySelectorAll('.pills a')), cats = [].slice.call(gal.querySelectorAll('.gcat'));
  gal.classList.add('js-gal');
  function show(id, fromClick) {
    if (!cats.some(function (c) { return c.id === id; })) id = cats[0].id;
    cats.forEach(function (c) { c.hidden = c.id !== id; });
    pills.forEach(function (p) {
      var on = p.getAttribute('href') === '#' + id;
      p.classList.toggle('on', on);
      if (on) { p.setAttribute('aria-current', 'true'); var nv = p.parentNode; if (nv.scrollWidth > nv.clientWidth) nv.scrollLeft = Math.max(0, p.offsetLeft - nv.offsetLeft - 22); } else p.removeAttribute('aria-current');
    });
    if (fromClick && history.replaceState) history.replaceState(null, '', '#' + id);
  }
  /* the category row sticks under the header on phones and tablets: keep its offset in step with the header height,
     and after a tap bring the new category's title up just under the row */
  var hd = document.getElementById('hd'), nav = gal.querySelector('.pills'), list = gal.querySelector('.gcats');
  function hdh() { if (hd) document.documentElement.style.setProperty('--hdh', hd.offsetHeight + 'px'); }
  hdh(); window.addEventListener('resize', hdh);
  function toTop() {
    var stuck = getComputedStyle(nav).position === 'sticky' && getComputedStyle(nav).display === 'flex';
    var off = (hd ? hd.offsetHeight : 0) + (stuck ? nav.offsetHeight : 0) + 12;
    var y = list.getBoundingClientRect().top + window.pageYOffset - off;
    if (window.pageYOffset > y) window.scrollTo(0, y);
  }
  pills.forEach(function (p) { p.addEventListener('click', function (e) { e.preventDefault(); show(p.getAttribute('href').slice(1), true); toTop(); }); });
  var start = (location.hash || '').slice(1);
  show(start, false);
  if (start && cats.some(function (c) { return c.id === start; })) setTimeout(function () { gal.scrollIntoView(); }, 60);
  window.addEventListener('hashchange', function () { show((location.hash || '').slice(1), false); });

  var lb = document.createElement('div'); lb.className = 'lbx'; lb.hidden = true; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Photo');
  lb.innerHTML = '<button class="x" type="button" aria-label="Close">&times;</button><button class="pv" type="button" aria-label="Previous photo">&#8592;</button><button class="nx" type="button" aria-label="Next photo">&#8594;</button><p class="cap"></p>';
  document.body.appendChild(lb);
  var big = document.createElement('img'), cap = lb.querySelector('.cap'), set = [], at = 0, last = null;
  function draw() { var a = set[at]; if (!big.parentNode) lb.insertBefore(big, lb.querySelector('.nx')); big.src = a.getAttribute('href'); big.alt = a.querySelector('img').alt; cap.textContent = a.closest('.gcat').getAttribute('data-name') + ' · ' + (at + 1) + ' of ' + set.length; }
  function open(a) { set = [].slice.call(a.closest('.gg').querySelectorAll('.gi')); at = set.indexOf(a); last = a; draw(); lb.hidden = false; document.documentElement.style.overflow = 'hidden'; lb.querySelector('.x').focus(); }
  function close() { lb.hidden = true; document.documentElement.style.overflow = ''; if (last) last.focus(); }
  function step(d) { at = (at + d + set.length) % set.length; draw(); }
  gal.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('.gi'); if (a) { e.preventDefault(); open(a); } });
  lb.querySelector('.x').addEventListener('click', close);
  lb.querySelector('.pv').addEventListener('click', function () { step(-1); });
  lb.querySelector('.nx').addEventListener('click', function () { step(1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
  document.addEventListener('keydown', function (e) { if (lb.hidden) return; if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft') step(-1); else if (e.key === 'ArrowRight') step(1); });
  var x0 = null;
  lb.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); }, { passive: true });
})();

/* Home: the hero eases away as the page scrolls up over it */
(function () {
  var h = document.querySelector('.hero');
  if (!h || location.search.indexOf('shot') > -1 || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  var busy = false;
  function up() { busy = false; h.style.setProperty('--hp', Math.min(1, Math.max(0, window.scrollY / h.offsetHeight)).toFixed(3)); }
  window.addEventListener('scroll', function () { if (!busy) { busy = true; requestAnimationFrame(up); } }, { passive: true });
  up();
})();

/* Demo only: index.html?logo=full shows his whole logo, with the small line under it. */
(function () {
  if (/[?&]logo=full/.test(location.search)) document.documentElement.setAttribute('data-logo', 'full');
})();


/* Headings arrive word by word. Each word is wrapped in a span; spaces stay as they were, so the text reads the same. Skipped under reduced motion. */
(function () {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var hs = document.querySelectorAll('main h1, main h2, main .pj h3');
  if (!hs.length) return;
  function split(el) {
    var n = 0;
    (function walk(node) {
      [].slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          if (!c.nodeValue.replace(/[ \n\t]+/g, '')) return;
          var f = document.createDocumentFragment();
          c.nodeValue.split(/([ \n\t]+)/).forEach(function (p) {
            if (!p) return;
            if (/^[ \n\t]+$/.test(p)) { f.appendChild(document.createTextNode(' ')); return; }
            var s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--w', n++); s.textContent = p; f.appendChild(s);
          });
          node.replaceChild(f, c);
        } else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c);
      });
    })(el);
    el.classList.add('ws');
  }
  var still = location.search.indexOf('shot') > -1 || !('IntersectionObserver' in window);
  var io = still ? null : new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -6% 0px' });
  hs.forEach(function (h) {
    if (h.closest('form, .lbx')) return;
    split(h);
    if (still) h.classList.add('in'); else io.observe(h);
  });
})();

/* Work page, phones first: photos load a little before they reach the screen (about a screen and a half ahead),
   and the first photos of a category load as soon as it is opened, so no empty boxes show while scrolling. */
(function () {
  var gal = document.querySelector('.gal'); if (!gal) return;
  var imgs = [].slice.call(gal.querySelectorAll('.gg img'));
  function eager(i) { if (i.loading !== 'eager') i.loading = 'eager'; }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { eager(e.target); io.unobserve(e.target); } }); }, { rootMargin: '1200px 0px 1200px 0px' });
    imgs.forEach(function (i) { io.observe(i); });
  } else imgs.forEach(eager);
  function firstOf(cat) { [].slice.call(cat.querySelectorAll('.gg img')).slice(0, 6).forEach(eager); }
  [].slice.call(gal.querySelectorAll('.gcat')).forEach(function (c) {
    if (!c.hidden) firstOf(c);
    new MutationObserver(function () { if (!c.hidden) firstOf(c); }).observe(c, { attributes: true, attributeFilter: ['hidden'] });
  });
})();

/* Photo reveal: quick fade (Alex, Dec 20). Each framed photo (and the text beside it, 0.1s later) fades in and rises
   once, when about 15% of the photo is on screen. ?shot and reduced motion show everything at once. */
(function () {
  var root = document.documentElement, q = location.search;
  var still = q.indexOf('shot') > -1 || !('IntersectionObserver' in window) ||
              (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (still) root.classList.add('fx-still');
  var units = [];
  document.querySelectorAll('main .pj, main .sg, main .th').forEach(function (el) {
    var p = el.querySelector('.im'); if (!p) return;
    var t = el.classList.contains('th') ? el.querySelector('.g > div:not(.im)') : el.querySelector(':scope > div:not(.im)');
    p.classList.add('fxp'); if (t) t.classList.add('fxt');
    var u = { p: p, t: t }; p._fx = u; units.push(u);
  });
  function on(u) { u.p.classList.add('fx-on'); if (u.t) u.t.classList.add('fx-on'); }
  if (still) { units.forEach(on); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var u = e.target._fx; io.unobserve(e.target);
      requestAnimationFrame(function () { on(u); });
    });
  }, { threshold: 0.15 });
  units.forEach(function (u) {
    io.observe(u.p);
    /* On a short phone screen a town page's photo starts below the fold, so its opening words can't wait for it. */
    if (u.t && u.t.closest('.th')) { u.t._fx = u; io.observe(u.t); }
  });
})();
