/* Pure Fluff Co. preview: plain JS, no library. cloud.js draws the cone. */
(function(){
'use strict';
var d=document,root=d.documentElement;root.classList.add('js');
var reduce=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
function $(s,c){return (c||d).querySelector(s)}
function $$(s,c){return Array.prototype.slice.call((c||d).querySelectorAll(s))}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function go(el){if(el)el.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'})}
/* side by side: laptops, and a phone turned sideways (the same rule as in site.css) */
var sideways=matchMedia('(min-width:560px) and (max-width:899px) and (max-height:500px) and (orientation:landscape)');
function side(){return innerWidth>=900||sideways.matches}
function clamp(v,a,b){return v<a?a:v>b?b:v}
function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}

/* ---------- dates ---------- */
var MON=['January','February','March','April','May','June','July','August','September','October','November','December'],
    DAY=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
var today=new Date();today.setHours(0,0,0,0);
var lastDay=new Date(today.getFullYear(),today.getMonth()+13,0);
function key(t){return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0')}
function parse(k){var p=k.split('-');return new Date(+p[0],p[1]-1,+p[2])}
function short(k){var t=parse(k);return MON[t.getMonth()].slice(0,3)+' '+t.getDate()}
function long(k){var t=parse(k);return DAY[t.getDay()]+', '+MON[t.getMonth()]+' '+t.getDate()}
function ok(k){return /^\d{4}-\d\d-\d\d$/.test(k||'')&&parse(k)>=today&&parse(k)<=lastDay}

/* ---------- what the visitor has picked (carried between pages in the address, no personal data) ---------- */
var S={date:'',town:'',guests:'',pkg:''};
(function(){var q=new URLSearchParams(location.search);Object.keys(S).forEach(function(k){if(q.get(k))S[k]=q.get(k).slice(0,60)});if(S.date&&!ok(S.date))S.date=''})();
function query(){var q=new URLSearchParams();Object.keys(S).forEach(function(k){if(S[k])q.set(k,S[k])});var t=q.toString();return t?'?'+t:''}
function bookHref(){return ($('#book')?'':'events.html'+query())+'#book'}
var GUESTS=['Up to 50','Up to 100','Up to 150','More than 150'];

/* ---------- calendar (in the sheet and on Events) ---------- */
function Calendar(el,onPick){
  var start=S.date?parse(S.date):today,left=new Date(today.getFullYear(),today.getMonth()+1,0).getDate()-today.getDate();
  var view=new Date(start.getFullYear(),start.getMonth()+(!S.date&&left<10?1:0),1),foc=null;
  el.innerHTML='<div class="cal__top"><p class="cal__m" aria-live="polite"></p><button type="button" class="round" data-mv="-1" aria-label="Previous month">‹</button><button type="button" class="round" data-mv="1" aria-label="Next month">›</button></div><div class="cal__dow" aria-hidden="true"><i>S</i><i>M</i><i>T</i><i>W</i><i>T</i><i>F</i><i>S</i></div><div class="cal__g" role="group" aria-label="Pick a date. Arrow keys move between days."></div><p class="cal__key">Preview: on the live site, days you’re already booked are crossed out here.</p>';
  var g=$('.cal__g',el),mv=$$('[data-mv]',el);
  function draw(focus){
    var y=view.getFullYear(),m=view.getMonth(),n=new Date(y,m+1,0).getDate(),h='',i;
    $('.cal__m',el).textContent=MON[m]+' '+y;
    mv[0].disabled=y===today.getFullYear()&&m===today.getMonth();
    mv[1].disabled=y===lastDay.getFullYear()&&m===lastDay.getMonth();
    if(!foc||foc.getMonth()!==m||foc.getFullYear()!==y){foc=S.date&&parse(S.date).getMonth()===m&&parse(S.date).getFullYear()===y?parse(S.date):new Date(y,m,1);if(foc<today)foc=new Date(today)}
    for(i=0;i<view.getDay();i++)h+='<span></span>';
    for(i=1;i<=n;i++){var t=new Date(y,m,i),k=key(t);
      h+='<button type="button" data-day="'+k+'"'+(t<today?' disabled':'')+' tabindex="'+(+t===+foc?0:-1)+'" aria-pressed="'+(k===S.date)+'" aria-label="'+DAY[t.getDay()]+', '+MON[m]+' '+i+'">'+i+'</button>'}
    g.innerHTML=h;if(focus){var f=$('[tabindex="0"]',g);if(f)f.focus({preventScroll:true})}
  }
  el.addEventListener('click',function(e){
    var a=e.target.closest('[data-mv]'),b=e.target.closest('[data-day]');
    if(a){view=new Date(view.getFullYear(),view.getMonth()+ +a.getAttribute('data-mv'),1);foc=null;draw()}
    if(b){S.date=b.getAttribute('data-day');foc=parse(S.date);draw(true);onPick()}
  });
  g.addEventListener('keydown',function(e){
    var b=e.target.closest('[data-day]'),s={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key];if(!b)return;
    var n=parse(b.getAttribute('data-day'));
    if(s)n.setDate(n.getDate()+s);else if(e.key==='PageDown')n.setMonth(n.getMonth()+1);else if(e.key==='PageUp')n.setMonth(n.getMonth()-1);else return;
    e.preventDefault();if(n<today||n>lastDay)return;foc=n;view=new Date(n.getFullYear(),n.getMonth(),1);draw(true)});
  draw();
}

/* ---------- the answer ---------- */
function answer(){return '<p class="ans__h">'+long(S.date)+(S.town?' in '+esc(S.town):'')+'</p><p class="ans__p">Hosted packages start at <b>$250,</b> with unlimited servings.</p><a class="btn btn--wide" data-request href="'+bookHref()+'">Request this date</a><button type="button" class="txt" data-ck-open="date">Change</button>'}
var askers=$$('[data-ck]');
function paint(){askers.forEach(function(c){$$('[data-val]',c).forEach(function(v){var k=v.getAttribute('data-val');v.textContent=S[k]?(k==='date'?short(S.date):S[k]):v.getAttribute('data-empty');v.parentNode.classList.toggle('has',!!S[k])})});fillForm()}
function showIn(c){var a=$('.ck__ans',c);a.innerHTML=answer();c.classList.add('is-answered');paint();a.setAttribute('tabindex','-1');a.focus({preventScroll:true})}

/* ---------- the sheet: date, place, guests ---------- */
var sheet=$('#ck-sheet'),origin=null,step='date',STEPS=['date','town','guests'];
var TITLE={date:'When’s the party?',town:'Where is it?',guests:'How many guests?'};
function openD(x){if(x&&!x.open){x.showModal();root.classList.add('lock')}}
function openSheet(st,from){origin=from||null;step=st||STEPS.filter(function(k){return !S[k]})[0]||'date';drawStep();openD(sheet)}
function drawStep(){
  var b=$('.sheet__b',sheet),i=STEPS.indexOf(step),h=$('#ck-h');
  $('.sheet__n',sheet).textContent=step==='answer'?'Your event':'Step '+(i+1)+' of 3';
  h.textContent=TITLE[step]||'';h.hidden=step==='answer';
  $('.sheet__bar i',sheet).style.transform='scaleX('+(step==='answer'?1:(i+1)/3)+')';
  $('.sheet__back',sheet).hidden=!(i>0);
  b.className='sheet__b';void b.offsetWidth;b.classList.add('in');
  if(step==='date'){b.innerHTML='<div class="cal"></div>';Calendar(b.firstChild,next)}
  else if(step==='answer')b.innerHTML='<div class="ans">'+answer()+'</div>';
  else if(step==='town'){b.innerHTML='<form class="where"><label for="ck-town">Location of Event:</label><input id="ck-town" type="text" autocomplete="address-level2" maxlength="60" placeholder="Town or venue" required><button class="btn btn--wide" type="submit">Next</button></form>';
    var t=$('#ck-town');t.value=S.town;$('.where',b).addEventListener('submit',function(e){e.preventDefault();S.town=t.value.trim();if(S.town)next()});if(matchMedia('(hover:hover)').matches)setTimeout(function(){t.focus()},60)}
  else b.innerHTML='<div class="opts">'+GUESTS.map(function(o){return '<button type="button" data-opt="'+o+'" aria-pressed="'+(S.guests===o)+'">'+o+'</button>'}).join('')+'</div>';
}
function next(){paint();setTimeout(function(){
    var miss=STEPS.filter(function(k){return !S[k]})[0];
    if(miss){step=miss;drawStep();$('#ck-h').focus()}
    else if(origin){var o=origin;closeSheet();showIn(o)}
    else{step='answer';drawStep()}
  },reduce?0:180)}
function closeSheet(){if(sheet&&sheet.open)sheet.close()}
if(sheet){
  sheet.addEventListener('close',function(){root.classList.remove('lock')});
  sheet.addEventListener('click',function(e){
    if(e.target===sheet||e.target.closest('.sheet__x'))return closeSheet();
    if(e.target.closest('.sheet__back')){step=STEPS[STEPS.indexOf(step)-1];return drawStep()}
    var o=e.target.closest('[data-opt]');if(o){S[step]=o.getAttribute('data-opt');o.setAttribute('aria-pressed','true');next()}
  });
}
d.addEventListener('click',function(e){
  var t=e.target,a;
  if(a=t.closest('[data-pkg]'))S.pkg=a.getAttribute('data-pkg');
  if(a=t.closest('[data-ck-open]')){e.preventDefault();var k=a.getAttribute('data-ck-open'),c=a.closest('[data-ck]');
    if(menu&&menu.open)menu.close();
    if(!k&&S.date&&S.town&&S.guests){if(c)return showIn(c);step='answer';origin=null;drawStep();return openD(sheet)}
    return openSheet(k,c||(sheet.open?origin:null))}
  if(a=t.closest('[data-request]')){if($('#book')){e.preventDefault();closeSheet();fillForm();formStep(known()?1:0);go($('#book'))}}
});

/* ---------- Events: calendar on the page ---------- */
var evCal=$('#ev-cal'),evAns=$('#ev-ans');
function evPick(){evAns.innerHTML=answer().replace('data-ck-open="date"','data-ck-open="town"').replace('>Change<',S.town?'>Change the place<':'>Add the place<');evAns.classList.add('on');fillForm();
  var r=evAns.getBoundingClientRect();if(r.bottom>innerHeight-10)evAns.scrollIntoView({behavior:reduce?'auto':'smooth',block:'nearest'})}
if(evCal){Calendar(evCal,evPick);if(S.date)evPick()}

/* ---------- booking form: three short steps ---------- */
var form=$('#book-form'),fsteps=form?$$('fieldset[data-step]',form):[];
/* date, place and guests are asked once: when all three are known the form opens on the package */
function known(){return !!(S.date&&S.town&&S.guests)}
function fillForm(){if(!form)return;[['f-date',S.date],['f-town',S.town],['f-guests',S.guests]].forEach(function(p){var i=$('#'+p[0]);if(i&&p[1])i.value=p[1]});
  if(S.pkg){var r=$$('input[name="contact[package]"]',form).filter(function(x){return x.value===S.pkg})[0];if(r)r.checked=true}}
var sum=$('.book__sum');
function formStep(n,focus){if(!form)return;fsteps.forEach(function(f,i){f.hidden=i!==n});
  if(sum){var g=function(i){return ($(i).value||'').trim()},dt=g('#f-date'),gu=g('#f-guests');sum.hidden=n===0||!ok(dt);if(!sum.hidden)$('b',sum).textContent=long(dt)+' in '+g('#f-town')+', '+gu.charAt(0).toLowerCase()+gu.slice(1)+' guests'}
  $$('.prog li').forEach(function(l,i){l.classList.toggle('on',i<=n);if(i===n)l.setAttribute('aria-current','step');else l.removeAttribute('aria-current')});
  if(focus){var h=$('legend',fsteps[n]);h.setAttribute('tabindex','-1');h.focus({preventScroll:true});var t=$('#book').getBoundingClientRect().top;if(t<-40||t>innerHeight*.5)go($('#book'))}}
if(form){
  form.classList.add('stepped');fillForm();formStep(known()?1:0);if(sum)sum.addEventListener('click',function(e){if(e.target.closest('[data-go]'))formStep(0,true)});
  $('#f-date').min=key(today);
  form.addEventListener('click',function(e){var b=e.target.closest('[data-go]');if(!b)return;var n=+b.getAttribute('data-go'),cur=fsteps.filter(function(f){return !f.hidden})[0];
    if(n>fsteps.indexOf(cur)){var bad=$$('input,select,textarea',cur).filter(function(i){return !i.checkValidity()})[0];if(bad)return bad.reportValidity()}
    formStep(n,true)});
  $('#f-date').addEventListener('change',function(){if(ok(this.value))S.date=this.value});
}
$$('form[data-demo]').forEach(function(f){f.noValidate=true;f.addEventListener('submit',function(e){
  e.preventDefault();
  if(f===form){var c=fsteps.filter(function(x){return !x.hidden})[0],nx=$('[data-next]',c);if(nx)return nx.click()}
  if(!f.reportValidity())return;
  var o=$('.done',f.parentNode);f.hidden=true;$$('.prog,.book__sum',f.parentNode).forEach(function(p){p.hidden=true});o.hidden=false;o.setAttribute('tabindex','-1');o.focus()})});

/* ---------- the stage: the cone, the butterflies, the flavors ---------- */
var stage=$('#stage'),FL=[];try{FL=JSON.parse($('#data-flavors').textContent)}catch(e){}
function rgb(c){return [1,3,5].map(function(i){return parseInt(c.substr(i,2),16)/255})}
/* the rich, warm side of a flavor color, for the shadows in the sugar */
function deep(c){var a=rgb(c),x=Math.max.apply(0,a),m=Math.min.apply(0,a),D=x-m,h=!D?0:x===a[0]?((a[1]-a[2])/D+6)%6:x===a[1]?(a[2]-a[0])/D+2:(a[0]-a[1])/D+4,s=x?D/x:0,v=x*(s>.2?.86:.88);h*=60;
  h+=h>40&&h<70?-13:h>15&&h<=40?-8:h>180&&h<220?7:h>140&&h<=180?5:0;s=Math.min(1,s*1.25+.05);h=((h+360)%360)/60;
  return [5,3,1].map(function(n){var k=(n+h)%6;return v-v*s*Math.max(0,Math.min(k,4-k,1))})}
if(stage&&FL.length)(function(){
  var home=stage.getAttribute('data-mode')==='home',pin=$('.stage__pin',stage),cone=$('.cone',stage),cv=$('canvas',cone),floods=$$('.st-flood',pin),base=floods[0],fa=floods[1],fb=floods[2],garden=$('.st-garden',pin),photo=$('.st-photo',pin),shot=$('.st-live',pin),shotI=shot&&$('img',shot),
      big=$('.st-big',pin),rail=$('.rail',pin),tub=$('.buy__tub',pin),btxt=$('.buy__t b',pin),badd=$('[data-add]',pin);
  var N=0,cx=0,cy=0,W=0,H=0,far=0,at=home?'hero':'flavors',cur=-1,touched=false,seen=true,cloud=null,live=false,t0=performance.now(),grow=reduce?1:0,land=reduce?1:0;
  var FROM=1.18,EACH=.38,SHOW=4,END=FROM+EACH*SHOW,PULL=.95; /* on Home: flavors start after 1.18 screens of scrolling, one every .38, four in all; then the camera pulls back over .95 of a screen (the stage height in site.css adds up to the same) */
  function measure(){W=pin.offsetWidth;H=pin.offsetHeight;N=cone.offsetWidth;cx=cone.offsetLeft+N*.49;cy=cone.offsetTop+N*.47;far=Math.hypot(Math.max(cx,W-cx),Math.max(cy,H-cy))+4;if(cloud)cloud.resize(N*(home&&W<900?1.18:1));if(cur>=0)fit();
    if(shot){var big=side(),vw=big?W*.58:W,ps=big?Math.max(vw/(PH.w*.74),H/PH.h):W/(PH.w*(H/W>1.95?.7:.76)),w=PH.w*ps,top=big?Math.min(0,(H-PH.h*ps)*.4):0;
      PH.b=ps;PH.x=clamp(vw/2-.468*w,vw-w,0)+PH.cx*ps;PH.y=top+PH.cy*ps;PH.a=.67*N/PH.cw;PH.far=Math.hypot(Math.max(PH.x,W-PH.x),Math.max(PH.y,H-PH.y))+20;stage.style.setProperty('--ph',Math.round(PH.h*ps+top)+'px');pulled=-1}}
  /* their photo of a cone being handed over: its size, the middle of that cone and how wide it is */
  var PH={w:1402,h:1122,cx:680,cy:505,cw:172},lt=0,lz=0,pulled=-1;
  function pull(){if(!shot||lz===pulled)return;pulled=lz;var on=lz>0,e=lz*lz*(3-2*lz),z=Math.exp(Math.log(PH.a)+(Math.log(PH.b)-Math.log(PH.a))*e),x=cx+(PH.x-cx)*e,y=cy+(PH.y-cy)*e;
    shot.style.visibility=on?'visible':'';cone.style.setProperty('--ho',ease(.02,.3,lz).toFixed(3));if(reduce)cone.style.transform=shrink();cone.classList.toggle('bare',lz>.17);cone.classList.toggle('let',lz>.3);
    var o=clamp(lz/.5,0,1),R=on?.3*N*Math.min(1,lz*9)+Math.pow(o,1.45)*PH.far*1.1:0,tp=on&&R>y-70;
    if(tp!==stage.classList.contains('is-top')){stage.classList.toggle('is-top',tp);scrolled()}
    if(on){shot.style.clipPath=o>=1?'none':'circle('+R.toFixed(1)+'px at '+x.toFixed(1)+'px '+y.toFixed(1)+'px)';shotI.style.transform='translate3d('+(x-PH.cx*z).toFixed(2)+'px,'+(y-PH.cy*z).toFixed(2)+'px,0) scale('+z.toFixed(5)+')'}
    var g=lz>.5;if(g!==stage.classList.contains('is-live')){stage.classList.toggle('is-live',g);scrolled()}}
  /* our cone shrinks with the photo, around its own middle */
  function shrink(){if(lz<=0)return '';var e=lz*lz*(3-2*lz),k=Math.exp((Math.log(PH.b)-Math.log(PH.a))*e),x=cx+(PH.x-cx)*e,y=cy+(PH.y-cy)*e;return 'translate('+(x-cone.offsetLeft-(.2+k*.29)*N).toFixed(2)+'px,'+(y-cone.offsetTop-(1.1-k*.63)*N).toFixed(2)+'px) scale('+k.toFixed(5)+') '}
  /* real fruit (or little puffs) around the cone. Every flavor has its own way in: burst out, rain down, slide in from the sides, rise up, swing round.
     A piece is [in front?, which picture, soft and close?, x, y, size, tilt, drift]; places and sizes are parts of the cone's box */
  var back=$('.bits--b',pin),front=$('.bits--f',pin),flat={lemon:1},wide=side;
  var WAYS=['burst','rain','slide','swing','rise'],LAY={
    burst:[[1,0,1,1.05,.98,.5,24,150],[1,1,0,.03,.55,.29,-18,90],[0,2,0,1,.27,.27,28,46],[0,3,0,.05,.2,.17,46,30],[1,4,0,.96,.6,.17,-34,80],[0,5,1,-.06,.36,.15,12,16]],
    rain:[[1,0,0,.02,.3,.27,-14,120],[1,1,0,1.01,.4,.3,20,150],[0,2,0,.1,.2,.18,30,40],[0,0,0,.95,.2,.2,-22,60],[1,2,0,.9,.79,.24,8,130],[1,0,1,-.03,.9,.6,0,190],[1,1,0,.17,.66,.15,40,90],[0,2,0,1.1,.65,.2,-8,50],[1,0,0,.75,.97,.18,16,160]],
    slide:[[1,0,0,.01,.26,.33,-26,60],[1,0,0,1.02,.52,.36,24,110],[0,0,0,1,.2,.19,58,30],[0,0,0,-.06,.6,.2,-58,40],[1,0,1,1.02,1.06,.5,-12,180]],
    rise:[[1,0,1,1.0,.98,.66,10,200],[1,1,0,.05,.44,.31,-16,110],[1,2,0,1.03,.55,.24,26,90],[0,0,0,.02,.2,.2,18,40],[0,1,0,.98,.24,.25,-24,50],[1,2,0,.2,.27,.12,40,80]],
    swing:[[0,0,0,.03,.23,.24,-30,40],[0,0,0,.97,.25,.27,24,50],[1,0,0,1.03,.51,.22,60,90],[1,0,1,.98,1.0,.54,12,180],[1,0,0,-.03,.55,.31,-12,110],[1,0,0,.22,.86,.15,40,120]],
    puff:[[1,0,1,1.03,.96,.66,0,170],[0,0,1,-.05,.24,.46,40,60],[0,0,1,1.1,.27,.38,-50,40],[1,0,1,-.12,.74,.4,90,130]],
    mix:[[1,0,0,1.06,.16,.34,20,70],[0,1,0,-.06,.1,.22,-20,40],[1,4,0,-.05,.44,.36,-14,110],[1,3,0,1.1,.62,.3,18,90],[1,2,0,-.04,.92,.42,-24,140],[1,5,0,1.02,1.1,.46,30,190],[1,1,0,.97,1.6,.22,12,230]]};
  function src(n,soft){return 'img/bits/'+(soft?n.replace(/-[abc]$/,'')+'-soft':n)+'.webp'}
  function warm(i){var f=FL[i];if(f&&!f.w){f.w=1;f.f.map(function(n){return src(n)}).concat(src(f.f[0],1)).forEach(function(u){var m=new Image();m.src=u;if(m.decode)m.decode().catch(function(){})})}}
  function out(){[back,front].forEach(function(l){$$('.set',l).forEach(function(s){if(s.classList.contains('out'))return;s.classList.add('out');setTimeout(function(){s.remove()},reduce?0:640)})})}
  function send(names,way,z){out();var s=[back,front].map(function(l){var x=d.createElement('div');x.className='set set--'+way;l.appendChild(x);return x}),w=wide();
    LAY[way].forEach(function(L,k){if(w&&way==='mix'&&k>5)return;var n=names[L[1]%names.length],x=L[3],y=L[4],e=L[5]*(way==='mix'?({lemon:.8,watermelon:1.15}[n]||1):z),r=L[6],a=0,b=0,t=0,o=0,u=0,g=.3;
      if(w){if(x>.6)x=.5+(x-.5)*(way==='mix'&&(y<.25||y>.85)?.84:.67);e*=.62;if(way==='mix'&&y>1)y=.94}
      if(way==='burst'){a=.5-x;b=.47-y;t=-150;o=(x-.5)*.7;u=(y-.47)*.7}
      else if(way==='rain'){a=(x-.5)*.12;b=-y-.95;t=-190;u=1.5-y*.4;g=.9}
      else if(way==='slide'||way==='puff'){a=x>.5?1.05:-1.05;b=.08;t=x>.5?130:-130;o=-a;g=.9}
      else if(way==='swing'){g=.5;t=-60}
      else{a=(x-.5)*.1;b=1.55-y*.5;t=80;u=-1.3;g=.7}
      s[L[0]].insertAdjacentHTML('beforeend','<i class="bit'+(flat[n]?' bit--flat bit--t'+k%4:'')+'" style="--x:'+x.toFixed(3)+';--y:'+y+';--s:'+e.toFixed(3)+';--r:'+r+'deg;--d:'+L[7]*(w?.5:1)+'px;--w:'+(.05+k*.045).toFixed(2)+'s;--b:-'+k*1.3+'s;--fx:'+a.toFixed(3)+';--fy:'+b.toFixed(3)+';--fr:'+t+'deg;--fs:'+g+';--ox:'+o.toFixed(3)+';--oy:'+u.toFixed(3)+'"><img src="'+src(n,L[2])+'" alt=""></i>')});
    if(!reduce)void pin.offsetWidth;s.forEach(function(x){x.classList.add('on')})}
  function burst(i){send(FL[i].f,/^puff/.test(FL[i].f[0])?'puff':WAYS[i%5],FL[i].z);if(!reduce)warm((i+1)%FL.length)}
  /* how the hand holds the cone for each flavor: tilt in degrees, size, sideways and up or down */
  var HOLD=[[0,1,0,0],[-7,.95,.03,.02],[7,1.05,-.035,.015],[9,.97,-.03,0],[-4,1.02,.02,.03]],hold=[0,1,0,0],hv=[0,0,0,0];
  /* flavor buttons */
  rail.innerHTML=FL.map(function(f,i){return '<button type="button" data-f="'+i+'" aria-pressed="false"><i class="puff" style="--i:'+f.i+'"></i>'+f.n+'</button>'}).join('');
  function fit(){ /* the name fills the width: one line, or two for the long ones */
    var s=big.firstChild,w=big.clientWidth,max=side()?Math.min(170,innerHeight*.2):Math.min(76,H*.105);if(!s)return;
    s.style.whiteSpace='nowrap';s.style.display='inline-block';big.style.fontSize='100px';
    var one=100*w/s.offsetWidth;
    if(one<max*.62&&s.textContent.indexOf(' ')>0){var p=s.textContent.split(' '),l=p.pop();s.innerHTML=esc(p.join(' '))+'<br>'+esc(l);one=Math.min(100*w/s.offsetWidth,max*.66)}
    big.style.fontSize=Math.floor(Math.min(one*.985,max))+'px';s.style.display=''}
  /* turning on the stick: every change asks for one more turn, and a spring takes it there, so quick changes just spin faster */
  var TURN=6.28318,rot=0,goal=0,vel=0,ask=1,flood=null;
  function spinTo(col,turns,bits){if(!cloud)return;var st=cloud.state,now=st.p<.5?st.from:st.to;st.from=now;
    st.to=col?{c:rgb(col).concat(1),d:deep(col),k:bits?1:0}:{c:now.c.slice(0,3).concat(0),d:now.d,k:now.k};
    if(reduce){st.p=1;return}
    st.p=0;goal+=TURN*(turns||1);ask=goal-rot}
  function turning(dt,st){if(goal-rot<.004&&vel<.004){if(goal){rot=goal=vel=0;st.th=st.bl=0;st.p=1}return false}
    for(var n=Math.ceil(dt),i=0,h=dt/n;i<n;i++){vel+=((goal-rot)*.0125-vel*.23)*h;rot+=vel*h}
    st.th=rot%TURN||.0001;st.bl=clamp(vel*5,0,1.7);st.p=clamp((1-(goal-rot)/ask)*1.14,0,1);return true}
  function paintFlood(col,at0){ /* the new color opens out from behind the cone */
    var top=fa.style.zIndex==='2'?fb:fa,low=top===fa?fb:fa;top.style.zIndex='2';low.style.zIndex='1';top.style.setProperty('--f',col);
    if(reduce||at0){top.style.clipPath='none';flood=null;return}
    if(flood)flood.low.style.clipPath='none';
    top.style.clipPath='circle(0 at '+cx+'px '+cy+'px)';flood={t:performance.now(),d:1050,el:top,low:low}}
  function pick(i,user){var f=FL[i];if(i===cur)return;cur=i;if(user){touched=true}
    $$('button',rail).forEach(function(b,j){b.setAttribute('aria-pressed',String(j===i))});
    var b=rail.children[i];if(rail.scrollWidth>rail.clientWidth)rail.scrollTo({left:b.offsetLeft-(rail.clientWidth-b.offsetWidth)/2,behavior:reduce?'auto':'smooth'});
    big.classList.remove('in');big.innerHTML='<span>'+esc(f.n)+'</span>';fit();void big.offsetWidth;big.classList.add('in');
    btxt.textContent='$7.00';$('.buy__t span',pin).textContent=f.n;
    tub.classList.remove('in');tub.innerHTML=f.t?'<img src="img/tubs/'+f.t+'.webp" alt="" width="404" height="520">':'<i class="puff" style="--i:'+f.i+'"></i>';void tub.offsetWidth;tub.classList.add('in');
    badd.setAttribute('data-name',f.n+' Cotton Candy');badd.setAttribute('data-price','7');badd.setAttribute('data-img',f.t?'img/tubs/'+f.t+'.webp':'img/cone-'+f.h+'.webp');badd.setAttribute('aria-label','Add '+f.n+' Cotton Candy to cart');
    paintFlood(f.b);spinTo(f.c,1,f.k);burst(i);scrolled()}
  function clear(){if(cur<0)return;cur=-1;$$('button',rail).forEach(function(b){b.setAttribute('aria-pressed','false')});fa.style.clipPath=fb.style.clipPath='circle(0 at '+cx+'px '+cy+'px)';flood=null;touched=false;out();spinTo(null)}
  rail.addEventListener('click',function(e){var b=e.target.closest('[data-f]');if(b)pick(+b.getAttribute('data-f'),true)});
  /* where the scroll is */
  var p=0,dark=true;
  function where(){if(!home)return;var r=stage.getBoundingClientRect();p=clamp(-r.top/Math.max(1,H),0,9);seen=r.bottom>0;
    var a=p<.28?'hero':p<.52?'fly':p<FROM?'say':p<END||!shot?'flavors':'live';lt=shot?clamp((p-END)/PULL,0,1):0;if(reduce){lz=lt>0?1:0;pull()}
    if(a!==at){at=a;stage.setAttribute('data-at',a);if(a!=='flavors'&&a!=='live')clear();if(a==='live'&&cur<0)pick(SHOW-1);if(a==='live')out();if(a==='flavors'&&cur>=0)burst(cur);if(a==='say')send(['lemon','blueberry-a','watermelon','blackberry-a','strawberry','strawberry'],'mix',1);else if(a!=='flavors'&&a!=='live')out();scrolled()}
    if(a==='flavors'&&!touched){var i=clamp(Math.floor((p-FROM)/EACH),0,SHOW-1);if(i!==cur)pick(i)}
    var q=clamp((p-.07)/.5,0,1);q=q*q*(3-2*q);dark=q*far<Math.hypot(Math.min(cx-40,W-96-cx),cy-34);hue();if(cloud)cloud.state.en=q;
    base.style.clipPath=q>=1?'none':'circle('+(q*far)+'px at '+cx+'px '+cy+'px)';garden.style.setProperty('--g',q);garden.style.visibility=q>=1?'hidden':'';cone.style.setProperty('--sh',clamp(1-q*2.6,0,1))}
  function hue(){stage.classList.toggle('is-dark',home&&dark);if(hdr)hdr.classList.toggle('light',home&&dark&&!hdr.classList.contains('solid'))}
  /* butterflies: 0 = sitting on the sugar, 1 = gone */
  var FLY=!home?[]:[['blue',7,0,function(s){return [-.12*s-.62*s*s,-.55*s-.35*s*s+.1*Math.sin(s*7),-26*s]}],['lilac',15,.05,function(s){return [.16*s+.5*s*s,-.3*s-.5*s*s+.07*Math.sin(s*8),24*s]}],['cream',38,.1,function(s){return [.3*s+.42*s*s,.16*s-1.25*s*s,-30*s]}]].map(function(b){var el=$('.bf--'+b[0],cone);return {el:el,l:el.children[0],r:el.children[1],rot:b[1],lag:b[2],path:b[3]}});
  function flutter(sec){FLY.forEach(function(b,i){
    var go1=home?clamp((p-.07-b.lag*.92)/.69,0,1):1,intro=home?1-clamp((land*1.5-i*.22)/1,0,1):1,s=Math.max(go1,intro*intro*(3-2*intro)),k=clamp(s*7,0,1),q=b.path(s);
    if(s>=1){b.el.style.visibility='hidden';return}b.el.style.visibility='';
    var x=q[0]*N+Math.sin(sec*2.1+i*2)*.025*N*k,y=q[1]*N+Math.cos(sec*2.7+i)*.03*N*k,z=1+s*1.5;
    var rest=6+30*Math.pow(.5+.5*Math.sin(sec*(.9+i*.17)+i*2.1),4),a=rest*(1-k)+(34+36*Math.sin(sec*25+i*2))*k;
    b.el.style.transform='translate3d('+x+'px,'+y+'px,0) rotate('+(b.rot*(1-k*.7)+q[2])+'deg) scale('+z+')';
    b.l.style.transform='rotateY('+a+'deg)';b.r.style.transform='rotateY('+(-a)+'deg)'})}
  /* press it: the sugar gives, then springs back */
  var press={x:.5,y:.5,v:0,vv:0,to:0,dx:0,dy:0,sx:0,sy:0,on:false};
  cone.addEventListener('pointerdown',function(e){var r=cone.getBoundingClientRect();press.x=(e.clientX-r.left)/r.width;press.y=(e.clientY-r.top)/r.height;press.to=1;press.on=true;press.sx=e.clientX;press.sy=e.clientY;press.dx=press.dy=0;press.moved=false});
  addEventListener('pointermove',function(e){if(!press.on)return;var r=cone.getBoundingClientRect();press.dx=clamp((e.clientX-press.sx)/r.width,-.16,.16);press.dy=clamp((e.clientY-press.sy)/r.height,-.12,.12);if(Math.abs(e.clientX-press.sx)>10)press.moved=true},{passive:true});
  function up(e){if(!press.on)return;press.on=false;press.to=0;var dx=e.clientX-press.sx;
    if(e.type==='pointerup'&&at==='flavors'){touched=true;if(dx<-44)pick((cur+1)%FL.length,true);else if(dx>44)pick((cur-1+FL.length)%FL.length,true);else if(!press.moved)pick((cur+1)%FL.length,true)}
    else if(e.type==='pointerup'&&!press.moved&&goal-rot<1)spinTo(null)}
  addEventListener('pointerup',up);addEventListener('pointercancel',up);
  /* the loop */
  var drift=.5,dset=9,co=1,rest=0,odd=0,was=0,cset=1,lean=0,lv=0,ly=scrollY,near=0;
  function ease(a,b,x){x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)}
  /* near = how close we are to the sugar, 0 to 1: closer while the page says what it is made of, back for the flavors */
  function pose(){return shrink()+hang()}
  function hang(){var big=!side(),s=1+(big?.36:.07)*near,ax=big?.5:.93,ay=big?.035:.62; /* grows from this point of the cone, which stays put */
    return (Math.abs(hold[2])+Math.abs(hold[3])+Math.abs(hold[1]-1)>.0008?'translate('+(hold[2]*N).toFixed(2)+'px,'+(hold[3]*N).toFixed(2)+'px) scale('+hold[1].toFixed(4)+') ':'')+(near>.002?'translate('+((ax-.2)*(1-s)*N).toFixed(2)+'px,'+((ay-1.1)*(1-s)*N).toFixed(2)+'px) scale('+s.toFixed(4)+') ':'')+(Math.abs(lean+hold[0])+Math.abs(lv)<.01?'':'rotate('+(lean+hold[0]).toFixed(3)+'deg)')}
  function frame(now){requestAnimationFrame(frame);var dt=clamp((now-was)/16.7,0,9);was=now;if(!seen||d.hidden||!N)return;var sec=(now-t0)/1000,st=cloud&&cloud.state;
    if(live&&st){
      if(grow<1){grow=Math.min(1,grow+.0118*dt);st.size=.16+.84*(1-Math.pow(1-grow,3));var w=1-grow;st.th=-w*w*w*20;st.bl=w*w*2.1;if(grow>=1){st.size=1;st.th=0;st.bl=0}}
      if(home&&!rest&&grow>=1&&photo.complete&&photo.naturalWidth){rest=now+760;stage.classList.add('is-set')}
      if(grow>.72&&land<1)land=Math.min(1,land+.0105*dt);
      var on=turning(dt,st);
      for(var i=0;i<Math.min(4,Math.max(1,Math.round(dt)));i++){press.vv+=(press.to-press.v)*.16;press.vv*=.74;press.v+=press.vv}st.poke=[press.x+press.dx,press.y+press.dy,press.v];st.drag=[press.dx*press.v,press.dy*press.v];
      /* standing still, the first screen is their photo and nothing else; the drawn cone takes over the moment anything moves */
      var cw=!home||!rest||now<rest||on||press.on?1:Math.max(ease(.008,.045,p),clamp(Math.abs(press.v)*8,0,1));co=cw>co?cw:Math.max(cw,co-.035*dt);if(co!==cset){cset=co;cv.style.opacity=co.toFixed(3)}
      odd^=1;if(co>0&&(on||grow<1||Math.abs(press.v)>.004||press.on||odd))cloud.draw(sec);
    }
    if(flood){var f=clamp((now-flood.t)/flood.d,0,1),e2=1-Math.pow(1-f,3);flood.el.style.clipPath=f>=1?'none':'circle('+(e2*far)+'px at '+cx+'px '+cy+'px)';if(f>=1)flood=null}
    if(home)flutter(sec);
    if((cur>=0||at==='say')&&home&&!reduce){var dq=at==='say'?clamp((p-.52)/(FROM-.52),0,1):clamp((p-FROM)/EACH-cur,-.2,1.2);if(cur>=0&&(touched||cur>=SHOW))dq=.5;drift+=(dq-drift)*(1-Math.pow(.86,dt));if(Math.abs(drift-dset)>.002){dset=drift;back.style.setProperty('--q',(.5-drift).toFixed(3));front.style.setProperty('--q',(.5-drift).toFixed(3))}}
    if(!reduce){var y=scrollY,to=clamp((y-ly)/Math.max(.5,dt)*.34,-6,6)*(home?ease(.12,.3,p):1);ly=y;for(var j=0;j<Math.min(6,Math.max(1,Math.round(dt)));j++){lv+=(to-lean)*.05-lv*.2;lean+=lv}
      var want=home?ease(.28,.72,p)*(1-ease(.94,1.22,p)):0;near+=(want-near)*(1-Math.pow(.84,dt));
      var T=cur>=0?HOLD[cur%5]:HOLD[0],soft2=side()?.6:1;for(j=0;j<4;j++){var g2=j===1?1+(T[1]-1)*soft2:T[j]*soft2;for(var m=0;m<Math.min(6,Math.max(1,Math.round(dt)));m++){hv[j]+=(g2-hold[j])*.022-hv[j]*.2;hold[j]+=hv[j]}}
      if(lz!==lt){lz+=(lt-lz)*(1-Math.pow(.8,dt));if(Math.abs(lt-lz)<.0008)lz=lt}pull();cone.style.transform=pose()}} /* the hand leans a little with the scroll */
  function still(){live=false;cone.classList.add('still')}
  measure();
  cloud=window.PFCloud?window.PFCloud(cv,cv.getAttribute('data-src'),function(){live=true;cone.classList.remove('still');cone.classList.add('live');if(!home)start();else setTimeout(function(){warm(0);['strawberry','blackberry-a','blueberry-a','watermelon'].forEach(function(n){new Image().src=src(n)})},900)},still):null;
  if(!cloud)still();else measure();
  setTimeout(function(){if(!live)still()},4500);
  function start(){var q=new URLSearchParams(location.search).get('flavor'),i=0;FL.forEach(function(f,j){if(f.h===q)i=j});if(q)touched=true;setTimeout(function(){pick(i)},reduce?0:900)}
  if(!home){paintFlood('#F288AC',true);if(cloud)cloud.state.en=1;else start();new IntersectionObserver(function(es){seen=es[0].isIntersecting}).observe(stage)}
  addEventListener('scroll',where,{passive:true});
  var rz;addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(function(){measure();where()},120)});
  if(d.fonts&&d.fonts.ready)d.fonts.ready.then(function(){measure();where()});
  where();stage.setAttribute('data-at',at);hue();requestAnimationFrame(frame);
  window.pfStage={pick:pick,state:function(){return {at:at,cur:cur,p:p,grow:grow,land:land,live:live}}};
})();

