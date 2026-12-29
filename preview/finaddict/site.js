(function(){
var d=document,b=d.body,$=function(s,r){return(r||d).querySelector(s)},$$=function(s,r){return[].slice.call((r||d).querySelectorAll(s))};
var calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
// menu
var burger=$('.burger'),menu=$('#menu');
function setMenu(o){menu.hidden=!o;b.classList.toggle('menu-open',o);b.style.overflow=o?'hidden':'';burger.setAttribute('aria-expanded',o)}
burger.addEventListener('click',function(){setMenu(menu.hidden)});
d.addEventListener('keydown',function(e){if(e.key==='Escape'&&!menu.hidden){setMenu(false);burger.focus()}});
menu.addEventListener('click',function(e){if(e.target.closest('a'))setMenu(false)});
// opening: the drawn tail turns into the real one, then the picture opens up
var open=$('#open'),TAIL=[[414.0, 804.0], [419.3, 807.9], [424.5, 811.6], [429.6, 815.3], [434.8, 818.9], [440.0, 822.6], [445.3, 826.5], [450.7, 830.7], [456.2, 835.1], [462.0, 840.0], [468.0, 845.3], [474.3, 850.9], [480.7, 856.8], [487.3, 863.0], [493.9, 869.3], [500.5, 875.9], [507.1, 882.5], [513.6, 889.2], [520.0, 896.0], [526.3, 903.0], [532.8, 910.4], [539.2, 918.1], [545.6, 925.9], [552.0, 933.6], [558.1, 941.3], [564.0, 948.6], [569.7, 955.6], [575.0, 962.0], [579.9, 968.0], [584.5, 973.8], [588.8, 979.4], [592.9, 984.7], [596.8, 989.6], [600.6, 994.3], [604.4, 998.6], [608.2, 1002.5], [612.0, 1006.0], [615.8, 1008.9], [619.6, 1011.3], [623.3, 1013.1], [626.9, 1014.7], [630.6, 1015.9], [634.1, 1017.1], [637.7, 1018.2], [641.4, 1019.5], [645.0, 1021.0], [635.6, 1020.4], [626.4, 1019.9], [617.2, 1019.3], [608.0, 1018.8], [598.8, 1018.2], [589.4, 1017.7], [579.9, 1017.1], [570.1, 1016.6], [560.0, 1016.0], [549.5, 1015.4], [538.6, 1014.9], [527.3, 1014.3], [515.9, 1013.7], [504.4, 1013.1], [493.0, 1012.5], [481.7, 1012.0], [470.7, 1011.5], [460.0, 1011.0], [449.7, 1010.6], [439.6, 1010.2], [429.8, 1009.9], [420.1, 1009.5], [410.5, 1009.2], [400.9, 1008.9], [391.3, 1008.6], [381.7, 1008.3], [372.0, 1008.0], [375.6, 1003.6], [379.3, 999.4], [383.1, 995.1], [386.8, 990.9], [390.5, 986.7], [394.1, 982.3], [397.6, 977.8], [400.9, 973.0], [404.0, 968.0], [406.9, 962.7], [409.7, 957.1], [412.4, 951.4], [414.9, 945.4], [417.3, 939.4], [419.5, 933.3], [421.6, 927.2], [423.4, 921.0], [425.0, 915.0], [426.5, 909.0], [427.8, 902.9], [429.0, 896.9], [430.0, 890.7], [430.7, 884.6], [431.3, 878.5], [431.5, 872.3], [431.4, 866.2], [431.0, 860.0], [430.1, 853.8], [428.8, 847.6], [427.0, 841.4], [425.0, 835.2], [422.8, 828.9], [420.5, 822.7], [418.2, 816.5], [416.0, 810.2]],draw=null,heroEnd=60;
if(open){
 var stage=$('.stage'),scene=$('.scene'),cv=$('canvas',stage),x=cv.getContext('2d'),hero=$('.hero'),wel=$('.welcome'),im=new Image(),W,H,R,sc,ox,oy,last=-1,intro=0,place=null;
 var DT=[415,806],PT=[693,374],K=.4533,C=[505,945]; // tip of the drawn tail, tip of the photo tail (1800 px photo), photo px to drawing units, middle of the drawn tail
 var cl=function(v){return v<0?0:v>1?1:v},ease=function(t){return t*t*(3-2*t)},seg=function(p,a,z){return cl((p-a)/(z-a))};
 function size(){W=stage.clientWidth;H=stage.clientHeight;R=Math.min(devicePixelRatio||1,2);cv.width=W*R;cv.height=H*R;var wide=W>=900;
  if(wide){sc=Math.min((H-90)/720,W*.5/860);ox=W-1062*sc-W*.012;oy=H-1128*sc-H*.03}
  else{var top=hero.offsetHeight,room=H-top;var nc=room<.44*770;sc=Math.min(W/790,(room-14)/(nc?690:770));ox=W/2-606*sc;if(H<500&&W>H){sc=Math.min(W*.46/860,(H-20)/760);ox=W-1062*sc-8}oy=H-1118*sc;stage.classList.toggle('nocloud',H<500&&W>H||nc)}
  last=-1;heroEnd=H*.6;draw();if(place)place()}
 draw=function(){var r=open.getBoundingClientRect(),p=0;b.classList.toggle('go',r.top<-H*.7);if(p===last)return;last=p;
  var fade=1-seg(p,.05,.24);hero.style.opacity=fade;hero.style.transform='translateY('+(-60*(1-fade))+'px)';hero.style.visibility=fade<=0?'hidden':'visible';
  var z=ease(seg(p,.04,.62)),wide=W/H>1.1,end=wide?Math.max(W/1800,H/1013)*1.12:W/680;
  var k0=K*sc,S=Math.exp(Math.log(end/k0)*z);if(end<k0)S=1;
  var t0=[ox+C[0]*sc,oy+C[1]*sc],t1=[W*(wide?.55:.44),H*(wide?.5:.45)],tx=t0[0]+(t1[0]-t0[0])*z,ty=t0[1]+(t1[1]-t0[1])*z;
  scene.style.transform='translate('+(tx-C[0]*sc*S)+'px,'+(ty-C[1]*sc*S)+'px) scale('+sc*S+')';
  x.setTransform(R,0,0,R,0,0);x.clearRect(0,0,W,H);
  var a=Math.max(intro,seg(p,.03,.14)); // the front tail in the drawing already holds the real one
  if(!a||!im.complete||!im.naturalWidth){wel.style.opacity=0;return}
  var grow=S*Math.exp(ease(seg(p,.24,.7))*3.6),u=sc*grow,full=p>=.7,cu=1-seg(p,.03,.34),ps=K*sc*S*(1-.2*cu),rot=.27*cu;
  var px=tx+(DT[0]-C[0])*sc*S-PT[0]*ps,py=ty+(DT[1]-C[1])*sc*S-PT[1]*ps;
  x.save();x.globalAlpha=a;
  if(!full){x.beginPath();TAIL.forEach(function(q,i){var X=tx+(q[0]-C[0])*u,Y=ty+(q[1]-C[1])*u;i?x.lineTo(X,Y):x.moveTo(X,Y)});x.closePath();x.save();x.clip()}
  x.fillStyle='#08212f';x.fillRect(0,0,W,H);
  if(wide){var over=ease(seg(p,.2,.46));px=px+(cl2(px,W-1800*ps,0)-px)*over;py=py+(cl2(py,H-1013*ps,0)-py)*over}
  if(rot){var X0=px+PT[0]*ps,Y0=py+PT[1]*ps;x.save();x.translate(X0,Y0);x.rotate(rot);x.translate(-X0,-Y0);x.drawImage(im,px,py,1800*ps,1013*ps);x.restore()}else x.drawImage(im,px,py,1800*ps,1013*ps);
  if(cu>0){x.globalCompositeOperation='screen';x.globalAlpha=a*cu*.3;x.fillStyle='#b8642a';x.fillRect(0,0,W,H);x.globalCompositeOperation='source-over';x.globalAlpha=a}
  var y0=py,y1=py+1013*ps,g;
  if(y0>0){g=x.createLinearGradient(0,y0,0,y0+130);g.addColorStop(0,'#08212f');g.addColorStop(1,'rgba(8,33,47,0)');x.fillStyle=g;x.fillRect(0,y0-2,W,134)}
  var gt=Math.min(y1,H);g=x.createLinearGradient(0,gt-(wide?H*.55:170),0,gt);g.addColorStop(0,'rgba(8,33,47,0)');g.addColorStop(1,'rgba(8,33,47,'+(wide?.92:1)+')');x.fillStyle=g;x.globalAlpha=a*(wide?seg(p,.55,.75):seg(p,.22,.42));x.fillRect(0,gt-(wide?H*.55:170),W,(wide?H*.55:170)+2);x.globalAlpha=a;
  if(!full){x.restore();x.lineJoin='round';x.lineWidth=Math.max(0,15*sc*S*(1-seg(p,.3,.62)));if(x.lineWidth>.4){x.strokeStyle='#02293b';x.stroke()}}
  x.restore();
  var w=seg(p,.54,.66);wel.style.opacity=w;wel.style.transform='translateY('+(24*(1-w))+'px)'};
 function cl2(v,lo,hi){return v<lo?lo:v>hi?hi:v}
 im.onload=function(){if(calm){intro=1;last=-1;draw();return}var t0=performance.now()+500,f=function(t){intro=ease(cl((t-t0)/900));last=-1;draw();if(intro<1)requestAnimationFrame(f)};requestAnimationFrame(f)};im.src='img/tail.webp';
 {open.style.height='auto';stage.style.position='relative';wel.classList.add('still');stage.after(wel)}
 addEventListener('resize',function(){if(stage.clientWidth!==W||Math.abs(stage.clientHeight-H)>90)size()});
 // sight cast: tap a tail, the line goes out, and one of the redfish from past charters comes up
 (function(){var sv=$('.cast'),tl=$$('.tl',stage),hin=$('.hint-c',stage),got=$('.got',stage);if(!sv)return;
  var B={f:[342.3,800.9,321.7,233.7,.52],b:[526,687.8,160.7,180.9,.62],r:[702,796,196.2,154.4,.55]},busy=0,n=0,from=null,cur=null;
  var FISH=[['redfish-gold-1440','Redfish on the flood tide','50% 22%','Angler with a redfish in golden light'],['bull-red-1440','Bull red on fly','50% 45%','Angler with a huge bull red'],['redfish-smile-1080','Redfish on fly','50% 45%','Smiling angler with a redfish'],['site-redfish-1080','Redfish on fly','50% 50%','Angler with a big redfish and a purple fly'],['redfish-dawn-1440','Redfish','50% 40%','Angler with a redfish on a calm morning'],['double-1440','A pair of redfish','50% 60%','Two anglers with a redfish each'],['mudflat-1440','Low tide redfish','50% 40%','Angler on the skiff with a redfish at low tide']];
  var fl=$('.fl',sv),ld=$('.ld',sv),fly=$('.fly',sv),rg=$$('.rings ellipse',sv),spl=$('.spl',sv),ph=$('.gp img',got),cap=$('.gt p',got);
  var sm=function(i){return'img/'+FISH[i][0].replace(/\d+$/,W>=900?'1100':'640')+'.webp'};if(W>=900)FISH=FISH.filter(function(f){return!/1080/.test(f[0])});
  var P=function(X,Y){return[ox+X*sc,oy+Y*sc]};
  place=function(){sv.setAttribute('viewBox','0 0 '+W+' '+H);tl.forEach(function(q){var k=B[q.dataset.t],p=P(k[0],k[1]),w=Math.max(52,k[2]*sc),h=Math.max(52,k[3]*sc);q.style.cssText='left:'+(p[0]+k[2]*sc/2-w/2)+'px;top:'+(p[1]+k[3]*sc/2-h/2)+'px;width:'+w+'px;height:'+h+'px'})};
  var sink=function(k,v){var e=$('.l-tail'+k,scene),h=B[k][3];e.style.translate='0 '+h*v+'px';e.style.clipPath='inset(-20px -20px '+h*v+'px -20px)';if(k==='f'){var base=P(0,B.f[1]+B.f[3])[1],m=h*sc*v;cv.style.translate='0 '+m+'px';cv.style.clipPath=v?'inset(0 0 '+Math.max(0,H-base+m)+'px 0)':''}};
  var clear=function(){[fl,ld].forEach(function(q){q.setAttribute('d','')});fly.style.opacity=0;rg.forEach(function(q){q.setAttribute('opacity',0)});spl.innerHTML=''};
  var ring=function(c,t,big){rg.forEach(function(q,i){var u=cl((t-i*.16)/.8);q.setAttribute('cx',c[0]);q.setAttribute('cy',c[1]);q.setAttribute('rx',4+u*(big?74:40));q.setAttribute('ry',(4+u*(big?74:40))*.3);q.setAttribute('opacity',u>0&&u<1?1-u:0)})};
  var show=function(k){var f=FISH[n%FISH.length];ph.src=sm(n%FISH.length);ph.alt=f[3];ph.style.objectPosition=f[2];cap.textContent=f[1];n++;(new Image).src=sm(n%FISH.length);var p=P(B[k][0]+B[k][2]/2,B[k][1]+B[k][3]);got.hidden=false;var r=got.getBoundingClientRect(),q=stage.getBoundingClientRect();got.style.transformOrigin=(p[0]-r.left+q.left)+'px '+(p[1]-r.top+q.top)+'px';stage.classList.add('caught');got.offsetWidth;got.classList.add('on');$('.again',got).focus({preventScroll:true})};
  var hide=function(then){got.classList.remove('on');stage.classList.remove('caught');var k=cur;setTimeout(function(){got.hidden=true;clear();if(!k){busy=0;return}var t0=performance.now(),up=function(t){var v=calm?1:ease(cl((t-t0)/520));sink(k,1-v);if(v<1)requestAnimationFrame(up);else{busy=0;cur=null;if(then)then()}};requestAnimationFrame(up)},calm?0:240)};
  var cast=function(k){if(busy)return;busy=1;cur=k;stage.classList.add('fished');(new Image).src=sm(n%FISH.length);var b=B[k],land=P(b[0]+(k==='r'?-.10:k==='f'?.80:.96)*b[2],b[1]+b[3]*(k==='f'?.62:.9)),mid=P(b[0]+b[2]*b[4],b[1]+b[3]*.94),rod=[W>=900?W*.8:W*.7,H+30];
   if(calm){sink(k,1);show(k);return}
   var tail=$('.l-tail'+k,scene),t0=performance.now(),L=720,S=1150,D=1750,done=0;
   var f=function(now){var t=now-t0,p,c,g=[rod[0],rod[1]];
    if(t<L){var u=t/L,e=1-Math.pow(1-u,2.4),back=Math.sin(Math.min(1,u*1.0)*Math.PI);p=[rod[0]+(land[0]-rod[0])*e,rod[1]+(land[1]-rod[1])*e-H*.30*back];var lag=1-u;c=[rod[0]+(p[0]-rod[0])*.35+W*.22*lag,Math.min(p[1],rod[1])-H*(.26*lag+.05)];fly.setAttribute('transform','translate('+p+') rotate('+(200-60*u)+')')}
    else if(t<S){var w=(t-L)/(S-L);p=land;c=[rod[0]+(p[0]-rod[0])*.4+W*.02,p[1]+(H-p[1])*.18];ring(land,(t-L)/600,0);if(k!=='f')tail.style.rotate=(Math.sin(w*18)*7*w)+'deg';else cv.style.rotate=(Math.sin(w*18)*.5*w)+'deg';fly.setAttribute('transform','translate('+p+') rotate(140)')}
    else{var v=cl((t-S)/(D-S));tail.style.rotate=cv.style.rotate='';sink(k,ease(cl(v*1.5)));var x0=land[0]+(mid[0]-land[0])*ease(cl(v*2)),j=Math.sin(t*.06)*3*(1-v*.4);p=[x0+j,land[1]+(mid[1]-land[1])*ease(cl(v*2))];c=[(rod[0]+p[0])/2-j*2,(rod[1]+p[1])/2];fly.style.opacity=0;ring(mid,(t-S)/700,1);drops(mid,v)}
    if(t<S)fly.style.opacity=1;fl.setAttribute('d','M'+g+'Q'+c+' '+p);
    if(t<D)requestAnimationFrame(f);else if(!done){done=1;show(k);setTimeout(clear,260)}};requestAnimationFrame(f)};
  var DR=[[-52,-46,3.4],[-34,-74,4.4],[-16,-92,3],[4,-104,4.8],[20,-84,3.6],[40,-66,4.2],[58,-40,3],[-66,-20,2.6],[70,-16,2.4]];
  var drops=function(c,v){if(!spl.childNodes.length)DR.forEach(function(){spl.appendChild(d.createElementNS('http://www.w3.org/2000/svg','circle'))});var z=W>=900?1.7:1;DR.forEach(function(q,i){var e=spl.childNodes[i],a=v*1.15;e.setAttribute('cx',c[0]+q[0]*a*z);e.setAttribute('cy',c[1]+(q[1]*a*2.2+120*a*a)*z);e.setAttribute('r',q[2]*z*(1-v*.5));e.setAttribute('opacity',v<.92?1:(1-v)*12)})};
  tl.forEach(function(q){q.addEventListener('click',function(){from=q;cast(q.dataset.t)})});
  $('.gx',got).addEventListener('click',function(){hide();if(from)from.focus({preventScroll:true})});
  $('.again',got).addEventListener('click',function(){var o={f:'r',r:'b',b:'f'}[cur];hide(function(){cast(o)})});
  got.addEventListener('keydown',function(e){if(e.key==='Escape'){hide();if(from)from.focus({preventScroll:true})}});
  addEventListener('scroll',function(){if(scrollY>H*.35&&got.classList.contains('on'))hide()},{passive:true});
 })();
 size();if(d.fonts&&d.fonts.ready)d.fonts.ready.then(size);addEventListener('load',size);
}
// header + bottom bar
var top=$('.top'),book=$('#book')||$('.band');
function onS(){var y=scrollY;top.classList.toggle('solid',b.classList.contains('sol')||y>(open?heroEnd*.16:20));if(draw)draw()}
addEventListener('scroll',function(){requestAnimationFrame(onS)},{passive:true});onS();
// rates: pick a trip and a length, and the form below already knows it
var pickS=$('.pick'),f0=$('form');
function preset(trip,len,ang){if(!f0)return;var q=$('[name=trip][value='+trip+']',f0);if(!q)return;q.checked=true;lens(trip);if(len){var l=$$('[name=len-'+trip+']',f0).filter(function(x){return x.value===len})[0];if(l)l.checked=true}}
function lens(trip){var w=$('.lens',f0),any=0;$$('[name=anglers]',f0).forEach(function(a){var no=trip==='inshore'&&parseInt(a.value,10)>2;a.closest('.chip').hidden=no;if(no&&a.checked)a.checked=false});$$('[data-for]',w).forEach(function(d){var on=d.dataset.for===trip;d.hidden=!on;any=any||on});w.hidden=!any;hint()}
function hint(){var t=$('[name=trip]:checked',f0),a=$('[name=anglers]:checked',f0),h=$('.hint',f0),m='';if(t&&a){var n=parseInt(a.value,10);if(t.value==='inshore'&&n>2)m='Inshore trips take two anglers maximum.';if(t.value==='nearshore'&&n>4)m='Nearshore trips include four anglers. Each additional person is + $100.'}h.textContent=m;h.hidden=!m}
if(pickS){var go2=$('.go',pickS),lab=$('span',go2);var upd=function(){var bx=$('.tripbox.on',pickS),r=$('[aria-checked=true]',bx),n=r.dataset.len.split(',')[0].toLowerCase();lab.textContent='Request a '+(n==='5 hour'?'5 hour':n)+' '+bx.dataset.trip+', '+r.dataset.p};
 $('.seg',pickS).addEventListener('pick',function(e){$$('.tripbox',pickS).forEach(function(x){x.classList.toggle('on',x.dataset.trip===e.detail.v)});upd()});
 $$('.rows button',pickS).forEach(function(r){r.addEventListener('click',function(){$$('button',r.parentNode).forEach(function(x){x.setAttribute('aria-checked',x===r)});upd()})});
 go2.addEventListener('click',function(){var bx=$('.tripbox.on',pickS);preset(bx.dataset.trip,$('[aria-checked=true]',bx).dataset.len)})}
// photo viewer, for the gallery and for the wall of catches on the home page
var lb=$('.lb');if(lb){var gs=[],at=0,ask=0,li=$('img',lb),lc=$('p',lb),all=$$('.g,.wp');
 var show=function(i){at=(i+gs.length)%gs.length;var g=gs[at],s=$('img',g),k=++ask,big=new Image(),c=d.createElement('small');li.src=s.currentSrc||s.src;li.alt=s.alt;lc.textContent=$('span',g).textContent;c.textContent=(at+1)+' of '+gs.length;lc.appendChild(c);
  big.onload=function(){if(k===ask)li.src=big.currentSrc||big.src};big.sizes='96vw';big.srcset=s.srcset;big.src=s.src};
 all.forEach(function(g){g.addEventListener('click',function(){gs=all.filter(function(q){return!q.hidden});show(gs.indexOf(g));lb.showModal()})});
 $('.x',lb).onclick=function(){lb.close()};$('.pv',lb).onclick=function(){show(at-1)};$('.nx',lb).onclick=function(){show(at+1)};lb.addEventListener('click',function(e){if(e.target===lb)lb.close()});
 lb.addEventListener('keydown',function(e){if(e.key==='ArrowRight')show(at+1);if(e.key==='ArrowLeft')show(at-1)});var sx;lb.addEventListener('touchstart',function(e){sx=e.touches[0].clientX},{passive:true});lb.addEventListener('touchend',function(e){var m=e.changedTouches[0].clientX-sx;if(Math.abs(m)>50)show(at+(m<0?1:-1))})}
// gallery: show one kind of fish. A small set is laid out in even rows, a big one keeps the grid and its last row is filled up
var gc=$('.gchips');if(gc){var grid=$('.grid'),gall=$$('.g',grid),add=function(a,b){return a+b};
 var split=function(A,r){var n=A.length,best,low=1e9,t=A.reduce(add)/r;(function go(i,k,cut,c){var s=0,j;if(c>=low)return;if(k===1){s=A.slice(i).reduce(add)-t;c+=s*s;if(c<low){low=c;best=cut.concat(n)}return}for(j=i+1;j<=n-k+1;j++){s+=A[j-1];go(j,k-1,cut.concat(j),c+(s-t)*(s-t))}})(0,r,[],0);return best};
 var tidy=function(){var v=gall.filter(function(g){return!g.hidden}),few=v.length<13;grid.classList.toggle('few',few);gall.forEach(function(g){var m=$('img',g);g.classList.remove('tt');g.style.width='';m.dataset.s=m.dataset.s||m.sizes;if(!few)m.sizes=m.dataset.s});var cs=getComputedStyle(grid);
  if(few){var gap=parseFloat(cs.columnGap),W=grid.clientWidth-2*parseFloat(cs.paddingLeft),A=v.map(function(g){return+g.style.getPropertyValue('--a')}),r=A.reduce(add)*(W<600?175:W<900?340:440)/W,i=0;
   split(A,Math.min(v.length,Math.max(1,W<600?Math.ceil(r):Math.round(r)))).forEach(function(j){var s=A.slice(i,j).reduce(add),h=(W-gap*(j-i-1)-.2)/s;for(;i<j;i++){v[i].style.width=(h*A[i]).toFixed(2)+'px';$('img',v[i]).sizes=Math.ceil(h*A[i])+'px'}})}
  else{var c=cs.gridTemplateColumns.split(' ').length,n=v.reduce(function(s,g){return s+(g.matches('.b')?4:g.matches('.t')?2:1)},0),h=(c-n%c)%c;var Q=v.filter(function(g){return g.matches('.q')}),rg=parseFloat(cs.rowGap),rh=parseFloat(cs.gridAutoRows)+rg;
   for(var o=0;h&&o<=Q.length-h;o++){Q.forEach(function(g,i){g.classList.toggle('tt',i>=o&&i<o+h)});if(Math.round((grid.clientHeight-parseFloat(cs.paddingBottom)+rg)/rh)<=(n+h)/c)break}}};
 gc.addEventListener('click',function(e){var q=e.target.closest('button');if(!q)return;var k=q.dataset.c;$$('button',gc).forEach(function(z){z.setAttribute('aria-pressed',z===q)});
  gall.forEach(function(g){g.hidden=!!k&&(' '+g.dataset.c+' ').indexOf(' '+k+' ')<0});tidy();
  gc.scrollTo({left:q.offsetLeft-(gc.clientWidth-q.offsetWidth)/2,behavior:calm?'auto':'smooth'});var y=grid.getBoundingClientRect().top+scrollY-gc.offsetHeight-$('.top').offsetHeight;if(scrollY>y)scrollTo(0,y)});
 var gw=innerWidth;addEventListener('resize',function(){if(innerWidth!==gw){gw=innerWidth;tidy()}})}
// wall of catches: the rows drift a little as the page moves, and each one can be swiped or dragged
var wr=$$('.wr').map(function(r,k){var t=$('.wt',r),dir=k%2?-1:1,u=null,max=0,amp=0,x=0,drag=null,moved=0,vel=0,lx=0,lt=0,raf=0;r.classList.add('live');
 function drift(){if(calm)return 0;var q=r.getBoundingClientRect(),p=(innerHeight-q.top)/(innerHeight+q.height);return dir*(Math.max(0,Math.min(1,p))-.5)*amp}
 function put(){var f=drift(),z=u+f;if(z<0){if(drag||raf)u=-f;z=0}if(z>max){if(drag||raf)u=max-f;z=max}x=z;t.style.transform='translate3d('+-z+'px,0,0)'}
 function size(){max=Math.max(0,t.offsetWidth-r.clientWidth);amp=Math.min(r.clientWidth*.5,max*.5,420);if(u===null)u=dir>0?amp/2:max*.5;put()}
 function fling(t0){var n=performance.now(),dt=Math.min(40,n-t0);u-=vel*dt;vel*=Math.pow(.9955,dt);put();if(Math.abs(vel)>.02&&x>0&&x<max)raf=requestAnimationFrame(function(){fling(n)});else raf=0}
 r.addEventListener('pointerdown',function(e){if(e.button)return;cancelAnimationFrame(raf);raf=0;moved=0;vel=0;drag={x:e.clientX,u:x-drift()};u=drag.u;lx=e.clientX;lt=performance.now()});
 r.addEventListener('pointermove',function(e){if(!drag)return;var m=e.clientX-drag.x;if(!moved){if(Math.abs(m)<7)return;moved=1;drag.x=e.clientX;m=0;try{r.setPointerCapture(e.pointerId)}catch(_){}}var n=performance.now();if(n>lt){vel=.7*(e.clientX-lx)/(n-lt)+.3*vel;lx=e.clientX;lt=n}u=drag.u-m;put()});
 function up(){if(!drag)return;drag=null;if(moved&&!calm&&performance.now()-lt<90&&Math.abs(vel)>.05)raf=requestAnimationFrame(function(){fling(performance.now()-16)})}
 r.addEventListener('pointerup',up);r.addEventListener('pointercancel',up);
 r.addEventListener('click',function(e){if(moved){e.preventDefault();e.stopPropagation();moved=0}},true);r.addEventListener('dragstart',function(e){e.preventDefault()});
 r.addEventListener('wheel',function(e){if(Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;e.preventDefault();u=Math.max(-drift(),Math.min(max-drift(),x-drift()+e.deltaX));put()},{passive:false});
 function see(q){r.scrollLeft=0;var a=q.offsetLeft-20,z=q.offsetLeft+q.offsetWidth+20-r.clientWidth;if(a<x)u+=a-x;else if(z>x)u+=z-x;put()}
 r.addEventListener('focusin',function(e){var q=e.target.closest('.wp');if(!q||drag)return;see(q);setTimeout(function(){if(d.activeElement===q&&!drag)see(q)},600)});
 size();addEventListener('load',size);addEventListener('resize',size);return put});
if(wr.length){var wall=$('.wall'),wq=0;addEventListener('scroll',function(){if(!wq)wq=requestAnimationFrame(function(){wq=0;var q=wall.getBoundingClientRect();if(q.bottom>-200&&q.top<innerHeight+200)wr.forEach(function(f){f()})})},{passive:true});
 var ready=function(){$$('img',wall).forEach(function(q){q.loading='eager'})};if('IntersectionObserver'in window)new IntersectionObserver(function(es,o){if(es[0].isIntersecting){ready();o.disconnect()}},{rootMargin:'900px'}).observe(wall);else ready()}
// reviews: pick what you want to know about
var rt=$('.rtabs');if(rt){var tb=$$('button',rt),pn=$$('.rvp'),pick=function(i,f){tb.forEach(function(q,j){q.setAttribute('aria-selected',i===j);q.tabIndex=i===j?0:-1;pn[j].classList.toggle('sel',i===j)});if(f)tb[i].focus()};
 tb.forEach(function(q,i){q.addEventListener('click',function(){pick(i)});q.addEventListener('keydown',function(e){var s=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(s){e.preventDefault();pick((i+s+tb.length)%tb.length,1)}})});rt.hidden=false;$('.rvs').classList.add('pk');pick(0)}
// form
if(f0){$$('[name=trip]',f0).forEach(function(i){i.addEventListener('change',function(){lens(i.value)})});$$('[name=anglers]',f0).forEach(function(i){i.addEventListener('change',hint)});
 var qt=/trip=(inshore|nearshore)/.exec(location.search+(window.__q||''));if(qt)preset(qt[1]);
 f0.addEventListener('kit:ok',function(){$('.msg',f0).textContent='This is a preview, so nothing was sent. On the live site this request goes straight to Finaddict Charters.';f0.kitBusy(true,'Request sent');f0.addEventListener('input',function(){f0.kitBusy(false)},{once:true});$('.msg',f0).scrollIntoView({block:'center',behavior:calm?'auto':'smooth'})})}
// gentle reveals
if(!calm&&'IntersectionObserver'in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});$$('.catch>h2,.capt .tx>*,.trip .tx>*,.boat .tx>*,.fish article,.wins li,.creds>div,.lst,.btx>*').forEach(function(n){if(n.getBoundingClientRect().top>innerHeight){n.classList.add('rv');io.observe(n)}})}
})();
