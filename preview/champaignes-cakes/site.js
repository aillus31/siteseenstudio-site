const top_=document.querySelector('.top'),sheet=document.querySelector('.sheet'),more=document.querySelector('.more');
const mark=()=>top_.classList.toggle('on',scrollY>16||!sheet.hidden);addEventListener('scroll',mark,{passive:true});mark();
const set=o=>{sheet.hidden=!o;more.ariaExpanded=o;more.ariaLabel=o?'Close pages':'Open pages';document.documentElement.style.overflow=o?'hidden':'';mark()};
more.onclick=()=>set(sheet.hidden);sheet.onclick=e=>e.target.closest('a')&&set(false);addEventListener('keydown',e=>e.key==='Escape'&&set(false));matchMedia('(min-width:900px)').onchange=()=>set(false);

// motion: headings rise line by line, text settles, photos uncover. Without this file nothing is hidden.
(()=>{const R=document.documentElement,$=q=>[...document.querySelectorAll(q)];
$('.book,.ghost,.act .nx,.act a').forEach(e=>{if(e.children.length||e.type==='submit')return;const t=e.textContent;e.innerHTML='<span class="roll"><span></span></span>';e.firstChild.dataset.t=t;e.firstChild.firstChild.textContent=t});
if(matchMedia('(prefers-reduced-motion:reduce)').matches||!('IntersectionObserver' in window))return;
const heads=$('main h1,main h2:not(.cap h2),main h3'),wide=$('.crowd>img,.half>img,.bk>img'),pics=$('.tile img,.tile.new div,.grid figure img,.ph'),
text=$('.lead,.head p:not(.lead):not(.done),.tile>span,.grid figcaption,.quotes p,.src,.btns,.go,.tops,.spots li,.rows>div,.newb li,.jump,form>*,footer .big,footer .cols,.title p').filter(e=>!e.closest('.half>img')&&!(e.matches('p')&&e.closest('form')));
heads.forEach(h=>{const w=h.textContent.trim().split(/\s+/);h.textContent='';w.forEach((x,i)=>{if(i)h.append(' ');const a=document.createElement('span'),b=document.createElement('span');a.className='ln';b.textContent=x;a.append(b);h.append(a)});
let top=null,l=-1;[...h.children].forEach(a=>{if(top===null||Math.abs(a.offsetTop-top)>6){top=a.offsetTop;l++}a.firstChild.style.setProperty('--l',l*110+'ms')});h.classList.add('rise')});
wide.forEach(e=>e.classList.add('open','wide'));pics.forEach(e=>e.classList.add('open'));text.forEach(e=>e.classList.add('soft'));
// neighbours follow one another
const all=[...heads,...wide,...pics,...text];pics.concat(text).forEach(e=>{const u=e.closest('.tile,figure,li')||e,k=[...u.parentNode.children].indexOf(u);e.style.setProperty('--d',(u.parentNode.matches('.tiles,.grid')?k%(innerWidth<900?2:3)*110:Math.min(k,5)*70)+(e.matches('.tile>span,figcaption')?180:0)+'ms')});
R.classList.add('js');
const done=e=>{if(!e.classList.contains('in')){e.classList.add('in');setTimeout(()=>{e.classList.remove('rise','soft','open','wide','in');e.style.removeProperty('--d')},2200)}};
// a covered photo has no visible area of its own, so its parent is what gets watched
const watch=new Map(),o=new IntersectionObserver(E=>E.forEach(x=>{if(x.isIntersecting||x.boundingClientRect.top<0){(watch.get(x.target)||[]).forEach(done);o.unobserve(x.target)}}),{rootMargin:'0px 0px -7% 0px',threshold:0});
all.forEach(e=>{const t=pics.includes(e)||wide.includes(e)?e.parentNode:e;watch.set(t,[...(watch.get(t)||[]),e]);o.observe(t)})})();
