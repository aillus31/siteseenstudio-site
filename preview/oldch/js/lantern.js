/* Carry a lantern down one of their alleys. The words only show in its light. */
(function () {
  'use strict';
  var W = window, D = document, OC = W.OC = W.OC || {};
  var FS = 'precision highp float;uniform vec2 uR,uL,uS,uO;uniform float uT,uP,uF,uA;uniform sampler2D uI,uN;' +
    'vec2 cov(vec2 p){return p*uS+uO;}float lu(vec2 p){return dot(texture2D(uI,cov(p)).rgb,vec3(.3,.55,.15));}' +
    'void main(){vec2 p=gl_FragCoord.xy/uR;p.y=1.-p.y;float a=uR.x/uR.y;vec3 c=texture2D(uI,cov(p)).rgb;' +
    'vec2 e=vec2(2.2)/uR;float gx=lu(p+vec2(e.x,0.))-lu(p-vec2(e.x,0.)),gy=lu(p+vec2(0.,e.y))-lu(p-vec2(0.,e.y));' +
    'vec2 d=(uL-p)*vec2(a,1.)*uR.y/uA;float r=length(d);vec3 n=normalize(vec3(-gx*3.2,-gy*3.2,1.)),l=normalize(vec3(d,.34));' +
    'float lit=max(dot(n,l),0.)/(.55+r*r*5.2)*smoothstep(1.55,.1,r);' +
    'float g=dot(c,vec3(.3,.55,.15));vec3 alb=mix(c,vec3(g),.32);alb=pow(max(alb,0.),vec3(.8));' +
    'vec2 q=p*vec2(a,1.);float f=texture2D(uN,q*.55+vec2(uT*.012,-uT*.006)).b*.6+texture2D(uN,q*1.2+vec2(-uT*.02,uT*.008)).b*.4;f=smoothstep(.38,.86,f);' +
    'vec3 col=alb*lit*vec3(1.62,1.02,.5)*uP;' +
    'col+=vec3(1.,.56,.2)*(.12*exp(-r*r*7.)+f*.26*exp(-r*r*2.6))*uP;' +
    'col+=alb*vec3(.022,.03,.05);' +
    'vec3 full=pow(c,vec3(.92))*1.06*(1.-.45*smoothstep(.45,1.,p.y))*(1.-.5*smoothstep(.34,0.,p.y));full+=f*.05*vec3(.8,.8,.7);' +
    'col=mix(col,full,uF);col=1.-exp(-col*1.25);col+=(texture2D(uN,gl_FragCoord.xy/256.+fract(uT*7.3)).a-.5)*.022;gl_FragColor=vec4(col,1.);}';

  OC.lantern = function () {
    var box = D.querySelector('.lan'); if (!box) return null;
    var cv = box.querySelector('canvas'), lamp = box.querySelector('.lan-lamp'), body = lamp.firstElementChild, tip = box.querySelector('.lan-tip'),
      ws = [].slice.call(box.querySelectorAll('.lan-w')), again = box.querySelector('.lan-again'), endBox = box.querySelector('.lan-end');
    var ac = new AbortController(), S = { signal: ac.signal }, dead = false, on = false, raf = 0, gl, u, iw = 1, ih = 1;
    var w = 0, h = 0, x = .5, y = .5, tx = .5, ty = .5, ang = 0, av = 0, pow = 0, want = 1, full = 0, wantF = 0, held = false, used = false, over = false, found = 0, t0 = 0, last = 0, timers = [];
    function plain() { box.classList.add('plain', 'over'); box.style.backgroundImage = 'url(' + (W.__PLATES && W.__PLATES[cv.getAttribute('data-src')] || cv.getAttribute('data-src')) + ')'; endBox.removeAttribute('inert'); }
    function out() { dead = true; ac.abort(); cancelAnimationFrame(raf); timers.forEach(clearTimeout); if (io) io.disconnect(); }
    var io = null;
    if (OC.still || !OC.gl) { plain(); return out; }
    function size() { w = box.clientWidth; h = box.clientHeight; var k = Math.min(W.devicePixelRatio || 1, 1.6); cv.width = Math.round(w * k); cv.height = Math.round(h * k); if (gl) set(); }
    function set() {
      gl.viewport(0, 0, cv.width, cv.height); var s = Math.max(w / iw, h / ih), sx = w / (iw * s), sy = h / (ih * s);
      gl.uniform2f(u('uR'), cv.width, cv.height); gl.uniform2f(u('uS'), sx, sy); gl.uniform2f(u('uO'), (1 - sx) / 2, (1 - sy) * .62); gl.uniform1f(u('uA'), cv.width / w * Math.min(620, Math.max(400, w * .62)));
    }
    function start(img) {
      iw = img.naturalWidth || img.width || 900; ih = img.naturalHeight || img.height || 1200;
      gl = OC.gl.context(cv); if (!gl) { plain(); return; }
      try { u = OC.gl.program(gl, FS); } catch (e) { plain(); return; }
      OC.gl.imageTex(gl, 0, img); OC.gl.noiseTex(gl, 1); gl.uniform1i(u('uI'), 0); gl.uniform1i(u('uN'), 1); size(); if (on) go();
    }
    cv.addEventListener('webglcontextlost', function (e) { if (dead) return; e.preventDefault(); cancelAnimationFrame(raf); plain(); }, S);
    OC.gl.load(cv.getAttribute('data-src')).then(function (i) { if (!dead) start(i); }).catch(function () { if (!dead) plain(); });
    size(); x = tx = w * .74; y = ty = h * .7;
    W.addEventListener('resize', function () { var ow = w, oh = h; size(); if (ow && oh) { x = tx = tx / ow * w; y = ty = ty / oh * h; } }, S);
    if ('IntersectionObserver' in W) { io = new IntersectionObserver(function (es) { var v = es[es.length - 1].isIntersecting; if (v && !on) { on = true; go(); } else if (!v) { on = false; cancelAnimationFrame(raf); } }, { rootMargin: '5% 0px' }); io.observe(box); } else on = true;
    function go() { if (!gl || dead) return; cancelAnimationFrame(raf); last = 0; raf = requestAnimationFrame(tick); }
    function lim() { tx = Math.max(24, Math.min(w - 24, tx)); ty = Math.max(70, Math.min(h - 60, ty)); }
    function tick(t) {
      if (dead || !on) return; raf = requestAnimationFrame(tick); if (!t0) t0 = t; var dt = Math.min(.04, last ? (t - last) / 1000 : .016); last = t; var s = (t - t0) / 1000;
      if (!used && !over) { tx = w * (.74 + Math.sin(s * .8) * .05); ty = h * (.7 + Math.sin(s * 1.1) * .02); }
      var ox = x, k = 1 - Math.exp(-dt * (held ? 16 : used ? 7 : 3)); x += (tx - x) * k; y += (ty - y) * k;
      var vx = (x - ox) / Math.max(dt, .001); av += (-ang * 62 - av * 3.4 - vx * .062 * 6) * dt; ang += av * dt; ang = Math.max(-.7, Math.min(.7, ang));
      pow += (want - pow) * (1 - Math.exp(-dt * (want ? 3 : 16))); full += (wantF - full) * (1 - Math.exp(-dt * 1.3));
      var fl = 1 + Math.sin(s * 11.3) * .025 + Math.sin(s * 17.9 + 1) * .03 + Math.sin(s * 5.1) * .025, gx = x + Math.sin(-ang) * 58, gy = y + Math.cos(ang) * 58 - 58;
      lamp.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; body.style.transform = 'rotate(' + ang.toFixed(4) + 'rad)'; lamp.style.setProperty('--p', (pow * fl).toFixed(3));
      gl.uniform2f(u('uL'), gx / w, gy / h); gl.uniform1f(u('uT'), s % 900); gl.uniform1f(u('uP'), pow * fl); gl.uniform1f(u('uF'), full); gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!over) ws.forEach(function (e) {
        var cx = e.offsetLeft + e.offsetWidth / 2, cy = e.offsetTop + e.offsetHeight / 2, dx = Math.max(0, Math.abs(gx - cx) - e.offsetWidth * .28), dy = Math.max(0, Math.abs(gy - cy) - e.offsetHeight * .4), r = Math.sqrt(dx * dx + dy * dy), v = Math.max(0, 1 - r / 105);
        v = v * v * (3 - 2 * v) * pow; if (e._f) v = Math.max(v, .5); e.style.opacity = v.toFixed(3);
        if (!e._f && used) { e._h = v > .62 ? (e._h || 0) + dt : 0; if (e._h > .55) { e._f = 1; found++; tell(); } }
      });
    }
    var left = ['Drag the lantern into the dark', 'Two more are waiting in the dark', 'One more. Keep looking.'];
    function tell() { box.setAttribute('data-n', found); if (found < 3) { tip.textContent = left[found]; return; } over = true; tip.textContent = ''; timers.push(setTimeout(snuff, 1500)); }
    function snuff() { want = 0; box.classList.add('snuff'); ws.forEach(function (e) { e.style.opacity = 0; }); timers.push(setTimeout(function () { wantF = 1; box.classList.add('over'); endBox.removeAttribute('inert'); }, 1500)); }
    function pt(e) { var b = box.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }
    var gdx = 0, gdy = 0;
    lamp.addEventListener('pointerdown', function (e) { if (over || e.button) return; e.preventDefault(); var p = pt(e); held = used = true; gdx = x - p[0]; gdy = y - p[1]; try { lamp.setPointerCapture(e.pointerId); } catch (x1) { } box.classList.add('held'); }, S);
    lamp.addEventListener('pointermove', function (e) { if (!held) return; var p = pt(e); tx = p[0] + gdx; ty = p[1] + gdy; lim(); }, S);
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { lamp.addEventListener(n, function () { held = false; box.classList.remove('held'); }, S); });
    box.addEventListener('click', function (e) { if (over || e.target.closest('a,button')) return; var p = pt(e); used = true; tx = p[0]; ty = p[1] - 58; lim(); }, S);
    if (W.matchMedia('(hover:hover) and (pointer:fine)').matches) box.addEventListener('pointermove', function (e) { if (over || held) return; var p = pt(e); used = true; tx = p[0]; ty = p[1] - 30; lim(); }, S);
    lamp.addEventListener('keydown', function (e) { var k = { ArrowLeft: [-40, 0], ArrowRight: [40, 0], ArrowUp: [0, -40], ArrowDown: [0, 40] }[e.key]; if (!k || over) return; e.preventDefault(); used = true; tx += k[0]; ty += k[1]; lim(); }, S);
    again.addEventListener('click', function () { over = false; used = false; found = 0; want = 1; wantF = 0; ws.forEach(function (e) { e._f = e._h = 0; }); box.classList.remove('over', 'snuff'); endBox.setAttribute('inert', ''); tip.textContent = left[0]; box.setAttribute('data-n', 0); }, S);
    endBox.setAttribute('inert', '');
    return out;
  };
})();
