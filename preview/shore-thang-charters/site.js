(function(){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
if(/[?&]confirm/.test(location.search))document.body.classList.add('q');
const hd=$('#hd'),hero=$('.hero'),bar=()=>{hd.classList.toggle('sc',scrollY>10);hd.classList.toggle('on',hero.getBoundingClientRect().bottom<70)};addEventListener('scroll',bar,{passive:true});bar();
/* one fly line down the whole page: cast on load, then drawn by the scroll */
const main=$('main'),svg=$('#line'),lp=$('#lp'),ls=$('#ls'),fly=$('#fly'),pl=$$('#pl li');let T=[],L=0,cur=0,heroL=0,cast=false,ended=false;
function build(){
 const m=main.getBoundingClientRect(),W=m.width,big=W>=900,H=m.height,h=$('.hero').offsetHeight;
 svg.setAttribute('width',W);svg.setAttribute('height',H);
 let P=big?[[W+30,h*.20],[W*.972,h*.34],[W*.978,h*.66],[W*.972,h*.985]]
  :[[W+20,h*.34],[W*.945,h*.45],[W*.965,h*.66],[W*.97,h*.86]];
 $$('.a').forEach(a=>{const r=a.getBoundingClientRect(),d=a.dataset.x;let x=r.left;if(/,/.test(d))x=W*(+d.split(',')[big?1:0])/100;P.push([x-m.left*(/,/.test(d)?0:1),r.top-m.top])});
 let d=`M${P[0]}`;const t=.17;
 for(let i=0;i<P.length-1;i++){const a=P[i-1]||P[i],b=P[i],c=P[i+1],e=P[i+2]||c;d+=`C${b[0]+(c[0]-a[0])*t},${b[1]+(c[1]-a[1])*t} ${c[0]-(e[0]-b[0])*t},${c[1]-(e[1]-b[1])*t} ${c}`}
 lp.setAttribute('d',d);ls.setAttribute('d',d);L=lp.getTotalLength();T=[];let my=-1e9;for(let i=0;i<=700;i++){const q=lp.getPointAtLength(L*i/700);my=Math.max(my,q.y);T.push([L*i/700,my])}
 heroL=0;for(const q of T){if(q[1]>h*.99)break;heroL=q[0]}
 [lp,ls].forEach(p=>p.style.strokeDasharray=L+' '+(L+99));put(cast?cur:0);
}
function put(l){cur=l;[lp,ls].forEach(p=>p.style.strokeDashoffset=L-l);const p=lp.getPointAtLength(l),q=lp.getPointAtLength(Math.max(0,l-6)),g=Math.atan2(p.y-q.y,p.x-q.x)*57.3;fly.setAttribute('transform',`translate(${p.x} ${p.y}) rotate(${g||0}) scale(${innerWidth<900?1:1.35})`);
 const top=main.getBoundingClientRect().top;pl.forEach(li=>li.classList.toggle('on',p.y>=li.getBoundingClientRect().top-top+8));
 if(l>L-3&&!ended){ended=true;if(!calm)[0,350].forEach(t=>setTimeout(()=>{const r=document.createElement('i');r.className='rp';r.style.left=p.x+'px';r.style.top=p.y+'px';main.append(r);setTimeout(()=>r.remove(),1600)},t))}else if(l<L-60)ended=false}
const want=()=>{const y=scrollY-main.offsetTop+innerHeight*.7;if(scrollY+innerHeight>document.documentElement.scrollHeight-260)return L;let r=heroL;for(const q of T){if(q[1]>y)break;r=q[0]}return Math.max(heroL,r)};
let raf=0;const step=()=>{raf=0;const w=want(),n=cur+(w-cur)*.14;put(Math.abs(w-n)<1?w:n);if(cur!==w)go()};const go=()=>{if(!raf)raf=requestAnimationFrame(step)};
function start(){build();if(calm){cast=true;put(L);pl.forEach(l=>l.classList.add('on'));return}const t0=performance.now(),D=1700;(function f(t){const k=Math.min(1,Math.max(0,(t-t0-350)/D)),e=1-Math.pow(1-k,3);if(k<1&&scrollY<40){put(heroL*e);requestAnimationFrame(f)}else{cast=true;addEventListener('scroll',go,{passive:true});go()}})(t0)}
(document.fonts?document.fonts.ready:Promise.resolve()).then(start);let rw=innerWidth,rt;new ResizeObserver(()=>{clearTimeout(rt);rt=setTimeout(()=>{if(L)build(),cast&&(calm?put(L):go())},160)}).observe(main);
/* seasons: the captain's own captions */
const S={spring:['spring.webp','Bait, fly and few surprises on artificial.','CqbTq__O01L','Guest with a redfish and a fly rod under a bright sky'],summer:['summer.webp','It\u2019s been a great summer so far. Inshore and offshore fishing have produced some very nice fish.','C8C2X4FvBeB','Guest holding a bright green mahi offshore'],fall:['fall.webp','Typical great fall fishing.','C0MMYohur-H','Guest with a redfish at first light, still water behind'],winter:['winter.webp','When you hit the right weather window and tide. Winter fishing can be amazing.','C2Cu7pmrqUY','Guest in a beanie with a big bronze redfish']};
const tabs=$$('.tabs button');function sea(k){const s=S[k],n=new Image;n.src=tabs.find(b=>b.dataset.s===k).dataset.src;n.alt=s[3];n.width=n.height=1000;$('#sp').append(n);const o=$$('#sp img');o.slice(0,-1).forEach(x=>setTimeout(()=>x.remove(),700));$('#sq').textContent=s[1];$('#sl').href='https://www.instagram.com/shorethangcharter/p/'+s[2]+'/';tabs.forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===k))}
tabs.forEach(b=>b.onclick=()=>sea(b.dataset.s));const mo=new Date().getMonth();sea(mo<2||mo>10?'winter':mo<5?'spring':mo<8?'summer':'fall');
/* request */
const F=$('#fm'),fishB=$$('[data-many] button');
$$('[data-one]').forEach(g=>g.onclick=e=>{const b=e.target.closest('button');if(b)[...g.children].forEach(x=>x.setAttribute('aria-pressed',x===b))});
fishB.forEach(b=>b.onclick=()=>b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true'));
$$('[data-f]').forEach(b=>b.onclick=()=>{fishB.forEach(x=>{if(x.textContent===b.dataset.f)x.setAttribute('aria-pressed',true)});$('#bx').scrollIntoView({behavior:calm?'auto':'smooth',block:'start'})});
$('#bx').style.scrollMarginTop='90px';
const D=$('#wh'),t=new Date(Date.now()+864e5),iso=d=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);D.min=iso(t);
const on=q=>$$(q+' [aria-pressed=true]').map(b=>b.textContent);
F.addEventListener('kit:ok',e=>{const d=new Date(D.value+'T12:00');$('#dh').textContent=d.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});
 const R=[['Fishing',on('[data-one=how]')[0]],['For',on('[data-many]').join(', ')||'Whatever\u2019s biting'],['Guests',on('[data-one=who]')[0]],['Name',$('#nm').value],['Phone',$('#tel').value],['Asking for','Open days and the rate']];
 $('#dl').replaceChildren(...R.map(([a,b])=>{const v=document.createElement('div'),x=document.createElement('dt'),y=document.createElement('dd');x.textContent=a;y.textContent=b;v.append(x,y);return v}));
 F.hidden=true;$('#dn').hidden=false;$('#dn').focus({preventScroll:true});$('#bx').scrollIntoView({behavior:calm?'auto':'smooth',block:'start'})});
$('#bk').onclick=()=>{F.hidden=false;$('#dn').hidden=true;$('#bx').scrollIntoView({block:'start'})};
})();
