const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,root=document.documentElement,still=!root.classList.contains('mo');
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,out=t=>1-Math.pow(1-t,4),seg=(t,a,b)=>clamp((t-a)/(b-a));
const big=()=>innerWidth>=900;
// The page waits while the opening plays, like a loading screen. Coming back to a page skips it
function hold(ms,start){
  if(still){root.classList.add('go','done');if(start)start(0);return}
  if('scrollRestoration' in history)history.scrollRestoration='manual';
  scrollTo(0,0);
  const im=$$('img[data-first]').filter(i=>i.offsetParent!==null||getComputedStyle(i).visibility==='hidden');
  const ready=Promise.race([Promise.all(im.map(i=>i.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,2500))]);
  ready.then(()=>document.fonts.ready).then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
    root.classList.add('go');if(start)start(ms);
    setTimeout(()=>{root.classList.remove('lock','wi');root.classList.add('done');if('scrollRestoration' in history)history.scrollRestoration='auto'},ms);
  })));
}
function run(ms,f,done){
  if(calm||!ms){f(1);if(done)done();return()=>{}}
  let t0=null,stop=false;
  const s=t=>{if(stop)return;if(t0===null)t0=t;const k=Math.min(1,(t-t0)/ms);f(k);if(k<1)requestAnimationFrame(s);else if(done)done()};
  requestAnimationFrame(s);return()=>{stop=true};
}
// things that play once when they arrive on screen
const see=new IntersectionObserver(l=>l.forEach(e=>{if(e.isIntersecting){see.unobserve(e.target);e.target.classList.add('in');e.target.dispatchEvent(new Event('seen'))}}),{threshold:.01,rootMargin:'0px 0px -22% 0px'});
$$('.see').forEach(e=>see.observe(e));
// things that follow the scroll: [measure, draw]
const draws=[];
function play(){
  const all=()=>draws.forEach(([m,d])=>{m();d()}),move=()=>draws.forEach(([,d])=>d());let tick=false;
  all();document.fonts.ready.then(all);if(document.readyState!=='complete')addEventListener('load',all,{once:true});
  addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(()=>{tick=false;move()})}},{passive:true});addEventListener('resize',all);
}
const keep=(k,v)=>{try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v)}catch(e){return null}};
// phone menu
const mb=$('.mb'),menu=$('.menu');
function shut(){if(!menu.classList.contains('on'))return;menu.classList.remove('on');mb.setAttribute('aria-expanded','false');mb.setAttribute('aria-label','Menu');root.classList.remove('lock')}
mb.addEventListener('click',()=>{if(menu.classList.contains('on'))return shut();menu.classList.add('on');mb.setAttribute('aria-expanded','true');mb.setAttribute('aria-label','Close the menu');root.classList.add('lock')});
addEventListener('keydown',e=>{if(!menu.classList.contains('on'))return;if(e.key==='Escape'){shut();mb.focus()}if(e.key==='Tab'){const f=[mb,...$$('a',menu)],i=f.indexOf(document.activeElement);e.preventDefault();f[(i+(e.shiftKey?f.length-1:1))%f.length].focus()}});
addEventListener('resize',()=>{if(big())shut()});
// moving between pages
addEventListener('pageshow',e=>{if(e.persisted)root.classList.remove('out','wi','lock')});
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href]');if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target)return;
  if(!/^[\w-]+\.html$/.test(a.getAttribute('href')))return;
  if(a.pathname.replace(/index\.html$/,'')===location.pathname.replace(/index\.html$/,'')){e.preventDefault();shut();scrollTo({top:0,behavior:calm?'auto':'smooth'});return}
  if(a.dataset.pick)keep('pm-pick',a.dataset.pick);
  if(calm||root.classList.contains('out'))return;
  e.preventDefault();keep('pm-move','1');root.classList.add('out');setTimeout(()=>{location.href=a.href},345);
});
const NS='http://www.w3.org/2000/svg';
