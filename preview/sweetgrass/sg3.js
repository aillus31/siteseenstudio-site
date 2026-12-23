/* Sweetgrass Charters preview: the arch, the sun, the menu and the text message. Plain JS; arch.js draws the pictures. */
(function(){
'use strict';
var d=document,root=d.documentElement;root.classList.add('js');
var reduce=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
function $(s,c){return (c||d).querySelector(s)}
function $$(s,c){return Array.prototype.slice.call((c||d).querySelectorAll(s))}
function clamp(v,a,b){return v<a?a:v>b?b:v}

/* ---------- the arch: home (.voy) and the top of every other page (.th) ---------- */
var voy=$('.voy'),host=voy||$('.th');
if(host)(function(){
  var pin=$('.pin',host)||host,arch=$('.arch',host),still=$('img',arch),cv=$('canvas',arch),cc=$('.castc',host),btn=$('.archb',host),sun=$('.sun',host),glint=$('.glint',host);
  var TRIPS=['','dolphin','fishing','lessons','sunset'],hero=host.getAttribute('data-hero')||'boat',throws=!!cc,at=0,late=false,asked=false,p=0,sq=null,seen=true,live=false,lit=false,glow=0,A=null,C=null,timer=0,W=0,H=0,box={},t0=performance.now()-4000;
  var once='sg-cast-'+hero,did=false;try{did=!!sessionStorage.getItem(once)}catch(e){}
  var first=throws&&!did&&!reduce&&(!voy||voy.getBoundingClientRect().top>-innerHeight*.2)?'logo':hero,face=first; /* face = what the arch shows when nobody has scrolled */
  if(first!=='logo'&&throws){still.src=file(hero)}
  function file(n){return 'img/arch-'+({boat:'boat3',dolphin:'dolphin3',sunset:'sunset2',dusk:'sea',crew:'crew2'}[n]||n)+'.webp'}
  function need(){return at?(late?'dusk':TRIPS[at]):face} /* the picture this moment calls for: the last light comes in at the end of the sunset cruise */
  function measure(){var a=arch.getBoundingClientRect(),r=pin.getBoundingClientRect();W=r.width;H=pin.offsetHeight;box={x:a.left-r.left,y:a.top-r.top,w:a.width,W:W,H:Math.min(H,innerHeight*1.2)};if(A)A.size(a.width);if(C)C.size()}
  /* the sun travels round the rim of the arch, left to right */
  function rim(q){var w=box.w,h=w/.9317,r=w/2,s=h-r,L=s*2+Math.PI*r,l=q*L,o=4,low=W<900?34:66;
    if(l<s)return [box.x-o,box.y+h-l];if(l>s+Math.PI*r)return [box.x+w+o,box.y+r+(l-s-Math.PI*r)];
    var a=Math.PI-(l-s)/r;o-=low*Math.pow(Math.sin(a),2);return [box.x+r+Math.cos(a)*(r+o),box.y+r-Math.sin(a)*(r+o)]}
  /* where the sun stands for each part of the scroll: up on the left, over the top, down behind the horizon on the right */
  var PATH=[[0,.06],[.095,.13],[.2,.27],[.4,.47],[.61,.69],[.74,.85],[.83,.95],[.915,.985],[1,1.12]];
  /* the color and strength of its light on the photo, by where it stands: r, g, b, strength */
  var LIGHT=[[0,1,.76,.44,.6],[.27,1,.88,.64,.46],[.5,1,.95,.8,.3],[.7,1,.8,.46,.5],[.96,1,.5,.22,.62],[1.12,1,.4,.2,.3]];
  function along(T,x){var i=1;while(i<T.length-1&&x>T[i][0])i++;var a=T[i-1],b=T[i],k=clamp((x-a[0])/(b[0]-a[0]),0,1);return a.map(function(v,j){return v+(b[j]-v)*k})}
  function placeSun(k){
    var z=rim(k),h=box.w/.9317,s=1+.26*clamp((k-.6)/.3,0,1),up=(box.y+h-z[1])/box.w,L=along(LIGHT,k); /* up = how high it stands above the horizon */
    sun.style.transform='translate3d('+z[0]+'px,'+z[1]+'px,0) scale('+s+')';
    if(glint){glint.style.transform='translate3d('+z[0]+'px,0,0) scale('+s+','+clamp(1.1-up,.6,1.15)+')';glint.style.opacity=(clamp(1.15-up*2.1,0,1)*clamp(up*6+1.5,0,1)*(W<900?clamp(k*4-2,0,1):1)).toFixed(3)} /* on phones only the setting sun has room for one */
    if(A){A.S.sun=[(z[0]-box.x)/box.w,(z[1]-box.y)/h,L[4]*glow];A.S.col=[L[1],L[2],L[3]]}
  }
  function sunAt(){return voy?along(PATH,p)[1]:+host.getAttribute('data-sun')}
  function show(n){at=n;host.setAttribute('data-at',n);$$('.tdots button').forEach(function(b,i){b.setAttribute('aria-current',String(i+1===n))});if(live)follow()}
  function follow(){ /* bring the arch to the picture this step needs */
    if(C&&C.mode()==='throw')return;var want=need();
    if(want==='logo'){if(A.S.a==='logo')soon(700);return}
    if(A.S.a==='logo'){clearTimeout(timer);if(!A.has('logofull')){A.load('logofull',function(){if(A.S.a==='logo'&&C.mode()!=='throw')follow()});return}C.off();A.S.a='logofull';settle();want=at?need():hero}
    A.go(want,reduce?1:940,function(){var now=need();if(now!==want&&now!=='logo')follow()})}
  function where(){if(!voy)return;var r=voy.getBoundingClientRect();p=clamp(-r.top/Math.max(1,r.height-H),0,1);seen=r.bottom>0;
    root.classList.toggle('eve',p>.93);
    var n=p<.095?0:p<.3?1:p<.505?2:p<.71?3:4,l=n===4&&p>.86;if(n!==at||l!==late){late=l;host.classList.toggle('late',l);show(n)}}
  function seenIt(){try{sessionStorage.setItem(once,'1')}catch(e){}}
  function cast(){if(!live||!C||asked||C.mode()==='throw'||A.busy())return;clearTimeout(timer);
    if(A.S.a==='logo'){C.throwIt(hero);return}
    asked=true;var left=3;['logo','map','logofull'].forEach(function(x){A.load(x,function(){if(!--left)again()})})} /* her art is only in memory after a first visit, so fetch it before anything moves */
  function again(){asked=false;if(at||C.mode()==='throw'||A.busy())return;host.classList.remove('can');
    A.go('logofull',760,function(){if(at){follow();return}A.S.a='logo';face='logo';C.rest();soon(260)})}
  function settle(){face=hero;lit=true;seenIt();host.classList.add('lit','can');TRIPS.concat('dusk').forEach(function(x){if(voy&&x)A.load(x)});if(throws)A.load('logofull')}
  function landed(){settle();if(at)follow()}
  function soon(ms){clearTimeout(timer);timer=setTimeout(function(){if(!at&&A.S.a==='logo'&&C.mode()==='rest'&&A.has(hero))C.throwIt(hero)},ms)} /* the throw, if she is still standing there */
  function go(){ /* first drawn frame is ready */
    if(live)return;live=true;measure();arch.classList.add('live');
    if(A.S.a==='logo'){C.rest();A.load('logofull');A.load(hero,function(){soon(1150)})}
    else landed();
    if(at)follow()}
  function fallback(){ /* no WebGL: plain pictures that change with the step */
    live=false;lit=true;arch.classList.remove('live');host.classList.add('lit');if(C)C.off();if(btn)btn.hidden=true;still.src=file(hero);if(voy){show=function(n){at=n;host.setAttribute('data-at',n);still.src=file(n?need():hero)};show(at)}}
  measure();
  if(window.SGArch){A=window.SGArch(cv,first,function(){A.size(arch.offsetWidth);A.draw((performance.now()-t0)/1000,performance.now());
      if(C&&!C.ready()){var w=setInterval(function(){if(C.ready()){clearInterval(w);go()}},40)}else go()},fallback);
    if(A&&throws){C=window.SGCast(cc,A,function(){return box},landed);C.size();if(first!=='logo')C.off()}}
  else fallback();
  if(btn)btn.addEventListener('click',cast);
  var odd=0,was=0;
  function frame(now){requestAnimationFrame(frame);if(!seen||d.hidden)return;var dt=clamp((now-was)/16.7,.2,6);was=now;
    var want=lit?sunAt():-.16;if(sq===null)sq=voy&&p>.1?want:-.16;if(lit&&glow<1)glow=Math.min(1,glow+.011*dt);
    sq+=(want-sq)*(1-Math.pow(glow<1?.955:.86,dt));if(reduce){sq=want;glow=lit?1:0}placeSun(sq);
    if(!live||!A||(reduce&&!A.busy()&&odd++>3&&A.S.a===need()))return;var busy=A.busy()||(C&&C.mode()==='throw');odd^=1;if(!busy&&odd&&!reduce)return;
    var sec=reduce?6:(now-t0)/1000;if(C&&C.mode()!=='off')C.draw(sec,now);A.draw(sec,now)}
  if(!voy&&window.IntersectionObserver)new IntersectionObserver(function(e){seen=e[0].isIntersecting}).observe(host);
  addEventListener('scroll',where,{passive:true});var rz,ww=innerWidth;addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(function(){measure();where()},90)});
  if(d.fonts&&d.fonts.ready)d.fonts.ready.then(measure);
  if(voy){$$('.tdots button').forEach(function(b,i){b.addEventListener('click',function(){jump(i+1)})});where()}
  function jump(n){var r=voy.getBoundingClientRect();scrollTo({top:scrollY+r.top+(r.height-H)*[0,.2,.4,.61,.82][n],behavior:reduce?'auto':'smooth'})}
  requestAnimationFrame(frame);
  window.sgArch={cast:cast,trip:function(){return at?TRIPS[at]:''},state:function(){return {at:at,p:p,live:live,scene:A&&A.S.a,mode:C&&C.mode(),face:face}}};
})();

