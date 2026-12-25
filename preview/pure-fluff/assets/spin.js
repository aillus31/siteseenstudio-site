/* Spin your own: circle a finger around the cone and the cotton candy grows on it, turn by turn.
   The cone is the real one from Pure Fluff's photo (assets/cloud.js); only the flying sugar is drawn here. */
(function(){
var d=document,box=d.getElementById('spin');if(!box||!window.PFCloud)return;
var $=function(s){return box.querySelector(s)},pit=$('.spin__p'),cv=$('.spin__c'),fx=$('.spin__x'),g=fx.getContext('2d'),say=$('.spin__say'),dots=$('.spin__f'),done=$('.spin__d'),hint=$('.spin__h');
var calm=matchMedia('(prefers-reduced-motion:reduce)').matches,FL=[];try{FL=JSON.parse(d.getElementById('data-flavors').textContent).slice(0,6)}catch(e){}
function rgb(c){return[1,3,5].map(function(i){return parseInt(c.substr(i,2),16)/255})}
function deep(c){return rgb(c).map(function(v){return Math.max(0,v*v*.86)})}
function look(f){return{c:rgb(f.c).concat(1),d:deep(f.c),k:f.k?1:0}}
var cur=0,amt=0,full=false,ok=false,seen=false,W=0,H=0,R=1,vel=0,th=0,last=null,held=false,strands=[],TURNS=7,pts=[],was=0,px=0,py=0,idle=0,odd=0;
var C=window.PFCloud(cv,'img/hero/cloud.webp',function(){ok=true;box.classList.add('ok');size()},function(){box.hidden=true});if(!C)return;
C.state.from=C.state.to=look(FL[3]||FL[0]);C.state.sway=.6;
function size(){W=pit.clientWidth;H=pit.clientHeight;R=Math.min(devicePixelRatio||1,2);fx.width=W*R;fx.height=H*R;C.resize(cv.offsetWidth)}
function mid(){return[cv.offsetLeft+cv.offsetWidth*.485,cv.offsetTop+cv.offsetHeight*.5]}
function grown(){return .2+.8*Math.pow(amt,.66)}
function flavor(i){cur=i;var f=FL[i];[].forEach.call(dots.children,function(b,j){b.setAttribute('aria-pressed',j===i)});var sel=dots.children[i];if(dots.scrollWidth>dots.clientWidth)dots.scrollTo({left:sel.offsetLeft-dots.offsetLeft-(dots.clientWidth-sel.offsetWidth)/2,behavior:calm?'auto':'smooth'});box.style.setProperty('--f',f.b);var n=look(f);C.state.from=amt>.02?C.state.to:n;C.state.to=n;C.state.p=amt>.02?0:1;words()}
function words(){say.textContent=full?FL[cur].n+', spun by you.':amt>.02?FL[cur].n:'Pick a flavor. Then circle the cone.'}
dots.innerHTML=FL.map(function(f,i){return'<button type="button" aria-pressed="'+(!i)+'" style="--c:'+f.c+'"><i></i>'+f.n.replace('Classic Carnival ','').replace('Sweet ','')+'</button>'}).join('');
dots.addEventListener('click',function(e){var b=e.target.closest('button');if(b)flavor([].indexOf.call(dots.children,b))});
function add(a){if(full)return;amt=Math.min(1,amt+Math.abs(a)/(6.283*TURNS));hint.classList.toggle('off',amt>.05);if(amt>=1)finish()}
function finish(){full=true;held=false;box.classList.add('full');done.hidden=false;words();puff();if(navigator.vibrate)try{navigator.vibrate(18)}catch(e){}}
function reset(){full=false;amt=0;vel=0;box.classList.remove('full');done.hidden=true;hint.classList.remove('off');strands=[];words()}
$('.spin__again').addEventListener('click',function(){reset();flavor((cur+1)%FL.length)});
var bits=[];function puff(){if(calm)return;var m=mid(),r=cv.offsetWidth*.36;for(var i=0;i<46;i++){var a=Math.random()*6.283,s=2+Math.random()*5;bits.push({x:m[0]+Math.cos(a)*r*.8,y:m[1]+Math.sin(a)*r*.8,vx:Math.cos(a)*s,vy:Math.sin(a)*s-1.5,l:1,r:2+Math.random()*5})}}
// a finger, a mouse or the keyboard can spin
function ang(e){var b=pit.getBoundingClientRect(),m=mid();px=e.clientX-b.left;py=e.clientY-b.top;return Math.atan2(py-m[1],px-m[0])}
cv.addEventListener('pointerdown',function(e){if(full)return;held=true;last=ang(e);swipe=null;gone=0;r0=rad();lx=e.clientX;ly=e.clientY;lt=e.timeStamp;vy=0;cancelAnimationFrame(coast);try{cv.setPointerCapture(e.pointerId)}catch(z){}});
cv.addEventListener('pointermove',function(e){if(!held)return;var my=e.clientY-ly;gone+=Math.hypot(e.clientX-lx,my);vy=vy*.6+.4*my/Math.max(1,e.timeStamp-lt);lx=e.clientX;ly=e.clientY;lt=e.timeStamp;
 // a finger that runs straight across is trying to scroll, not to spin: let the page move with it
 if(swipe===null&&e.pointerType==='touch'&&gone>70)swipe=Math.abs(rad()-r0)>gone*.36;
 if(swipe){scrollBy({top:-my,behavior:'instant'});vel*=.8;return}
 var a=ang(e),k=a-last;if(k>Math.PI)k-=6.2832;if(k<-Math.PI)k+=6.2832;last=a;k=Math.max(-.7,Math.min(.7,k));vel+=(k*.55-vel)*.4;idle=0;add(k);sling(Math.abs(k))});
var swipe=null,gone=0,r0=0,lx=0,ly=0,lt=0,vy=0,coast=0;function rad(){var m=mid();return Math.hypot(px-m[0],py-m[1])}
['pointerup','pointercancel','lostpointercapture'].forEach(function(n){cv.addEventListener(n,function(){if(held&&swipe&&!calm){var v=vy*16.7,go=function(){v*=.95;scrollBy({top:-v,behavior:'instant'});if(Math.abs(v)>.4)coast=requestAnimationFrame(go)};go()}held=false;swipe=null})});
cv.addEventListener('keydown',function(e){if((e.key===' '||e.key==='Enter'||/^Arrow/.test(e.key))&&!full){e.preventDefault();vel=.3;add(.9);sling(.6)}});
// threads of sugar leave the rim, bend toward the cone and wrap
function sling(k){if(calm)return;var n=Math.min(5,1+k*9|0),m=mid(),S=cv.offsetWidth*.5;for(var i=0;i<n&&strands.length<90;i++){var a=Math.atan2(py-m[1],px-m[0])+(Math.random()-.5)*1.1;strands.push({a:a,r:S*(.92+Math.random()*.16),r0:S*grown()*(.45+Math.random()*.4),l:0,s:.022+Math.random()*.02,w:.5+Math.random()*1.1,z:.75+Math.random()*.9,dir:vel<0?-1:1,o:.35+Math.random()*.5})}}
function threads(dt){g.setTransform(R,0,0,R,0,0);g.clearRect(0,0,W,H);var m=mid(),c=rgb(FL[cur].c).map(function(v){return Math.round((v*.72+.28)*255)}).join(',');g.lineCap='round';
 strands=strands.filter(function(q){q.l+=q.s*dt;return q.l<1});
 strands.forEach(function(q){var e=q.l,k=e*e*(3-2*e),A=q.a+q.dir*e*2.6,i;g.beginPath();for(i=0;i<=14;i++){var u=i/14,aa=A-q.dir*u*q.z*(1.2-.3*e),rr=q.r+(q.r0-q.r)*Math.max(0,Math.min(1,k*1.15-u*.35)),x=m[0]+Math.cos(aa)*rr,y=m[1]+Math.sin(aa)*rr*.96;i?g.lineTo(x,y):g.moveTo(x,y)}g.lineWidth=q.w;g.strokeStyle='rgba('+c+','+q.o*Math.sin(Math.PI*Math.min(1,e*1.05))+')';g.stroke()});
 bits=bits.filter(function(b){b.l-=.016*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=.09*dt;b.vx*=.98;return b.l>0});bits.forEach(function(b){g.fillStyle='rgba('+c+','+b.l*.9+')';g.beginPath();g.arc(b.x,b.y,b.r*(.6+b.l*.5),0,6.283);g.fill()})}
var shown=.2;
function frame(now){requestAnimationFrame(frame);var dt=Math.max(.2,Math.min(4,(now-was)/16.7));was=now;if(!ok||!seen||d.hidden)return;var s=C.state;
 vel*=Math.pow(held?.93:.965,dt);if(Math.abs(vel)<.0006)vel=0;th+=vel*dt;var moving=vel!==0;s.th=moving||th?((th%6.28318)+6.28318)%6.28318||.0001:0;s.bl=Math.min(1.6,Math.abs(vel)*5.5);
 shown+=(grown()-shown)*(1-Math.pow(.86,dt));s.size=shown;if(s.p<1)s.p=Math.min(1,s.p+.012*dt+Math.abs(vel)*.05*dt);
 if(!held&&amt<=.02&&!calm){idle+=dt;if(idle>50){var a=now/520,m=mid();px=m[0]+Math.cos(a)*200;py=m[1]+Math.sin(a)*200;vel=.045;if(strands.length<12&&Math.random()<.2)sling(.05)}}
 odd^=1;if(moving||strands.length||bits.length||odd){C.draw(now/1000);threads(dt)}}
new IntersectionObserver(function(e){seen=e[0].isIntersecting}).observe(pit);
var rz;addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(size,120)});
flavor(FL.length>3?3:0);requestAnimationFrame(frame);window.pfSpin={add:add,state:function(){return{amt:amt,full:full,ok:ok}}};
})();
