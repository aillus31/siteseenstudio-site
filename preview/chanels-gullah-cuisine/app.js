/* Quote form kit for Site Seen Studio previews (Dec 24, 2026). No libraries.
   <form data-kit> around it, then per field:
     <label for="ph">Phone</label>
     <input id="ph" name="phone" type="tel" inputmode="tel" autocomplete="tel" data-check="phone" required>
   data-check: phone, email, name (or leave it off and use data-need="Tell us the town" on a required field).
   Style .kit-err (message), [aria-invalid="true"] (field) and .is-ok (right answer) to match the site.
   Your own send code: form.addEventListener('kit:ok', e => ...e.detail is the answers...).
   While a real request runs, call form.kitBusy(true, 'Sending') and then form.kitBusy(false). Never show steps that aren't happening. */
(function () {
  const digits = v => { let d = v.replace(/\D/g, ''); if (d.length > 10 && d[0] === '1') d = d.slice(1); return d; };
  const pretty = d => d.length > 10 ? d : d.length > 6 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : d.length > 3 ? `(${d.slice(0, 3)}) ${d.slice(3)}` : d;
  const checks = {
    phone: v => { const n = digits(v).length; return !n ? 'Add a phone number so we can reach you.' : n < 10 ? `That number is ${10 - n} digit${n === 9 ? '' : 's'} short.` : n > 10 ? 'That number has too many digits.' : ''; },
    email: v => !v ? 'Add an email so we can reach you.' : !v.includes('@') ? 'That email is missing the @.' : !/^\S+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? 'Check the part after the @, like gmail.com.' : '',
    name: v => v ? '' : 'Add your name.'
  };
  function problem(f) {
    const v = f.value.trim();
    if (!v && !f.required) return '';
    if (checks[f.dataset.check]) return checks[f.dataset.check](v);
    return !v && f.required ? (f.dataset.need || 'This one is needed.') : '';
  }
  function show(f, msg) {
    let e = document.getElementById(f.id + '-err');
    if (!e) {
      e = Object.assign(document.createElement('p'), { id: f.id + '-err', className: 'kit-err' });
      e.setAttribute('aria-live', 'polite');
      f.after(e);
      f.setAttribute('aria-describedby', ((f.getAttribute('aria-describedby') || '') + ' ' + e.id).trim());
    }
    e.textContent = msg; e.hidden = !msg;
    msg ? f.setAttribute('aria-invalid', 'true') : f.removeAttribute('aria-invalid');
    f.classList.toggle('is-ok', !msg && !!f.value.trim());
  }
  function formatPhone(f) {
    const at = f.selectionStart, before = f.value.slice(0, at).replace(/\D/g, '').length, end = at === f.value.length;
    const raw = f.value.replace(/\D/g, ''), d = digits(f.value), cut = raw.length - d.length;
    f.value = pretty(d);
    if (end) return;
    let need = Math.max(0, before - cut), i = 0;
    while (need && i < f.value.length) if (/\d/.test(f.value[i++])) need--;
    f.setSelectionRange(i, i);
  }
  document.querySelectorAll('form[data-kit]').forEach(form => {
    form.noValidate = true;
    const fields = [...form.querySelectorAll('input,select,textarea')].filter(f => f.id && !/radio|checkbox|hidden/.test(f.type));
    fields.forEach(f => {
      let seen = false;                                   // no message until they have left the field once
      f.addEventListener('blur', () => { if (f.value.trim() || seen) { seen = true; show(f, problem(f)); } });
      f.addEventListener('input', ev => {
        if (f.dataset.check === 'phone' && !/^delete/.test(ev.inputType || '')) formatPhone(f);
        if (seen || !problem(f)) show(f, problem(f));     // the message goes the moment it's fixed
      });
      f.kitTouch = () => { seen = true; const p = problem(f); show(f, p); return p; };
    });
    const btn = form.querySelector('[type=submit]'), label = btn && btn.innerHTML;
    form.kitBusy = (on, text) => { if (!btn) return; btn.disabled = on; btn.setAttribute('aria-busy', on); btn.innerHTML = on ? (text || 'Sending') : label; };
    form.addEventListener('submit', ev => {
      ev.preventDefault();
      const bad = fields.filter(f => f.kitTouch());
      if (bad.length) { bad[0].focus(); bad[0].scrollIntoView({ block: 'center' }); return; }
      form.dispatchEvent(new CustomEvent('kit:ok', { detail: Object.fromEntries(new FormData(form)) }));
    });
  });
})();