/* ---------- header, menu, booking bar ---------- */
var hdr=$('.hdr'),bar=$('.mbar'),burger=$('.burger'),menu=$('#menu'),tick=false;
function scrolled(){tick=false;var hv=$('.h2o');if(hv&&hdr){var on=hv.getBoundingClientRect().bottom>170;hdr.classList.toggle('solid',!on);hdr.classList.toggle('light',on);return}
  if(hdr){var e=stage?stage.getBoundingClientRect().bottom<(parseFloat(getComputedStyle(root).getPropertyValue('--h'))||60)+4:scrollY>20;if(stage&&(stage.classList.contains('is-live')||stage.classList.contains('is-top')))e=true;hdr.classList.toggle('solid',e);if(stage){hdr.classList.toggle('light',!e&&stage.classList.contains('is-dark'));var up=!e&&stage.getBoundingClientRect().bottom<innerHeight-2,c=window.pfStage?pfStage.state().cur:-1;hdr.style.background=up?(c>=0?FL[c].b:'#F288AC'):''}} /* once the stage lets go, the header takes the flavor's color so nothing shows through it */
  if(bar){var h=$$('[data-hide-bar]').some(function(s){var r=s.getBoundingClientRect();return r.top<innerHeight-50&&r.bottom>70});bar.classList.toggle('on',!h)}}
addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(scrolled)}},{passive:true});addEventListener('resize',scrolled);
if(burger){burger.addEventListener('click',function(){openD(menu)});
  menu.addEventListener('close',function(){if(!$('dialog[open]'))root.classList.remove('lock')});
  menu.addEventListener('click',function(e){if(e.target===menu||e.target.closest('.menu__x')||e.target.closest('a'))menu.close()})}

/* the shelf of tubs slides along as you scroll, until someone swipes it */
var shelf=$('.shelf');
if(shelf&&!reduce){var held=false,sm=function(){var r=shelf.getBoundingClientRect();if(held||r.top>innerHeight||r.bottom<0)return;var k=clamp((innerHeight-r.top)/(innerHeight+r.height)*1.12-.06,0,1);shelf.scrollLeft=k*(shelf.scrollWidth-shelf.clientWidth)*(innerWidth<900?.5:1)};
  ['touchstart','pointerdown','focusin'].forEach(function(x){shelf.addEventListener(x,function(){held=true},{passive:true})});shelf.addEventListener('wheel',function(e){if(Math.abs(e.deltaX)>Math.abs(e.deltaY))held=true},{passive:true});
  addEventListener('scroll',sm,{passive:true});addEventListener('resize',sm);sm()}

/* the cakes: the other photo comes up while you look, and goes back when you leave */
if('IntersectionObserver' in window&&!reduce){var ck=new IntersectionObserver(function(es){es.forEach(function(e){clearTimeout(e.target._t);if(e.isIntersecting)e.target._t=setTimeout(function(){e.target.classList.add('cut')},e.target===cakes[0]?1100:1700);else e.target.classList.remove('cut')})},{threshold:.55}),cakes=$$('.cake__i');cakes.forEach(function(c){ck.observe(c)})}

