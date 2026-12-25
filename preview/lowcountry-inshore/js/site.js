(function(){
'use strict';
var d=document,sheet=d.getElementById('sheet'),open=d.querySelector('.top .menu-b'),shut=sheet.querySelector('.menu-x'),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
function menu(on){var b=sheet.querySelector('.bird[data-src]');if(b){b.src=b.getAttribute('data-src');b.removeAttribute('data-src');}sheet.classList.toggle('is-open',on);sheet.inert=!on;open.setAttribute('aria-expanded',on);d.documentElement.style.overflow=on?'hidden':'';(on?shut:open).focus({preventScroll:true});}
open.addEventListener('click',function(){menu(true);});shut.addEventListener('click',function(){menu(false);});
d.addEventListener('keydown',function(e){if(e.key==='Escape'&&sheet.classList.contains('is-open'))menu(false);});
sheet.addEventListener('click',function(e){if(e.target.closest('a')){sheet.classList.remove('is-open');sheet.inert=true;d.documentElement.style.overflow='';}});
/* no motion wanted: the birds sit quietly between the words */
if(still){var said=d.querySelectorAll('.log .entry');if(said.length)[['b-pelican',2],['b-dolphins',3],['b-heron',4],['b-skimmer',6]].forEach(function(x){var b=d.querySelector('.flock .'+x[0]),i=b&&b.querySelector('img');if(!i||!said[x[1]])return;i.loading='lazy';i.src=i.getAttribute('data-src');i.removeAttribute('data-src');said[x[1]].appendChild(b);});return;}
/* fish drift across, and the route on the cruise page inks itself in, as you scroll */
var swim=[].map.call(d.querySelectorAll('[data-swim]'),function(e){var k=e.getAttribute('data-swim').split(',');return {e:e,k:+k[0],w:+(k[1]||k[0]),a:+(k[2]||.82),c:null};});
var ink=[].map.call(d.querySelectorAll('[data-ink]'),function(e){return {e:e,p:e.querySelector('.run'),c:null};});
if(!swim.length&&!ink.length)return;
var run=false,last=0;
function step(now){var dt=Math.min(.05,(now-last)/1000||.016),busy=false,h=innerHeight;last=now;
  swim.forEach(function(s){var r=(s.box||(s.box=s.e.previousElementSibling||s.e.parentNode)).getBoundingClientRect(),g=Math.max(-.2,Math.min(1.2,(h-r.top)/(h+r.height)));if(s.c===null)s.c=g;s.c+=(g-s.c)*(1-Math.exp(-dt*6));if(Math.abs(g-s.c)>.0008)busy=true;else s.c=g;if(r.bottom>-200&&r.top<h+200)s.e.style.transform='translate3d('+((s.c-(innerWidth<900?s.a:.55))*(innerWidth<900?s.k:s.w)*Math.min(innerWidth,820)/50).toFixed(1)+'px,0,0)';});
  ink.forEach(function(s){var r=s.e.getBoundingClientRect(),g=Math.max(0,Math.min(1,(h*.72-r.top)/(r.height*.92)));if(s.c===null)s.c=g;s.c+=(g-s.c)*(1-Math.exp(-dt*6));if(Math.abs(g-s.c)>.0008)busy=true;else s.c=g;s.p.style.strokeDashoffset=1-s.c;var b=s.e.querySelector('.at');if(b){var L=s.p.getTotalLength(),a=s.p.getPointAtLength(L*s.c);b.setAttribute('transform','translate('+a.x+' '+a.y+')');}});
  if(busy)requestAnimationFrame(step);else run=false;}
function wake(){if(!run){run=true;last=performance.now();requestAnimationFrame(step);}}
addEventListener('scroll',wake,{passive:true});addEventListener('resize',wake);addEventListener('load',wake);wake();
})();