/* the tree from their logo: every leaf is a photo of one of their dishes. One drawing routine, used on the home page and beside the pan list. */
window.Tree=(()=>{const T={"L":[{"x":-41.4,"y":-689.9,"l":281.1,"a":-7.6,"c":[0.4891,0.5285,0.2536]},{"x":-359.5,"y":-188.3,"l":279.5,"a":-84.8,"c":[0.7213,0.7632,0.4699]},{"x":-197.9,"y":-442.9,"l":285,"a":-11.3,"c":[0.3471,0.4886,0.3884]},{"x":199.1,"y":-163.8,"l":285,"a":63.5,"c":[0.5321,0.6618,0.5872]},{"x":272.1,"y":-534.5,"l":285,"a":43.6,"c":[0.7527,0.5641,0.4973]},{"x":158.0,"y":-322.3,"l":285,"a":42.4,"c":[0.3607,0.3304,0.4918]},{"x":-370.8,"y":-372.0,"l":285,"a":-35.1,"c":[0.5,0.6364,0.65]},{"x":179.1,"y":-666.4,"l":263.1,"a":11.8,"c":[0.5694,0.5188,0.605]},{"x":350.1,"y":-329.4,"l":281.4,"a":62.2,"c":[0.3571,0.7726,0.4343]},{"x":-179.9,"y":-666.4,"l":249.9,"a":-7.4,"c":[0.4587,0.3676,0.5138]},{"x":-48.8,"y":-426.8,"l":271.8,"a":-5.0,"c":[0.5259,0.6181,0.5187]},{"x":-335.5,"y":-527.5,"l":226.2,"a":-23.9,"c":[0.5575,0.6278,0.59]},{"x":65.4,"y":-760.6,"l":192.0,"a":-23.2,"c":[0.6321,0.2868,0.4906]},{"x":-181.6,"y":-128.1,"l":194.1,"a":-98.6,"c":[0.5338,0.7616,0.605]},{"x":59.6,"y":-550.0,"l":238.3,"a":9.1,"c":[0.2554,0.2179,0.4435]},{"x":366.0,"y":-137.4,"l":188.3,"a":82.4,"c":[0.5575,0.6278,0.531]},{"x":374.2,"y":-464.5,"l":171.9,"a":49.9,"c":[0.6522,0.481,0.2101]},{"x":421.0,"y":-231.9,"l":161.6,"a":72.2,"c":[0.6236,0.3274,0.5791]},{"x":-213.2,"y":-261.9,"l":194.4,"a":-38.5,"c":[0.4434,0.7094,0.5283]},{"x":-288.9,"y":-644.6,"l":162.3,"a":-9.9,"c":[0.5011,0.4619,0.7127]}],"unit":"M0.0000 0.5000L0.0154 0.4861L0.0291 0.4722L0.0421 0.4583L0.0547 0.4444L0.0670 0.4306L0.0788 0.4167L0.0904 0.4028L0.1016 0.3889L0.1125 0.3750L0.1230 0.3611L0.1332 0.3472L0.1429 0.3333L0.1523 0.3194L0.1614 0.3056L0.1700 0.2917L0.1781 0.2778L0.1859 0.2639L0.1932 0.2500L0.2001 0.2361L0.2065 0.2222L0.2125 0.2083L0.2180 0.1944L0.2230 0.1806L0.2275 0.1667L0.2316 0.1528L0.2351 0.1389L0.2382 0.1250L0.2409 0.1111L0.2430 0.0972L0.2447 0.0833L0.2459 0.0694L0.2466 0.0556L0.2469 0.0417L0.2467 0.0278L0.2461 0.0139L0.2450 0.0000L0.2435 -0.0139L0.2416 -0.0278L0.2393 -0.0417L0.2365 -0.0556L0.2334 -0.0694L0.2299 -0.0833L0.2261 -0.0972L0.2219 -0.1111L0.2173 -0.1250L0.2124 -0.1389L0.2073 -0.1528L0.2018 -0.1667L0.1960 -0.1806L0.1899 -0.1944L0.1835 -0.2083L0.1769 -0.2222L0.1701 -0.2361L0.1630 -0.2500L0.1557 -0.2639L0.1482 -0.2778L0.1404 -0.2917L0.1325 -0.3056L0.1243 -0.3194L0.1160 -0.3333L0.1075 -0.3472L0.0989 -0.3611L0.0900 -0.3750L0.0810 -0.3889L0.0718 -0.4028L0.0625 -0.4167L0.0529 -0.4306L0.0432 -0.4444L0.0332 -0.4583L0.0229 -0.4722L0.0121 -0.4861L0.0000 -0.5000L-0.0121 -0.4861L-0.0229 -0.4722L-0.0332 -0.4583L-0.0432 -0.4444L-0.0529 -0.4306L-0.0625 -0.4167L-0.0718 -0.4028L-0.0810 -0.3889L-0.0900 -0.3750L-0.0989 -0.3611L-0.1075 -0.3472L-0.1160 -0.3333L-0.1243 -0.3194L-0.1325 -0.3056L-0.1404 -0.2917L-0.1482 -0.2778L-0.1557 -0.2639L-0.1630 -0.2500L-0.1701 -0.2361L-0.1769 -0.2222L-0.1835 -0.2083L-0.1899 -0.1944L-0.1960 -0.1806L-0.2018 -0.1667L-0.2073 -0.1528L-0.2124 -0.1389L-0.2173 -0.1250L-0.2219 -0.1111L-0.2261 -0.0972L-0.2299 -0.0833L-0.2334 -0.0694L-0.2365 -0.0556L-0.2393 -0.0417L-0.2416 -0.0278L-0.2435 -0.0139L-0.2450 0.0000L-0.2461 0.0139L-0.2467 0.0278L-0.2469 0.0417L-0.2466 0.0556L-0.2459 0.0694L-0.2447 0.0833L-0.2430 0.0972L-0.2409 0.1111L-0.2382 0.1250L-0.2351 0.1389L-0.2316 0.1528L-0.2275 0.1667L-0.2230 0.1806L-0.2180 0.1944L-0.2125 0.2083L-0.2065 0.2222L-0.2001 0.2361L-0.1932 0.2500L-0.1859 0.2639L-0.1781 0.2778L-0.1700 0.2917L-0.1614 0.3056L-0.1523 0.3194L-0.1429 0.3333L-0.1332 0.3472L-0.1230 0.3611L-0.1125 0.3750L-0.1016 0.3889L-0.0904 0.4028L-0.0788 0.4167L-0.0670 0.4306L-0.0547 0.4444L-0.0421 0.4583L-0.0291 0.4722L-0.0154 0.4861Z","trunk":"M-147.4 -275.1L-148.3 -274.7L-149.1 -274.2L-149.6 -273.5L-150.0 -272.6L-150.0 -271.4L-147.9 -267.8L-143.4 -261.5L-136.7 -252.7L-127.8 -241.4L-119.9 -230.9L-113.0 -221.2L-107.2 -212.4L-102.6 -204.5L-97.9 -195.8L-93.3 -186.2L-88.8 -175.9L-84.2 -164.7L-80.3 -154.2L-76.9 -144.2L-74.1 -134.8L-71.8 -125.9L-69.9 -117.4L-68.3 -109.2L-67.1 -101.3L-66.3 -93.7L-65.5 -83.1L-64.7 -69.4L-64.0 -52.7L-63.4 -33.0L-62.6 -18.1L-61.8 -8.0L-60.8 -2.6L-59.7 -2.1L-52.2 -1.8L-38.2 -1.7L-17.8 -1.7L9.0 -1.8L29.3 -2.2L42.9 -2.8L50.0 -3.7L50.4 -4.7L50.7 -8.2L50.7 -14.0L50.6 -22.2L50.3 -32.7L50.3 -42.9L50.6 -52.7L51.2 -62.1L52.2 -71.0L53.4 -79.6L55.0 -87.8L56.8 -95.5L59.0 -102.9L61.1 -109.8L63.3 -116.4L65.5 -122.5L67.8 -128.3L70.3 -134.2L73.2 -140.4L76.4 -146.7L80.0 -153.2L84.0 -160.0L88.3 -167.0L93.2 -174.2L98.4 -181.7L102.9 -187.8L106.6 -192.7L109.5 -196.2L111.6 -198.3L113.4 -200.4L114.8 -202.3L115.9 -204.0L116.7 -205.6L117.1 -207.0L117.3 -208.2L117.1 -209.2L116.7 -210.1L116.1 -210.7L115.4 -211.2L114.6 -211.5L113.7 -211.6L111.7 -210.9L108.7 -209.3L104.7 -206.9L99.6 -203.6L93.4 -198.8L86.0 -192.4L77.4 -184.4L67.8 -174.8L60.2 -167.4L54.7 -162.2L51.4 -159.0L50.3 -158.1L49.0 -157.2L47.7 -156.6L46.2 -156.1L44.7 -155.7L43.3 -155.7L42.0 -155.9L40.9 -156.5L40.0 -157.4L39.1 -158.7L38.4 -160.6L37.9 -162.9L37.4 -165.6L37.5 -171.9L37.9 -181.6L38.9 -194.7L40.2 -211.3L41.9 -226.7L43.9 -241.0L46.3 -254.0L48.9 -265.9L52.2 -279.2L56.0 -293.9L60.4 -309.9L65.5 -327.4L70.1 -343.1L74.5 -356.9L78.5 -368.8L82.1 -379.0L86.7 -390.7L92.3 -404.0L98.8 -419.0L106.2 -435.7L112.5 -449.5L117.6 -460.5L121.5 -468.7L124.2 -474.1L126.8 -479.0L129.3 -483.5L131.7 -487.4L134.1 -490.9L135.8 -493.9L136.9 -496.2L137.4 -498.0L137.3 -499.2L136.9 -500.2L136.1 -500.9L135.0 -501.3L133.6 -501.6L131.0 -500.6L127.4 -498.4L122.6 -495.1L116.7 -490.5L110.5 -484.7L103.8 -477.7L96.8 -469.4L89.4 -459.9L83.5 -452.5L79.2 -447.2L76.4 -444.0L75.2 -443.0L72.3 -439.4L67.9 -433.3L61.8 -424.6L54.1 -413.4L47.3 -403.1L41.2 -393.6L36.0 -384.9L31.7 -377.2L27.7 -370.4L24.2 -364.6L21.1 -359.8L18.5 -356.1L14.7 -349.4L9.9 -340.0L4.0 -327.6L-2.9 -312.5L-9.3 -297.8L-14.9 -283.8L-20.0 -270.3L-24.3 -257.3L-28.0 -246.9L-30.9 -239.1L-33.2 -233.8L-34.7 -231.2L-36.2 -229.0L-37.6 -227.3L-38.9 -226.2L-40.2 -225.7L-41.5 -225.3L-42.8 -225.2L-44.2 -225.2L-45.6 -225.5L-47.6 -226.4L-50.1 -227.9L-53.2 -230.0L-56.8 -232.7L-61.2 -235.7L-66.3 -239.0L-72.1 -242.5L-78.6 -246.3L-85.2 -250.0L-91.9 -253.5L-98.6 -256.9L-105.4 -260.1L-112.4 -263.2L-119.6 -266.2L-127.0 -269.0L-134.5 -271.6L-140.5 -273.5L-144.7 -274.7ZM-61.4 8L50.1 8L50.1 -14L-61.4 -14Z"},U=new Path2D(T.unit),K=new Path2D(T.trunk),C=380,rad=Math.PI/180;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
// one leaf: its photo stays upright, the leaf grows from its stalk. g = how grown, w = how far the breeze turns it
const leaf=(x,l,i,at,g=1,w=0)=>{if(g<=0)return;const a=l.a*rad,bx=l.x-Math.sin(a)*l.l/2,by=l.y+Math.cos(a)*l.l/2;x.save();x.translate(bx,by);x.rotate(a+w*rad);x.scale(g,g);x.translate(0,-l.l/2);x.scale(l.l,l.l);x.clip(U);x.scale(1/l.l,1/l.l);x.rotate(-a);at?x.drawImage(at,i%4*C,(i>>2)*C,C,C,-l.l/2,-l.l/2,l.l,l.l):(x.fillStyle='#33372b',x.fillRect(-l.l/2,-l.l/2,l.l,l.l));x.restore()};
const ready=i=>i.complete&&i.src?(i.naturalWidth?Promise.resolve(i):Promise.reject(i)):new Promise((r,n)=>{i.addEventListener('load',()=>r(i),{once:true});i.addEventListener('error',n,{once:true})});
return{T,U,K,leaf,clamp,still,rad,ready}})();

