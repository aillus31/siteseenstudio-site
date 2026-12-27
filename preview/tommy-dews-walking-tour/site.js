(()=>{const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
if(/[?&]confirm/.test(location.search))document.documentElement.classList.add('cf');
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* reveal + header */
const io=new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{rootMargin:'0px 0px -8% 0px'});$$('.rv').forEach(e=>io.observe(e));
const hd=$('#hd'),hero=$('.hero'),wk=$('#walk'),pin=$('.pin'),trk=$('#trk'),legs=$$('.leg'),bs=$$('.blk i'),bn=$('#bn');let tk=0,D0=0,vx=0;
/* the walk: scrolling down carries you sideways along the street, and the ten blocks fill as you go */
const size=()=>{D0=Math.max(0,trk.offsetWidth-document.documentElement.clientWidth);wk.style.height=pin.offsetHeight+D0+'px';q()};
function fr(){tk=0;hd.classList.toggle('sc',scrollY>10);hd.classList.toggle('on',hero.getBoundingClientRect().bottom<70);if(RM)return;
 const x=vx=Math.min(D0,Math.max(0,-wk.getBoundingClientRect().top)),w=document.documentElement.clientWidth;trk.style.transform=`translate3d(${-x}px,0,0)`;
 let s=0;legs.forEach((l,i)=>{if(i<3&&l.offsetLeft<x+w*.4)s=i;const n=l.firstElementChild;if(i<3)n.style.transform=`translate3d(${Math.max(0,Math.min(x-l.offsetLeft+legs[0].offsetLeft,l.offsetWidth-n.offsetWidth))}px,0,0)`});
 wk.dataset.s=s;const n=Math.max(1,Math.ceil(x/(D0||1)*10-.05));bs.forEach((b,i)=>b.classList.toggle('in',i<n));bn.textContent=n>9?'10 blocks':`Block ${n} of 10`}
const q=()=>{if(!tk)tk=requestAnimationFrame(fr)};addEventListener('scroll',q,{passive:true});
if(RM)bs.forEach(b=>b.classList.add('in'));else{wk.classList.add('go');new ResizeObserver(size).observe(pin);new ResizeObserver(size).observe(trk);
 trk.addEventListener('focusin',e=>{const r=e.target.getBoundingClientRect();if(r.left<0||r.right>innerWidth)scrollBy({top:r.left-innerWidth*.3,behavior:'instant'})})}
addEventListener('resize',q);fr();
/* street stories: the clip is unpacked only when tapped */
let cur=null;const blob=d=>{if(d.slice(0,5)!=='data:')return d;const s=atob(d.slice(d.indexOf(',')+1)),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return URL.createObjectURL(new Blob([a],{type:'video/mp4'}))};
const stop=b=>{b.v&&b.v.pause();b.classList.remove('play');b.setAttribute('aria-label',b.getAttribute('aria-label').replace('Pause','Play'))};
$$('.vid').forEach(b=>b.addEventListener('click',()=>{
 if(b.classList.contains('play')){stop(b);return}
 if(cur&&cur!==b)stop(cur);cur=b;
 if(!b.v){const v=b.v=document.createElement('video');v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';v.src=blob(b.dataset.src);b.removeAttribute('data-src');b.querySelector('img').after(v);
  const i=b.querySelector('.bar i');v.addEventListener('timeupdate',()=>i.style.transform=`scaleX(${v.currentTime/(v.duration||1)})`);v.addEventListener('ended',()=>{stop(b);v.currentTime=0;v.remove();b.v=v;b.again=1})}
 else if(b.again){b.querySelector('img').after(b.v);b.again=0}
 b.classList.add('play');b.setAttribute('aria-label',b.getAttribute('aria-label').replace('Play','Pause'));
 const p=b.v.play();p&&p.catch(()=>stop(b));if(innerWidth<900)b.parentNode.scrollIntoView({behavior:RM?'auto':'smooth',block:'nearest',inline:'center'})}));
new IntersectionObserver(e=>{if(!e[0].isIntersecting&&cur)stop(cur)}).observe($('.rail'));
/* booking: only the start times that run on that date */
const D=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],M=['January','February','March','April','May','June','July','August','September','October','November','December'];
const S={k:'walk',d:null,t:null,a:2,c:0};const off=d=>{if(d.getMonth()==11&&d.getDate()==25)return'Christmas';if(d.getMonth()==10&&d.getDay()==4&&d.getDate()>21&&d.getDate()<29)return'Thanksgiving';return''};
const times=d=>d.getMonth()>4&&d.getMonth()<8?['8:30 AM','11:00 AM']:['11:00 AM','2:00 PM'];
const box=$('#days');const now=new Date();now.setHours(12,0,0,0);const L=[];for(let i=1;L.length<10;i++){const d=new Date(now);d.setDate(d.getDate()+i);L.push(d)}
L.forEach(d=>{const b=document.createElement('button');b.type='button';b.className='day';b.d=d;b.disabled=!!off(d);b.innerHTML=`${D[d.getDay()]}<b>${d.getDate()}</b>${M[d.getMonth()].slice(0,3)}`;b.setAttribute('aria-label',`${D[d.getDay()]} ${M[d.getMonth()]} ${d.getDate()}`);b.onclick=()=>pick(d);box.append(b)});
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const o=document.createElement('label');o.className='oth';o.innerHTML=`<span>Another<br>day</span><input type="date" aria-label="Pick another day" min="${iso(L[0])}">`;box.append(o);const di=$('input',o);
di.addEventListener('click',()=>{try{di.showPicker()}catch(e){}});di.addEventListener('change',()=>{if(!di.value)return;const[y,m,d]=di.value.split('-').map(Number),x=new Date(y,m-1,d,12);if(x<L[0])return;pick(x,1)});
function pick(d,far){const w=off(d);S.d=d;$$('.day',box).forEach(b=>b.setAttribute('aria-pressed',iso(b.d)==iso(d)));const inl=L.some(x=>iso(x)==iso(d));o.classList.toggle('on',!inl);$('span',o).innerHTML=inl?'Another<br>day':`${D[d.getDay()]}, ${M[d.getMonth()].slice(0,3)} ${d.getDate()}`;
 const T=w?[]:times(d);if(!T.includes(S.t))S.t=T.includes('11:00 AM')?'11:00 AM':T[0]||null;$('#mo').textContent=`${M[d.getMonth()]} ${d.getFullYear()}`;$('#sea').textContent=w?'':(d.getMonth()>4&&d.getMonth()<8?'June to August':'September to May');
 $('#tm').innerHTML=w?`<p style="grid-column:1/-1">No tour on ${w}. Pick another day.</p>`:'';T.forEach(t=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.setAttribute('aria-pressed',t==S.t);b.onclick=()=>{S.t=t;$$('#tm button').forEach(x=>x.setAttribute('aria-pressed',x==b));sum()};$('#tm').append(b)});sum()}
