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

(()=>{const $=i=>document.getElementById(i),all=(s,r=document)=>[...r.querySelectorAll(s)],still=matchMedia('(prefers-reduced-motion:reduce)').matches,press=(b,v)=>b.setAttribute('aria-pressed',v),root=document.documentElement;root.classList.add('js');
const say=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+(a.length>2?',':'')+' and '+a.at(-1),cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
// what people pick goes with them from page to page
let mem={picks:[],n:80,kind:''};const load=()=>{try{Object.assign(mem,JSON.parse(sessionStorage.getItem('ctms')||'{}'))}catch(e){}},save=()=>{try{sessionStorage.setItem('ctms',JSON.stringify(mem))}catch(e){}};load();
const LIST=p=>p.map(k=>`<li><button type="button" data-drop="${k}" aria-label="Take off ${k}">${cap(k)}</button></li>`).join('');
const tell=()=>{const p=mem.picks;all('[data-pick]').forEach(b=>press(b,p.includes(b.dataset.pick)));all('.ct').forEach(c=>{c.hidden=!p.length;c.textContent=p.length});
if($('sl')){$('sl').innerHTML=LIST(p);$('sl').hidden=!p.length;$('sh').textContent=p.length?'On your table':'Nothing picked yet.'}if($('bl')){$('bl').innerHTML=LIST(p);$('bl').hidden=!p.length;$('bn').hidden=!!p.length}};
const flip=k=>{mem.picks=mem.picks.includes(k)?mem.picks.filter(x=>x!==k):[...mem.picks,k];save();tell()};
addEventListener('click',e=>{const d=e.target.closest('[data-drop]');if(d){const ul=d.closest('ul');flip(d.dataset.drop);(ul.querySelector('button')||ul.parentElement.querySelector('a,button'))?.focus({preventScroll:true});return}
const b=e.target.closest('[data-pick]')||e.target.closest('.it')?.querySelector('[data-pick]');if(b)return flip(b.dataset.pick);const k=e.target.closest('a[data-kind]');if(k){mem.kind=k.dataset.kind;save();if($('kd'))$('kd').value=mem.kind}});
// how many people: stitched numbers
const counts=all('.count').map(s=>({s,r:s.querySelector('input'),d:s.querySelector('.dg'),old:''}));
const num=o=>{const t=String(mem.n),r=o.r;r.value=mem.n;r.style.setProperty('--f',(mem.n-r.min)/(r.max-r.min));r.setAttribute('aria-valuetext',t+' guests');o.d.setAttribute('aria-label',t+' guests');if(t===o.old)return;const was=o.old.padStart(3),now=t.padStart(3);o.old=t;const L=[...o.d.children];[...now].forEach((c,i)=>{const e=L[i];e.hidden=c===' ';if(c===was[i]||c===' ')return;e.style.backgroundPositionX=c*100/9+'%';e.classList.remove('nw');void e.offsetWidth;e.classList.add('nw')})};
counts.forEach(o=>{o.d.innerHTML='<i></i><i></i><i></i>';o.r.addEventListener('input',()=>{mem.n=+o.r.value;save();counts.forEach(num)})});
// patches get their stitched edge as they come up the screen
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -10% 0px',threshold:.15});all('.rv').forEach(e=>still?e.classList.add('in'):io.observe(e));
// roast, boil or fry
const ways=document.querySelector('.ways');if(ways){const T={oyster:['See the roast','roast'],crab:['See the boil','boil'],fish:['See the fish fry','fry']},c=ways.querySelector('.sew');all('[data-way]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.way;if(b.getAttribute('aria-pressed')==='true')return;all('[data-way]').forEach(x=>press(x,x===b));all('[data-w]').forEach(p=>p.hidden=p.dataset.w!==k);$('wgo').textContent=T[k][0];$('wgo').href='oyster-roasts.html#'+T[k][1];Sew.swap(c,k)}))}
// the running stitch: from the shrimp, round the patches, to the button
const walk=document.querySelector('.walk');if(walk){const P=all('.run path',walk),sh=walk.querySelector('.shrimp'),fd=walk.querySelector('.food'),mo=walk.querySelector('.more .btn');let len=0;
const move=()=>{if(!len)return;const f=walk.getBoundingClientRect(),y0=sh.offsetTop+sh.offsetHeight*.83,k=still?1:Math.max(0,Math.min(1,(innerHeight*.8-f.top-y0)/(f.height-y0)));P[0].style.strokeDashoffset=len*(1-k)};
const lay=()=>{const f=walk.getBoundingClientRect();if(!f.width)return;const at=e=>{const r=e.getBoundingClientRect();return[r.left-f.left+r.width/2,r.top-f.top+r.height/2,r.width/2]},q=sh.getBoundingClientRect(),w=f.width,top=fd.getBoundingClientRect().top-f.top,m=w<900;let x=q.left-f.left+q.width*.775,y=q.top-f.top+q.height*.83,d;const to=(a,c,k=.5)=>{d+=` C ${x} ${y+(c-y)*k} ${a} ${c-(c-y)*k} ${a} ${c}`;x=a;y=c};
if(m){d=`M ${x} ${y} C ${x+50} ${y+6} ${w-14} ${y+20} ${w-14} ${y+110}`;x=w-14;y+=110;to(w*.9,top+40);all('.pa',walk).forEach((e,i)=>{const[cx,cy,r]=at(e);to(i%2?cx-r-11:cx+r+13,cy,.55)});const[bx,by]=at(mo);to(bx,by-27,.5)}else{d=`M ${x} ${y} C ${x+120} ${y+20} ${w*.965} ${y+40} ${w*.965} ${y+230}`;x=w*.965;y+=230;const[bx,by,br]=at(mo);to(w*.965,by-120);d+=` C ${w*.965} ${by} ${w*.9} ${by} ${bx+br+4} ${by}`}
P.forEach(p=>p.setAttribute('d',d));len=P[0].getTotalLength();P[0].style.strokeDasharray=len+' '+len;move()};lay();new ResizeObserver(lay).observe(walk);addEventListener('load',lay);addEventListener('scroll',move,{passive:true})}
// a loose thread off the name on the shirt. It underlines the headline
const shirt=document.querySelector('.shirt');if(shirt){const pt=shirt.querySelector('.pull path'),im=shirt.querySelector('img'),h2=shirt.querySelector('h2'),s=document.createElement('span');s.textContent=h2.textContent;h2.replaceChildren(s);let L=0,seen=still;const lay=()=>{const f=shirt.getBoundingClientRect(),r=im.getBoundingClientRect();if(!r.width)return;const k=Math.max(r.width/960,r.height/800),x=r.left-f.left+(r.width-960*k)*.14+208*k,y=r.top-f.top+351*k,q=[...s.getClientRects()].at(-1),a=q.left-f.left,b=q.right-f.left,c=q.bottom-f.top+2,m=f.width<900;
pt.setAttribute('d',m?`M ${x} ${y} C ${x+26} ${y+10} ${x+20} ${y+70} ${x-20} ${y+110} S ${a-34} ${c-60} ${a+4} ${c} Q ${(a+b)/2} ${c+9} ${b} ${c-2}`:(()=>{const R=r.right-f.left,B=r.bottom-f.top,g=(R+a)/2;return`M ${x} ${y} C ${x+46} ${y+30} ${x-34} ${B-150} ${x+40} ${B-20} S ${x+210} ${B+34} ${R-120} ${B+30} S ${g-4} ${B-70} ${g} ${c+70} S ${a-22} ${c+8} ${a} ${c+6} Q ${(a+b)/2} ${c+1} ${b} ${c+7}`})());L=pt.getTotalLength();pt.style.strokeDasharray=L;pt.style.strokeDashoffset=seen?0:L};lay();new ResizeObserver(lay).observe(shirt);im.addEventListener('load',lay);document.fonts?.ready.then(lay);
if(!still)new IntersectionObserver((e,o)=>{if(!e.at(-1).isIntersecting)return;o.disconnect();seen=true;pt.style.transition='stroke-dashoffset 1.3s cubic-bezier(.5,.1,.2,1)';pt.style.strokeDashoffset=0}).observe(h2)}
// the map: a thread from Charleston to the place you tap
const map=document.querySelector('.map');if(map){const pins=all('.pin',map),xy=b=>[parseFloat(b.style.left)*14,parseFloat(b.style.top)*12.3],home=xy(pins[0]),rp=$('rp'),rm=$('rm');const go=b=>{pins.forEach(x=>press(x,x===b));all('[data-p]').forEach(p=>p.hidden=p.dataset.p!==b.dataset.place);const[x,y]=xy(b),[a,c]=home;if(b===pins[0]){rp.removeAttribute('d');rm.removeAttribute('d');return}
const dx=x-a,dy=y-c,s=b.dataset.place==='vance'?-.22:.22,d=`M ${a} ${c} Q ${a+dx/2-dy*s} ${c+dy/2+dx*s} ${x} ${y}`;[rp,rm].forEach(p=>p.setAttribute('d',d));const l=rm.getTotalLength();rm.style.transition='none';rm.style.strokeDasharray=l+' '+l;rm.style.strokeDashoffset=still?0:l;if(!still){rm.getBoundingClientRect();rm.style.transition='stroke-dashoffset .8s cubic-bezier(.4,.1,.2,1)';rm.style.strokeDashoffset=0}};pins.forEach(b=>b.addEventListener('click',()=>go(b)))}
// the request
const f=$('bk');if(f){const s=$('sent'),dt=$('dt'),n=new Date();dt.min=new Date(n-n.getTimezoneOffset()*6e4).toISOString().slice(0,10);$('kd').addEventListener('change',()=>{mem.kind=$('kd').value;save()});
f.addEventListener('kit:ok',e=>{const d=e.detail,day=new Date(d.date+'T12:00').toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'}),p=mem.picks.map(k=>k==='Lowcountry boil'?'the '+k:k);
$('bub').textContent=`Hi, this is ${d.name.trim()}. We’re planning ${d.kind} for about ${mem.n} people on ${day} in ${d.place.trim()}.\n${p.length?`We’d love ${say(p)}.`:'What would you cook for that?'}\nMy number is ${d.phone.trim()}.`;f.hidden=true;s.hidden=false;s.focus({preventScroll:true});s.scrollIntoView({block:'center',behavior:still?'auto':'smooth'})});
$('again').addEventListener('click',()=>{f.hidden=false;s.hidden=true;f.scrollIntoView({block:'start'})})}
const ready=()=>{tell();counts.forEach(num);if($('kd')&&mem.kind)$('kd').value=mem.kind};
// the menu on phones
const mb=$('mb'),nav=$('nav'),menu=v=>{root.classList.toggle('open',v);mb.setAttribute('aria-expanded',v);mb.setAttribute('aria-label',v?'Close menu':'Menu')};
mb.addEventListener('click',()=>menu(mb.getAttribute('aria-expanded')!=='true'));addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});nav.addEventListener('click',e=>{if(e.target.closest('a'))menu(false)});matchMedia('(min-width:900px)').addEventListener('change',()=>menu(false));
all('a[href="#food"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();$('food').scrollIntoView({behavior:still?'auto':'smooth',block:'start'})}));
const here=x=>{all('#nav a,.nm').forEach(a=>a.getAttribute('href')===x?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));root.classList.toggle('navy',x==='oyster-roasts.html')};
addEventListener('pageshow',e=>{if(e.persisted){load();ready()}});ready();
// all pages in one file (the copy for looking at before it goes online)
const P=all('main[data-file]');if(P.length>1){const show=(x,id)=>{const m=P.find(p=>p.dataset.file===x)||P[0];P.forEach(p=>p.hidden=p!==m);document.title=m.dataset.title;here(m.dataset.file);ready();scrollTo({top:0,behavior:'instant'});if(id&&$(id))$(id).scrollIntoView({block:'start',behavior:'instant'})};
const at=()=>{const[,x,id]=location.hash.match(/^#\/([\w-]+)(?:\/([\w-]+))?/)||[];if(location.hash.length>1&&!x)return;const go=()=>show((x||'index')+'.html',id);document.startViewTransition&&!still?document.startViewTransition(go):go()};
document.addEventListener('click',e=>{const a=e.target.closest('a[href]'),m=a&&a.getAttribute('href').match(/^([\w-]+)\.html(?:#([\w-]+))?$/);if(!m)return;e.preventDefault();const h='#/'+m[1]+(m[2]?'/'+m[2]:'');menu(false);location.hash===h?at():location.hash=h});
addEventListener('hashchange',at);here('index.html');if(location.hash.length>2)at()}else here(P[0].dataset.file)})();
