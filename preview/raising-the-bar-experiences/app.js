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

(()=>{const $=i=>document.getElementById(i),still=matchMedia('(prefers-reduced-motion:reduce)').matches,all=(s,r=document)=>[...r.querySelectorAll(s)],on=b=>b.getAttribute('aria-pressed')==='true',press=(b,v)=>b.setAttribute('aria-pressed',v);
const say=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+(a.length>2?',':'')+' and '+a.at(-1),cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
// what people pick stays with them from page to page
const NAME={'k:oreos':'Oreos','k:sprinkles':'sprinkles','k:marshmallows':'marshmallows','k:cinnamon':'Cinnamon Toast Crunch','k:chips':'chocolate chips','k:pebbles':'Fruity Pebbles','s:vanilla':'vanilla sauce','s:chocolate':'chocolate sauce','s:strawberry':'strawberry sauce','s:maple':'maple syrup','s:caramel':'caramel','k:cream':'whipped cream','f:su':'powdered sugar','f:ci':'cinnamon sugar'};
const FL={blueraspberry:['blue raspberry','#1fa4dc'],pineapple:['pineapple','#ffdf3d'],strawberry:['strawberry','#f2495c'],coconut:['coconut','#fbf6e8'],watermelon:['watermelon','#ff5d6c'],greenapple:['green apple','#8fd14a'],sourcandy:['sour candy','#b9e021'],cottoncandy:['cotton candy','#ff9fd0'],mango:['mango','#ffab1f'],redvelvet:['red velvet','#a91f35'],peach:['peach','#ffb27a'],kiwi:['kiwi','#9ec73d']};
const same=(a,b)=>a.length===b.length&&a.every(x=>b.includes(x)),lemon=l=>{const m=all('[data-m]').find(b=>same(b.dataset.m.split(' '),l));return m?m.querySelector('b').textContent:HM[l.slice().sort().join()]||''},HM={'coconut,mango,pineapple':'Tropical Island','blueraspberry,coconut,pineapple':'Blue Hawaiian','coconut,mango,strawberry':'Caribbean Sunset','kiwi,strawberry,watermelon':'Kiwiberry','blueraspberry,cottoncandy,sourcandy':'Electric Candy'};
const drinkText=()=>{const l=mem.lem||[],n=lemon(l),t=say(l.map(x=>FL[x][0]));return n?`${n} (${t})`:t};
let mem={bars:null,on:null,lem:null};const load=()=>{try{const v=JSON.parse(sessionStorage.getItem('rtb'));if(v)mem=v}catch(e){}},save=()=>{try{sessionStorage.setItem('rtb',JSON.stringify(mem))}catch(e){}};load();
const bars=()=>mem.bars||[],tell=()=>{const n=bars().length;$('go').textContent=n>1?`Book ${n} bars`:'Book a bar';all('[data-b]').forEach(b=>press(b,b.closest('.bk6')&&!mem.bars?b.dataset.b==='waffle bar':bars().includes(b.dataset.b)));
if($('lw')){const w=(mem.bars||['waffle bar']).includes('waffle bar');$('onw').hidden=!w;$('lw').textContent=mem.on&&mem.on.length?cap(mem.on.map(i=>NAME[i]).join(', ')):'Your guests can pick on the day.';$('lwa').textContent=mem.on&&mem.on.length?'Change':'Pick toppings';const l=mem.lem&&mem.lem.length;$('onl').hidden=!bars().includes('lemonade bar');$('ll').textContent=l?cap(drinkText()):'Your guests can pick on the day.';$('lla').textContent=l?'Change':'Pick flavors'}};
all('[data-b]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.b,l=mem.bars||(b.closest('.bk6')?['waffle bar']:[]);mem.bars=l.includes(k)?l.filter(x=>x!==k):[...l,k];save();tell()}));

// one waffle on the page. It wakes up just before it scrolls into view
const Stage=(waf,seen)=>{const c=waf.querySelector('.wc'),t=waf.querySelector('.wt'),old=waf.querySelector('.old');let W=null,job=0,sTick=0,seq=0,list=[];const sugar={su:0,ci:0},goal={su:0,ci:0};
const of=k=>list.filter(i=>i[0]===k).map(i=>i.slice(2));
const size=()=>{const r=waf.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1),w=Math.round(r.width*d),h=Math.round(r.height*d);if(w&&h&&(c.width!==w||c.height!==h))W.size(w,h)};
const end=()=>{if(job){cancelAnimationFrame(job.id);while(job.i<W.PN)W.drip(job.k,job.i++);W.settle(job.k);job=0;W.send();W.draw()}};
const pour=k=>{end();if(still){W.run(k);W.send();W.draw();return}const me=job={k,i:0};let t0;const f=n0=>{if(job!==me)return;t0??=n0;const n=Math.min(W.PN,Math.round((n0-t0)/1150*W.PN));while(me.i<n)W.drip(k,me.i++);if(n>=W.PN){me.s=(me.s||0)+1;for(let j=0;j<4;j++)W.step(.6);if(me.s>14)job=0}W.send();W.draw();if(job)me.id=requestAnimationFrame(f)};me.id=requestAnimationFrame(f)};
const redo=()=>{if(job){cancelAnimationFrame(job.id);job=0}W.clear();of('s').forEach(k=>W.run(k));W.send();W.draw()};
const dust=()=>{if(still){Object.assign(sugar,goal);W.set(sugar.su,sugar.ci);W.draw();return}if(sTick)return;const f=()=>{let more=0;for(const k in goal){const g=goal[k]-sugar[k];sugar[k]=Math.abs(g)<.02?goal[k]:sugar[k]+g*.13;more|=sugar[k]!==goal[k]}W.set(sugar.su,sugar.ci);if(!job)W.draw();sTick=more?requestAnimationFrame(f):0};sTick=requestAnimationFrame(f)};
const ghost=()=>{if(still)return;old.width=c.width;old.height=c.height;const x=old.getContext('2d');x.drawImage(c,0,0);x.drawImage(t,0,0);old.style.transition='none';old.style.opacity=1;old.getBoundingClientRect();old.style.transition='opacity .45s';old.style.opacity=0};
const api={get list(){return list},
put(i,v){v?list.push(i):list.splice(list.indexOf(i),1);if(!W)return;const k=i.slice(2);if(i[0]==='k')W.tops(of('k'),v?k:null,still);else if(i[0]==='s')v?pour(k):(ghost(),redo());else{goal[k]=v?.62:0;dust()}},
fill(a){list=a.slice();if(!W)return;goal.su=sugar.su=list.includes('f:su')?.62:0;goal.ci=sugar.ci=list.includes('f:ci')?.62:0;W.set(sugar.su,sugar.ci);redo();W.tops(of('k'),null)},
dress(a){const me=++seq;if(!W){list=a.slice();return}ghost();api.fill([]);const q=a.slice(),next=()=>{if(me!==seq||!q.length)return;const i=q.shift();api.put(i,true);setTimeout(next,still?0:i[0]==='s'?1050:480)};still?next():setTimeout(next,260)}};
const wake=()=>{W=window.WebGLRenderingContext&&window.Waffle?Waffle(c,t):null;if(!W)return;W.send();size();W.draw();const l=list;list=[];if(l.length)api.fill(l);waf.classList.add('live');new ResizeObserver(size).observe(waf);c.addEventListener('webglcontextlost',()=>{W=null;waf.classList.remove('live')})};
new IntersectionObserver((e,o)=>{if(!e.some(x=>x.isIntersecting))return;o.disconnect();wake()},{rootMargin:'500px'}).observe(waf);
new IntersectionObserver((e,o)=>{if(!e.some(x=>x.isIntersecting))return;o.disconnect();setTimeout(()=>seen(api),350)},{threshold:.6}).observe(waf);
return api};

// the lemonade behind the opening: each waffle brings its own two flavors
const lc=document.querySelector('.lem'),pourIn=(()=>{const D=lc&&window.WebGLRenderingContext&&window.Drink?Drink(lc):null;if(!D)return()=>{};let want=[],vis=0,raf=0,T=0,last=0;
const paint=()=>D.draw(still?24:T+20),loop=t=>{raf=0;if(!vis)return;const dt=Math.min(50,t-(last||t));last=t;T+=dt/1000;for(let i=0;i<2;i++){const c=want[i];if(c&&D.col[i]!==c&&D.m[i]<=.02)D.col[i]=c;const g=c&&D.col[i]===c?1:0;if(D.m[i]!==g)D.m[i]=g?Math.min(1,D.m[i]+dt/2000):Math.max(0,D.m[i]-dt/520)}paint();raf=requestAnimationFrame(loop)};
const fit=()=>{const r=lc.getBoundingClientRect(),k=Math.min(1,(innerWidth<900?600:700)/Math.max(r.width,r.height*.8));if(r.width){D.size(Math.round(r.width*k),Math.round(r.height*k));paint();lc.classList.add('on')}};
fit();new ResizeObserver(fit).observe(lc);if(!still)new IntersectionObserver(e=>{vis=e.at(-1).isIntersecting;last=0;if(vis&&!raf)raf=requestAnimationFrame(loop)}).observe(lc);lc.addEventListener('webglcontextlost',()=>{vis=0;lc.classList.remove('on')});
return l=>{want=l.map(k=>FL[k][1]);if(still){want.forEach((c,i)=>{D.col[i]=c;D.m[i]=1});paint()}}})();
// home: waffles that already have names
const nm=all('.named .nm button');if(nm.length){let me=0;const st=Stage(document.querySelector('.named .waf'),()=>me||pick(nm[0])),pick=b=>{me=1;nm.forEach(x=>press(x,x===b));pourIn(b.dataset.c.split(' '));st.dress(b.dataset.d.split(' '))};nm.forEach(b=>b.addEventListener('click',()=>on(b)||pick(b)))}
// the waffle page: dress your own
const bowls=all('.set button');if(bowls.length){const mark=()=>bowls.forEach(b=>press(b,st.list.includes(b.dataset.i)));let me=0;
const st=Stage(document.querySelector('.dress .waf'),s=>{if(me||mem.on)return;s.put('s:chocolate',true);mark();setTimeout(()=>{if(me)return;s.put('k:sprinkles',true);mark()},still?0:1000)});
if(mem.on){st.fill(mem.on);mark()}
bowls.forEach(b=>b.addEventListener('click',()=>{me=1;st.put(b.dataset.i,!on(b));press(b,!on(b));mem.on=st.list.slice();save();tell()}))}

// the lemonade page: up to three flavors sink into the glass behind the sticker
const fl=all('.fl button');if(fl.length){const cv=$('dk'),mixes=all('[data-m]'),D=window.WebGLRenderingContext&&window.Drink?Drink(cv):null,ho=cv.parentElement;let pick=[null,null,null],vis=0,raf=0,T=0,last=0;
const paint=()=>D&&D.draw(still?24:T+20),loop=t=>{raf=0;if(!vis)return;const dt=Math.min(50,t-(last||t));last=t;T+=dt/1000;for(let i=0;i<3;i++){const c=pick[i]&&FL[pick[i]][1];if(c&&D.col[i]!==c&&D.m[i]<=.02)D.col[i]=c;const g=c&&D.col[i]===c?1:0;if(D.m[i]!==g)D.m[i]=g?Math.min(1,D.m[i]+dt/2600):Math.max(0,D.m[i]-dt/650)}paint();raf=requestAnimationFrame(loop)};
const now=()=>{if(!D)return;pick.forEach((p,i)=>{D.m[i]=p?1:0;if(p)D.col[i]=FL[p][1]});paint()};
const fit=()=>{const r=cv.getBoundingClientRect(),k=Math.min(1,700/Math.max(r.width,r.height*.8));if(r.width&&D){D.size(Math.round(r.width*k),Math.round(r.height*k));paint()}};
const list=()=>pick.filter(Boolean),show=()=>{const l=list(),n=lemon(l);fl.forEach(b=>{press(b,l.includes(b.dataset.l));b.setAttribute('aria-disabled',l.length===3&&!l.includes(b.dataset.l))});all('#slots li').forEach((x,i)=>x.textContent=l[i]?cap(FL[l[i]][0]):'');mixes.forEach(b=>press(b,l.length===3&&same(b.dataset.m.split(' '),l)))};
const keep=()=>{mem.lem=list();save();tell();show();if(still)now()};
fl.forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.l,i=pick.indexOf(k);if(i>=0)pick[i]=null;else{const f=pick.indexOf(null);if(f<0){b.parentElement.classList.remove('full');void b.offsetWidth;b.parentElement.classList.add('full');return}pick[f]=k}keep()}));
mixes.forEach(b=>b.addEventListener('click',()=>{const w=on(b)?[]:b.dataset.m.split(' ');pick=[0,1,2].map(i=>w[i]||null);keep()}));
(mem.lem||[]).forEach((k,i)=>pick[i]=k);show();now();if(D){ho.classList.add('live');new ResizeObserver(fit).observe(cv);if(!still)new IntersectionObserver(e=>{vis=e.at(-1).isIntersecting;last=0;if(vis&&!raf)raf=requestAnimationFrame(loop)}).observe(cv);cv.addEventListener('webglcontextlost',()=>{vis=0;ho.classList.remove('live')})}}