const pl=(n,a,b)=>`${n} ${n==1?a:b}`;const who=()=>pl(S.a,'adult','adults')+(S.c?`, ${pl(S.c,'child','children')}`:'');
function sum(){const pv=S.k=='private';$('#sm').textContent=who();$('#am').textContent=pv?'Rate on request':'$'+(S.a*40+S.c*25);$('#am').classList.toggle('t',pv);$('#py').textContent=pv?'We will contact you about availability':'Cash, credit or Venmo';$$('.pr').forEach(e=>e.hidden=pv);
 $$('.sp').forEach(s=>{const k=s.dataset.p,n=S[k];$('output',s).textContent=n;$$('button',s)[0].disabled=n<=(k=='a'?1:0);$$('button',s)[1].disabled=n>=20})}
$$('.sp').forEach(s=>$$('button',s).forEach((b,i)=>b.onclick=()=>{S[s.dataset.p]+=i?1:-1;sum()}));
$$('.seg button').forEach(b=>b.onclick=()=>{S.k=b.dataset.k;$$('.seg button').forEach(x=>x.setAttribute('aria-pressed',x==b));sum()});
pick(L.find(d=>!off(d)));
const bx=$('#bx'),fm=$('#fm');fm.addEventListener('kit:ok',e=>{if(!S.t){$('#tm').scrollIntoView({block:'center'});return}const f=new FormData(fm);
 $('#dh').textContent=`${D[S.d.getDay()]}, ${M[S.d.getMonth()]} ${S.d.getDate()} at ${S.t}`;const R=[['Tour',S.k=='private'?'Private tour':'Walking tour'],['Party',who()],['Total',S.k=='private'?'Rate on request':'$'+(S.a*40+S.c*25)],['Name',f.get('name')],['Phone',f.get('phone')],['Email',f.get('email')]];
 const dl=$('#dl');dl.textContent='';R.forEach(([a,b])=>{const r=document.createElement('div'),x=document.createElement('dt'),y=document.createElement('dd');x.textContent=a;y.textContent=b;y.style.overflowWrap='anywhere';r.append(x,y);dl.append(r)});bx.classList.add('ok');$('#dn').focus({preventScroll:true});bx.scrollIntoView({behavior:RM?'auto':'smooth',block:innerWidth<900?'start':'center'})});
fm.addEventListener('submit',e=>e.preventDefault());$('#bk').onclick=()=>{bx.classList.remove('ok');bx.scrollIntoView({block:'start'})};
/* recommendations, word for word from the current site */
const REC={Breakfast:['Millers All Day','The Harken Café',"Callie's Hot Little Biscuit"],Lunch:['Slightly North of Broad','Pearlz','TBonz','Blind Tiger Pub','Cru Café','Fleet Landing','Home Team BBQ',"Poe's Tavern"],Dinner:['Lowland','High Cotton','G&M Fast and French','FIG','Oak Steakhouse','Charleston Grill','167 Raw Oyster Bar','The Obstinate Daughter',"Little Jack's Tavern"],Brunch:['Halls Chophouse','The Palmetto Café','Park & Grove'],Cocktails:['Thoroughbred Club','Citrus Club','The Rooftop at the Vendue','Pavilion Rooftop Bar','The Co-Op Frosé','Chico-Feo'],Sightseeing:['Fort Sumter Tour','Powder Magazine','Old Slave Mart Museum','Middleton Place','South Carolina Aquarium',"Patriot's Point"]};
const pr=document.createElement('div'),pk=document.createElement('div');pr.className='pick';pk.className='pk';pr.setAttribute('role','group');pr.setAttribute('aria-label','Kind of place');
Object.keys(REC).forEach(k=>{const b=document.createElement('button'),u=document.createElement('ul');b.type='button';b.textContent=k;REC[k].slice(0,5).forEach(t=>{const l=document.createElement('li');l.textContent=t;u.append(l)});
 const on=()=>{$$('button',pr).forEach(x=>x.setAttribute('aria-pressed',x==b));$$('ul',pk).forEach(x=>x.classList.toggle('on',x==u))};b.onclick=on;pr.append(b);pk.append(u);if(k=='Dinner')on();else b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')||false)});
$('#rec').append(pr,pk);
if(innerWidth>=900)$('.meet details').open=true;
})();
