const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,root=document.documentElement;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,out=t=>1-Math.pow(1-t,4);
// The page waits while the opening plays, like a loading screen
function hold(ms,start){
  const nav=performance.getEntriesByType('navigation')[0];
  // coming back to a page: no opening again, and the browser puts people where they were
  if(nav&&nav.type==='back_forward'){history.scrollRestoration='auto';root.classList.remove('wi');root.classList.add('go','done');if(start)start(0);return}
  history.scrollRestoration='manual';
  scrollTo(0,0);
  if(calm){root.classList.remove('wi');root.classList.add('go','done');if(start)start(0);return}
  root.classList.add('mo','lock');
  const im=$$('img[data-first]');
  const ready=Promise.race([Promise.all(im.map(i=>i.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,2500))]);
  ready.then(()=>document.fonts.ready).then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
    root.classList.add('go');lift();if(start)start(ms);
    setTimeout(()=>{root.classList.remove('lock');root.classList.add('done');history.scrollRestoration='auto'},ms);
  })));
}
function run(ms,f,done){
  if(calm||!ms){f(1);if(done)done();return()=>{}}
  let t0=null,stop=false;
  const s=t=>{if(stop)return;if(t0===null)t0=t;const k=Math.min(1,(t-t0)/ms);f(k);if(k<1)requestAnimationFrame(s);else if(done)done()};
  requestAnimationFrame(s);return()=>{stop=true};
}
// View: a tapped picture grows from its own place into the whole room. list = [{el, img, was, title, text}]
function viewer(list){
  let box=null,wrap=null,at=-1,from=null,busy=false;
  const rect=el=>{const r=el.getBoundingClientRect(),v=el.dataset.vis;return{l:r.left,t:r.top,w:r.width,h:v?Math.max(40,+v-r.top):r.height}};
  const end=img=>{const W=innerWidth,H=innerHeight;if(W>=900)return{l:W/2,t:0,w:W/2,h:H};const room=H-$('.vt',wrap).offsetHeight,a=img.naturalHeight/img.naturalWidth||1.25;return{l:0,t:0,w:W,h:Math.min(W*a,room)}};
  const put=r=>{box.style.left=r.l+'px';box.style.top=r.t+'px';box.style.width=r.w+'px';box.style.height=r.h+'px'};
  const go=(a,b,ms,done)=>run(ms,k=>{const e=ease(k);put({l:mix(a.l,b.l,e),t:mix(a.t,b.t,e),w:mix(a.w,b.w,e),h:mix(a.h,b.h,e)})},done);
  const words=i=>{$('.vt h2',wrap).textContent=list[i].title;$('.vt p',wrap).textContent=list[i].text};
  const pic=(src,alt,pos,c)=>{const m=new Image();m.src=src;m.alt=alt||'';if(pos)m.style.objectPosition=pos;if(c)m.className=c;return m};
  // the small picture is there at once, the sharp one takes over when it has loaded
  const sharp=(s,m)=>{if(!s.dataset.full)return;const f=new Image();f.src=s.dataset.full;f.decode().then(()=>{m.src=f.src}).catch(()=>{})};
  function open(i){
    if(busy||wrap)return;busy=true;at=i;from=document.activeElement;const it=list[i],s=it.img;
    wrap=document.createElement('div');wrap.className='vw';wrap.setAttribute('role','dialog');wrap.setAttribute('aria-modal','true');wrap.setAttribute('aria-label',it.title);
    wrap.innerHTML='<div class="vb"></div><div class="vt"><h2></h2><p></p><div><button type="button" data-n>Next room</button><button type="button" data-c>Close</button></div></div>';
    box=$('.vb',wrap);const m=pic(s.currentSrc||s.src,s.alt,s.dataset.pos);box.append(m);sharp(s,m);if(it.was)box.append(pic(it.was.src,'',getComputedStyle(it.was).objectPosition,'was'));
    words(i);if(list.length<2)$('[data-n]',wrap).remove();document.body.append(wrap);root.classList.add('lock');const a=rect(it.el);put(a);
    m.decode().catch(()=>{}).then(()=>{requestAnimationFrame(()=>wrap.classList.add('on'));go(a,end(m),520,()=>{wrap.classList.add('in');$('[data-c]',wrap).focus({preventScroll:true});busy=false})});
    $('[data-c]',wrap).onclick=close;if($('[data-n]',wrap))$('[data-n]',wrap).onclick=next;
  }
  function next(){
    if(busy)return;busy=true;at=(at+1)%list.length;const it=list[at],m=pic(it.img.currentSrc||it.img.src,it.img.alt,it.img.dataset.pos),a=rect(box),old=[...box.children];
    m.style.clipPath='inset(0 0 100% 0)';wrap.classList.remove('in');
    m.decode().catch(()=>{}).then(()=>{words(at);wrap.setAttribute('aria-label',it.title);box.append(m);sharp(it.img,m);const b=end(m);run(480,k=>{const e=ease(k);put({l:mix(a.l,b.l,e),t:0,w:mix(a.w,b.w,e),h:mix(a.h,b.h,e)});m.style.clipPath=`inset(0 0 ${100*(1-e)}% 0)`},()=>{old.forEach(o=>o.remove());wrap.classList.add('in');busy=false})});
  }
  function close(){
    if(busy||!wrap)return;busy=true;wrap.classList.remove('in');const w=wrap,el=list[at].el,r=rect(el),seen=el.offsetParent!==null&&r.t+r.h>0&&r.t<innerHeight;
    const fin=()=>{w.remove();wrap=box=null;busy=false;root.classList.remove('lock');if(from)from.focus({preventScroll:true})};
    if(seen){w.classList.remove('on');go(rect(box),r,420,fin)}else{w.style.transition='opacity .25s';w.style.opacity=0;setTimeout(fin,calm?0:250)}
  }
  addEventListener('keydown',e=>{if(!wrap)return;if(e.key==='Escape')close();if(e.key==='ArrowRight'&&list.length>1)next();if(e.key==='Tab'){const b=$$('button',wrap),i=b.indexOf(document.activeElement);e.preventDefault();b[(i+1)%b.length].focus()}});
  addEventListener('resize',()=>{if(wrap&&!busy)put(end($('img',box)))});
  return open;
}

