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

(()=>{const $=i=>document.getElementById(i),all=(s,r=document)=>[...r.querySelectorAll(s)],still=matchMedia('(prefers-reduced-motion:reduce)').matches,root=document.documentElement;window.__dt=1;
const say=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+(a.length>2?',':'')+' and '+a.at(-1);
const NAME={chili:'chili',cheese:'cheese',onion:'onion',slaw:'coleslaw',ketchup:'ketchup',mustard:'mustard',relish:'relish',mayo:'mayo',hot:'hot sauce',jalapeno:'jalapeños',banana:'banana peppers',jbbq:'Japanese BBQ',pimento:'pimento'};

// the guest count and the toppings stay with people from page to page
let mem={g:75,t:null};const load=()=>{try{const v=JSON.parse(sessionStorage.getItem('dogtown'));if(v)mem=v}catch(e){}},save=()=>{try{sessionStorage.setItem('dogtown',JSON.stringify(mem))}catch(e){}};load();
const tops=()=>mem.t||['mustard'],P=window.Parade?all('.crew .stage canvas,.trio').map(c=>{const t=c.classList.contains('trio'),d=!!c.closest('.dress'),p=new Parade(c,{guests:t||d?50:mem.g,speed:t?470:560,walkIn:true,floor:t?.24:0});p.fixed=t||d;return p}):[];
const tell=()=>{all('[data-g]').forEach(r=>{r.value=mem.g;r.style.setProperty('--p',(mem.g-25)/275*100+'%');r.setAttribute('aria-valuetext',mem.g+' people')});P.forEach(p=>{if(!p.fixed)p.guests=mem.g;p.toppings=p.cv.classList.contains('trio')?['mustard']:tops()});all('[data-t]').forEach(b=>b.setAttribute('aria-pressed',tops().includes(b.dataset.t)));
if($('got'))$('got').textContent=`That’s ${mem.g} people, ${tops().length?'with '+say(tops().map(k=>NAME[k])):'and nothing on the dogs'}. Fill in the rest and we’ll get back to you.`};
let shown=mem.g,roll=0;const nums=all('.num b'),count=()=>{const d=mem.g-shown;shown=Math.abs(d)<1||still?mem.g:shown+d*.2;nums.forEach(n=>n.textContent=Math.round(shown));roll=shown===mem.g?0:requestAnimationFrame(count)};nums.forEach(n=>n.textContent=mem.g);
all('[data-g]').forEach(r=>r.addEventListener('input',()=>{mem.g=+r.value;save();tell();if(!roll)roll=requestAnimationFrame(count)}));
all('[data-t]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.t,l=tops();mem.t=l.includes(k)?l.filter(x=>x!==k):[...l,k];save();tell()}));

// buttons roll their label over
all('a.btn,button.btn').forEach(b=>{const t=b.textContent;b.innerHTML='<span class="r"><span></span><span aria-hidden="true"></span></span>';all('.r span',b).forEach(s=>s.textContent=t)});

// headlines come up word by word, photos open, and both only once
if(root.classList.contains('mo')){
all('main h1,main h2,main blockquote p,.foot .say').forEach(h=>{const walk=n=>{for(const c of [...n.childNodes]){if(c.nodeType===3){const f=document.createDocumentFragment();c.data.split(/(\s+)/).forEach(w=>{if(!w)return;if(!w.trim()){f.append(' ');return}const s=document.createElement('span'),i=document.createElement('span');s.className='w';i.textContent=w;s.append(i);f.append(s)});c.replaceWith(f)}else if(c.nodeType===1)walk(c)}};walk(h);h.dataset.mo=1});
all('main .lead,.hero p,.hero .btn,.spot p,.spot .btn,.host p,.host .btn,.flag p,.flag .btn,.ctl,.list,.bs,.phead .btn,.hand p,.more,.next .btn,.board').forEach(e=>e.classList.add('up'));
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const t=e.target;io.unobserve(t);if(t.dataset.mo){let y=null,l=-1,n=0;all('.w',t).forEach(w=>{const o=w.offsetTop;if(y===null||Math.abs(o-y)>8){y=o;l++;n=0}w.firstChild.style.setProperty('--l',l);w.firstChild.style.setProperty('--n',n++)})}requestAnimationFrame(()=>t.classList.add('on'))}),{rootMargin:'0px 0px -7% 0px'});
all('[data-mo],.ph,.up').forEach(e=>io.observe(e));
const live=new Set(),drift=()=>{q=0;const H=innerHeight;live.forEach(p=>{const r=p.getBoundingClientRect();p.firstElementChild.style.setProperty('--y',Math.max(-1,Math.min(1,((r.top+r.height/2)-H/2)/((H+r.height)/2))).toFixed(3))})};let q=0;
const io2=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?live.add(e.target):live.delete(e.target));drift()},{rootMargin:'80px'});all('.ph').forEach(p=>io2.observe(p));addEventListener('scroll',()=>{if(!q)q=requestAnimationFrame(drift)},{passive:true});addEventListener('resize',drift)}