/* home page: the tree is the loading screen. The ground comes up, the trunk grows, the leaves open, then the same tree takes its place in the page */
(()=>{const hero=document.getElementById('hero');if(!hero)return;const{T,U,K,leaf,clamp,still,rad,ready}=Tree,$=q=>hero.querySelector(q),cv=$('canvas'),x=cv.getContext('2d'),box=$('.tree'),at=$('.atlas'),btns=[...hero.querySelectorAll('.lb')],card=$('.dish'),root=document.documentElement;
let W=0,Ht=0,D=1,z1=1,ox=0,oy=0,raf=0,mode='wait',sp=null,sz=0,vis=true;
const big=k=>{const e=$(`[data-big="${k}"]`);return e.dataset.same?document.querySelector(`[data-img="${e.dataset.same}"]`).src:e.src};
const size=()=>{const r=hero.getBoundingClientRect(),b=box.getBoundingClientRect();W=r.width;Ht=r.height;D=Math.min(2,devicePixelRatio||1);cv.width=Math.round(W*D);cv.height=Math.round(Ht*D);z1=b.width/1000;ox=b.left-r.left+b.width/2;oy=b.top-r.top+b.height;if(sz&&(z1*D>sz*1.03||z1*D<sz*.6))sp=null};
// how large a leaf must be to cover the whole first screen
const cover=l=>{const a=l.a*rad;for(let L=Math.max(W,Ht);L<2e4;L*=1.05)if([[-W/2,-Ht/2],[W/2,-Ht/2],[W/2,Ht/2],[-W/2,Ht/2]].every(([u,v])=>{const p=(u*Math.cos(a)+v*Math.sin(a))/L,t=.5-(v*Math.cos(a)-u*Math.sin(a))/L;return t>0&&t<1&&Math.abs(p)<.243*Math.sin(Math.PI*t)**.92*(1+.12*Math.cos(Math.PI*t))-.004}))return L;return 2e4};
// e = 0: inside leaf i, its photo fills the screen. e = 1: the whole tree. It is one straight zoom, without a pan
const frame=(e,i,img,grow)=>{const l=T.L[i],Z0=cover(l)/l.l,z=Math.exp(Math.log(Z0)*(1-e)+Math.log(z1)*e),fx=ox+l.x*z1,fy=oy+l.y*z1,k=(Z0-z)/(Z0-z1),cx=W/2+(fx-W/2)*k,cy=Ht/2+(fy-Ht/2)*k;
x.setTransform(D,0,0,D,0,0);const gy=cy-l.y*z;x.fillStyle='#b5e22e';x.fillRect(0,0,W,Ht);x.fillStyle='#fff';if(gy<Ht)x.fillRect(0,gy,W,Ht-gy);x.save();x.translate(cx-l.x*z,gy);x.scale(z,z);x.fillStyle='#fff';x.fill(K);
T.L.forEach((m,j)=>{if(j===i&&img)return;const sx=cx+(m.x-l.x)*z,sy=cy+(m.y-l.y)*z,R=m.l*z;if(sx+R<0||sx-R>W||sy+R<0||sy-R>Ht)return;leaf(x,m,j,at,grow?grow(j):1)});x.restore();
// the photo stays put while it fills the screen; once the edge of the leaf closes in, they shrink together
if(img){const L=l.l*z,a=l.a*rad,[u,v,w]=l.c,iw=img.naturalWidth,ih=img.naturalHeight,sc=Math.min(L/(w*iw),Math.max(cx/(u*iw),(W-cx)/((1-u)*iw),cy/(v*ih),(Ht-cy)/((1-v)*ih)));x.save();x.translate(cx,cy);x.rotate(a);x.scale(L,L);x.clip(U);x.scale(1/L,1/L);x.rotate(-a);x.drawImage(img,-u*iw*sc,-v*ih*sc,iw*sc,ih*sc);x.restore();
const f=clamp((e-.82)/.18);if(f){x.save();x.globalAlpha=f;x.translate(cx-l.x*z,cy-l.y*z);x.scale(z,z);leaf(x,l,i,at);x.restore()}}};
// at rest: each leaf is drawn once, then only turned a little, as in a light breeze
const sprite=(l,i,src)=>{const n=Math.ceil(l.l*sz*1.06)+4,c=document.createElement('canvas');c.width=c.height=n;const y=c.getContext('2d');y.translate(n/2,n/2);y.scale(sz,sz);y.translate(-l.x,-l.y);leaf(y,l,i,src||at);return c},sprites=()=>{sz=z1*D;sp=T.L.map((l,i)=>sprite(l,i))};
let up=-1,last=0;const lift=T.L.map(()=>0);
const rest=t=>{if(!sp)sprites();x.setTransform(D,0,0,D,0,0);x.clearRect(0,0,W,Ht);x.save();x.translate(ox,oy);x.scale(z1,z1);x.fillStyle='#fff';x.fill(K);T.L.forEach((l,i)=>{const a=l.a*rad,bx=l.x-Math.sin(a)*l.l/2,by=l.y+Math.cos(a)*l.l/2;lift[i]+=((i===up?1:0)-lift[i])*.16;const s=1+lift[i]*.09,w=still?0:(Math.sin(t/1700+l.x/210)+.5*Math.sin(t/930+l.y/160))*1.5*rad,n=sp[i].width/sz;x.save();x.translate(bx,by);x.rotate(w);x.scale(s,s);x.translate(l.x-bx,l.y-by);x.drawImage(sp[i],-n/2,-n/2,n,n);x.restore()});x.restore()};
const loop=t=>{raf=0;if(mode!=='rest'||!vis||document.hidden)return;if(t-last>30){last=t;rest(t)}if(!still)raf=requestAnimationFrame(loop)},wake=()=>{if(!raf&&mode==='rest')raf=requestAnimationFrame(loop)};
const io3=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,out=t=>1-Math.pow(1-t,3),back=t=>1+2.1*Math.pow(t-1,3)+1.1*Math.pow(t-1,2);
const run=(ms,f)=>new Promise(r=>{const s=performance.now(),g=()=>{const t=Math.min(1,(performance.now()-s)/ms);f(t);t<1?requestAnimationFrame(g):r()};requestAnimationFrame(g)});
const far=T.L.map(l=>Math.hypot(l.x,l.y)),near=Math.min(...far),span=Math.max(...far)-near,order=far.map(f=>(f-near)/span);
const say=()=>{hero.classList.add('on');hero.dispatchEvent(new Event('tree:on'))};
const settle=()=>{mode='rest';hero.classList.add('still');last=0;wake()};
const tree=(px,py,z,trunk,g)=>{x.save();x.translate(px,py);x.scale(z,z);x.fillStyle='#fff';if(trunk<1){x.save();x.beginPath();x.rect(-600,-900*trunk,1200,900*trunk+40);x.clip();x.fill(K);x.restore()}else x.fill(K);if(sp)T.L.forEach((l,i)=>{const s=g(i);if(s<=0)return;const a=l.a*rad,bx=l.x-Math.sin(a)*l.l/2,by=l.y+Math.cos(a)*l.l/2,n=sp[i].width/sz;x.save();x.translate(bx,by);x.scale(s,s);x.translate(l.x-bx,l.y-by);x.drawImage(sp[i],-n/2,-n/2,n,n);x.restore()});x.restore()};
// the loading screen, about a second and a half. While the page has the class "ld" the canvas covers the whole window and nothing scrolls
const open=()=>new Promise(done=>{mode='move';const c=cv.getBoundingClientRect(),r=hero.getBoundingClientRect(),b=box.getBoundingClientRect(),w=c.width,h=c.height,wide=w>=900;D=Math.min(2,devicePixelRatio||1);cv.width=Math.round(w*D);cv.height=Math.round(h*D);
const za=b.width/1000,xa=b.left+b.width/2-c.left,ya=b.top+b.height-c.top,top=r.top-c.top,end=wide?Math.min(h,r.bottom-c.top):ya,z0=wide?Math.min(w*.62,(h-36)/.85)/1000:Math.min(w-16,h*.86)/1000,y0=wide?h:Math.max(ya,h/2+425*z0);z1=za;
let t0=0,tl=0,lit=false,said=false;const made=[];sz=Math.max(z0,za)*D;let bm=null;ready(at).then(()=>window.createImageBitmap?createImageBitmap(at).then(b=>{bm=b}).catch(()=>{}):0).then(()=>{lit=true}).catch(()=>window.__open&&__open());
const step=now=>{if(!root.classList.contains('ld'))return done();t0=t0||now;const t=now-t0;if(lit&&!tl){window.__run=1;for(let n=0;n<3&&made.length<T.L.length;n++)made.push(sprite(T.L[made.length],made.length,bm));if(made.length===T.L.length){bm&&bm.close();sp=made;tl=Math.max(t,230)}}
const q=tl?t-tl:-1,m=io3(clamp((q-540)/430)),up=out(clamp(t/300)),L=(u,v)=>u+(v-u)*m,y=L(y0,ya),z=Math.exp(L(Math.log(z0),Math.log(za))),low=wide?L(h,end):h+(y-h)*up;
x.setTransform(D,0,0,D,0,0);x.clearRect(0,0,w,h);x.fillStyle='#b5e22e';x.fillRect(0,top*m,w,low-top*m);if(!hero.classList.contains('go')){hero.classList.add('go');root.classList.add('ldr')}
tree(L(w/2,xa),wide?y:low,z,out(clamp((t-60)/430)),i=>back(clamp((q-order[i]*340)/360)));
if(q>760&&!said){said=true;say()}if(q>=1120)done();else requestAnimationFrame(step)};requestAnimationFrame(step)}).then(()=>{window.__open?__open():root.classList.remove('ld');size();hero.classList.remove('flat');if(lit0()){if(!sp)sprites();rest(0);settle()}else late()});
const lit0=()=>at.complete&&at.naturalWidth;
// later visits, or photos that came in after the page had already opened: no waiting, the leaves just open
const sprout=async()=>{size();mode='move';if(!sp)sprites();hero.classList.add('go');hero.classList.remove('flat');if(!hero.classList.contains('on'))say();await run(600,t=>{x.setTransform(D,0,0,D,0,0);x.clearRect(0,0,W,Ht);tree(ox,oy,z1,1,j=>back(clamp((t*600-order[j]*240)/360)))});settle()};
const late=()=>{hero.classList.remove('go');hero.classList.add('flat');if(!hero.classList.contains('on'))say();ready(at).then(sprout).catch(()=>{})};
// tap a leaf: the same move the other way, into that dish
let cur=-1,img=null,from=null;const info=JSON.parse($('.info').textContent);
const into=async i=>{if(mode!=='rest')return;const d=info[btns[i].dataset.d];mode='move';cur=i;from=btns[i];img=new Image;img.src=big(d.big);try{await ready(img)}catch(e){mode='rest';wake();return}
card.querySelector('h2').textContent=d.n;const go=card.querySelector('.btn');go.setAttribute('href',d.h);go.dataset.add=d.k;if(window.__order)__order.label(go,d.b);hero.classList.remove('still');hero.classList.add('in');const y=hero.getBoundingClientRect().top-(parseFloat(getComputedStyle(root).getPropertyValue('--top'))||60);if(Math.abs(y)>4)scrollTo({top:scrollY+y,behavior:still?'instant':'smooth'});
if(still)frame(0,i,img);else await run(540,t=>frame(1-io3(t),i,img));mode='dish';card.hidden=false;card.offsetWidth;card.classList.add('on');card.querySelector('h2').focus({preventScroll:true})};
const home=async()=>{if(mode!=='dish')return;mode='move';card.classList.remove('on');hero.classList.remove('in');if(still)frame(1,cur,null);else await run(500,t=>frame(io3(t),cur,t<1?img:null));card.hidden=true;settle();from&&from.focus({preventScroll:true})};
btns.forEach((b,i)=>{b.addEventListener('click',()=>into(i));b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')up=i});b.addEventListener('pointerleave',()=>{if(up===i)up=-1});b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))up=i});b.addEventListener('blur',()=>{if(up===i)up=-1})});
card.querySelector('.back').addEventListener('click',home);addEventListener('keydown',e=>{if(e.key==='Escape')home()});
addEventListener('resize',()=>{if(mode==='wait')return;const w=W,h=Ht,r=hero.getBoundingClientRect();if(Math.abs(r.width-w)<1&&Math.abs(r.height-h)<1)return;size();if(mode==='dish')frame(0,cur,img);else if(mode==='rest'){rest(0);wake()}});
new IntersectionObserver(es=>{vis=es[0].isIntersecting;vis&&wake()}).observe(hero);document.addEventListener('visibilitychange',wake);
const start=()=>{if(mode!=='wait'||!hero.offsetWidth)return;mode='load';if(root.classList.contains('ld')&&scrollY<innerHeight*.5){open();return}window.__open&&__open();ready(at).then(()=>{if(still){size();rest(0);hero.classList.add('go');say();settle()}else sprout()}).catch(late)};
start();window.__tree=()=>{if(mode==='wait')start();else if(hero.offsetWidth){size();if(mode==='rest'){rest(0);wake()}}}})();

(()=>{const $=i=>document.getElementById(i),all=(s,r=document)=>[...r.querySelectorAll(s)],still=matchMedia('(prefers-reduced-motion:reduce)').matches,root=document.documentElement;window.__dt=1;
// arriving from another page lands on the spot at once; links within a page glide
addEventListener('load',()=>setTimeout(()=>root.classList.add('sm'),400));
// the pans people pick stay with them from page to page
let mem={};const KEY='chanels-pans',load=()=>{try{mem=JSON.parse(sessionStorage.getItem(KEY))||{}}catch(e){mem={}}},save=()=>{try{sessionStorage.setItem(KEY,JSON.stringify(mem))}catch(e){}};load();
const P=all('[data-pan]'),price=b=>+b.dataset.price,on=()=>P.filter(b=>mem[b.dataset.pan]);let deal=false;
// dishes without a listed price go on the order by name. Red rice comes from the tree without a size, so its row asks for one
const DS=all('[data-dish]'),row=document.querySelector('[data-row]'),dishes=()=>[...DS.filter(b=>mem['d:'+b.dataset.dish]).map(b=>b.dataset.say),...(mem['d:red-rice']?['red rice']:[])],names=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' and '+l[l.length-1],cap=s=>s[0].toUpperCase()+s.slice(1),flip=k=>{if(mem[k])mem[k]=0;else mem[k]=1};
// the small tree beside the list: every pan opens two or three more photo leaves, eight pans fill it
const mc=$('mini'),mx=mc&&mc.getContext('2d'),ORD=[10,2,5,4,0,3,6,8,1,14,7,9,11,12,13,15,16,17,18,19];let have=ORD.map(()=>0),want=0,mr=0,at=null;
const paint=()=>{mr=0;if(!mc||!mc.clientWidth)return;const D=Math.min(2,devicePixelRatio||1),w=Math.round(mc.clientWidth*D);if(mc.width!==w){mc.width=w;mc.height=Math.round(w*.85)}let busy=false;mx.setTransform(1,0,0,1,0,0);mx.clearRect(0,0,mc.width,mc.height);mx.setTransform(w/1000,0,0,w/1000,w/2,w*.85);mx.fillStyle='#fff';mx.fill(Tree.K);ORD.forEach((l,i)=>{const g=i<want?1:0;have[i]+=(g-have[i])*(still?1:.2);if(Math.abs(g-have[i])<.004)have[i]=g;else busy=true;Tree.leaf(mx,Tree.T.L[l],l,null);if(at)Tree.leaf(mx,Tree.T.L[l],l,at,have[i])});if(busy)mr=requestAnimationFrame(paint)};
const mini=n=>{if(!mc)return;want=Math.min(20,Math.ceil(n*2.5));if(!at&&!mini.q){mini.q=1;const s=document.querySelector('.atlas'),i=new Image;i.onload=()=>{at=i;paint()};i.src=mc.dataset.atlas||(s&&s.src)||''}if(!mr)mr=requestAnimationFrame(paint)};addEventListener('resize',()=>{if(mc&&!mr)mr=requestAnimationFrame(paint)});
const tell=()=>{const l=on(),n=l.length,t=l.reduce((a,b)=>a+price(b),0);P.forEach(b=>b.setAttribute('aria-pressed',!!mem[b.dataset.pan]));
const dl=dishes(),k=dl.length;DS.forEach(b=>b.setAttribute('aria-pressed',!!mem['d:'+b.dataset.dish]));if(row)row.classList.toggle('pick1',!!mem['d:red-rice']);
mini(n+k);
if($('sum')){$('sum').textContent=n?`${n} pan${n>1?'s':''}, $${t}`:k?`${k} dish${k>1?'es':''}`:'No pans yet';$('sum2').textContent=n?(k?`Plus ${k} more dish${k>1?'es':''}. `:'')+'We’ll confirm the total.':k?(k<3?cap(names(dl))+'.':'We’ll confirm the total.'):'The tree fills in as you add.'}
if($('got'))$('got').textContent=deal?`You’ve picked the five full pans for $550${k?`, and ${k} more dish${k>1?'es':''}`:''}.`:n?`You’ve picked ${n} pan${n>1?'s':''}, $${t}${k?`, and ${k} more dish${k>1?'es':''}`:''}.`:k?`You’ve picked ${names(dl)}.`:'You can leave the pans for later.'};
P.forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.pan;flip(k);if(/^red-rice-/.test(k))mem['d:red-rice']=0;deal=false;save();tell()}));
DS.forEach(b=>b.addEventListener('click',()=>{flip('d:'+b.dataset.dish);save();tell()}));
if($('deal'))$('deal').addEventListener('click',()=>{deal=true;tell();$('ask').scrollIntoView({behavior:still?'auto':'smooth'})});

all('a.btn,button.btn').forEach(b=>{if(b.closest('.ways'))return;const t=b.textContent;b.innerHTML='<span class="r"><span></span><span aria-hidden="true"></span></span>';all('.r span',b).forEach(s=>s.textContent=t)});

// a leaf on the tree adds its dish: one tap adds it, the same button then leads to the order
const has=k=>!!mem['d:'+k]||k==='red-rice'&&!!(mem['red-rice-half']||mem['red-rice-full']),say=(b,t)=>all('.r span',b).forEach(s=>s.textContent=t);
window.__order={label:(b,t)=>say(b,b.dataset.add?has(b.dataset.add)?'Added. See my order':'Add to my catering order':t)};
all('.dish .btn').forEach(b=>b.addEventListener('click',e=>{const k=b.dataset.add;if(!k||has(k))return;e.preventDefault();e.stopPropagation();mem['d:'+k]=1;save();tell();say(b,'Added. See my order')}));

// headlines rise word by word, photos open from the shape of a leaf, each only once
if(root.classList.contains('mo')){
all('main h1,main h2:not(.dish h2)').forEach(h=>{const walk=n=>{for(const c of [...n.childNodes]){if(c.nodeType===3){const f=document.createDocumentFragment();c.data.split(/(\s+)/).forEach(w=>{if(!w)return;if(!w.trim()){f.append(' ');return}const s=document.createElement('span'),i=document.createElement('span');s.className='w';i.textContent=w;s.append(i);f.append(s)});c.replaceWith(f)}}};walk(h);h.dataset.mo=1});
all('main .lead,.hero p,.bs,.ways,.tx .btn,.tx .more,.sub .btn,.list,.picks,.grp .tx>p').forEach(e=>{if(!e.parentElement.closest('.bs,.ways,.two')&&!e.closest('.dish'))e.classList.add('up')});
const show1=(es,o)=>es.forEach(e=>{if(!e.isIntersecting)return;const t=e.target;o.unobserve(t);if(t.dataset.mo){let y=null,l=-1,n=0;all('.w',t).forEach(w=>{const o=w.offsetTop;if(y===null||Math.abs(o-y)>8){y=o;l++;n=0}w.firstChild.style.setProperty('--l',l);w.firstChild.style.setProperty('--n',n++)})}requestAnimationFrame(()=>t.classList.add('on'))});
// on the first screen nothing waits for a scroll
const io=new IntersectionObserver(show1,{rootMargin:'0px 0px -3% 0px'}),io0=new IntersectionObserver(show1);
const tr=document.querySelector('.tr'),go=()=>show1(all('[data-mo],.up',tr).map(target=>({isIntersecting:true,target})),io0);if(tr){if(tr.classList.contains('on'))go();else tr.addEventListener('tree:on',go,{once:true})}
all('[data-mo],.up,.branch').forEach(e=>{if(!e.closest('.tr'))(e.closest('main>section:first-of-type')?io0:io).observe(e)});
// a clipped photo counts as out of sight in some browsers, so the box around it is watched instead
const io3=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io3.unobserve(e.target);all(':scope>.pic',e.target).forEach(p=>p.classList.add('on'))}),{rootMargin:'0px 0px -4% 0px'});new Set(all('.pic').map(p=>p.parentElement)).forEach(p=>io3.observe(p));
const io4=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io4.unobserve(e.target);e.target.classList.add('on')}}),{threshold:.2});all('[data-grow]').forEach(e=>io4.observe(e));
const live=new Set();let q=0;const drift=()=>{q=0;const H=innerHeight;live.forEach(p=>{const r=p.getBoundingClientRect();p.firstElementChild.style.setProperty('--y',Math.max(-1,Math.min(1,((r.top+r.height/2)-H/2)/((H+r.height)/2))).toFixed(3))})};
const io2=new IntersectionObserver(es=>{es.forEach(e=>{const p=e.target.querySelector(':scope>.pic');e.isIntersecting?live.add(p):live.delete(p)});drift()},{rootMargin:'80px'});new Set(all('.pic').map(p=>p.parentElement)).forEach(p=>io2.observe(p));addEventListener('scroll',()=>{if(!q)q=requestAnimationFrame(drift)},{passive:true});addEventListener('resize',drift)}