/* ---------- header, menu, phone bar ---------- */
var hdr=$('.hdr'),bar=$('.mbar'),menu=$('#menu'),tick=false;
var parts=$$('#main>section,#main>dl,.foot');
function scrolled(){tick=false;if(hdr){hdr.classList.toggle('solid',voy?voy.getBoundingClientRect().bottom<innerHeight-2:scrollY>8);
    /* the bar takes the color of what is under it: light sections, or the deep green ones */
    var y=hdr.offsetHeight*.7,on=parts.filter(function(s){var r=s.getBoundingClientRect();return r.top<=y&&r.bottom>y})[0];hdr.classList.toggle('dark',!!on&&on.matches('.voy,.crew,.story,.facts,.meet,.foot'))}
  if(bar){var h=$$('[data-hide-bar]').some(function(s){var r=s.getBoundingClientRect();return r.top<innerHeight-120&&r.bottom>60});bar.classList.toggle('off',h)}}
addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(scrolled)}},{passive:true});addEventListener('resize',scrolled);scrolled();
var mb=$('.mbtn');if(mb&&menu){mb.addEventListener('click',function(){menu.showModal();root.classList.add('lock')});menu.addEventListener('close',function(){root.classList.remove('lock')});menu.addEventListener('click',function(e){if(e.target.closest('a,.menu__x'))menu.close()})}

