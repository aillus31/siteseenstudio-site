/* Counts a visit after a real scroll, tap or key press, the same way as preview/next-step.js.
   Add ?mine to the link when one of us opens it. Nothing is saved on the visitor's phone. */
(function () {
  var COUNTER = 'https://static.cloudflareinsights.com/beacon.min.js', SETTINGS = '{"token": "06e93a301a7948e6877346062781d6a1", "spa": false}', SIGNS = ['pointerdown', 'touchstart', 'wheel', 'keydown'];
  function count(e) {
    if (!e.isTrusted) return;
    SIGNS.forEach(function (k) { removeEventListener(k, count, true); });
    var s = document.createElement('script'); s.setAttribute('data-cf-beacon', SETTINGS); s.src = COUNTER; document.head.appendChild(s);
  }
  if (/(^|\.)siteseenstudio\.com$/.test(location.hostname) && !navigator.webdriver && !/[?&]mine\b/.test(location.search))
    SIGNS.forEach(function (k) { addEventListener(k, count, { capture: true, passive: true }); });
})();