// the request
const f=$('bk');if(f){const NS='http://www.w3.org/2000/svg';all('.pick label').forEach(l=>{const v=document.createElementNS(NS,'svg');v.setAttribute('viewBox','0 0 24 22');v.setAttribute('aria-hidden','true');v.innerHTML='<path d="M12 20.4C5.6 15.6 1.6 11.8 1.6 7.2 1.6 4 4 1.7 7 1.7c2 0 3.9 1.1 5 3 1.1-1.9 3-3 5-3 3 0 5.4 2.3 5.4 5.5 0 4.6-4 8.4-10.4 13.2z"/>';l.insertBefore(v,l.lastElementChild)});
const s=$('sent'),dt=$('dt'),pp=$('pp'),n=new Date();dt.addEventListener('input',()=>dt.classList.toggle('has',!!dt.value));dt.min=new Date(n-n.getTimezoneOffset()*6e4).toISOString().slice(0,10);pp.addEventListener('input',()=>pp.value=pp.value.replace(/\D/g,''));
f.addEventListener('kit:ok',e=>{const d=e.detail,b=mem.bars||['waffle bar'],w=(mem.on||[]).map(i=>NAME[i]),day=new Date(d.date+'T12:00').toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'});
$('bub').textContent=`Hi, this is ${d.name.trim()}. We’re planning ${d.event} for ${d.people} people on ${day} in ${d.place.trim()}.\n${b.length?`We’d love the ${say(b)}.`:'We’re not sure which bars yet.'}${b.includes('waffle bar')&&w.length?` On the waffles: ${say(w)}.`:''}${b.includes('lemonade bar')&&(mem.lem||[]).length?` In the lemonade: ${drinkText()}.`:''}\nMy number is ${d.phone.trim()}.`;f.hidden=true;s.hidden=false;s.focus({preventScroll:true});s.scrollIntoView({block:'center',behavior:still?'auto':'smooth'})});
$('again').addEventListener('click',()=>{f.hidden=false;s.hidden=true;f.scrollIntoView({block:'start'})})}