// the clip of the board being lettered
all('.clip').forEach(c=>{const v=c.querySelector('video'),b=c.querySelector('.pp');let off=still;const mark=()=>{b.classList.toggle('off',v.paused);b.setAttribute('aria-label',v.paused?'Play the clip':'Pause the clip')};b.hidden=false;mark();v.addEventListener('play',mark);v.addEventListener('pause',mark);b.addEventListener('click',()=>{off=!v.paused;v.paused?v.play():v.pause()});new IntersectionObserver(e=>{e.at(-1).isIntersecting?off||v.play().catch(()=>{}):v.pause()},{threshold:.35}).observe(c)});

// the request
document.addEventListener('click',e=>{const a=e.target.closest('[data-ev]');if(a)try{sessionStorage.setItem('dogtown-ev',a.dataset.ev)}catch(x){}});
const f=$('bk'),ev=()=>{if(!f)return;try{const v=sessionStorage.getItem('dogtown-ev');if(v){sessionStorage.removeItem('dogtown-ev');all('[name=event]',f).forEach(r=>r.checked=r.value===v)}}catch(x){}};if(f){ev();
const s=$('sent'),dt=$('dt'),n=new Date();dt.min=new Date(n-n.getTimezoneOffset()*6e4).toISOString().slice(0,10);let W=null;
f.addEventListener('kit:ok',e=>{const d=e.detail,day=new Date(d.date+'T12:00').toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'});
$('bub').textContent=`Hey Dogtown, this is ${d.name.trim()}. Can we get the cart for ${d.event} on ${day} in ${d.place.trim()}? It’s about ${mem.g} people.\n${tops().length?`Toppings we’d love: ${say(tops().map(k=>NAME[k]))}.\n`:''}My number is ${d.phone.trim()}.`;f.hidden=true;s.hidden=false;if(window.Parade){W=W||new Parade(s.querySelector('canvas'),{guests:mem.g,speed:560});W.enter=still?1:0;W.guests=mem.g;W.toppings=tops()}s.focus({preventScroll:true});s.scrollIntoView({block:'center',behavior:still?'auto':'smooth'})});
$('again').addEventListener('click',()=>{f.hidden=false;s.hidden=true;f.scrollIntoView({block:'start'})})}

// the badge tucks into the bar once you scroll
const bar=document.querySelector('.top'),tuck=()=>bar.classList.toggle('tuck',scrollY>30);addEventListener('scroll',tuck,{passive:true});tuck();
// the menu on phones
const mb=$('mb'),nav=$('nav'),menu=v=>{root.classList.toggle('open',v);mb.setAttribute('aria-expanded',v);mb.setAttribute('aria-label',v?'Close menu':'Menu')};
mb.addEventListener('click',()=>menu(mb.getAttribute('aria-expanded')!=='true'));addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});nav.addEventListener('click',e=>{if(e.target.closest('a'))menu(false)});matchMedia('(min-width:900px)').addEventListener('change',()=>menu(false));
const here=x=>all('#nav a,.top .name').forEach(a=>a.getAttribute('href')===x?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
addEventListener('pageshow',e=>{if(e.persisted){load();tell();count();ev();menu(false)}});tell();

// all pages in one file (the copy for looking at before it goes online)
const G=all('main[data-file]');if(G.length>1){const show=(x,id)=>{const m=G.find(p=>p.dataset.file===x)||G[0];G.forEach(p=>p.hidden=p!==m);document.title=m.dataset.title;here(m.dataset.file);tell();ev();scrollTo({top:0,behavior:'instant'});if(id&&$(id))$(id).scrollIntoView({behavior:'instant'})};
const at=()=>{const[,x,id]=location.hash.match(/^#\/([\w-]+)(?:\/([\w-]+))?/)||[];if(location.hash.length>1&&!x)return;const go=()=>show((x||'index')+'.html',id);document.startViewTransition&&!still?document.startViewTransition(go):go()};
document.addEventListener('click',e=>{const a=e.target.closest('a[href]'),m=a&&a.getAttribute('href').match(/^([\w-]+)\.html(?:#([\w-]+))?$/);if(!m)return;e.preventDefault();const h='#/'+m[1]+(m[2]?'/'+m[2]:'');menu(false);location.hash===h?at():location.hash=h});
addEventListener('hashchange',at);here('index.html');if(location.hash.length>2)at()}else here(G[0].dataset.file)})();
