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

// Bocados: the list people keep while they look at the menu, and the sign that rolls off the truck
{const M=window.MENU,money=n=>'$'+n;
window.SITE={key:'bocados',first:{q:{}},
tell(m,$,{all,press}){const q=m.q||{},ids=Object.keys(M).filter(i=>q[i]>0),n=ids.reduce((a,i)=>a+q[i],0),sum=ids.reduce((a,i)=>a+q[i]*M[i][1],0);
const ol=$('ol');if(ol){const a=document.activeElement?.closest?.('#ol [data-q]')?.dataset.q,less=document.activeElement?.hasAttribute?.('data-less');ol.replaceChildren(...ids.map(i=>{const l=document.createElement('li');l.innerHTML='<div><h3></h3><p></p></div><b class="pr"></b><div class="qt"><span class="st"><button type="button" data-less>−</button><b></b><button type="button" data-more>+</button></span></div>';l.querySelector('h3').textContent=M[i][0];l.querySelector('p').textContent=money(M[i][1])+' each';l.querySelector('.pr').textContent=money(q[i]*M[i][1]);l.querySelector('.st b').textContent=q[i];const t=l.querySelector('.qt');t.dataset.q=i;l.querySelector('[data-less]').setAttribute('aria-label','One less: '+M[i][0]);l.querySelector('[data-more]').setAttribute('aria-label','One more: '+M[i][0]);return l}));if(a)(ol.querySelector(`[data-q="${a}"] [data-${less?'less':'more'}]`)||ol.querySelector('button'))?.focus({preventScroll:true});$('emt').hidden=!!n;$('tk').hidden=!n;$('tt').textContent=money(sum)}
all('.mn [data-q]').forEach(b=>{const c=q[b.dataset.q]||0,s=b.querySelector('.st');b.querySelector('.ad').hidden=c>0;s.hidden=!c;s.querySelector('b').textContent=c});
all('.ct').forEach(c=>{c.hidden=!n;c.textContent=n});$('bar').hidden=!n;$('bn').textContent=n+(n===1?' thing, ':' things, ')+money(sum);
// the list bar slides in with the first thing, and the count gives a small bump
if(this.n!=null&&this.n!==n&&document.documentElement.classList.contains('mv')){if(!this.n&&n)$('bar').animate([{translate:'0 150%'},{translate:'0 0'}],{duration:480,easing:'cubic-bezier(.2,.8,.2,1)'});all('.ct').forEach(x=>x.animate([{scale:1},{scale:1.4,offset:.35},{scale:1}],{duration:420,easing:'cubic-bezier(.3,0,.3,1)'}))}this.n=n},
start({$,all,mem,tell,save,press}){const add=(i,d)=>{mem.q={...mem.q,[i]:Math.max(0,Math.min(20,(mem.q[i]||0)+d))};save();tell()};
document.addEventListener('click',e=>{const b=e.target.closest('[data-more],[data-less]');if(!b)return;const w=b.closest('[data-q]'),d=b.hasAttribute('data-more')?1:-1,first=b.classList.contains('ad');add(w.dataset.q,d);if(first)w.querySelector('.st [data-more]').focus({preventScroll:true});else if(w.isConnected&&!mem.q[w.dataset.q])w.querySelector('.ad')?.focus({preventScroll:true})});

document.addEventListener('touchstart',()=>{},{passive:true});
const root=document.documentElement,mv=root.classList.contains('mv');
// headlines rise a line at a time, once each
if(mv){const H=all('main h1,main h2').filter(h=>!h.closest('#open'));H.forEach(h=>{const t=h.textContent.trim();h.setAttribute('aria-label',t);h.replaceChildren(...t.split(/\s+/).flatMap((x,i)=>{const a=document.createElement('span'),b=document.createElement('span');a.className='wo';a.setAttribute('aria-hidden','true');b.textContent=x;a.append(b);return i?[' ',a]:[a]}));h.classList.add('rs')});
const li=new IntersectionObserver(a=>a.forEach(e=>{if(e.isIntersecting){li.unobserve(e.target);e.target.classList.add('in')}}),{threshold:.7});all('[data-lit]').forEach(x=>li.observe(x));
const io=new IntersectionObserver(a=>a.forEach(e=>{if(e.isIntersecting||e.boundingClientRect.bottom<0){const h=e.target;io.unobserve(h);let y=null,l=-1;all('.wo',h).forEach(w=>{if(y===null||w.offsetTop>y+4){l++;y=w.offsetTop}w.style.setProperty('--l',l)});h.classList.add('in')}}),{rootMargin:'0px 0px -7% 0px',threshold:.15});H.forEach(x=>io.observe(x))}
if(root.classList.contains('go'))roll($,root)}}
// the opening: their own sign, traced from the truck photo, lifts off the wall and rolls down the screen
function roll($,root){const S={"q": [[0.53041, 0.28841], [0.77975, 0.35097], [0.77621, 0.52389], [0.52752, 0.48615]], "a": "M410.3 226.8L405.9 224.3L386 223.1L365 223.1L347 225.2L338 227.7L330 231.6L321 238.3L313.5 246L306 258L302.3 271L301.6 358.4L300.2 360L288 355.9L188 336.6L131 328.3L100 329.1L86 333.2L72 340.2L60 349.2L49.3 361L40.3 376L35.1 391L33 407L34.5 425L39.3 441L46.5 455L59.1 470.9L76 483.5L92 490.7L110 493.9L135 493.4L285 469.4L300.1 466.1L302 473L302.3 554L305.9 567L313.7 580L321 587.5L330 594L338 598.2L347 600.9L372 603L401 602.9L407.6 601.2L411.1 596.8L412 589L412 237Z", "b": "M1787.9 392L1784.1 382L1777.5 370L1763 353.2L1746 341.5L1734 336.7L1724 334.4L1708 333.3L1666 338L1546 359.9L1540.1 362.9L1538.1 369L1538.5 459.9L1541.5 464.8L1548 467.4L1686 491.5L1715 493L1731 490.6L1746 484.6L1758 476.6L1771.6 464L1780.5 451L1785.5 440L1789.7 425L1789.9 404ZM1435 230.3L1427.9 233.1L1425.7 239L1425 419L1426 440L1426.2 589L1428.1 594.2L1433.1 596.7L1482 596.5L1491 594.5L1499 591.2L1513.8 580.8L1524.2 566L1529.4 549L1529.6 277L1526.3 265L1518.9 253L1510 243.9L1498 236.1L1489 233L1463 230Z", "t": "M1330.6 378.2L1334.1 382.2L1335 389L1335.3 464L1334.6 467.6L1332.4 470.3L1321 472L1299 471.9L1293.4 470.4L1289.9 465.9L1284.3 449L1276.7 438.1L1266 429.8L1252 425.5L1239 426L1226.2 432L1219.1 441L1216.5 453L1219.9 465L1229.1 475.8L1248 487.9L1288 508.9L1306 520.1L1322.9 534.1L1335.1 550L1344.4 570L1348.9 597L1348.1 622L1343.8 641L1339 653L1329.2 668L1318 679.1L1303 688.7L1287 694.7L1265 697L1248 694.6L1232 687.4L1215.8 673.7L1211.3 671.7L1207.8 674.4L1206.2 687.8L1201.8 692.7L1196 693.9L1176 694L1166.3 692.3L1162.8 687.9L1162 680L1162.1 598L1163.1 592.3L1165.5 589.6L1171 588.1L1192 588L1203.5 589.7L1206.8 594.1L1212.1 616L1218.8 628L1231 638.6L1239 642.3L1247 644.3L1255 644.7L1262 643.5L1269 640.7L1274.9 636.6L1283.8 625L1286.9 610L1286.4 601L1284.2 594L1280 587.1L1274.9 581.7L1259 569.9L1220 547.8L1198 533.1L1181.1 518.9L1170.4 505L1165.8 496L1162.1 484L1160.2 472L1160.4 447L1162.7 435L1170.5 414L1179.4 401L1192 389L1206 380.3L1220 375.3L1239 373.9L1255 377.1L1267 382.9L1282.2 396.3L1286.6 398.3L1290.1 395.6L1291.1 382.2L1294.4 378.2L1310 377L1325 377.1ZM505.9 374.2L509.1 372.6L515 372.1L657 374L699 377.7L723 383.4L741 390.8L761 404L776.8 419L794.9 443L808.3 473L816.3 507L817.9 524L817.9 543L814.2 576L804.1 610L797.2 625L789.2 638L780.7 649L769 660.8L755 671.5L737 681.5L717 688.9L698 692.8L662 695L510.1 694.5L506.1 692.2L504.2 687L504.1 651L506.1 644.8L512 642.2L542.9 641.6L546.1 640.3L548.1 637.6L549.7 575L548.5 432.1L546.9 428.9L542.9 426.6L512 425.8L508.3 424.9L505.6 422.5L504.1 416L503.7 380ZM1020 372.3L1038 376L1052 380.4L1080 393.9L1095 404.6L1107 416L1116.7 427L1126.2 441L1136.2 460L1143 477L1150.1 507L1151.9 524L1151.9 539L1150.2 560L1147.3 577L1136.9 607L1122.1 633L1099 658.8L1088 668.1L1075 676.3L1045 689.2L1016 695.8L973 697.5L944 693.1L917 683.7L903 676.2L890 666.9L869.9 647L859.5 633L850.5 618L838.4 589L831.8 558L830.3 533L834.8 493L844.9 463L858.9 437L877.1 414.1L889 403.5L900 395.7L923 383.7L952 374.6L969 372.2L998 371.1ZM1175.5 132.6L1185 131L1289 132L1294.8 132.8L1298.4 135.5L1300 144L1298.9 163.7L1294.8 167.2L1278.4 170.1L1275.5 173.4L1275.5 178L1313.2 310.9L1318.3 316.6L1333.8 318.8L1338.2 323.2L1339 346L1338.3 349.6L1336.3 352.5L1331 354.6L1255 355L1246.8 352.9L1244.1 346L1244.1 327L1245.1 321.6L1249.2 318.6L1264.6 317.1L1267.2 315.1L1268.2 311.9L1261 283.3L1256.8 279.4L1249 278.1L1212 278.6L1205.7 281.2L1202.4 286.1L1196.4 307L1195.9 313.5L1199.3 316.9L1214.9 318.5L1219.9 322.3L1220.9 328L1220.9 346L1219.9 350.5L1217.5 353.1L1209 354.9L1146 355L1139.2 354.1L1135.7 351.4L1134.2 347L1134 337L1134.2 326L1135.7 321.6L1140.1 318.6L1155.8 316.8L1159.6 313.6L1161.9 309L1197.3 176L1197.2 171.6L1195.3 169.2L1178.1 167.5L1173.1 163.7L1172.1 158L1172.1 140L1173.1 135.3ZM502.8 130.1L510 128.1L579 129L630 132.3L641 134.6L649 138.1L656.8 143.8L664.3 152L670.6 162L674.6 172L676.8 185L676.6 198L674.1 208L670.9 215L665.7 222L654.7 232.5L653.4 236.8L656.3 240.5L670.8 251.3L678.5 261L683.6 273L685.9 293L684 307L679 321L671.5 332L662 341.2L652 347.2L641 351.5L610 355.7L512 356.8L507.2 356L503.4 353.3L501.9 348.9L501.3 329L502.6 322.4L507.1 319.1L522.8 318.1L525.8 316.1L527.6 311.9L527 233L528 204L526.9 174L525.3 168.7L519.9 165.5L505.2 164.1L500.9 159.8L500.1 137ZM1124.8 131.8L1128.4 134.5L1129.9 141L1130.6 200L1129.8 203.8L1127.5 206.8L1123 208.6L1106 208.5L1101.3 206.7L1097.7 202.8L1090.4 190L1083.6 181.1L1076 174.6L1068 170.1L1051 166.2L1032 167.3L1022 170.4L1013 175.4L1004 183.1L995.4 193L986.1 212L982.7 225L981.1 239L981.2 253L982.9 264L986.8 277L991.7 287L999.2 296.9L1009 305.7L1018 311.8L1029 316L1040 317.8L1051 317L1062 313.9L1072 308.6L1081 300.9L1088.8 292L1094.6 282L1100.4 267.3L1103.5 264.5L1110 265.6L1130.9 277L1135.9 282.2L1135.9 288L1127.7 307L1117.8 322L1106 334.5L1089 346.5L1072 353.2L1054 356.7L1034 357.9L1009 354.5L984 345.6L967 335.7L952.4 321L938.8 299L930.6 276L927.4 251L928.5 224L933.2 204L940.2 186L952 166L963 154.3L975 145.6L998 134.2L1013 129.3L1032 127.1L1055 129.2L1072 134.1L1093.8 144.5L1097.4 143.1L1100.1 134.5L1103.3 131.6ZM767 130.9L789 127.2L815 127.2L836 130.8L854 137.6L873 149.4L887.6 163L899.5 180L908.3 199L913.6 220L915.2 246L913 269L905.8 292L894.3 313L880 328.9L865 341.1L845 351L819 357.1L795 357.9L773 354.6L750 346.9L734 337.2L717.6 321L706 304L697.4 285L691.5 263L689.1 237L691.8 215L699.8 191L712.5 169L729 151.3L747 138.9ZM628.1 427.7L623.7 430.7L622.1 438L623 459L622.5 635.9L625.5 640.3L633 642L665 640.7L683 637.6L700 631.1L712.8 622.1L725.1 608L733.8 591L739.3 572L741.9 553L741.8 520L737.8 494L731.9 476L723.8 461L713.9 449.2L702 440.1L689 434L672 429.7L643 427.1ZM998 426.5L978 428.1L960 433.7L946 441.4L933.3 453L922.9 468L915.4 486L911.2 502L908.1 528L908.4 550L912.9 576L917.9 591L926.6 607L939.1 621.7L953 631.9L968 638.8L987 642.9L1004 641.3L1025 634.2L1038 626.2L1052.5 612L1061.2 599L1068.8 582L1073.4 562L1075.9 536L1074.5 512L1071.1 493L1064.8 476L1055.3 460L1043.8 446.4L1032 437.5L1015 429.7ZM581.7 258.4L579 262.2L578 269L578.1 308L580.2 315.4L586 318.6L601 318.8L615 316.5L623.9 312.2L630.8 304L633.7 292L632.7 279L627.8 268.2L620.9 262.1L610 258.2L589 256.4ZM1234.8 184.5L1231.3 185.8L1229.1 190.1L1216.4 235L1216.2 242.5L1220.2 245.5L1244.9 245.8L1248.8 244.3L1250.3 241.6L1249.9 236L1237.3 186.5ZM803 166.1L789 168.1L779 171.5L768 178.5L759.8 187L752.6 198L747.8 210L744.6 224L743.3 241L744.5 258L746.8 270L751.6 284L758.4 295L767 304.7L777 312L788 316.4L799 317.9L812 317.3L824 313.9L835 307.7L843.3 299.9L851.4 288L856.7 275L860.2 260L861.8 243L860.5 225L857.7 212L852.7 199L846.1 188L837 178.4L827 171.5L816 167.6ZM580.9 168.5L578.6 172.2L578.1 210L580.1 216.2L586 218.8L602 218.8L612 216.8L618.7 213.2L624.3 206L626.8 196L626 184L621.3 175.3L615 170.5L606 167.6L589 166.1Z"},o=$('open'),ov=$('ov'),im=$('tb'),c=$('pin'),x=c?.getContext('2d'),end=()=>root.classList.remove('go');if(!x||!o.offsetParent)return end();
const R=352,P=Math.PI*R,A=new Path2D(S.a),B=new Path2D(S.b),L=new Path2D(S.t),lerp=(a,b,t)=>a+(b-a)*t,io=t=>t<.5?4*t*t*t:1-(2-2*t)**3/2;
const begin=()=>{const W=o.clientWidth,H=o.clientHeight,d=Math.min(devicePixelRatio||1,2),sc=W<900?W*1.06/1840:Math.max(.28,W*.00022),cw=W*1.06,ch=824*sc,L1=cw/sc-840;c.width=Math.round(cw*d);c.height=Math.round(ch*d);c.style.width=cw+'px';c.style.height=ch+'px';
// where the sign sits in the photo as it is shown now
const r=im.getBoundingClientRect(),b=o.getBoundingClientRect(),k=Math.max(r.width/4096,r.height/3081),pos=getComputedStyle(im).objectPosition.split(' ').map(v=>parseFloat(v)/100),ox=r.left-b.left+(r.width-4096*k)*pos[0],oy=r.top-b.top+(r.height-3081*k)*(pos[1]??.5),q0=S.q.map(([u,v])=>[ox+u*4096*k,oy+v*3081*k]);
const x0=(W-cw)/2,q1=[[x0,-ch/2],[x0+cw,-ch/2],[x0+cw,ch/2],[x0,ch/2]];
// the letters once, then drawn in thin strips so they can wrap round the pin
const tx=document.createElement('canvas'),ts=c.height/824;tx.width=Math.ceil(1000*ts);tx.height=Math.ceil(704*ts);const t2=tx.getContext('2d');t2.setTransform(ts,0,0,ts,-420*ts,-60*ts);t2.fillStyle='#1b1613';t2.fill(L,'evenodd');
const N=Math.min(88,Math.round(ch*d/5)),h=704/N;
const draw=(Lg,bend,turn,white)=>{const sx=c.width/(Lg+840),sy=c.height/824;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);
if(bend){const g=x.createLinearGradient(0,764*sy,0,c.height);g.addColorStop(0,`rgba(0,0,0,${.5*bend})`);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,755*sy,c.width,c.height)}
x.fillStyle=white;x.setTransform(sx,0,0,sy,0,0);x.fill(A);x.setTransform(sx,0,0,sy,(Lg-1000)*sx,0);x.fill(B);x.setTransform(sx,0,0,sy,0,0);x.beginPath();x.roundRect(419.5,60,Lg+1,704,58);x.fill();
const lx=420+(Lg-1000)/2,f=y=>(1-bend)*y+bend*R*Math.asin(Math.max(-1,Math.min(1,y/R)))-turn;
for(let i=0;i<N;i++){const y=-R+i*h;let v=f(y),w=f(y+h);const m=Math.round((v+w)/2/P)*P;v-=m;w-=m;if(w<=-R||v>=R)continue;const a=Math.max(v,-R),e=Math.min(w,R),z=h/(w-v);x.drawImage(tx,0,(a+R)*ts,tx.width,Math.max(.5,(e-a)*ts),lx,60+R+y+(a-v)*z,1000,(e-a)*z+.4)}
if(bend){x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-atop';const g=x.createLinearGradient(0,60*sy,0,764*sy),q=n=>`rgba(40,24,10,${n*bend})`;g.addColorStop(0,q(.34));g.addColorStop(.2,q(.06));g.addColorStop(.42,q(0));g.addColorStop(.72,q(.1));g.addColorStop(1,q(.5));x.fillStyle=g;x.fillRect(420*sx,0,Lg*sx,764*sy);x.globalCompositeOperation='source-over'}};
// a flat picture placed on four corners
const place=q=>{const[[a,b],[e,f],[g,h],[i,j]]=q,X=e-g,Y=f-h,U=i-g,V=j-h,s=a-e+g-i,t=b-f+h-j,D=X*V-U*Y,G=(s*V-U*t)/D,K=(X*t-s*Y)/D;c.style.transform=`matrix3d(${[(e-a+G*e)/cw,(f-b+G*f)/cw,0,G/cw,(i-a+K*i)/ch,(j-b+K*j)/ch,0,K/ch,0,0,1,0,a,b,0,1]})`};
const T=[320,520,980],far=H+ch/2,turns=Math.max(1,Math.round(far/(P*sc)))*P;let t0=0,was='';
const at=t=>{if(t<T[0]+T[1]){const e=io(Math.max(0,(t-T[0])/T[1])),key=e.toFixed(4);if(key!==was){was=key;draw(lerp(1000,L1,e),0,0,`rgb(${[226,232,240].map(v=>Math.round(lerp(v,255,e)))})`);place(q0.map((p,i)=>[lerp(p[0],q1[i][0],e),lerp(p[1],q1[i][1],e)]))}ov.style.clipPath='';return true}
const u=Math.min(1,(t-T[0]-T[1])/T[2]),e=u<.5?2*u*u:1-(2-2*u)**2/2,y=far*e;draw(L1,Math.min(1,u*7),turns*e,'#fff');c.style.transform=`translate(${x0}px,${y-ch/2}px)`;ov.style.clipPath=`inset(${Math.min(H,y)}px 0 0)`;return u<1};
const step=n=>{t0||=n;if(at(n-t0)){if(root.classList.contains('go')&&!window.ROLL)requestAnimationFrame(step)}else end()};at(0);c.style.opacity=1;window.ROLLAT=at;requestAnimationFrame(step)};
let on=false;const once=()=>{if(!on){on=true;begin()}};setTimeout(()=>{if(!on){on=true;end()}},2500);(im.decode?im.decode():Promise.resolve()).then(()=>requestAnimationFrame(once),()=>{on=true;end()})}
}