// the menu on phones
const mb=$('mb'),nav=$('nav'),menu=v=>{document.documentElement.classList.toggle('open',v);mb.setAttribute('aria-expanded',v);mb.setAttribute('aria-label',v?'Close menu':'Menu')};
mb.addEventListener('click',()=>menu(mb.getAttribute('aria-expanded')!=='true'));addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});nav.addEventListener('click',e=>{if(e.target.closest('a'))menu(false)});matchMedia('(min-width:900px)').addEventListener('change',()=>menu(false));
const here=x=>all('#nav a,.foot .name,.top .name').forEach(a=>a.getAttribute('href')===x?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
addEventListener('pageshow',e=>{if(e.persisted){load();tell()}});tell();

// all pages in one file (the copy for looking at before it goes online)
const P=all('main[data-file]');if(P.length>1){const show=(x,id)=>{const m=P.find(p=>p.dataset.file===x)||P[0];P.forEach(p=>p.hidden=p!==m);document.title=m.dataset.title;here(m.dataset.file);tell();scrollTo({top:0,behavior:'instant'});if(id&&$(id))$(id).scrollIntoView({block:'center',behavior:'instant'})};
const at=()=>{const[,x,id]=location.hash.match(/^#\/([\w-]+)(?:\/([\w-]+))?/)||[];if(location.hash.length>1&&!x)return;const go=()=>show((x||'index')+'.html',id);document.startViewTransition&&!still?document.startViewTransition(go):go()};
document.addEventListener('click',e=>{const a=e.target.closest('a[href]'),m=a&&a.getAttribute('href').match(/^([\w-]+)\.html(?:#([\w-]+))?$/);if(!m)return;e.preventDefault();const h='#/'+m[1]+(m[2]?'/'+m[2]:'');menu(false);location.hash===h?at():location.hash=h});
addEventListener('hashchange',at);here('index.html');if(location.hash.length>2)at()}else here(P[0].dataset.file)})();