// the request
const f=$('bk');if(f){const s=$('sent'),dt=$('dt'),n=new Date();dt.min=new Date(n-n.getTimezoneOffset()*6e4).toISOString().slice(0,10);$('gu').addEventListener('input',e=>{e.target.value=e.target.value.replace(/\D/g,'')});
f.addEventListener('kit:ok',e=>{const d=e.detail,day=new Date(d.date+'T12:00').toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'}),l=on(),dl=dishes(),t=l.reduce((a,b)=>a+price(b),0);
$('bub').textContent=`Hi, this is ${d.name.trim()}. I’d like to ask about catering for ${d.event} on ${day}, for about ${d.guests} people.\n${deal?'I’m interested in the five full pans for $550.\n':l.length?`Pans: ${l.map(b=>b.dataset.say).join(', ')}. That adds up to $${t}.\n`:''}${dl.length?`${l.length||deal?'Also':'Dishes'}: ${dl.join(', ')}.\n`:''}My number is ${d.phone.trim()}.`;f.hidden=true;s.hidden=false;s.focus({preventScroll:true});s.scrollIntoView({block:'center',behavior:still?'auto':'smooth'})});
$('again').addEventListener('click',()=>{f.hidden=false;s.hidden=true;f.scrollIntoView({block:'start'})})}