/* Shared by our owner mockups: picks that follow people from page to page, the request form, the header menu, and the one-file copy.
   site.js runs first and sets window.SITE = {key, max?, tell(mem,$), msg(form answers, mem, say), start(api)}.
   Buttons: data-pick="name" adds to the request, data-set="key:value" picks one of several, a[data-set] also goes along with the link. */
(()=>{const S=window.SITE||{},$=i=>document.getElementById(i),one=(s,r=document)=>r.querySelector(s),all=(s,r=document)=>[...r.querySelectorAll(s)],still=matchMedia('(prefers-reduced-motion:reduce)').matches,root=document.documentElement,press=(b,v)=>b.setAttribute('aria-pressed',!!v);
const say=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+(a.length>2?',':'')+' and '+a.at(-1),cap=s=>s[0].toUpperCase()+s.slice(1);
let mem={picks:[],...(S.first||{})};const load=()=>{try{Object.assign(mem,JSON.parse(sessionStorage.getItem(S.key)||'{}'))}catch(e){}},save=()=>{try{sessionStorage.setItem(S.key,JSON.stringify(mem))}catch(e){}};load();
const full=b=>b.dataset.group&&S.max&&all(`[data-group="${b.dataset.group}"]`).filter((x,i,a)=>mem.picks.includes(x.dataset.pick)&&a.findIndex(y=>y.dataset.pick===x.dataset.pick)===i).length>=S.max[b.dataset.group];
const tell=()=>{const p=mem.picks;
all('[data-pick]').forEach(b=>{const on=p.includes(b.dataset.pick);press(b,on);if(b.dataset.on){b.textContent=on?b.dataset.on:b.dataset.off}if(b.dataset.group)b.disabled=!on&&full(b)});
all('[data-set]').forEach(b=>{const[k,v]=b.dataset.set.split(':');if(b.tagName==='BUTTON')press(b,mem[k]===v)});
all('[data-keep]').forEach(i=>{const v=mem[i.dataset.keep];if(v!=null&&document.activeElement!==i)i.value=v});
all('.ct').forEach(c=>{c.hidden=!p.length;c.textContent=p.length});
all('[data-list]').forEach(u=>{u.replaceChildren(...p.map(k=>{const b=document.createElement('button'),l=document.createElement('li');b.type='button';b.dataset.drop=k;b.setAttribute('aria-label','Take off '+k);b.textContent=cap(k);l.append(b);return l}));u.hidden=!p.length});
all('[data-none]').forEach(e=>e.hidden=!!p.length);if(S.tell)S.tell(mem,$,{all,one,say,cap,press})};
addEventListener('click',e=>{let b;if(b=e.target.closest('[data-drop]')){const u=b.closest('ul');mem.picks=mem.picks.filter(x=>x!==b.dataset.drop);save();tell();one('button',u)?.focus({preventScroll:true})}else if(b=e.target.closest('[data-pick]')){const k=b.dataset.pick;mem.picks=mem.picks.includes(k)?mem.picks.filter(x=>x!==k):[...mem.picks,k];save();tell()}else if(b=e.target.closest('[data-set]')){const[k,v]=b.dataset.set.split(':');mem[k]=v;save();tell()}},true);
addEventListener('input',e=>{const k=e.target.dataset?.keep;if(k){mem[k]=e.target.value;save()}});
all('input[type=date]').forEach(i=>{const n=new Date();i.min=new Date(n-n.getTimezoneOffset()*6e4).toISOString().slice(0,10)});
all('form[data-to]').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();all('[data-keep]',f).forEach(i=>mem[i.dataset.keep]=i.value);save();open2(f.dataset.to)}));
const f=$('bk');if(f){const s=$('sent');f.addEventListener('kit:ok',e=>{const d=e.detail,when=d.date?new Date(d.date+'T12:00').toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'}):'';$('bub').textContent=S.msg({...d,when},mem,say);f.hidden=true;s.hidden=false;s.focus({preventScroll:true});s.scrollIntoView({block:'center',behavior:still?'auto':'smooth'})});
$('again').addEventListener('click',()=>{f.hidden=false;s.hidden=true;f.scrollIntoView({block:'start'})})}
// header and menu
const T=one('.top'),mb=$('mb'),nav=$('nav'),menu=v=>{root.classList.toggle('mo',v);mb.setAttribute('aria-expanded',v);mb.setAttribute('aria-label',v?'Close menu':'Menu')};
mb.addEventListener('click',()=>menu(mb.getAttribute('aria-expanded')!=='true'));addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});nav.addEventListener('click',e=>{if(e.target.closest('a'))menu(false)});matchMedia('(min-width:900px)').addEventListener('change',()=>menu(false));document.addEventListener('pointerdown',e=>{if(root.classList.contains('mo')&&!e.target.closest('.top'))menu(false)});
const here=x=>{all('#nav a,.nm,.wm,.top .btn').forEach(a=>a.getAttribute('href')===x?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));root.dataset.page=x.replace('.html','')};
const on=x=>S.show&&S.show(x,{$,one,all,still,mem,tell,save});
addEventListener('pageshow',e=>{if(e.persisted){load();tell()}});
// every page in one file: the copy for looking at before it goes online
const P=all('main[data-file]');let open2=h=>location.href=h;
if(S.start)S.start({$,one,all,still,mem,tell,save,say,cap,press});tell();
if(P.length>1){const show=(x,id)=>{const m=P.find(p=>p.dataset.file===x)||P[0];P.forEach(p=>p.hidden=p!==m);document.title=m.dataset.title;here(m.dataset.file);tell();scrollTo({top:0,behavior:'instant'});if(id&&$(id))$(id).scrollIntoView({block:'start',behavior:'instant'});on(m.dataset.file)};
const at=()=>{const[,x,id]=location.hash.match(/^#\/([\w-]+)(?:\/([\w-]+))?/)||[];if(location.hash.length>1&&!x)return;const go=()=>show((x||'index')+'.html',id);document.startViewTransition&&!still?document.startViewTransition(go):go()};open2=h=>{const m=h.match(/^([\w-]+)\.html(?:#([\w-]+))?$/);location.hash='#/'+m[1]+(m[2]?'/'+m[2]:'')};
document.addEventListener('click',e=>{const a=e.target.closest('a[href]'),m=a&&a.getAttribute('href').match(/^([\w-]+)\.html(?:#([\w-]+))?$/);if(!m)return;e.preventDefault();const h='#/'+m[1]+(m[2]?'/'+m[2]:'');menu(false);location.hash===h?at():location.hash=h});
addEventListener('hashchange',at);if(location.hash.length>2)at();else{here('index.html');on('index.html')}}else{here(P[0].dataset.file);on(P[0].dataset.file)}})();
