(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
document.documentElement.classList.add('js');
// header look after the first scroll
const hd=$('.hd');if(hd){const f=()=>hd.classList.toggle('solid',scrollY>(+hd.dataset.at||24));addEventListener('scroll',f,{passive:true});f()}
// rise in
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -7% 0px',threshold:.05});
$$('.rv').forEach(e=>io.observe(e));
// swipe cards
$$('.car').forEach(c=>{const t=$('.car-t',c),k=[...t.children],d=$('.dots',c);let cur=-1;
  const at=i=>{const r=k[i];return r.offsetLeft-(t.clientWidth-r.offsetWidth)/2-(t.offsetParent===r.offsetParent?t.offsetLeft:0)};
  const go=(i,b)=>t.scrollTo({left:at(Math.max(0,Math.min(k.length-1,i))),behavior:b||(calm?'auto':'smooth')});
  if(d)k.forEach((x,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',x.dataset.name||'Card '+(i+1));b.onclick=()=>go(i);d.append(b)});
  const set=()=>{const m=t.scrollLeft+t.clientWidth/2,o=t.offsetParent===k[0].offsetParent?t.offsetLeft:0;let n=0,bd=1e9;
    if(t.scrollLeft>=t.scrollWidth-t.clientWidth-3&&t.scrollWidth>t.clientWidth+8&&c.dataset.edge!==undefined)n=k.length-1;else k.forEach((x,i)=>{const q=Math.abs(x.offsetLeft-o+x.offsetWidth/2-m);if(q<bd){bd=q;n=i}});
    if(n!==cur){cur=n;k.forEach((x,i)=>x.classList.toggle('now',i===n));if(d)[...d.children].forEach((b,i)=>b.setAttribute('aria-current',i===n));const p=$('[data-prev]',c),x=$('[data-next]',c);if(p)p.disabled=n===0;if(x)x.disabled=n===k.length-1;c.dispatchEvent(new CustomEvent('slide',{detail:{i:n,el:k[n]}}))}};
  let q;t.addEventListener('scroll',()=>{cancelAnimationFrame(q);q=requestAnimationFrame(set)},{passive:true});
  const p=$('[data-prev]',c),n=$('[data-next]',c);if(p)p.onclick=()=>go(cur-1);if(n)n.onclick=()=>go(cur+1);
  // mouse drag on laptops
  let dn=0,sx=0,sl=0,mv=0;t.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;dn=1;mv=0;sx=e.clientX;sl=t.scrollLeft});
  addEventListener('pointermove',e=>{if(!dn)return;const x=e.clientX-sx;if(Math.abs(x)>5){mv=1;t.style.scrollSnapType='none';t.scrollLeft=sl-x}});
  addEventListener('pointerup',()=>{if(!dn)return;dn=0;if(mv){set();const i=cur;t.style.scrollSnapType='';go(i)}});
  t.addEventListener('click',e=>{if(mv){e.preventDefault();e.stopPropagation();mv=0}},true);t.addEventListener('dragstart',e=>e.preventDefault());
  c.go=go;const st=+c.dataset.start||0;requestAnimationFrame(()=>{go(st,'instant');set()});addEventListener('resize',()=>go(cur,'instant'));
});
// tabs
$$('.seg').forEach(s=>{const b=$$('button',s),p=document.createElement('span');p.className='pill';s.prepend(p);
  const mv=()=>{const a=b.find(x=>x.getAttribute('aria-pressed')==='true')||b[0];p.style.width=a.offsetWidth+'px';p.style.transform=`translateX(${a.offsetLeft}px)`};
  const pick=(x,quiet)=>{b.forEach(y=>y.setAttribute('aria-pressed',y===x));mv();if(!quiet)s.dispatchEvent(new CustomEvent('pick',{detail:{v:x.dataset.v,i:b.indexOf(x)},bubbles:true}))};
  b.forEach(x=>x.onclick=()=>pick(x));s.pick=(v,q)=>pick(b.find(x=>x.dataset.v===v)||b[0],q);mv();addEventListener('resize',mv);document.fonts&&document.fonts.ready.then(mv)});
// sheets + menu
const open=d=>{d.showModal();requestAnimationFrame(()=>requestAnimationFrame(()=>d.classList.add('on')))};
const close=d=>{d.classList.remove('on');setTimeout(()=>d.close(),calm?0:320)};
addEventListener('click',e=>{const o=e.target.closest('[data-open]');if(o){const d=document.getElementById(o.dataset.open);if(d){e.preventDefault();open(d)}return}
  const d=e.target.closest('dialog');if(!d)return;if(e.target===d&&d.classList.contains('sheet')){const r=d.getBoundingClientRect();if(e.clientY<r.top||e.clientX<r.left)close(d);return}
  if(e.target.closest('[data-close]')){e.preventDefault();close(d);return}
  const a=e.target.closest('a[href]');if(a&&a.hash&&a.pathname===location.pathname){close(d)}else if(a&&!/^(tel|sms|mailto)/.test(a.getAttribute('href'))&&a.target!=='_blank')setTimeout(()=>{d.classList.remove('on');d.close()},60)});
$$('dialog').forEach(d=>d.addEventListener('cancel',e=>{e.preventDefault();close(d)}));
// swipe a sheet down to close it
$$('dialog.sheet').forEach(d=>{let y0=null,dy=0;d.addEventListener('touchstart',e=>{y0=d.scrollTop<=0?e.touches[0].clientY:null;dy=0},{passive:true});
  d.addEventListener('touchmove',e=>{if(y0===null)return;dy=e.touches[0].clientY-y0;if(dy>0&&d.scrollTop<=0&&innerWidth<760){d.style.transition='none';d.style.transform=`translateY(${dy}px)`}},{passive:true});
  d.addEventListener('touchend',()=>{if(y0===null)return;d.style.transition=d.style.transform='';if(dy>90&&d.scrollTop<=0)close(d);y0=null})});
// a picture you can turn: frames are pre-made stills, near ones are blended so it feels smooth
class Turn{constructor(el,o){this.el=el;this.o=o;this.c=document.createElement('canvas');this.g=this.c.getContext('2d');this.sets={};this.pos=o.start;this.to=o.start;this.v=0;this.mode=o.mode;this.fade=1;this.n=o.n;
    const im=$('img',el);this.c.width=o.w;this.c.height=o.h;this.c.setAttribute('role','img');this.c.setAttribute('aria-label',im?im.alt:'');this.im=im;
    this.near=0;new IntersectionObserver(es=>{this.near=es[0].isIntersecting;if(this.near){this.load(this.mode);this.kick()}},{rootMargin:'700px'}).observe(el);
    let x0=null,p0=0;el.addEventListener('pointerdown',e=>{if(e.target.closest('button,a'))return;x0=e.clientX;p0=this.to;try{el.setPointerCapture(e.pointerId)}catch{}this.used=1;el.classList.add('used')});
    el.addEventListener('pointermove',e=>{if(x0===null)return;this.to=Math.max(0,Math.min(this.n-1,p0-(e.clientX-x0)/el.clientWidth*this.n*1.05*(o.dir||1)));this.kick()});
    const up=()=>{if(x0!==null){x0=null;this.to=Math.round(this.to);this.kick()}};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
    el.tabIndex=0;el.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();this.nudge(e.key==='ArrowLeft'?-2:2)}})}
  nudge(d){this.used=1;this.el.classList.add('used');this.to=Math.max(0,Math.min(this.n-1,Math.round(this.to+d)));this.kick()}
  load(m){if(this.sets[m])return this.sets[m];const s=this.sets[m]={im:[],ok:0,ready:0};const ord=[...Array(this.n).keys()].sort((a,b)=>Math.abs(a-this.to)-Math.abs(b-this.to));
    const next=()=>{const i=ord.shift();if(i===undefined)return;const im=new Image();im.decoding='async';im.onload=()=>{s.im[i]=im;s.ok++;if(!s.ready){s.ready=1;if(this.wait===m)this.swap(m)}this.kick();next()};im.onerror=next;im.src=this.o.src(m,i)};next();next();next();return s}
  set(m){if(m===this.mode&&!this.wait)return;const s=this.load(m);if(s.ready)this.swap(m);else this.wait=m}
  swap(m){this.wait=null;if(m===this.mode)return;this.prev=this.mode;this.mode=m;this.fade=calm?1:0;this.t0=performance.now();this.kick();this.o.onmode&&this.o.onmode(m)}
  pick(s,i){if(s.im[i])return s.im[i];for(let d=1;d<this.n;d++){if(s.im[i-d])return s.im[i-d];if(s.im[i+d])return s.im[i+d]}}
  put(g,m,a){const s=this.sets[m];if(!s||!s.ok)return;const i=Math.floor(this.pos),f=this.pos-i,A=this.pick(s,i),B=this.pick(s,Math.min(this.n-1,i+1));g.globalAlpha=a;if(A)g.drawImage(A,0,0,this.c.width,this.c.height);if(f>.02&&B&&B!==A){g.globalAlpha=a*f;g.drawImage(B,0,0,this.c.width,this.c.height)}g.globalAlpha=1}
  kick(){if(!this.raf)this.raf=requestAnimationFrame(t=>this.tick(t))}
  tick(t){this.raf=0;const d=this.to-this.pos;this.pos+=calm?d:d*.18;if(Math.abs(d)<.004)this.pos=this.to;if(this.fade<1)this.fade=Math.min(1,(t-this.t0)/650);
    const g=this.g;g.clearRect(0,0,this.c.width,this.c.height);if(this.fade<1&&this.prev){this.put(g,this.prev,1);this.put(g,this.mode,this.fade)}else this.put(g,this.mode,1);
    const live=this.o.after?this.o.after(this,g,t):0;if(this.im&&this.sets[this.mode]&&this.sets[this.mode].ok){this.im.replaceWith(this.c);this.im=null}
    this.o.move&&this.o.move(this.pos);if(this.near&&(this.pos!==this.to||this.fade<1||live))this.kick()}}
window.Kit={$,$$,calm,Turn,open,close};
})();