// the menu on phones
const mb=$('mb'),nav=$('nav'),menu=v=>{root.classList.toggle('open',v);mb.setAttribute('aria-expanded',v);mb.setAttribute('aria-label',v?'Close menu':'Menu')};
mb.addEventListener('click',()=>menu(mb.getAttribute('aria-expanded')!=='true'));addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});nav.addEventListener('click',e=>{if(e.target.closest('a'))menu(false)});$('go').addEventListener('click',()=>menu(false));matchMedia('(min-width:900px)').addEventListener('change',()=>menu(false));
const here=x=>all('#nav a,.top .name').forEach(a=>a.getAttribute('href')===x?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
addEventListener('pageshow',e=>{if(e.persisted){load();tell();menu(false)}});tell();

// all pages in one file (the copy for looking at before it goes online)
const G=all('main[data-file]');if(G.length>1){const show=(x,id)=>{const m=G.find(p=>p.dataset.file===x)||G[0];G.forEach(p=>p.hidden=p!==m);document.title=m.dataset.title;here(m.dataset.file);tell();window.__tree&&__tree();scrollTo({top:0,behavior:'instant'});if(id&&$(id))$(id).scrollIntoView({behavior:'instant'})};
const at=()=>{const[,x,id]=location.hash.match(/^#\/([\w-]+)(?:\/([\w-]+))?/)||[];if(location.hash.length>1&&!x)return;const go=()=>show((x||'index')+'.html',id);document.startViewTransition&&!still?document.startViewTransition(go):go()};
document.addEventListener('click',e=>{const a=e.target.closest('a[href]'),h0=a&&a.getAttribute('href');if(!h0)return;const m=h0.match(/^([\w-]+)\.html(?:#([\w-]+))?$/);if(h0[0]==='#'&&h0.length>1){e.preventDefault();$(h0.slice(1)).scrollIntoView({behavior:still?'auto':'smooth'});return}if(!m)return;e.preventDefault();const h='#/'+m[1]+(m[2]?'/'+m[2]:'');menu(false);location.hash===h?at():location.hash=h});
addEventListener('hashchange',at);here('index.html');if(location.hash.length>2)at()}else here(G[0].dataset.file)})();

(()=>{const K='chanels-ask',fill=()=>{let v;try{v=JSON.parse(sessionStorage.getItem(K)||'{}')}catch(e){v={}}for(const k in v){const e=document.getElementById(k);if(e&&v[k]){e.value=v[k];e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}}};
const n=new Date,min=new Date(n-n.getTimezoneOffset()*6e4).toISOString().slice(0,10);document.querySelectorAll('.qk [type=date]').forEach(e=>e.min=min);
document.querySelectorAll('[data-qgo]').forEach(a=>a.addEventListener('click',()=>{const v={};a.closest('section').querySelectorAll('[data-q]').forEach(e=>v[e.dataset.q]=e.value.trim());try{sessionStorage.setItem(K,JSON.stringify(v))}catch(e){}fill()}));if(document.getElementById('dt'))fill()})();
