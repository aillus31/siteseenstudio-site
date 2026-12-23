(function(){
 var d=document,b=d.body,$=function(s){return d.querySelector(s)},calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
 /* header */
 function top(){b.classList.toggle('scrolled',scrollY>innerHeight*.5)}addEventListener('scroll',top,{passive:true});top();
 /* menu sheet: a transition, so it can be reversed half way */
 var sh=$('.sheet'),sc=$('.scrim'),mb=$('.menu-btn'),mainEl=$('main'),t;
 function open(o,quiet){clearTimeout(t);if(o)sc.hidden=false;else t=setTimeout(function(){sc.hidden=true},300);sc.offsetWidth;sh.classList.toggle('on',o);sc.classList.toggle('on',o);sh.inert=!o;mainEl.inert=o;mb.setAttribute('aria-expanded',o);d.documentElement.style.overflow=o?'hidden':'';if(o)sh.querySelector('a').focus({preventScroll:true});else if(!quiet)mb.focus({preventScroll:true})}
 mb.onclick=function(){open(true)};$('.close').onclick=sc.onclick=function(){open(false)};addEventListener('keydown',function(e){if(e.key==='Escape'&&sh.classList.contains('on'))open(false)});
 sh.querySelectorAll('nav a').forEach(function(a){a.addEventListener('click',function(){open(false,true)})});
 /* thumb bar: only when no main button is already on screen */
 var dk=$('.dock'),seen=new Set(),past=false;function dock(){dk.classList.toggle('on',past&&!seen.size)}
 var io=new IntersectionObserver(function(es){es.forEach(function(e){seen[e.isIntersecting?'add':'delete'](e.target)});dock()},{threshold:.5});d.querySelectorAll('main .btn:not(.line),.foot,.frame,.tw-stage').forEach(function(x){io.observe(x)});
 new IntersectionObserver(function(e){past=!e[0].isIntersecting&&e[0].boundingClientRect.top<0;dock()}).observe($('.hero'));
 /* the build */
 var sec=$('.build'),fr=$('.frame'),w=$('.world');
 if(calm||!window.gsap||!window.ScrollTrigger){sec.classList.add('still');return}
 sec.classList.add('live');gsap.registerPlugin(ScrollTrigger);
 var cam={p:0,x:0,y:0,u:0},wip={v:0},bf=$('.w-before'),seam=$('.seam'),L=160.4,W=1095.3;
 /* camera in photo units: first inside the old photo, then back until the whole Shack shows */
 function shot(){var fw=fr.clientWidth,fh=fr.clientHeight,a=fw/fh,h0=Math.min(905,W/a),w0=h0*a,h1=Math.min(1200,1500/a),w1=h1*a;
  var A=[L+(W-w0)*.42,54+(905-h0)/2,w0],B=[Math.max(0,Math.min(1500-w1,(1500-w1)*.72)),(1200-h1)*.45,w1],p=cam.p,k=[0,1,2].map(function(i){return A[i]+(B[i]-A[i])*p}),s=fw/k[2];
  gsap.set(w,{scale:s,x:-k[0]*s,y:-k[1]*s});var cut=(A[0]-L)+(w0+10)*wip.v;if(wip.v>=1)cut=W;bf.style.clipPath='inset(0 0 0 '+cut+'px)';gsap.set(seam,{x:cut-4,opacity:wip.v>0&&wip.v<1?1:0})}
 gsap.timeline({defaults:{ease:'none'},onUpdate:shot,scrollTrigger:{trigger:sec,start:'top top',end:'bottom bottom',scrub:.4,onRefresh:shot}})
  .to(wip,{v:1,duration:.5},.08).to('.l2',{opacity:1,duration:.12},.26).to(cam,{p:1,duration:.3,ease:'power2.inOut'},.6).to({},{duration:.06});
 shot();if(window.ResizeObserver)new ResizeObserver(shot).observe(fr);
 if(d.fonts)d.fonts.ready.then(function(){ScrollTrigger.refresh()});
})();