/* ---------- pick a date, text us ---------- */
var bk=$('#bk');if(bk)(function(){
  var date=$('#bk-d'),dt=$('.bk__dt'),out=$('#bk-n'),msg=$('#bk-m'),send=$('#bk-go'),n=2,now=new Date();
  function pad(x){return String(x).padStart(2,'0')}date.min=now.getFullYear()+'-'+pad(now.getMonth()+1)+'-'+pad(now.getDate());
  function day(){var v=date.value;if(!v||v<date.min)return '';var q=v.split('-');return new Date(+q[0],q[1]-1,+q[2]).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})}
  function draw(){var r=$('input[name=trip]:checked',bk),t=r?r.value:'a trip',w=day();dt.textContent=w||'Pick a day';
    var parts=w?['Hi, I\u2019d like to book ',t,'. Date: ',w,'. Group size: ',String(n),'. What does it cost?']:['Hi, I\u2019d like to book ',t,'. Group size: ',String(n),'. Which days are open, and what does it cost?'];msg.textContent='';parts.forEach(function(x,i){if(i%2){var b=d.createElement('b');b.textContent=x;msg.appendChild(b)}else msg.appendChild(d.createTextNode(x))});
    out.textContent=n;$('[data-n="-1"]',bk).disabled=n<2;$('[data-n="1"]',bk).disabled=n>4;send.href='sms:+18436478881?&body='+encodeURIComponent(parts.join('').replace('\u2019',"'"))}
  d.addEventListener('click',function(e){var a=e.target.closest('a[href="#book"]');if(!a)return;var k=a.getAttribute('data-trip')||(window.sgArch&&voy&&voy.getBoundingClientRect().bottom>innerHeight*.5?sgArch.trip():''),r=k&&$('input[data-k="'+k+'"]',bk);if(r){r.checked=true;draw()}
    e.preventDefault();if(menu&&menu.open)menu.close();var s=$('#book');scrollTo({top:scrollY+s.getBoundingClientRect().top+(innerWidth<900?16:40),behavior:reduce?'auto':'smooth'});setTimeout(function(){var f=$('input:checked',bk)||$('input',bk);f.focus({preventScroll:true})},reduce?0:900)});
  bk.addEventListener('change',draw);bk.addEventListener('click',function(e){var b=e.target.closest('[data-n]');if(b){n=clamp(n+ +b.getAttribute('data-n'),1,5);draw()}});
  date.addEventListener('click',function(){try{date.showPicker()}catch(e){}});bk.addEventListener('submit',function(e){e.preventDefault()});draw();
})();
})();
