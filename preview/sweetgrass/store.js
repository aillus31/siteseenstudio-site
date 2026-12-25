/* The jewelry page: the pendants swing with your scroll, and small photos swap the big one. */
(function(){
'use strict';
var all=[].slice.call(document.querySelectorAll('.pd')).map(function(el,i){return {el:el,a:0,v:0,on:false,len:1+(i%3)*.14}});
document.addEventListener('click',function(e){var b=e.target.closest('.pc__n button');if(!b)return;var row=b.parentNode,at=[].indexOf.call(row.children,b),pc=row.closest('.pc');
  [].forEach.call(row.children,function(x,i){x.setAttribute('aria-pressed',String(i===at))});
  [].forEach.call(pc.querySelectorAll('.pd__f img'),function(x,i){x.classList.toggle('on',i===at)});
  kick(pc.querySelector('.pd'),at%2?1.5:-1.5)});
if(matchMedia('(prefers-reduced-motion: reduce)').matches||!window.IntersectionObserver)return;
var cap=innerWidth<620?3.2:5.5,last=scrollY,was=0,running=false,side=1;
function kick(el,v){all.forEach(function(p){if(p.el===el){p.v+=v;wake()}})}
function wake(){if(!running){running=true;was=0;requestAnimationFrame(step)}}
var io=new IntersectionObserver(function(es){es.forEach(function(e){all.forEach(function(p){if(p.el!==e.target)return;if(e.isIntersecting&&!p.on){p.v+=side*1.7;side=-side;wake()}p.on=e.isIntersecting})})},{rootMargin:'0px 0px -12% 0px'});
all.forEach(function(p){io.observe(p.el)});
addEventListener('scroll',function(){var y=scrollY,d=Math.max(-60,Math.min(60,y-last));last=y;all.forEach(function(p,i){if(p.on)p.v+=d*.012*(i%2?1:-1)});wake()},{passive:true});
function step(now){var dt=was?Math.min(2.5,(now-was)/16.7):1,busy=false;was=now;
  all.forEach(function(p){if(!p.on&&!p.a)return;p.v+=(-.0135/p.len*p.a*4-p.v*.036)*dt;p.v=Math.max(-2.2,Math.min(2.2,p.v));p.a+=p.v*.5*dt;p.a=Math.max(-cap,Math.min(cap,p.a));
    if(Math.abs(p.a)<.03&&Math.abs(p.v)<.03){p.a=p.v=0;p.el.style.transform=''}else{busy=true;p.el.style.transform='rotate('+p.a.toFixed(3)+'deg)'}});
  running=busy;if(busy)requestAnimationFrame(step)}
})();
