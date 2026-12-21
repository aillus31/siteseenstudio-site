// Sweetgrass Charters v2 motion. Content stays visible without JS or with reduced motion.
(function () {
  var d = document.documentElement;
  var still = /[?&]still/.test(location.search);
  var hero = document.querySelector('.hero');

  // Home only: header is see-through over the hero photo, cream once you scroll.
  if (hero) {
    var setTop = function () { d.classList.toggle('top-over', window.scrollY < 24); };
    setTop();
    addEventListener('scroll', setTop, { passive: true });
  }

  // Menu closes on a tap outside, on Escape, and after a choice.
  var menu = document.querySelector('.menu');
  document.addEventListener('click', function (e) { if (menu.open && (!menu.contains(e.target) || e.target.closest('nav a'))) menu.open = false; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); } });

  if (still || !('IntersectionObserver' in window)) return;

  // Phone bar waits while the hero buttons are on screen.
  var heroBtns = document.querySelector('.hero .btns, .thero .btns');
  if (heroBtns) {
    d.classList.add('bar-wait');
    new IntersectionObserver(function (es) { d.classList.toggle('bar-wait', es[es.length - 1].isIntersecting); }).observe(heroBtns);
  }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Signature moment, home hero only: the headline arrives word by word.
  var h1 = document.querySelector('.hero h1');
  if (h1) {
    var words = h1.textContent.trim().split(/\s+/);
    h1.setAttribute('aria-label', words.join(' '));
    h1.innerHTML = words.map(function (w, i) { return '<span class="w" aria-hidden="true" style="transition-delay:' + i * 55 + 'ms">' + w + '</span>'; }).join(' ');
  }
  d.classList.add('js');
  requestAnimationFrame(function () { requestAnimationFrame(function () { d.classList.add('loaded'); }); });

  // One reveal for everything else.
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  document.querySelectorAll('.rv').forEach(function (el) { io.observe(el); });
})();
