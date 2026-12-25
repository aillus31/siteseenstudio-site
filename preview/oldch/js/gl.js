/* Darkroom + hero drawing (plain WebGL, no libraries) */
(function () {
  'use strict';
  var W = window, D = document;
  var OC = W.OC = W.OC || {};
  OC.still = W.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function rnd(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // one small repeating texture: slope x, slope y, soft cloud value, fine grain
  var NOISE = null;
  function noise() {
    if (NOISE) return NOISE;
    var N = 256, f = new Float32Array(N * N), out = new Uint8Array(N * N * 4), x, y;
    [[4, .5, 11], [8, .26, 12], [16, .13, 13], [32, .07, 14], [64, .04, 15]].forEach(function (l) {
      var per = l[0], amp = l[1], r = rnd(l[2]), g = new Float32Array(per * per);
      for (var i = 0; i < g.length; i++) g[i] = r();
      for (y = 0; y < N; y++) for (x = 0; x < N; x++) {
        var u = x / N * per, v = y / N * per, a = u | 0, b = v | 0, p = u - a, q = v - b;
        p = p * p * p * (p * (p * 6 - 15) + 10); q = q * q * q * (q * (q * 6 - 15) + 10);
        var a1 = (a + 1) % per, b1 = (b + 1) % per;
        f[y * N + x] += amp * ((g[b * per + a] * (1 - p) + g[b * per + a1] * p) * (1 - q) + (g[b1 * per + a] * (1 - p) + g[b1 * per + a1] * p) * q);
      }
    });
    var lo = 9, hi = -9, k; for (k = 0; k < f.length; k++) { if (f[k] < lo) lo = f[k]; if (f[k] > hi) hi = f[k]; }
    for (k = 0; k < f.length; k++) f[k] = (f[k] - lo) / (hi - lo);
    var gr = rnd(99), S = 6.5;
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) {
      k = y * N + x;
      var dx = f[y * N + (x + 1) % N] - f[y * N + (x + N - 1) % N], dy = f[((y + 1) % N) * N + x] - f[((y + N - 1) % N) * N + x];
      out[k * 4] = Math.max(0, Math.min(255, 127.5 + dx * S * 127.5)); out[k * 4 + 1] = Math.max(0, Math.min(255, 127.5 + dy * S * 127.5));
      out[k * 4 + 2] = f[k] * 255; out[k * 4 + 3] = gr() * 255;
    }
    return (NOISE = out);
  }

  function context(cv) {
    var o = { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' };
    try { return cv.getContext('webgl2', o) || cv.getContext('webgl', o); } catch (e) { return null; }
  }
  function program(gl, fs) {
    function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x) || 'shader'); return x; }
    var p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link');
    gl.useProgram(p);
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var l = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    var c = {}; return function (n) { return n in c ? c[n] : (c[n] = gl.getUniformLocation(p, n)); };
  }
  function noiseTex(gl, unit) {
    var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, noise());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  }
  function imageTex(gl, unit, img) {
    var t = gl.createTexture(), two = W.WebGL2RenderingContext && gl instanceof W.WebGL2RenderingContext; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    if (!img) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([20, 16, 15]));
    else { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); if (two) gl.generateMipmap(gl.TEXTURE_2D); }
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, img && two ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }

  // Pictures for drawing. Opened straight from a folder (file://) the browser will not let a page
  // draw loose picture files, so the same pictures are read from js/plates.js instead.
  var plates = null;
  function getPlates() {
    if (plates) return plates;
    plates = new Promise(function (ok) {
      if (W.__PLATES) return ok(W.__PLATES);
      if (location.protocol !== 'file:') return ok(null);
      var s = D.createElement('script'); s.src = 'js/plates.js'; s.onload = function () { ok(W.__PLATES || null); }; s.onerror = function () { ok(null); }; D.head.appendChild(s);
    });
    return plates;
  }
  function load(src) {
    return getPlates().then(function (p) {
      return new Promise(function (ok, no) {
        var i = new Image(); i.decoding = 'async'; i.onload = function () { ok(i); }; i.onerror = no; i.src = (p && p[src]) || src;
      });
    });
  }
  OC.gl = { context: context, program: program, noiseTex: noiseTex, imageTex: imageTex, load: load };

  var HEAD = 'precision highp float;\n' +
    'uniform vec2 uR;uniform float uD,uT,uL;uniform sampler2D uN;\n' +
    'vec3 safe(float t){t=clamp(t,0.,1.);return vec3(t*.93+.024,pow(t,1.55)*.165+.005,pow(t,1.8)*.085+.004);}\n';

  /* ---------- hero: the alley, developing out of the dark, with moving fog ---------- */
  var HERO = HEAD +
    'uniform sampler2D uI;uniform vec4 uB,uE;uniform vec2 uA,uM;uniform float uV,uF,uK;\n' +
    'void main(){vec2 p=vec2(gl_FragCoord.x,uR.y*uD-gl_FragCoord.y)/uD;' +
    'vec2 uv=(p-uB.xy)/uB.zw;' +
    'vec2 iv=(uv-.5)*uA*(1.-.035*uK)+vec2(.5,uF)+uM*.006;' +
    'vec4 n1=texture2D(uN,p*.00105+vec2(uT*.0062,uT*.0013));vec4 n2=texture2D(uN,p*vec2(.0021,.0026)-vec2(uT*.0085,-uT*.0021)+.31);' +
    'vec3 c=texture2D(uI,iv).rgb;' +
    'float L=dot(c,vec3(.3,.59,.11));' +
    'float tone=pow(clamp((L-.012)*1.16,0.,1.),.66);float den=1.-tone;' +
    'float tt=uV*1.5+(n2.b-.5)*.55*sin(3.1416*clamp(uV,0.,1.));float on=(1.-den)*.72;' +
    'float dd=den*smoothstep(on,on+.4,tt);' +
    'float t=1.-dd;' +
    'vec3 red=safe(t*mix(.42,.96,smoothstep(0.,1.,uV)));' +
    'c=mix(red,c*1.1,uL);' +
    'float band=exp(-pow((iv.y-.47)/.2,2.));' +
    'float f=smoothstep(.36,.92,n1.b*.62+n2.b*.38);' +
    'float lum=smoothstep(.02,.5,L);' +
    'float fog=f*band*(.30+.75*lum);' +
    'vec3 fc=mix(vec3(.62,.07,.035),vec3(.63,.60,.665),uL);' +
    'c=1.-(1.-c)*(1.-fc*fog*.62);' +
    'float m=smoothstep(0.,uE.x,uv.x+step(uE.x,.0001))*smoothstep(0.,uE.y,uv.y+step(uE.y,.0001))*smoothstep(0.,uE.z,1.-uv.x+step(uE.z,.0001))*smoothstep(0.,uE.w,1.-uv.y+step(uE.w,.0001));' +
    'm*=m*(3.-2.*m);' +
    'vec3 ink=vec3(.0392,.0275,.0235);' +
    'vec3 o=mix(ink,max(c,ink*.6),m);' +
    'float far=f*exp(-pow((p.y/uR.y-.5)/.3,2.))*(1.-m)*smoothstep(-.9,.25,uv.x);' +
    'o+=fc*far*.075;' +
    'o*=mix(1.,.72,uK);' +
    'o+=(texture2D(uN,gl_FragCoord.xy/256.+fract(uT*7.3)).a-.5)*.03;' +
    'gl_FragColor=vec4(o,1.);}';

  OC.hero = function (cv, img) {
    var gl = context(cv); if (!gl) return null; var u;
    function make() { u = program(gl, HERO); noiseTex(gl, 0); imageTex(gl, 1, img); gl.uniform1i(u('uN'), 0); gl.uniform1i(u('uI'), 1); }
    try { make(); } catch (e) { return null; }
    var S = { dev: 0, light: 0, k: 0, mx: 0, my: 0, tx: 0, ty: 0 }, w, h, d, box, asp, edge, fy = .5, run = false, t0 = performance.now(), last = 0, cap = 2;
    function size() {
      w = cv.clientWidth; h = cv.clientHeight; if (!w || !h) return; d = Math.min(W.devicePixelRatio || 1, cap);
      cv.width = Math.round(w * d); cv.height = Math.round(h * d); gl.viewport(0, 0, cv.width, cv.height);
      if (!OC.wide()) { box = [0, 0, w, h]; edge = [0, .1, 0, .34]; fy = .56; } else { var bw = Math.max(h * .84, w * .56); box = [w - bw, 0, bw, h]; edge = [.5, .06, 0, .16]; fy = .52; }
      var ba = box[2] / box[3], ia = img.width / img.height; asp = ba > ia ? [1, ia / ba] : [ba / ia, 1];
      if (asp[1] < 1) fy = Math.min(fy, 1 - asp[1] / 2); draw(performance.now());
    }
    function draw(now) {
      var t = (now - t0) / 1000;
      gl.uniform2f(u('uR'), w, h); gl.uniform1f(u('uD'), d); gl.uniform1f(u('uT'), t); gl.uniform1f(u('uL'), S.light); gl.uniform1f(u('uV'), S.dev); gl.uniform1f(u('uK'), S.k);
      gl.uniform4fv(u('uB'), box); gl.uniform4fv(u('uE'), edge); gl.uniform2fv(u('uA'), asp); gl.uniform1f(u('uF'), fy); gl.uniform2f(u('uM'), S.mx, S.my); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function loop(now) {
      if (!run) return; var dt = Math.min(.05, (now - last) / 1000 || .016); last = now; var t = (now - t0) / 1000;
      if (!OC.still) { S.dev = Math.min(1, t / 2.5); S.dev = S.dev * S.dev * (3 - 2 * S.dev); var l = Math.max(0, Math.min(1, (t - 1.9) / 1.9)); S.light = l * l * (3 - 2 * l); S.mx += (S.tx - S.mx) * dt * 2.2; S.my += (S.ty - S.my) * dt * 2.2; }
      draw(now); requestAnimationFrame(loop);
    }
    if (OC.still) { S.dev = 1; S.light = 1; }
    W.addEventListener('resize', size, { signal: OC.sig }); size();
    return {
      start: function () { if (run) return; if (OC.still) { draw(0); return; } run = true; last = performance.now(); requestAnimationFrame(loop); }, stop: function () { run = false; }, reset: function () { t0 = performance.now(); },
      end: function () { run = false; var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }, scroll: function (k) { S.k = k; if (!run) draw(performance.now()); }, point: function (x, y) { S.tx = x; S.ty = y; }, state: S, size: size, remake: function () { make(); size(); }
    };
  };

  /* ---------- the developing tray ---------- */
  var TRAY = HEAD +
    'uniform sampler2D u0,u1,u2,u3,u4,u5;uniform vec4 uP[6],uQ[6],uW[5],uB;uniform vec2 uC;uniform float uA;\n' +
    'float bx(vec2 p,vec2 h,float r){vec2 d=abs(p)-h+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}' +
    'vec2 rip;vec2 wave(vec2 p){rip=vec2(0.);vec4 a=texture2D(uN,p*vec2(.0017,.0022)+vec2(uT*.0066,uT*.0047));vec4 b=texture2D(uN,p*vec2(.0043,.0038)+vec2(-uT*.0082,uT*.0058)+.37);' +
    'vec2 g=(a.rg-.5)*1.15+(b.rg-.5)*.6;' +
    'for(int i=0;i<5;i++){vec4 w=uW[i];if(w.w>0.){vec2 d=p-w.xy;float r=length(d)+.5;float R=w.z*200.;float s=20.+w.z*36.;float e=(r-R)/s;rip+=d/r*cos((r-R)*.12)*exp(-e*e)*w.w*exp(-w.z*1.2)*1.5;}}return g+rip;}' +
    'vec3 sheet(vec3 col,vec2 p,vec2 pr,vec4 P,vec4 Q,sampler2D tex,float pool){' +
    'float c=cos(Q.x),s=sin(Q.x);vec2 q=mix(pr,p,Q.w)-P.xy;q=vec2(c*q.x+s*q.y,-s*q.x+c*q.y);vec2 h=P.zw;' +
    'float far=max(abs(q.x)-h.x,abs(q.y)-h.y);if(far>90.)return col;' +
    'float lift=Q.w;float sh=bx(q-vec2(2.,5.+lift*30.),h-4.,3.);col*=1.-(1.-smoothstep(-8.,20.+lift*56.,sh))*mix(.66,.5,lift);' +
    'float sd=bx(q,h,1.5);if(sd>.8)return col;' +
    'float bd=h.x*.066;vec2 ih=h-bd;vec2 uv=q/ih*.5+.5;' +
    'float px=1.2/(ih.x*2.);float in_=smoothstep(-px,px,uv.x)*smoothstep(-px,px,1.-uv.x)*smoothstep(-px,px,uv.y)*smoothstep(-px,px,1.-uv.y);' +
    'vec3 c3=texture2D(tex,clamp(uv,0.,1.)).rgb;float L=dot(c3,vec3(.3,.59,.11));' +
    'float tone=pow(clamp((L-.014)*1.2,0.,1.),.62);float den=1.-tone;' +
    'vec4 a=texture2D(uN,uv*vec2(.55,.72)+Q.z);vec4 b=texture2D(uN,uv*vec2(1.7,2.1)+Q.z*1.7);' +
    'float un=(a.b-.5)*.95+(b.b-.5)*.4;float dv=Q.y;' +
    'float tt=dv*1.55+un*.62*sin(3.1416*clamp(dv,0.,1.))*(1.-.45*dv);float on=tone*.74;' +
    'float dd=den*smoothstep(on,on+.42,tt);dd=max(dd,(1.-tone)*.0);' +
    'float paper=.9+.05*(b.b-.5)+.05*(b.a-.5);' +
    'float t=mix(paper,paper*(1.-dd)*1.04,in_);' +
    'float li=mix(.5,1.,pool);' +
    'vec3 red=safe(t*li);' +
    'vec3 wp=vec3(.93,.905,.85);vec3 day=mix(wp,mix(wp,c3*1.1,smoothstep(.5,1.,dv)),in_)*mix(.72,1.06,pool);' +
    'vec3 o=mix(red,day,uL);' +
    'o+=smoothstep(-2.6,-.4,sd)*mix(vec3(.16,.02,.008),vec3(.05),uL)*(q.y<0.?1.:.25);' +
    'return mix(o,col,smoothstep(-.4,.8,sd));}' +
    'void main(){vec2 p=vec2(gl_FragCoord.x,uR.y*uD-gl_FragCoord.y)/uD;' +
    'vec2 tc=uB.xy+uB.zw*.5,th=uB.zw*.5;float rim=bx(p-tc,th,26.);float in_=1.-smoothstep(-15.,-12.,rim);' +
    'vec2 g=wave(p);vec2 gs=(texture2D(uN,p*vec2(.00042,.0005)+vec2(uT*.0041,uT*.0032)).rg-.5)*8.+rip*3.;vec2 pr=p+gs*mix(1.,.35,uL)*in_;' +
    'vec2 pl=(p-uC)/vec2(uB.w*.92);float pool=exp(-dot(pl,pl)*.95);' +
    'vec3 col=mix(vec3(.0392,.0275,.0235),vec3(.045,.038,.034),uL);' +
    'col+=safe(.10)*(1.-uL)*exp(-max(rim,0.)*.011)*.42;' +
    // tray floor
    'float fl=texture2D(uN,pr*.0035).b;vec3 floorc=mix(safe(.085+.10*pool+.02*fl),vec3(.105,.098,.092)*(.55+.75*pool),uL);' +
    'floorc*=mix(.35,1.,smoothstep(-13.,-64.,rim));' +
    // rim, lit from the lamp side
    'float rr=smoothstep(3.,-1.,rim)*(1.-in_);float bev=.5+.5*sin(clamp((rim+15.)/16.,0.,1.)*3.1416);' +
    'float top=clamp((tc.y-p.y)/th.y*.5+.5,0.,1.);' +
    'vec3 rimc=mix(safe((.05+.36*bev*top)*(.35+.65*pool)),vec3(.24,.225,.21)*(.25+.75*bev*top),uL);' +
    'col=mix(col,rimc,rr);col=mix(col,floorc,in_);' +
    'col=sheet(col,p,pr,uP[0],uQ[0],u0,pool);col=sheet(col,p,pr,uP[1],uQ[1],u1,pool);col=sheet(col,p,pr,uP[2],uQ[2],u2,pool);' +
    'col=sheet(col,p,pr,uP[3],uQ[3],u3,pool);col=sheet(col,p,pr,uP[4],uQ[4],u4,pool);col=sheet(col,p,pr,uP[5],uQ[5],u5,pool);' +
    // liquid surface: the lamp's reflection breaking up on the ripples
    'vec2 rp=p-uC+g*vec2(120.,95.);float refl=exp(-(rp.x*rp.x/(uB.z*uB.z*.05)+rp.y*rp.y/(uB.w*uB.w*.0042)));' +
    'vec3 n=normalize(vec3(-g*.95,1.));vec3 l=normalize(vec3((uC-p)/uB.w*1.15,.62));float sp=pow(max(dot(n,l),0.),38.);' +
    'vec3 lc=mix(vec3(1.,.23,.11),vec3(.95,.93,.88),uL);' +
    'col+=lc*(refl*.36+sp*.20)*in_*mix(1.,.55,uL);' +
    'col+=(texture2D(uN,gl_FragCoord.xy/256.+fract(uT*5.7)).a-.5)*.034;' +
    'gl_FragColor=vec4(mix(vec3(.0392,.0275,.0235),col,uA),1.);}';

  OC.wide = function () { return W.innerWidth >= 860 || (W.innerWidth > W.innerHeight * 1.25 && W.innerHeight < 560); };
  OC.tray = function (cv, srcs) {
    var gl = context(cv); if (!gl || gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS) < 7) return null; var u;
    var ims = [];
    function make() { u = program(gl, TRAY); noiseTex(gl, 0); gl.uniform1i(u('uN'), 0); for (var j = 0; j < 6; j++) { imageTex(gl, j + 1, ims[j] || null); gl.uniform1i(u('u' + j), j + 1); } }
    try { make(); } catch (e) { if (W.console) console.warn('tray', e.message); return null; }
    var N = 6, i, w, h, d, tray, lamp, run = false, last = 0, t0 = performance.now(), slow = 0, big = true, cap = Math.min(2, W.devicePixelRatio || 1);
    var rest = [-3.1, 2.3, -1.5, 3.3, -2.5, 1.7], off = [[-.02, .01], [.03, -.012], [-.03, .016], [.022, .006], [-.012, -.01], [.008, .004]];
    var jit = [[-3, 4], [5, -3], [4, 2], [-5, 5], [2, -4], [3, 3]], sh = [];
    for (i = 0; i < N; i++) { sh.push({ x: 0, y: 0, s: 1, r: 0, vx: 0, vy: 0, vs: 0, vr: 0, dev: 0, lift: 1, on: false, landed: false, ready: false, seed: .13 + i * .171 }); }
    srcs.forEach(function (s, k) { load(s).then(function (im) { ims[k] = im; imageTex(gl, k + 1, im); sh[k].ready = true; }).catch(function () { }); });
    var rip = [], active = -1, light = 0, lightT = 0, awake = 0, fan = false, prog = 0;
    function ripple(x, y, s) { rip.unshift({ x: x, y: y, t: 0, s: s }); if (rip.length > 5) rip.pop(); }
    function size() {
      w = cv.clientWidth; h = cv.clientHeight; if (!w || !h) return; d = Math.min(cap, W.devicePixelRatio || 1);
      cv.width = Math.round(w * d); cv.height = Math.round(h * d); gl.viewport(0, 0, cv.width, cv.height);
      big = OC.wide(); if (!big) { var ty = 66, th = Math.min(h * (w < 600 ? .605 : .69), h - 88 - Math.min(h * .34, 250)); tray = [12, ty, w - 24, th]; } else if (h < 560) { tray = [w * .045, 70, Math.min(w * .5, h * 1.12), h - 70 - 12]; } else { tray = [w * .045, 92, Math.min(w * .52, h * 1.0), h - 92 - 46]; }
      lamp = [tray[0] + tray[2] * .52, tray[1] + tray[3] * .13];
      for (var k = 0; k < N; k++) if (!sh[k].on) park(sh[k]);
    }
    function dims() { var hh = Math.min(tray[3] * .43, (tray[2] * .41) / .75); return [hh * .766, hh]; }
    function target(k) {
      var cx = tray[0] + tray[2] / 2, cy = tray[1] + tray[3] / 2, dm = dims();
      if (fan) {
        if (!big) return { x: cx + (k % 2 ? .225 : -.225) * tray[2] + jit[k][0], y: cy + (Math.floor(k / 2) - 1) * tray[3] * .305 + (k % 2 ? 1 : -1) * tray[3] * .018 + jit[k][1], s: Math.min(tray[3] * .365 / (dm[1] * 2), tray[2] * .47 / (dm[0] * 2)), r: rest[k] * 1.5 };
        return { x: cx + (k % 3 - 1) * tray[2] * .305 + jit[k][0], y: cy + (Math.floor(k / 3) - .5) * tray[3] * .455 + jit[k][1], s: Math.min(tray[2] * .335 / (dm[0] * 2), tray[3] * .47 / (dm[1] * 2)), r: rest[k] };
      }
      return { x: cx + off[k][0] * tray[2], y: cy + off[k][1] * tray[3], s: 1, r: rest[k] };
    }
    function park(o) { var L = big; o.x = L ? -tray[2] * .42 : w + tray[2] * .55; o.y = tray[1] + tray[3] * .62; o.r = L ? -15 : 15; o.s = 1.06; o.vx = o.vy = o.vr = o.vs = 0; o.lift = 1; o.landed = false; }
    function step(o, k, dt) {
      var L = big, t = o.on ? target(k) : { x: L ? -tray[2] * .5 : w + tray[2] * .6, y: tray[1] + tray[3] * .6, s: 1.05, r: L ? -13 : 13 }, K = o.on ? (fan ? 26 : k < active ? 90 : 34 + (k === active ? Math.max(0, prog - .12) * 170 : 0)) : 30, C = 2 * Math.sqrt(K) * (o.on ? .92 : 1);
      o.vx += (K * (t.x - o.x) - C * o.vx) * dt; o.vy += (K * (t.y - o.y) - C * o.vy) * dt; o.vr += (K * (t.r - o.r) - C * o.vr) * dt; o.vs += (K * (t.s - o.s) - C * o.vs) * dt;
      o.x += o.vx * dt; o.y += o.vy * dt; o.r += o.vr * dt; o.s += o.vs * dt;
      var dist = Math.hypot(t.x - o.x, t.y - o.y), near = Math.max(0, Math.min(1, 1 - dist / (tray[2] * .42)));
      o.lift += ((o.on ? 1 - near : 1) - o.lift) * Math.min(1, dt * 7);
      if (o.on && !o.landed && near > .8) { o.landed = true; ripple(o.x, o.y, .95); ripple(o.x + tray[2] * .2, o.y + tray[3] * .28, .5); }
      if (o.on && o.ready && (o.landed || near > .3)) {
        o.dev = Math.min(1, o.dev + dt * (fan ? 1 / 1.15 : k < active ? 1 / .9 : o.landed ? 1 / 3.4 : 0));
        if (!fan && k === active) { var f = Math.max(0, Math.min(1, (prog - .16) / .62)); f = f * f * (3 - 2 * f) * .97; if (f > o.dev) o.dev += Math.min((f - o.dev) * Math.min(1, dt * 9), dt / 1.05); }
      }
      if (!o.on && (L ? o.x < -tray[2] * .4 : o.x > w + tray[2] * .5)) { o.dev = 0; o.landed = false; }
    }
    var P = new Float32Array(24), Q = new Float32Array(24), R = new Float32Array(20);
    function ease(x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
    function draw(now) {
      var dm = dims(), k;
      for (k = 0; k < N; k++) { var o = sh[k], vis = o.on || (big ? o.x > -tray[2] * .42 : o.x < w + tray[2] * .5); P[k * 4] = vis ? o.x : -9999; P[k * 4 + 1] = o.y; P[k * 4 + 2] = dm[0] * o.s; P[k * 4 + 3] = dm[1] * o.s; Q[k * 4] = o.r * Math.PI / 180; Q[k * 4 + 1] = ease(o.dev) * .35 + o.dev * .65; Q[k * 4 + 2] = o.seed; Q[k * 4 + 3] = Math.max(0, Math.min(1, o.lift)); }
      for (k = 0; k < 5; k++) { var r = rip[k]; R[k * 4] = r ? r.x : 0; R[k * 4 + 1] = r ? r.y : 0; R[k * 4 + 2] = r ? r.t : 0; R[k * 4 + 3] = r ? r.s : 0; }
      gl.uniform2f(u('uR'), w, h); gl.uniform1f(u('uD'), d); gl.uniform1f(u('uT'), (now - t0) / 1000); gl.uniform1f(u('uL'), light); gl.uniform1f(u('uA'), awake);
      gl.uniform4fv(u('uB'), tray); gl.uniform2fv(u('uC'), lamp); gl.uniform4fv(u('uP[0]'), P); gl.uniform4fv(u('uQ[0]'), Q); gl.uniform4fv(u('uW[0]'), R); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function loop(now) {
      if (!run) return; var raw = (now - last) / 1000, dt = Math.min(.05, raw || .016); last = now;
      if (raw > .038 && raw < .2) slow++; else if (slow > 0) slow -= .25; if (slow > 40 && cap > 1.25) { cap = Math.max(1.25, cap - .4); slow = 0; size(); }
      advance(dt, now); requestAnimationFrame(loop);
    }
    function advance(dt, now) {
      var n = dt > .026 ? 4 : 2, m = n, k; for (; n--;) for (k = 0; k < N; k++) step(sh[k], k, dt / m);
      for (k = rip.length; k--;) { rip[k].t += dt; if (rip[k].t > 4.5) rip.splice(k, 1); }
      var up = 1; for (k = 0; k < N; k++) if (srcs[k]) up = Math.min(up, sh[k].dev); var lt = lightT && up > .72 ? 1 : 0;
      light += (lt - light) * Math.min(1, dt * (lt > light ? 1.7 : 2.6)); awake = Math.min(1, awake + dt * 1.5);
      draw(now);
    }
    W.addEventListener('resize', size, { signal: OC.sig }); size();
    return {
      start: function () { if (run) return; run = true; last = performance.now(); requestAnimationFrame(loop); }, stop: function () { run = false; },
      // s: how far through the sequence (0..6 = sheets, above 6 = light on), q: progress inside this one
      set: function (s, q) { active = Math.min(N - 1, s); prog = q; for (var k = 0; k < N; k++) { var on = k <= s; if (on && !sh[k].on) { sh[k].on = true; park(sh[k]); } else if (!on && sh[k].on) sh[k].on = false; } fan = s >= N; lightT = fan ? 1 : 0; },
      touch: function (x, y, s) { if (x > tray[0] && x < tray[0] + tray[2] && y > tray[1] && y < tray[1] + tray[3]) ripple(x, y, s || .4); },
      end: function () { run = false; var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }, box: function () { return tray; }, size: size, sheets: sh, light: function () { return light; }, advance: advance, remake: function () { make(); size(); }
    };
  };
})();
