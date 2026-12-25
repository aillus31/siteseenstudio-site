/* Bohicket Creek: the boat runs down the engraved chart as the page scrolls. */
(function(){
'use strict';
var root=document.documentElement,sec=document.querySelector('.creek');
if(!sec||root.className.indexOf('sail')<0)return;
var stage=sec.querySelector('.stage'),cv=document.getElementById('chart'),cx=cv.getContext('2d',{alpha:false});
var BASE=cv.getAttribute('data-map'),PAPER='#F6F0E1',T=1000,BEATS=11;
/* route in chart pixels, stored as steps from point to point */
var D=[4155,3318,-15,14,-16,12,-15,14,-15,13,-14,14,-14,14,-13,15,-11,17,-11,17,-9,18,-8,18,-7,19,-7,18,-7,19,-8,18,-9,18,-9,18,-10,17,-11,17,-12,16,-12,16,-13,16,-12,15,-12,16,-12,17,-11,16,-10,18,-8,18,-8,18,-6,19,-6,19,-6,19,-5,20,-6,19,-7,19,-8,18,-9,18,-10,17,-12,16,-12,16,-14,15,-14,14,-15,13,-16,12,-16,12,-16,12,-17,10,-17,10,-18,10,-17,10,-18,10,-17,10,-16,12,-16,12,-16,12,-14,14,-15,14,-13,14,-14,15,-12,16,-13,15,-13,16,-12,15,-13,16,-12,15,-13,16,-13,15,-13,15,-14,15,-13,15,-13,15,-14,14,-14,15,-13,15,-13,15,-13,15,-13,16,-12,16,-11,16,-11,17,-11,17,-9,17,-9,18,-9,18,-7,19,-7,19,-6,19,-5,19,-5,20,-4,19,-5,19,-4,20,-5,19,-6,19,-7,19,-7,19,-9,18,-10,17,-11,17,-12,16,-12,16,-12,16,-13,16,-12,15,-12,16,-12,16,-11,17,-11,16,-11,18,-10,17,-9,17,-9,18,-8,19,-8,18,-7,19,-6,19,-5,19,-4,20,-4,20,-1,19,-1,20,1,20,2,20,4,20,5,19,5,20,7,18,7,19,7,19,7,18,7,19,6,19,5,20,4,19,3,20,1,20,-1,20,-1,20,-3,20,-3,20,-3,19,-3,20,-3,20,-1,20,-1,20,0,20,2,20,3,20,3,19,5,20,5,19,5,19,6,19,7,19,7,19,7,18,9,18,10,18,11,17,12,16,13,15,15,13,16,12,17,11,17,10,18,8,19,8,18,8,19,7,18,8,18,9,17,10,16,12,14,14,12,16,9,18,6,19,2,20,0,20,-4,20,-7,19,-9,17,-11,17,-12,16,-13,15,-15,14,-14,13,-15,14,-16,13,-15,13,-15,13,-15,13,-15,13,-15,14,-14,13,-15,14,-14,15,-14,14,-14,14,-14,14,-14,14,-15,13,-16,13,-16,11,-17,11,-18,9,-19,7,-19,6,-19,4,-20,2,-20,1,-20,-1,-20,-1,-20,-1,-20,-2,-20,-2,-20,-1,-20,0,-20,2,-20,2,-19,5,-19,6,-19,7,-17,10,-17,11,-16,12,-15,13,-14,14,-13,15,-13,16,-11,17,-10,17,-10,17,-9,18,-7,19,-8,18,-6,19,-7,19,-7,19,-8,18,-9,18,-9,18,-12,16,-12,16,-14,14,-15,14,-16,11,-18,9,-19,6,-20,4,-20,0,-20,-2,-19,-4,-19,-6,-18,-8,-18,-10,-17,-10,-16,-12,-16,-12,-16,-12,-15,-13,-16,-13,-15,-12,-16,-13,-15,-13,-16,-11,-17,-12,-17,-11,-17,-10,-18,-9,-18,-8,-19,-7,-19,-5,-20,-4,-19,-2,-20,0,-20,2,-20,4,-19,7,-18,9,-17,10,-16,12,-16,12,-14,14,-15,13,-14,15,-14,14,-13,15,-14,15,-13,15,-13,15,-13,15,-13,15,-13,15,-13,16,-14,14,-13,15,-14,15,-14,14,-15,13,-15,13,-15,13,-16,12,-16,12,-17,11,-17,11,-17,11,-17,10,-16,11,-17,11,-16,12,-16,13,-15,13,-15,13,-15,13,-14,15,-14,14,-13,15,-13,15,-13,15,-12,16,-11,17,-10,17,-8,18,-8,19,-6,19,-5,19,-3,20,-3,20,-1,20,-1,20,0,20,2,20,2,20,4,19,5,20,6,19,8,18,9,18,11,17,12,16,12,16,13,15,13,15,14,14,14,15,14,14,13,15,14,14,14,15,13,14,14,15,12,16,12,16,11,17,10,17,8,18,7,19,5,20,3,19,3,20,1,20,1,20,1,20,0,20,1,20,1,20,1,20,3,20,2,20,5,19,5,19,7,19,8,18,10,18,11,17,12,16,12,15,14,15,13,15,14,15,13,14,14,15,14,14,14,15,13,14,14,15,13,15,13,15,13,15,13,16,13,15,12,16,12,16,13,16,12,15,12,16,12,16,12,16,12,16,12,16,12,16,13,16,12,16,12,16,12,16,12,16,12,16,12,16,12,16,12,16,12,16,12,16,13,15,13,15,13,15,13,15,14,14,15,14,14,14,16,13,15,13,16,12,16,12,16,12,16,11,17,11,17,12,16,10,18,10,17,10,18,10,17,9,18,9,18,8,19,8,18,8,18,8,19,8,18,8,19,8,18,8,19,7,18,8,18,8,19,7,18,8,19,8],R=[],i,x=0,y=0;for(i=0;i<D.length;i+=2){x+=D[i];y+=D[i+1];R.push([x,y]);}
var N=R.length-1,have={};'2-2 3-2 4-2 5-2 1-3 2-3 3-3 4-3 5-3 1-4 2-4 3-4 4-4 5-4 0-5 1-5 2-5 3-5 4-5 5-5 0-6 1-6 2-6 3-6 4-6 0-7 1-7 2-7 3-7 4-7 0-8 1-8 2-8 3-8 0-9 1-9 2-9 3-9 0-10 1-10 2-10 3-10'.split(' ').forEach(function(k){have[k]=1;});
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function mix(a,b,t){return a+(b-a)*t;}
function outC(t){return 1-Math.pow(1-t,3);}
function inC(t){return t*t*(1.4*t-.4)>0?t*t*(1.4*t-.4):0;}
/* smooth curve through the key points, never overshooting (Fritsch-Carlson) */
function curve(X,Y){var n=X.length,d=[],m=[],k,a,b;for(k=0;k<n-1;k++)d.push((Y[k+1]-Y[k])/(X[k+1]-X[k]));
  m[0]=0;m[n-1]=0;for(k=1;k<n-1;k++)m[k]=d[k-1]*d[k]<=0?0:2/(1/d[k-1]+1/d[k]);
  return function(v){if(v<=X[0])return Y[0];if(v>=X[n-1])return Y[n-1];k=0;while(v>X[k+1])k++;var h=X[k+1]-X[k],t=(v-X[k])/h,t2=t*t,t3=t2*t;
    return (2*t3-3*t2+1)*Y[k]+(t3-2*t2+t)*h*m[k]+(-2*t3+3*t2)*Y[k+1]+(t3-t2)*h*m[k+1];};}
/* beat, where on the creek, zoom, boat across, boat down, how far the camera lets go of the boat */
var KEYS={
 phone:[[0,0,.52,.24,.42,0],[1.2,.075,.5,.5,.36,0],[2.3,.19,.44,.5,.36,0],[5,.415,.42,.5,.38,0],[5.6,.475,.44,.27,.36,0],[6.25,.53,.44,.27,.36,0],[7,.612,.56,.4,.4,0],[7.6,.632,.56,.36,.4,0],[8.3,.69,.54,.34,.36,0],[9.3,.925,.46,.27,.25,0],[10.1,1,.44,.26,.22,0],[10.75,1,.0,.5,.37,1],[11,1,.0,.5,.37,1]],
 desk:[[0,0,.62,.55,.68,0],[1.2,.075,.62,.68,.42,0],[2.3,.19,.56,.62,.46,0],[5,.415,.54,.6,.5,0],[5.6,.475,.54,.58,.46,0],[6.25,.53,.54,.58,.46,0],[7,.603,1,.68,.46,0],[7.6,.628,1,.68,.46,0],[8.3,.69,.72,.62,.42,0],[9.3,.925,.6,.58,.3,0],[10.1,1,.58,.6,.3,0],[10.75,1,.0,.7,.5,1],[11,1,.0,.7,.5,1]]};
var WHOLE={x0:850,y0:3150,x1:4350,y1:10350},K={},wide,W,H,SH,dpr,secTop,beat,all=new Image(),imgs={},dirty=true;
function layout(){
  wide=innerWidth>=900||innerWidth>=600&&innerHeight<=520;WHOLE.y1=wide?10800:10350;var b=cv.getBoundingClientRect();W=Math.round(b.width);H=Math.round(b.height);SH=wide?H:H*.86;
  dpr=Math.min(window.devicePixelRatio||1,2);cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
  var fit=Math.min((wide?W*.52:W*.92)/(WHOLE.x1-WHOLE.x0),(SH*(wide?.94:innerWidth>600?.9:.7))/(WHOLE.y1-WHOLE.y0));
  var k=KEYS[wide?'desk':'phone'],xs=k.map(function(a){return a[0];}),z=wide?clamp(innerWidth/1440,.85,1.35):clamp(innerWidth/390,.85,1.5);
  function col(j,f){return curve(xs,k.map(function(a){return f?f(a[j]):a[j];}));}
  if(!wide&&innerWidth>600)k=k.map(function(a){return a[5]?[a[0],a[1],a[2],a[3],.47,1]:a;});
  K={t:col(1),z:col(2,function(v){return Math.log(v?v*z:fit);}),ax:col(3),ay:col(4),free:col(5)};
  var r=sec.getBoundingClientRect();secTop=r.top+(window.pageYOffset||root.scrollTop)-parseFloat(getComputedStyle(root).getPropertyValue('--head'));
  beat=(sec.offsetHeight-stage.offsetHeight)/BEATS;dirty=true;if(typeof log!=='undefined'&&log){perch();log.forEach(function(o){if(o.on)rise(o);});}
}
function at(t){var f=clamp(t,0,1)*N,k=Math.min(N-1,Math.floor(f)),u=f-k;return [mix(R[k][0],R[k+1][0],u),mix(R[k][1],R[k+1][1],u)];}
function tile(k){var o=imgs[k];if(!o){o=imgs[k]=new Image();o.decoding='async';o.onload=function(){(o.decode?o.decode():Promise.resolve()).catch(function(){}).then(function(){o.ok=performance.now();dirty=true;wake();});};o.src=url(k);}return o.ok?o:null;}
function url(k){return window.__MAP&&window.__MAP[k]||BASE+k+'.webp';}
function whole(){if(!all.getAttribute('src')){all.onload=function(){all.ok=1;dirty=true;wake();};all.src=url('all');}}
/* the boat, seen from above */
function boat(px,py,ang,L){
  var c=cx,b=L*.31;c.save();c.translate(px+L*.03,py+L*.1);c.rotate(ang);hull(L,b);c.fillStyle='rgba(18,33,63,.2)';c.fill();c.restore();c.save();c.translate(px,py);c.rotate(ang);
  c.fillStyle='#12213F';c.fillRect(-L*.6,-b*.17,L*.12,b*.34);
  hull(L,b);c.fillStyle='#FFFEFA';c.fill();c.lineWidth=Math.max(1,L*.035);c.strokeStyle='#12213F';c.stroke();
  c.save();c.scale(.76,.66);c.translate(-L*.015,0);hull(L,b);c.fillStyle='#E9E3D2';c.fill();c.restore();
  c.fillStyle='#FFFEFA';c.strokeStyle='#12213F';c.lineWidth=Math.max(.8,L*.024);c.beginPath();
  if(c.roundRect)c.roundRect(-L*.23,-b*.33,L*.3,b*.66,b*.1);else c.rect(-L*.23,-b*.33,L*.3,b*.66);c.fill();c.stroke();
  c.restore();
}
function hull(L,b){var c=cx;c.beginPath();c.moveTo(L*.5,0);c.bezierCurveTo(L*.36,-b*.36,L*.16,-b*.5,-L*.1,-b*.5);c.lineTo(-L*.49,-b*.43);c.lineTo(-L*.49,b*.43);c.lineTo(-L*.1,b*.5);c.bezierCurveTo(L*.16,b*.5,L*.36,b*.36,L*.5,0);c.closePath();}
var soft=false;
function draw(P,speed){soft=false;
  var t=K.t(P),z=Math.exp(K.z(P)),fr=K.free(P),p=at(t),ax=K.ax(P)*W,ay=K.ay(P)*SH;
  var bx=p[0]-0,by=p[1],mx=wide?3400:3150,my=(WHOLE.y0+WHOLE.y1)/2;
  var lx=mix(bx,mx,fr),ly=mix(by,my,fr),s=z*dpr,ox=ax*dpr-lx*s,oy=ay*dpr-ly*s;
  cx.setTransform(1,0,0,1,0,0);cx.fillStyle=PAPER;cx.fillRect(0,0,cv.width,cv.height);cx.imageSmoothingEnabled=true;cx.imageSmoothingQuality='high';
  var x0=-ox/s,y0=-oy/s,x1=x0+cv.width/s,y1=y0+cv.height/s,near=clamp((s-.2)/.16,0,1),miss=near<1,tx,ty,k,im,list=[];
  if(near>0)for(ty=Math.floor(y0/T);ty<=Math.floor(y1/T);ty++)for(tx=Math.floor(x0/T);tx<=Math.floor(x1/T);tx++){k=tx+'-'+ty;if(have[k]){im=tile(k);if(im)list.push([im,tx,ty]);else miss=true;}}
  if(miss&&all.ok)cx.drawImage(all,ox,oy,8600*s,11300*s);
  for(i=0;i<list.length;i++){var fresh=clamp((performance.now()-list[i][0].ok)/280,0,1);if(fresh<1)soft=true;cx.globalAlpha=near*fresh;cx.drawImage(list[i][0],Math.floor(ox+list[i][1]*T*s),Math.floor(oy+list[i][2]*T*s),Math.ceil(T*s)+1,Math.ceil(T*s)+1);}cx.globalAlpha=1;
  /* the sheet fades into the paper at its own edges */
  if(ox>-400*s){var g=cx.createLinearGradient(ox,0,ox+620*s,0);g.addColorStop(0,PAPER);g.addColorStop(1,'rgba(246,240,225,0)');cx.fillStyle=g;cx.fillRect(ox-2,0,622*s,cv.height);}
  if(ox+8600*s<cv.width+400*s){var g2=cx.createLinearGradient(ox+7900*s,0,ox+8600*s,0);g2.addColorStop(0,'rgba(246,240,225,0)');g2.addColorStop(1,PAPER);cx.fillStyle=g2;cx.fillRect(ox+7900*s,0,702*s,cv.height);}
  if(oy+11300*s<cv.height+400*s){var g3=cx.createLinearGradient(0,oy+10700*s,0,oy+11300*s);g3.addColorStop(0,'rgba(246,240,225,0)');g3.addColorStop(1,PAPER);cx.fillStyle=g3;cx.fillRect(0,oy+10700*s,cv.width,602*s);}
  /* the run so far, inked on the chart; the rest dotted */
  var n=t*N,j;cx.lineJoin=cx.lineCap='round';
  cx.beginPath();for(j=Math.floor(n);j<=N;j+=2){k=R[j];j===Math.floor(n)?cx.moveTo(p[0]*s+ox,p[1]*s+oy):cx.lineTo(k[0]*s+ox,k[1]*s+oy);}
  cx.setLineDash([.1,7*dpr]);cx.lineWidth=2.4*dpr;cx.strokeStyle='rgba(149,80,31,.75)';cx.stroke();cx.setLineDash([]);
  cx.beginPath();cx.moveTo(R[0][0]*s+ox,R[0][1]*s+oy);for(j=1;j<=n;j++)cx.lineTo(R[j][0]*s+ox,R[j][1]*s+oy);cx.lineTo(p[0]*s+ox,p[1]*s+oy);
  /* where the trip leaves from is not on their site, so the line has no starting point: it fades in along the creek */
  var F=Math.round(N*.3),ink=cx.createLinearGradient(R[0][0]*s+ox,R[0][1]*s+oy,R[F][0]*s+ox,R[F][1]*s+oy);ink.addColorStop(0,'rgba(149,80,31,0)');ink.addColorStop(.35,'rgba(149,80,31,0)');ink.addColorStop(1,'#95501F');
  cx.lineWidth=2.6*dpr;cx.strokeStyle=ink;cx.stroke();
  /* wake, only while she is moving */
  var L=(wide?62:50)*mix(1,.5,fr)*dpr,w=clamp(speed*2.2,0,1)*(1-fr);
  if(w>.02){for(var sd=-1;sd<=1;sd+=2){for(j=1;j<16;j++){var a=at(t-j*L*.13/s/20/N),b2=at(t-(j+1)*L*.13/s/20/N),dx=a[0]-b2[0],dy=a[1]-b2[1],q=Math.hypot(dx,dy)||1,o1=sd*(L*.1+j*L*.028),o2=sd*(L*.1+(j+1)*L*.028);
    cx.beginPath();cx.moveTo(a[0]*s+ox-dy/q*o1,a[1]*s+oy+dx/q*o1);cx.lineTo(b2[0]*s+ox-dy/q*o2,b2[1]*s+oy+dx/q*o2);cx.lineWidth=L*.055;cx.strokeStyle='rgba(255,255,255,'+(w*.95*(1-j/16)).toFixed(3)+')';cx.stroke();}}}
  var f1=at(t+.006),f0=at(t-.006),h=Math.atan2(f1[1]-f0[1],f1[0]-f0[0]);
  boat(p[0]*s+ox,p[1]*s+oy,h,L);
  colony(P,z,ox/dpr,oy/dpr);view={x:ox/dpr,y:oy/dpr,s:s/dpr};
}
/* the rookery: terns lift off Deveaux Bank as the boat comes in, and shrink with the chart as the camera pulls away */
var nest=stage.querySelector('.terns'),terns=[],up=null;
(function(){var im=nest.querySelectorAll('img'),n=22,q,e,c;for(q=0;q<n;q++){e=document.createElement('div');c=im[q%2].cloneNode();var a=q*2.39996+.5,h=(a*57.2958+58-100)%360;c.style.transform='rotate('+h.toFixed(0)+'deg)';
  e.className='t';e.appendChild(c);e.style.animationDelay=(-q*.83).toFixed(2)+'s';e.style.animationDuration=(4.6+(q*7%5)*.55).toFixed(2)+'s';nest.appendChild(e);
  terns.push({e:e,a:a,r:.2+.8*Math.sqrt((q+.6)/n),k:.74+.62*((q*.618)%1),d:.62*((q*.755)%1)});}})();
function colony(P,z,ox,oy){var on=P>8.7;if(on!==up){up=on;nest.style.visibility=on?'visible':'hidden';}if(!on)return;
  var Z=Math.exp(K.z(10.1)),rx=wide?760:520,ry=wide?560:560;terns.forEach(function(b){var u=clamp((P-8.8-b.d)/1,0,1),e=outC(u),a=b.a+.9*e+.16*(P-9.6),r=.1+.9*e,k=(.3+.7*e)*b.k*z/Z;
  b.e.style.opacity=clamp(u*5,0,1).toFixed(2);b.e.style.transform='translate3d('+((2500+Math.cos(a)*r*b.r*rx)*z+ox).toFixed(1)+'px,'+((9640+Math.sin(a)*r*b.r*ry)*z+oy).toFixed(1)+'px,0) scale('+k.toFixed(3)+')';});}
var cur=null;
/* birds and prints that lean in over the chart */
var birds=[].map.call(stage.querySelectorAll('.b'),function(e){function n(a){return (e.getAttribute(a)||'0,0,0').split(',').map(Number);}
  return {e:e,a:n('data-in'),z:n('data-out'),f:n('data-from'),t:n('data-to'),w:e.getAttribute('data-wide')?n('data-wide'):null,d:+(e.getAttribute('data-drift')||0),on:null};});
var born=performance.now(),intro=0,tx=0,ty=0,hx=0,hy=0;
function fly(P){var vw=innerWidth/100,vh=stage.offsetHeight/100;birds.forEach(function(b){
  if(!b.got&&P>b.a[0]-1.7){b.got=true;[].forEach.call(b.e.querySelectorAll('img[data-src]'),function(m){if(m.dataset.srcset)m.srcset=m.dataset.srcset;m.src=m.dataset.src;m.removeAttribute('data-src');});}
  var on=P>b.a[0]&&P<b.z[1];if(on!==b.on){b.on=on;b.e.style.visibility=on?'visible':'hidden';}if(!on)return;
  var u=b.a[0]<0?1-outC(intro):1-outC(clamp((P-b.a[0])/(b.a[1]-b.a[0]),0,1)),v=inC(clamp((P-b.z[0])/(b.z[1]-b.z[0]),0,1)),m=((P-b.a[0])/(b.z[1]-b.a[0])-.5)*b.d;
  var T=wide&&b.w||b.t;
  var near=b.p||(b.p=.5+b.e.offsetWidth/innerWidth*1.6);
  b.e.style.transform='translate3d('+((b.f[0]*u+T[0]*v)*vw-hx*near).toFixed(1)+'px,'+((b.f[1]*u+T[1]*v+m)*vh-hy*near).toFixed(1)+'px,0) rotate('+(b.f[2]*u+T[2]*v).toFixed(2)+'deg)';});}
var fade=stage.querySelector('.fade'),risen='';
function rise(o){if(wide)return;var h=0,cs=getComputedStyle(o.e);[].forEach.call(o.e.children,function(c){var r=c.offsetTop;h=h?Math.min(h,r):r;});var need=o.e.offsetHeight-h+92,v=Math.round(fade.offsetHeight-need)+'px';if(v!==risen){risen=v;fade.style.setProperty('--rise',v);}}
/* on a phone the osprey always hovers just above the headline, whatever the height of the screen */
function perch(){var o=stage.querySelector('.b-osprey'),h=stage.querySelector('.entry h1');if(wide||innerWidth>=600){o.style.removeProperty('top');o.style.removeProperty('width');return;}
  var room=h.offsetParent.offsetParent.offsetTop+h.offsetParent.offsetTop+h.offsetTop-14,w=Math.min(Math.max(.62*innerWidth,Math.min(.8*innerWidth,(room+14)/1.664)),room/.915);
  o.style.setProperty('width',w.toFixed(1)+'px','important');o.style.setProperty('top',(room-w*1.664).toFixed(1)+'px','important');}
var log=[].map.call(stage.querySelectorAll('.entry'),function(e){var a=e.getAttribute('data-at').split(',').map(Number);return {e:e,a:a[0],z:a[1],on:null};});
var words=[].map.call(stage.querySelectorAll('.w'),function(e){var a=e.getAttribute('data-at').split(',').map(Number);return {e:e,a:a[0],z:a[1],on:null};});
function mark(l,c,P){l.forEach(function(o){var on=P>=o.a&&P<o.z;if(on!==o.on){o.on=on;o.e.classList.toggle(c,on);if(c==='is-on'){o.e.inert=!on;if(on)rise(o);}}});}
/* bring your camera: tap a bird, keep the print. At the end every print is pinned to the chart where it was taken */
var SHOTS={osprey:['the osprey',.33,.72,.8],osprey2:['the osprey',.33,.72,.8],eagle:['the eagle',.23,.29,.44],pelican:['the pelican',.63,.25,.72],dolphins:['the dolphins',.56,.5,.8],heron:['the heron',.36,.3,.62],gull:['the gulls',.27,.33,.58],skimmer:['the skimmer',.32,.72,.6],oyster:['the oystercatcher',.3,.45,.5]};
var ALL=8,taken=[],view=null,cam=stage.querySelector('.cam'),camB=cam.querySelector('button'),camT=cam.querySelector('.cam-t'),pins=stage.querySelector('.pins'),lines=pins.querySelector('svg'),flash=stage.querySelector('.flash'),got=stage.querySelector('.got');
var aims=[];birds.forEach(function(b){var k=(b.e.className.match(/b-(\w+)/)||[])[1],s=SHOTS[k];if(!s)return;
  var im=b.e.querySelector('img'),r=im.width/im.height||1,q=document.createElement('button');q.type='button';q.className='aim';q.setAttribute('aria-label','Take a picture of '+s[0]);
  var nw=+im.getAttribute('width'),nh=+im.getAttribute('height'),w=s[3];q.style.cssText='left:'+((s[1]-w/2)*100).toFixed(1)+'%;top:'+((s[2]-w/2*nw/nh)*100).toFixed(1)+'%;width:'+(w*100)+'%;height:'+(w*nw/nh*100).toFixed(1)+'%';
  if(k==='osprey2')q.style.left=((1-s[1]-w/2)*100).toFixed(1)+'%';
  b.e.appendChild(q);var o={b:b,k:k.replace('2',''),s:s,q:q,im:im,flip:k==='osprey2'};aims.push(o);q.addEventListener('click',function(){shoot(o);});});
function has(k){return taken.some(function(o){return o.k===k;});}
function shoot(o){
  if(has(o.k)||!o.im.complete||!o.im.naturalWidth)return;
  var r=o.q.getBoundingClientRect(),c=cv.getBoundingClientRect(),st=stage.getBoundingClientRect(),d=document.createElement('canvas'),g=d.getContext('2d'),S=280,k=S/r.width,n=o.im.naturalWidth,w=o.s[3]*n;d.width=d.height=S;
  g.fillStyle='#cfe0da';g.fillRect(0,0,S,S);g.drawImage(cv,(r.left-c.left)*dpr,(r.top-c.top)*dpr,r.width*dpr,r.height*dpr,0,0,S,S);
  if(o.flip){g.translate(S,0);g.scale(-1,1);}
  g.drawImage(o.im,-(o.s[1]*n-w/2)*S/w,-(o.s[2]*o.im.naturalHeight-w/2)*S/w,n*S/w,o.im.naturalHeight*S/w);
  var e=document.createElement('div');e.className='snap';e.appendChild(d);pins.appendChild(e);
  var it={k:o.k,e:e,t:K.t(cur||0),b:cur||0,fly:true,x:0,y:0};taken.push(it);taken.sort(function(a,b){return a.t-b.t;});
  o.q.classList.add('done');aims.forEach(function(a){if(a.k===o.k)a.q.classList.add('done');});
  flash.animate([{opacity:.95},{opacity:0}],{duration:520,easing:'ease-out'});
  /* the print jumps up, waits a moment, then slips into the camera */
  var z=e.offsetWidth,cb=camB.getBoundingClientRect(),X=r.left-st.left+r.width/2-z/2,Y=r.top-st.top+r.height/2-z/2,big=Math.min(2.4,r.width/z);
  X=clamp(X,z*(big-1)/2+10,W-z-z*(big-1)/2-10);
  var to=cb.width?'translate('+(cb.left-st.left+18-z/2).toFixed(0)+'px,'+(cb.top-st.top+18-z/2).toFixed(0)+'px) scale(.16) rotate(-14deg)':'translate('+X+'px,'+(-z)+'px) scale(.3)';
  e.style.visibility='visible';
  e.animate([{transform:'translate('+X+'px,'+Y+'px) scale('+big+') rotate(0deg)',opacity:1},{transform:'translate('+X+'px,'+(Y-10)+'px) scale('+big*.96+') rotate(-4deg)',opacity:1,offset:.2,easing:'ease-in-out'},{transform:'translate('+X+'px,'+(Y-12)+'px) scale('+big*.96+') rotate(-4deg)',opacity:1,offset:.55,easing:'cubic-bezier(.6,0,.7,.4)'},{transform:to,opacity:.9}],{duration:1250}).finished.then(function(){it.fly=false;e.style.visibility='';count(true);dirty=true;wake();});
  count();
}
function count(pop){var n=taken.length;camT.textContent=n?n+' of '+ALL:'Tap a bird, take its picture';camB.setAttribute('aria-label',n?'See your '+n+' picture'+(n>1?'s':'')+' on the chart':'Take a picture');
  got.textContent=n===ALL?'You got all 8. Here they are, where you took them.':n?'Your picture'+(n>1?'s':'')+', right where you took '+(n>1?'them.':'it.'):'';
  if(pop)camB.animate([{scale:1},{scale:1.16},{scale:1}],{duration:320,easing:'ease-out'});}
camB.addEventListener('click',function(){if(taken.length){scrollTo({top:secTop+10.9*beat,behavior:'smooth'});return;}var a=aims.filter(function(o){return o.b.on&&!has(o.k);}).pop();if(a)shoot(a);});
var camOn=null,pinOn=null;
function pin(P){
  var on=P>.95&&P<10.3;if(on!==camOn){camOn=on;cam.classList.toggle('on',on);}
  var show=P>10.15&&taken.length>0;if(show!==pinOn){pinOn=show;pins.classList.toggle('on',show);}
  if(!show||!view)return;
  var say=got.previousElementSibling,top=wide?26:12,end=wide?H-24:Math.min(H*.74,say.getBoundingClientRect().top-stage.getBoundingClientRect().top-12),pad=wide?12:7,z=Math.min(wide?118:innerWidth>599?92:70,(end-top)/4-pad),h=z,gap=h+pad,bot=end-h,L=[],Q=[];
  taken.forEach(function(o,i){o.e.style.width=z+'px';var p=at(o.t);o.ax=p[0]*view.s+view.x;o.ay=p[1]*view.s+view.y;(i%2?L:Q).push(o);});
  [L,Q].forEach(function(c,side){var y=top;c.forEach(function(o){o.y=Math.max(y,o.ay-h/2);y=o.y+gap;o.x=side?W-z-(wide?46:14):(wide?W*.5:14);});
    y=bot;for(var j=c.length-1;j>=0;j--){c[j].y=Math.min(c[j].y,y);y=c[j].y-gap;}});
  var out='';taken.forEach(function(o,i){if(o.fly)return;var e=outC(clamp((P-10.2-i*.03)/.42,0,1)),x=mix(o.ax-z/2,o.x,e),y=mix(o.ay-h/2,o.y,e);
    o.e.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) scale('+(.15+.85*e).toFixed(3)+') rotate('+((i%2?-1:1)*(2+i%3)*e).toFixed(1)+'deg)';o.e.style.opacity=clamp(e*3,0,1);
    out+='<path d="M'+o.ax.toFixed(1)+' '+o.ay.toFixed(1)+'L'+(x+z/2).toFixed(1)+' '+(y+h/2).toFixed(1)+'"/><circle cx="'+o.ax.toFixed(1)+'" cy="'+o.ay.toFixed(1)+'" r="'+(4*e).toFixed(1)+'"/>';});
  lines.innerHTML=out;
}
count();
/* one clock for everything, so nothing jerks */
var last=0,run=false,spd=0,far=null,loaded=false;
function goal(){return clamp(((window.pageYOffset||root.scrollTop)-secTop)/beat,0,BEATS);}
function step(now){
  var dt=Math.min(.05,(now-last)/1000||.016);last=now;var g=goal(),was=cur;if(cur===null)cur=g;
  if(Math.abs(g-cur)>2.5)cur=g+(cur<g?-2.5:2.5);
  cur+=(g-cur)*(1-Math.exp(-dt*7.5));if(Math.abs(g-cur)<.0006)cur=g;
  if(intro<1){intro=clamp((now-born-150)/1700,0,1);dirty=true;}
  var v=was===null?0:Math.abs(K.t(cur)-K.t(was))/dt;spd+=(v*14-spd)*(1-Math.exp(-dt*5));
  var lean=Math.abs(tx-hx)+Math.abs(ty-hy)>.05;if(lean){hx+=(tx-hx)*(1-Math.exp(-dt*4));hy+=(ty-hy)*(1-Math.exp(-dt*4));}
  if(lean&&was===cur&&!dirty&&spd<=.004)fly(cur);
  if(was!==cur||dirty||spd>.004){draw(cur,spd);fly(cur);mark(log,'is-on',cur);mark(words,'on',cur);pin(cur);dirty=intro<1||soft;}
  var leg=Math.floor(cur*2);if(leg!==far){far=leg;if(loaded)ahead(K.t(cur));if(cur>.3)whole();}
  if(cur!==g||spd>.004||dirty||lean||intro<1)requestAnimationFrame(step);else run=false;
}
function wake(){if(!run){run=true;last=performance.now();requestAnimationFrame(step);}}
addEventListener('scroll',function(){wake();},{passive:true});
if(matchMedia('(hover:hover) and (pointer:fine)').matches)stage.addEventListener('pointermove',function(e){tx=(e.clientX/innerWidth-.5)*16;ty=(e.clientY/innerHeight-.5)*12;wake();},{passive:true});
var rw=innerWidth,rh=innerHeight;addEventListener('resize',function(){if(innerWidth!==rw||Math.abs(innerHeight-rh)>140||wide){rw=innerWidth;rh=innerHeight;layout();wake();}});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){layout();wake();});
addEventListener('load',function(){layout();loaded=true;wake();setTimeout(function(){ahead(K.t(cur||0));},500);});
layout();wake();
/* fetch the chart a little ahead of the boat, never all at once */
function ahead(t){for(var q=Math.floor(t*N);q<=Math.min(N,(t+.2)*N);q+=9){var a=R[q],z=Math.exp(K.z(cur||0)),rx=W/z*.6,ry=H/z*.6;rx=Math.min(rx,1500);ry=Math.min(ry,900);for(var ty=Math.floor((a[1]-ry)/T);ty<=Math.floor((a[1]+ry)/T);ty++)for(var tx=Math.floor((a[0]-rx)/T);tx<=Math.floor((a[0]+rx)/T);tx++)if(have[tx+'-'+ty])tile(tx+'-'+ty);}}
window.__creek={beat:function(b){return secTop+b*beat;},now:function(){return cur;}};
})();