/* testimonials: dots follow the swipe */
var sr=$('.say__r'),dots=$('.dots');
if(sr&&dots){var figs=$$('figure',sr);dots.innerHTML=figs.map(function(f,i){return '<button type="button" aria-label="Testimonial '+(i+1)+'"><i></i></button>'}).join('');var ds=$$('button',dots);
  var mark=function(){var i=Math.round(sr.scrollLeft/(figs[1].offsetLeft-figs[0].offsetLeft));if(sr.scrollLeft+sr.clientWidth>sr.scrollWidth-6)i=figs.length-1;ds.forEach(function(b,j){b.setAttribute('aria-current',String(j===i))})};
  sr.addEventListener('scroll',mark,{passive:true});mark();dots.addEventListener('click',function(e){var b=e.target.closest('button');if(b)sr.scrollTo({left:figs[ds.indexOf(b)].offsetLeft-figs[0].offsetLeft,behavior:reduce?'auto':'smooth'})})}

/* ---------- cart and product view (Shopify's own cart and checkout on the live site) ---------- */
var cart=[];try{cart=JSON.parse(sessionStorage.getItem('pf-cart-3'))||[]}catch(e){}
var cd=$('#cart'),pv=$('#pv');
function money(n){return '$'+n.toFixed(2)}
function drawCart(){try{sessionStorage.setItem('pf-cart-3',JSON.stringify(cart))}catch(e){}
  var n=cart.reduce(function(a,i){return a+i.q},0),sum=cart.reduce(function(a,i){return a+i.q*i.p},0);
  $$('.js-count').forEach(function(c){c.textContent=n;c.classList.toggle('has',n>0);c.parentNode.setAttribute('aria-label','Cart, '+n+(n===1?' item':' items'))});
  $('.cart__l',cd).innerHTML=n?cart.map(function(i,x){return '<li><img src="'+esc(i.img)+'" alt="" width="72" height="92"><div><b>'+esc(i.n)+'</b><span>'+money(i.p)+'</span><div class="qty"><button type="button" data-q="-1" data-i="'+x+'" aria-label="One less '+esc(i.n)+'">−</button><span>'+i.q+'</span><button type="button" data-q="1" data-i="'+x+'" aria-label="One more '+esc(i.n)+'">+</button></div></div></li>'}).join(''):'<li class="none">Nothing in here yet.<a class="btn" href="shop.html">Shop All Flavors</a></li>';
  $('.cart__f',cd).hidden=!n;$('.cart__s',cd).textContent=money(sum)}
