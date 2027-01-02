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

/* The Southern Peel. Runs before core.js */
window.SITE={key:'peel',first:{kind:'a wedding',guests:'50 to 100',date:''},max:{pizza:4},
tell(mem,$,{all}){const P=['Margherita','Peachy pig','White with sausage','Sun-dried tomato pesto','Vodka sauce'],n=mem.picks.filter(x=>P.includes(x)).length;if($('pc'))$('pc').textContent=n>=4?'All 4 picked':n+' of 4 picked';const c=mem.picks.length;if(this.c!=null&&this.c!==c&&document.documentElement.classList.contains('mv'))document.querySelectorAll('.ct').forEach(x=>x.animate([{scale:1},{scale:1.5,offset:.35},{scale:1}],{duration:450,easing:'cubic-bezier(.3,0,.3,1)'}));this.c=c},
msg(d,mem,say){return `Hi, this is ${d.name.trim()}. We’re planning ${d.kind==='a party'?'an event':d.kind} on ${d.when}, at ${d.place.trim()}, with ${mem.guests} guests.\n${mem.picks.length?`We’d like ${say(mem.picks)}.\n`:''}Is that date open? My number is ${d.phone.trim()}.`},
start({$,all,one,still}){
const mv=document.documentElement.classList.contains('mv');
// headlines rise a line at a time, and lights come on, once each, when they are reached
if(mv){const see=(l,o,f)=>{const io=new IntersectionObserver(a=>a.forEach(e=>{if(e.isIntersecting||e.boundingClientRect.bottom<0){io.unobserve(e.target);f(e.target)}}),o);l.forEach(x=>io.observe(x))};
const H=all('main h1,main h2').filter(h=>!h.closest('#open,.sent'));H.forEach(h=>{const t=h.textContent.trim();h.setAttribute('aria-label',t);h.replaceChildren(...t.split(/\s+/).flatMap((x,i)=>{const a=document.createElement('span'),b=document.createElement('span');a.className='wo';a.setAttribute('aria-hidden','true');b.textContent=x;a.append(b);return i?[' ',a]:[a]}));h.classList.add('rs')});
see(H,{rootMargin:'0px 0px -7% 0px',threshold:.15},h=>{let y=null,l=-1;all('.wo',h).forEach(w=>{if(y===null||w.offsetTop>y+4){l++;y=w.offsetTop}w.style.setProperty('--l',l)});h.classList.add('in')});
see(all('[data-in]'),{threshold:.45},x=>x.classList.add('in'))}
// dishes
all('[data-t]').forEach(b=>{b.addEventListener('click',()=>{const g=$('pic'),now=one('.on',g),next=all('img',g).find(i=>i.dataset.d===b.dataset.t);if(now===next)return;all('[data-t]').forEach(x=>x.setAttribute('aria-pressed',x===b));all('img',g).forEach(i=>i.classList.remove('on','was'));next.classList.add('on');$('tt').textContent=this.dish[b.dataset.t];if(mv){g.classList.add('go');now.classList.add('was');next.addEventListener('animationend',()=>now.classList.remove('was'),{once:true});$('tt').animate([{opacity:0,translate:'0 12px'},{opacity:1,translate:'0 0'}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'})}})});
// the side of the truck goes up once, when somebody arrives
const W=$('wd'),K=$('tk');if(!W||still||!K.animate||$('open').closest('[hidden]')||/^#\//.test(location.hash)&&!/^#\/index/.test(location.hash)||document.referrer.startsWith(location.origin+'/')&&location.protocol!=='file:')return;
const done=()=>{W.hidden=true};W.hidden=false;const safe=setTimeout(done,4000),pics=all('img',W).concat($('cr'));
Promise.race([Promise.all(pics.map(i=>i.complete?i.decode?.().catch(()=>{}):new Promise(r=>{i.onload=i.onerror=r}))),new Promise(r=>setTimeout(r,1500))]).then(()=>{if(W.hidden)return;if(pics.some(i=>!i.naturalWidth))return done();
const w=W.clientWidth,h=W.clientHeight,R=4096/2736,k=w<900?2.4:1.5,bw=Math.max(w,w<900?w:h*R),bh=bw/R,x0=(w-bw)/2,y0=w<900?(h-bh)*.52:(h-bh)*.6,q=$('cr'),r=q.getBoundingClientRect(),[ct,ch]=w<900?[0,2730]:[330,1706],g=Math.max(r.width/4096,r.height/ch),c={width:4096*g,height:1216*g,left:r.left+r.width/2-2048*g,top:r.top+r.height/2+(470-ct-ch/2)*g},o=W.getBoundingClientRect(),H={l:.07227,t:.3845,w:.5132,h:.2281};
K.style.width=bw*k+'px';K.style.height=bh*k+'px';const s=Math.max(c.width/(bw*H.w),c.height/(bh*H.h)),tx=c.left-o.left+c.width/2-(H.l+H.w/2)*bw*s,ty=c.top-o.top+c.height/2-(H.t+H.h/2)*bh*s,a=`translate(${x0}px,${y0}px) scale(${1/k})`,z=`translate(${tx}px,${ty}px) scale(${s/k})`;
K.style.transform=a;$('pn').animate([{transform:'rotateX(0)'},{transform:'rotateX(112deg)'}],{duration:800,delay:350,easing:'cubic-bezier(.5,0,.3,1)',fill:'both'});
K.animate([{transform:a},{transform:z}],{duration:1000,delay:750,easing:'cubic-bezier(.6,0,.2,1)',fill:'both'});
W.animate([{opacity:1},{opacity:0}],{duration:220,delay:1600,fill:'both'}).finished.then(()=>{clearTimeout(safe);done()},done)})},
dish:{'Margherita':'Local basil, fresh mozzarella, chopped garlic and our own red sauce.','Vodka sauce':'Pesto cream on top, then shaved parmesan.','Crostini':'Whipped goat cheese, white peach, hot honey and crispy prosciutto.','Caesar':'Romaine, shaved parmesan and buttered croutons.'},
show(x,{$,still}){const o=$('odo');if(o&&x==='truck.html'&&!still){o.classList.remove('roll');void o.offsetWidth;o.classList.add('roll')}}};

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