const big=()=>innerWidth>=900,draws=[],ease2=k=>1-Math.pow(1-k,3);
const later=f=>{if(document.readyState==='complete')f();else addEventListener('load',f,{once:true})};
// pages call play() once their own parts are in draws: [measure, draw]
function play(){
  const all=()=>draws.forEach(([p,d])=>{p();d()}),move=()=>draws.forEach(([,d])=>d());
  all();document.fonts.ready.then(all);later(all);let tick=false;
  addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(()=>{tick=false;move()})}},{passive:true});addEventListener('resize',all);
}
const keep=(k,v)=>{try{if(v===undefined)return sessionStorage.getItem(k);if(v===null)sessionStorage.removeItem(k);else sessionStorage.setItem(k,v)}catch(e){return null}};
// moving between pages
const wipe=$('.wipe'),pull=(a,b,ms,done)=>{const H=innerHeight;run(ms,k=>{const l=mix(a,b,ease(k));wipe.style.setProperty('--l',(l*100).toFixed(2)+'%');wipe.style.setProperty('--y',(l*H).toFixed(1)+'px')},done)};
function lift(){if(root.classList.contains('wi'))pull(1,0,420,()=>root.classList.remove('wi'))}
addEventListener('pageshow',e=>{if(e.persisted)root.classList.remove('wi','lock')});
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href]');if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target)return;
  const u=a.getAttribute('href');if(!/^[\w-]+\.html(#.*)?$/.test(u))return;
  if(a.pathname.replace(/index\.html$/,'')===location.pathname.replace(/index\.html$/,'')&&!a.hash){e.preventDefault();shut();scrollTo({top:0,behavior:calm?'auto':'smooth'});return}
  if(calm||root.classList.contains('wi'))return;
  e.preventDefault();keep('ck-move','1');root.classList.add('wi');wipe.style.setProperty('--l','0%');wipe.style.setProperty('--y','0px');pull(0,1,360,()=>{location.href=a.href});
});
// phone menu
const mb=$('.mb'),menu=$('.menu');
function shut(){if(!menu.classList.contains('on'))return;menu.classList.remove('on');mb.setAttribute('aria-expanded','false');mb.setAttribute('aria-label','Menu');root.classList.remove('lock')}
mb.addEventListener('click',()=>{if(menu.classList.contains('on'))return shut();menu.classList.add('on');mb.setAttribute('aria-expanded','true');mb.setAttribute('aria-label','Close the menu');root.classList.add('lock')});
addEventListener('keydown',e=>{if(!menu.classList.contains('on'))return;if(e.key==='Escape'){shut();mb.focus()}if(e.key==='Tab'){const f=[mb,...$$('a',menu)],i=f.indexOf(document.activeElement);e.preventDefault();f[(i+(e.shiftKey?f.length-1:1))%f.length].focus()}});
addEventListener('resize',()=>{if(big())shut()});
// hang a paper on a wall, strip by strip. from: first strip to hang
function strips(wall,src,n,ms,done){
  const old=[...wall.children],S=[];for(let k=0;k<n;k++){const s=document.createElement('div'),c=document.createElement('div'),m=new Image(),r=document.createElement('i');s.className='sp';s.style.left=k*100/n+'%';s.style.width=100/n+.15+'%';s.style.zIndex=2;c.className='cut';m.src=src;m.alt='';m.style.width=n*100+'%';m.style.left=-k*100+'%';r.className='roll';c.append(m);s.append(c,r);wall.append(s);S.push(s)}
  run(ms,t=>S.forEach((s,k)=>hangTo(s,ease(clamp(t*(1+(n-1)*.25)-k*.25)))),()=>{old.forEach(o=>o.remove());S.forEach(s=>{s.style.zIndex=''});if(done)done()});return S;
}
function hangTo(s,l){const H=s.clientHeight;s.firstChild.style.setProperty('--l',(l*100).toFixed(2)+'%');const r=s.lastChild;r.style.transform=`translateY(${(l*H).toFixed(1)}px) scaleY(${mix(1,.45,l).toFixed(2)})`;r.style.opacity=l>=1||l<=0?0:1}