function add(b){var n=b.getAttribute('data-name'),h=cart.filter(function(i){return i.n===n})[0];if(h)h.q++;else cart.push({n:n,p:+b.getAttribute('data-price'),q:1,img:b.getAttribute('data-img')});drawCart();if(pv&&pv.open)pv.close();openD(cd)}
if(cd){drawCart();cd.addEventListener('close',function(){root.classList.remove('lock');$('.cart__demo',cd).hidden=true});
  cd.addEventListener('click',function(e){if(e.target===cd||e.target.closest('.menu__x'))return cd.close();
    if(e.target.closest('a[href]'))return cd.close();
    var q=e.target.closest('[data-q]');if(q){var i=+q.getAttribute('data-i'),v=+q.getAttribute('data-q');cart[i].q+=v;if(cart[i].q<1)cart.splice(i,1);drawCart();var r=$('[data-i="'+i+'"][data-q="'+v+'"]',cd)||$('.menu__x',cd);r.focus()}
    if(e.target.closest('.cart__go'))$('.cart__demo',cd).hidden=false})}
d.addEventListener('click',function(e){if(e.target.closest('.js-cart')){e.preventDefault();openD(cd)}
  var a=e.target.closest('[data-add]');if(a){e.preventDefault();add(a)}
  var p=e.target.closest('[data-view]');if(p&&pv){e.preventDefault();view(p.getAttribute('data-view'))}});
