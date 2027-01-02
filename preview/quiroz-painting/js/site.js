const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,root=document.documentElement;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,out=t=>1-Math.pow(1-t,4);
// The page waits while the opening plays, like a loading screen
function hold(ms,start){
  const tell=()=>{if(parent!==window)parent.postMessage('opening','*')};
  if('scrollRestoration' in history)history.scrollRestoration='manual';
  scrollTo(0,0);
  if(calm){root.classList.add('go','done');if(start)start(0);tell();return}
  root.classList.add('mo','lock');
  const im=$$('img[data-first]');
  const ready=Promise.race([Promise.all(im.map(i=>i.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,2500))]);
  ready.then(()=>document.fonts.ready).then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
    root.classList.add('go');if(start)start(ms);tell();
    setTimeout(()=>{root.classList.remove('lock');root.classList.add('done')},ms);
  })));
}
function run(ms,f,done){
  if(calm||!ms){f(1);if(done)done();return()=>{}}
  let t0=null,stop=false;
  const s=t=>{if(stop)return;if(t0===null)t0=t;const k=Math.min(1,(t-t0)/ms);f(k);if(k<1)requestAnimationFrame(s);else if(done)done()};
  requestAnimationFrame(s);return()=>{stop=true};
}
$$('a[href="#quote"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();$('#quote').scrollIntoView({behavior:calm?'auto':'smooth'})}));
{
  const f=$('#qf');
  if(f){
    const ph=f.elements.phone,nm=f.elements.nm;
    ph.addEventListener('input',e=>{
      if((e.inputType||'').startsWith('delete'))return;
      const d=ph.value.replace(/\D/g,'').replace(/^1/,'').slice(0,10);
      ph.value=d.length>6?`(${d.slice(0,3)}) ${d.slice(3,6)}-${d.slice(6)}`:d.length>3?`(${d.slice(0,3)}) ${d.slice(3)}`:d;
    });
    const say=(i,t)=>{const p=$('.er',i.closest('.f'));p.textContent=t;p.hidden=!t;i.setAttribute('aria-invalid',String(!!t))};
    const chk=i=>{const v=i.value.trim(),d=v.replace(/\D/g,'').length;let t='';if(!v)t=i.dataset.need;else if(i===ph&&d<10)t=`That number is ${10-d} digit${d===9?'':'s'} short`;say(i,t);return !t};
    [nm,ph].forEach(i=>{i.addEventListener('blur',()=>{if(i.value)chk(i)});i.addEventListener('input',()=>{if(i.getAttribute('aria-invalid')==='true')chk(i)})});
    f.addEventListener('submit',e=>{e.preventDefault();const bad=[nm,ph].filter(i=>!chk(i));if(bad.length){bad[0].focus();return}$('.ok',f).hidden=false});
  }
}
const im=(n,w)=>`im/${n}-${w*Math.min(devicePixelRatio||1,3)>900?'l':'s'}.webp`;
// Menu
{const b=$('.mb'),m=$('#menu');if(b){const set=o=>{b.setAttribute('aria-expanded',String(o));b.setAttribute('aria-label',o?'Close menu':'Menu');m.classList.toggle('on',o);root.classList.toggle('lock',o)};b.addEventListener('click',()=>set(b.getAttribute('aria-expanded')!=='true'));addEventListener('keydown',e=>{if(e.key==='Escape'&&m.classList.contains('on')){set(false);b.focus()}});matchMedia('(min-width:900px)').addEventListener('change',()=>set(false));addEventListener('pageshow',e=>{if(e.persisted)set(false)})}}
// Words and photos settle in once
if(!calm){const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');o.unobserve(e.target)}}),{rootMargin:'0px 0px -9% 0px'});$$('.rv').forEach(e=>o.observe(e))}
// Louver change: the photo is cut into slats that turn over to the next one
function louver(box,n,alt,pos){
  const old=$('img',box),my=box.turn=(box.turn||0)+1,src=im(n,box.clientWidth),nx=new Image();nx.src=src;
  nx.decode().catch(()=>{}).then(()=>{
    if(my!==box.turn)return;
    $$('.sl',box).forEach(e=>e.remove());
    const a=old.currentSrc||old.src,ap=getComputedStyle(old).objectPosition,aw=old.naturalWidth,ah=old.naturalHeight;
    const put=()=>{old.removeAttribute('srcset');old.src=src;old.alt=alt;old.style.objectPosition=pos||'50% 50%'};
    if(calm||!aw){put();return}
    const W=box.clientWidth,H=box.clientHeight,N=Math.round(H/58),s=document.createElement('div');s.className='sl';s.setAttribute('aria-hidden','true');
    const face=(u,w,h,p,y)=>{const k=Math.max(W/w,H/h),[px,py]=p.split(' ').map(parseFloat),x=(W-w*k)*px/100,yy=(H-h*k)*py/100;return`background-image:url(${u});background-size:${w*k}px ${h*k}px;background-position:${x}px ${yy-y}px`};
    const A=[];
    for(let i=0;i<N;i++){const t=Math.round(H*i/N),h=Math.round(H*(i+1)/N)-t,e=document.createElement('i');e.style.cssText=`top:${t}px;height:${h}px`;
      e.innerHTML=`<b style="${face(a,aw,ah,ap,t)}"></b><b style="${face(src,nx.naturalWidth,nx.naturalHeight,pos||'50% 50%',t)}"></b>`;s.append(e);
      A.push(e.animate([{transform:'rotateX(0)'},{transform:'rotateX(180deg)'}],{duration:620,delay:i*16,easing:'cubic-bezier(.5,0,.2,1)',fill:'both'}))}
    box.style.setProperty('--c','#5d7568');box.append(s);old.style.visibility='hidden';
    A[N-1].finished.then(()=>{if(my!==box.turn)return;put();old.style.visibility='';old.decode().catch(()=>{}).then(()=>{if(my===box.turn)s.remove()})}).catch(()=>{});
  });
}
function picker(sec){const bs=$$('button[data-n]',sec),box=$('.lv',sec);bs.forEach(b=>b.addEventListener('click',()=>{if(b.getAttribute('aria-pressed')==='true')return;bs.forEach(x=>{x.setAttribute('aria-pressed',String(x===b));const l=x.closest('li');if(l)l.classList.toggle('on',x===b)});const c=$('.cap',sec);if(c&&b.dataset.t)c.textContent=b.dataset.t;louver(box,b.dataset.n,b.dataset.a,b.dataset.p)}))}
$$('[data-pick]').forEach(picker);