function view(id){var p=d.getElementById(id);if(!p||!pv)return;var b=$('[data-add]',p),k=p.getAttribute('data-cat');
  $('.pv__b',pv).innerHTML='<div class="pv__i" style="'+(p.getAttribute('style')||'')+'">'+$('.prod__i',p).innerHTML+'</div><div class="pv__t"><h2 id="pv-h">'+$('h3',p).textContent+'</h2><p class="pv__p">'+money(+b.getAttribute('data-price'))+'</p>'+(k==='tub'?'<p>All of our fluff is hand spun with love &amp; packed fresh. Toned with plant based dyes or food coloring denoted with (*).</p>':'')+b.outerHTML.replace('prod__a','btn btn--wide').replace(/>[^<]*<\/button>/,'>Add to cart</button>')+'</div>';
  openD(pv)}
if(pv){pv.addEventListener('close',function(){if(!$('dialog[open]'))root.classList.remove('lock')});pv.addEventListener('click',function(e){if(e.target===pv||e.target.closest('.menu__x'))pv.close()});
  var fromHash=function(){var h=location.hash.slice(1);var x=h&&d.getElementById(h);if(x&&x.classList.contains('prod'))view(h);if(h==='search')find()};
  /* the search button puts the cursor in the search field, also when the shop is already open */
  var find=function(){setTimeout(function(){scrollTo(0,0);$('#q').focus({preventScroll:true})},60)};
  d.addEventListener('click',function(e){var s=e.target.closest('a[href="shop.html#search"]');if(s){e.preventDefault();find()}});if(d.readyState==='complete')fromHash();else addEventListener('load',fromHash);addEventListener('hashchange',fromHash)}
/* shop: filter and search */
var pg=$('#prods');if(pg){var kind='all',qi=$('#q');
  var none=d.createElement('p');none.className='none';none.hidden=true;none.textContent='Nothing by that name. Try a flavor, like lemonade.';pg.parentNode.insertBefore(none,pg);
  var sift=function(){var q=qi.value.trim().toLowerCase(),n=0;$$('.prod',pg).forEach(function(p){var s=(kind==='all'||p.getAttribute('data-cat')===kind)&&$('h3',p).textContent.toLowerCase().indexOf(q)>-1;p.hidden=!s;if(s)n++});$('#count').textContent=n+(n===1?' product':' products');none.hidden=n>0};
  $('.filters').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;kind=b.getAttribute('data-filter');$$('.filters button').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});sift()});
  qi.addEventListener('input',sift)}
var nl=$('#news');if(nl)nl.addEventListener('submit',function(e){e.preventDefault();$('.ok',nl).hidden=false});
paint();scrolled();
if(S.date&&S.town&&S.guests)askers.forEach(function(c){$('.ck__ans',c).innerHTML=answer();c.classList.add('is-answered')});
})();
