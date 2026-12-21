/* Pure Fluff Co. mockup v2: plain JS, no library. The shopify/ sections use this same file (assets/pf-v2.js). */
(function(){
'use strict';
var d=document,root=d.documentElement;root.classList.add('js');
var reduce=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
function $(s,c){return (c||d).querySelector(s)}
function $$(s,c){return Array.prototype.slice.call((c||d).querySelectorAll(s))}
function data(id){var el=d.getElementById('data-'+id);try{return el?JSON.parse(el.textContent):null}catch(e){return null}}
/* On Shopify the owners' settings arrive in #data-pf (see shopify/snippets/pf-booking-data.liquid); here it's absent and the samples below are used. */
var CFG=data('pf')||{},FROM=CFG.from||'$250',EVENTS=CFG.events_url||'events.html',SHOP=CFG.shop_url||'shop.html';
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function go(el){if(el)el.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'})}

/* ---------- dates ---------- */
var MON=['January','February','March','April','May','June','July','August','September','October','November','December'],
    DAY=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
var booked={};((data('booked')||{}).booked||[]).forEach(function(x){booked[x]=1});
var today=new Date();today.setHours(0,0,0,0);
var lastDay=new Date(today.getFullYear(),today.getMonth()+13,0);
function key(t){return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0')}
function parse(k){var p=k.split('-');return new Date(+p[0],p[1]-1,+p[2])}
function short(k){var t=parse(k);return DAY[t.getDay()].slice(0,3)+', '+MON[t.getMonth()].slice(0,3)+' '+t.getDate()}
function long(k){var t=parse(k);return DAY[t.getDay()]+', '+MON[t.getMonth()].slice(0,3)+' '+t.getDate()}
function ok(k){return /^\d{4}-\d\d-\d\d$/.test(k||'')&&parse(k)>=today&&parse(k)<=lastDay}
function nearby(k){var out=[],b=parse(k);
  for(var i=1;i<70&&out.length<3;i++)[i,-i].forEach(function(o){var c=new Date(b);c.setDate(c.getDate()+o);
    if(out.length<3&&c>=today&&c<=lastDay&&!booked[key(c)]&&(c.getDay()===0||c.getDay()>4))out.push(key(c))});
  return out.sort()}

/* ---------- what the visitor has picked (carried between pages in the address, no personal data) ---------- */
var S={date:'',town:'',guests:'',pkg:''};
(function(){var q=new URLSearchParams(location.search);Object.keys(S).forEach(function(k){if(q.get(k))S[k]=q.get(k)});if(S.date&&!ok(S.date))S.date=''})();
function query(){var q=new URLSearchParams();Object.keys(S).forEach(function(k){if(S[k])q.set(k,S[k])});var t=q.toString();return t?'?'+t:''}
function bookHref(){return ($('#book')?'':EVENTS+query())+'#book'}

/* SAMPLE towns: the owners confirm. ZIP codes are for those towns. */
var TOWNS={'Downtown Charleston':['29401','29403'],'Mount Pleasant':['29464','29466'],'West Ashley':['29407','29414'],'James Island':['29412'],'Johns Island':['29455'],'Daniel Island':['29492'],'Folly Beach':['29439'],'North Charleston':['29405','29406','29418','29420'],'Summerville':['29483','29485','29486']};
var ALIAS={'charleston':'Downtown Charleston','downtown':'Downtown Charleston','mt pleasant':'Mount Pleasant','mt. pleasant':'Mount Pleasant','n charleston':'North Charleston','folly':'Folly Beach'};
if(CFG.towns&&CFG.towns.length){TOWNS={};ALIAS={};CFG.towns.forEach(function(t){TOWNS[t.name]=t.zips;t.aliases.forEach(function(a){if(a)ALIAS[a.toLowerCase()]=t.name})})}
function findTown(v){v=v.trim().toLowerCase().replace(/,?\s*(sc|south carolina)$/,'').trim();
  if(ALIAS[v])return ALIAS[v];var hit=null;
  Object.keys(TOWNS).forEach(function(t){if(t.toLowerCase()===v||TOWNS[t].indexOf(v)>-1)hit=t});return hit}
var GUESTS=['Up to 50','Up to 100','Up to 150','More than 150'];

/* ---------- calendar (used in the sheet and on Events) ---------- */
function Calendar(el,onPick){
  var start=S.date?parse(S.date):today,left=new Date(today.getFullYear(),today.getMonth()+1,0).getDate()-today.getDate();
  var view=new Date(start.getFullYear(),start.getMonth()+(!S.date&&left<14?1:0),1),foc=null;
  el.innerHTML='<div class="cal__top"><p class="cal__m" aria-live="polite"></p><button type="button" class="round" data-mv="-1" aria-label="Previous month">‹</button><button type="button" class="round" data-mv="1" aria-label="Next month">›</button></div><div class="cal__dow" aria-hidden="true"><i>S</i><i>M</i><i>T</i><i>W</i><i>T</i><i>F</i><i>S</i></div><div class="cal__g" role="group" aria-label="Pick a date. Arrow keys move between days."></div><p class="cal__key"><span><i class="k-open"></i>Open</span><span><i class="k-no">9</i>Booked</span>'+(CFG.live?'':'<span>Demo dates</span>')+'</p>';
  var g=$('.cal__g',el),mv=$$('[data-mv]',el);
  function draw(focus){
    var y=view.getFullYear(),m=view.getMonth(),n=new Date(y,m+1,0).getDate(),h='',i;
    $('.cal__m',el).textContent=MON[m]+' '+y;
    mv[0].disabled=y===today.getFullYear()&&m===today.getMonth();
    mv[1].disabled=y===lastDay.getFullYear()&&m===lastDay.getMonth();
    if(!foc||foc.getMonth()!==m||foc.getFullYear()!==y){foc=S.date&&parse(S.date).getMonth()===m&&parse(S.date).getFullYear()===y?parse(S.date):new Date(y,m,1);if(foc<today)foc=new Date(today)}
    for(i=0;i<view.getDay();i++)h+='<span></span>';
    for(i=1;i<=n;i++){var t=new Date(y,m,i),k=key(t),past=t<today,b=!!booked[k];
      h+='<button type="button" data-day="'+k+'" class="'+(b?'no':'')+'"'+(past?' disabled':'')+' tabindex="'+(+t===+foc?0:-1)+'" aria-pressed="'+(k===S.date)+'" aria-label="'+DAY[t.getDay()]+', '+MON[m]+' '+i+(b?', booked':', open')+'">'+i+'</button>'}
    g.innerHTML=h;if(focus){var f=$('[tabindex="0"]',g);if(f)f.focus()}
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
  return {show:function(k){foc=parse(k);view=new Date(foc.getFullYear(),foc.getMonth(),1);draw()}};
}

/* ---------- the answer ---------- */
function answer(){
  if(booked[S.date]) return '<p class="ans__h">'+long(S.date)+' is booked.</p><p class="ans__p">These days nearby are open:</p><div class="ans__alts">'+nearby(S.date).map(function(k){return '<button type="button" data-alt="'+k+'">'+short(k)+'</button>'}).join('')+'</div><button type="button" class="txt" data-ck-open="date">Pick another date</button>';
  var there=S.town&&TOWNS[S.town]?' in '+esc(S.town):'';
  return '<p class="ans__h"><i class="tick" aria-hidden="true"></i>'+long(S.date)+' is open'+there+'.</p><p class="ans__p">'+(S.town&&!there?'Tell us your town and we’ll check travel. ':'')+'Hosted packages from <b>'+esc(FROM)+'</b></p><a class="btn btn--wide" data-request href="'+bookHref()+'">Request this date</a><button type="button" class="txt" data-ck-open="date">Change</button>';
}
var askers=$$('[data-ck]');
askers.forEach(function(c){var t=c.getAttribute('data-preset-town');if(t&&!S.town)S.town=t});
function paint(){
  askers.forEach(function(c){
    $$('[data-val]',c).forEach(function(v){var k=v.getAttribute('data-val');v.textContent=S[k]?(k==='date'?short(S.date):S[k]):v.getAttribute('data-empty');v.parentNode.classList.toggle('has',!!S[k])});
  });
  fillForm();
}
function showIn(c){var a=$('.ck__ans',c);a.innerHTML=answer();c.classList.add('is-answered');paint();a.setAttribute('tabindex','-1');a.focus({preventScroll:true})}

/* ---------- the sheet: date > town > guests ---------- */
var sheet=$('#ck-sheet'),origin=null,cal=null,step='date',STEPS=['date','town','guests'];
var TITLE={date:'When’s the party?',town:'Where is it?',guests:'How many guests?'};
function openSheet(st,from){
  origin=from||null;step=st||STEPS.filter(function(k){return !S[k]})[0]||'date';
  drawStep();if(!sheet.open){sheet.showModal();root.classList.add('lock')}
}
function drawStep(){
  var b=$('.sheet__b',sheet),i=STEPS.indexOf(step);
  $('.sheet__n',sheet).textContent=step==='answer'?'Your date':'Step '+(i+1)+' of 3';
  $('#ck-h').textContent=step==='answer'?'Good to know':TITLE[step];
  $('#ck-h').hidden=step==='answer';
  $('.sheet__bar i',sheet).style.transform='scaleX('+(step==='answer'?1:(i+1)/3)+')';
  $('.sheet__back',sheet).hidden=!(i>0);
  b.className='sheet__b';void b.offsetWidth;b.classList.add('in');
  if(step==='date'){b.innerHTML='<div class="cal"></div>';cal=new Calendar(b.firstChild,next)}
  else if(step==='answer'){b.innerHTML='<div class="ans">'+answer()+'</div>'}
  else b.innerHTML='<div class="opts opts--'+step+'">'+(step==='town'?Object.keys(TOWNS).concat('Somewhere else'):GUESTS).map(function(o){return '<button type="button" data-opt="'+o+'" aria-pressed="'+(S[step]===o)+'">'+o+'</button>'}).join('')+'</div>'+(step==='town'&&!CFG.live?'<p class="small">Sample towns</p>':'');
}
function next(){
  paint();
  var from=step;setTimeout(function(){
    if(from==='date'&&booked[S.date]&&!origin){step='answer';return drawStep()}
    var miss=STEPS.filter(function(k){return !S[k]})[0];
    if(from==='date'&&booked[S.date])miss=null;
    if(miss){step=miss;drawStep();$('#ck-h').focus()}
    else if(origin){var o=origin;closeSheet();showIn(o)}
    else{step='answer';drawStep()}
  },reduce?0:180);
}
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
  if(a=t.closest('[data-type]')){var ty=$('#f-type');if(ty)ty.value=a.getAttribute('data-type');formStep(0)}
  if(a=t.closest('[data-town-set]'))S.town=a.getAttribute('data-town-set');
  if(a=t.closest('[data-ck-open]')){e.preventDefault();var k=a.getAttribute('data-ck-open'),c=a.closest('[data-ck]');
    if(!k&&S.date&&S.town&&S.guests){if(c)return showIn(c);step='answer';origin=null;drawStep();if(!sheet.open){sheet.showModal();root.classList.add('lock')}return}
    return openSheet(k,c||(sheet.open?origin:null))}
  if(a=t.closest('[data-alt]')){S.date=a.getAttribute('data-alt');var w=a.closest('[data-ck]'),ev=a.closest('#ev-ans');
    if(ev)return evPick(true);
    if(w)return S.town&&S.guests?showIn(w):openSheet('',w);
    if(sheet.open){step=STEPS.filter(function(k){return !S[k]})[0]||'answer';drawStep()}}
  if(a=t.closest('[data-request]')){if($('#book')){e.preventDefault();closeSheet();fillForm();formStep(0);go($('#book'))}}
});

/* ---------- Events: calendar on the page ---------- */
var evCal=$('#ev-cal'),evAns=$('#ev-ans'),evc;
function evPick(show){if(show)evc.show(S.date);evAns.innerHTML=answer().replace('data-ck-open="date"','data-ck-open="town"').replace('>Change<',S.town?'>Change town<':'>Add your town<');evAns.classList.add('on');fillForm();
  var r=evAns.getBoundingClientRect();if(r.bottom>innerHeight-10)evAns.scrollIntoView({behavior:reduce?'auto':'smooth',block:'nearest'})}
if(evCal){evc=new Calendar(evCal,function(){evPick()});if(S.date)evPick()}

/* ---------- booking form: three short steps ---------- */
var form=$('#book-form'),fsteps=form?$$('fieldset[data-step]',form):[];
function fillForm(){if(!form)return;[['f-date',S.date],['f-town',S.town==='Somewhere else'?'':S.town],['f-guests',S.guests]].forEach(function(p){var i=$('#'+p[0]);if(i&&p[1])i.value=p[1]});
  if(S.pkg){var r=$$('input[name="contact[package]"]',form).filter(function(x){return x.value===S.pkg})[0];if(r)r.checked=true}}
function formStep(n,focus){if(!form)return;fsteps.forEach(function(f,i){f.hidden=i!==n});
  $$('.prog li').forEach(function(l,i){l.classList.toggle('on',i<=n);if(i===n)l.setAttribute('aria-current','step');else l.removeAttribute('aria-current')});
  if(focus){var h=$('legend',fsteps[n]);h.setAttribute('tabindex','-1');h.focus({preventScroll:true});var t=$('#book').getBoundingClientRect().top;if(t<-40||t>innerHeight*.5)go($('#book'))}}
if(form){
  form.classList.add('stepped');formStep(0);fillForm();
  $('#f-date').min=key(today);
  form.addEventListener('click',function(e){var b=e.target.closest('[data-go]');if(!b)return;var n=+b.getAttribute('data-go'),cur=fsteps.filter(function(f){return !f.hidden})[0];
    if(n>fsteps.indexOf(cur)){var bad=$$('input,select,textarea',cur).filter(function(i){return !i.checkValidity()})[0];if(bad)return bad.reportValidity()}
    formStep(n,true)});
  $('#f-date').addEventListener('change',function(){if(ok(this.value)){S.date=this.value;$('#f-date-note').textContent=booked[S.date]?'That day is booked. Pick another?':'That day is open.'}});
}
$$('form[data-demo],#book-form').forEach(function(f){f.noValidate=true;f.addEventListener('submit',function(e){
  if(f===form){var c=fsteps.filter(function(x){return !x.hidden})[0],nx=$('[data-next]',c);if(nx){e.preventDefault();return nx.click()}}if(!f.reportValidity())return e.preventDefault();
  if(!f.hasAttribute('data-demo'))return; /* on Shopify the form really sends */
  e.preventDefault();
  var o=$('.done',f.parentNode);f.hidden=true;var p=$('.prog',f.parentNode);if(p)p.hidden=true;o.hidden=false;o.setAttribute('tabindex','-1');o.focus()})});

/* ---------- map ---------- */
var map=$('#map');
if(map){
  var out=$('#map-out'),pins=$$('[data-pin]',map),inp=$('#map-in');
  var pick=function(t,q){pins.forEach(function(p){p.setAttribute('aria-pressed',String(p.getAttribute('data-pin')===t))});
    if(t){S.town=t;paint();out.innerHTML='<b>Yes, we come to '+(t==='Downtown Charleston'?'downtown Charleston':esc(t))+'.</b> <button type="button" class="txt" data-ck-open="">'+(S.date?'See your date':'Book Your Event')+'</button>'}
    else out.innerHTML=q?'<b>Ask us about travel.</b> <a class="txt" href="'+bookHref()+'" data-request>Send your town</a>':''};
  map.addEventListener('click',function(e){var p=e.target.closest('[data-pin]');if(p){inp.value=p.getAttribute('data-pin');pick(p.getAttribute('data-pin'))}});
  if(S.town&&TOWNS[S.town])pins.forEach(function(p){p.setAttribute('aria-pressed',String(p.getAttribute('data-pin')===S.town))});
  $('#map-form').addEventListener('submit',function(e){e.preventDefault();if(!inp.value.trim())return inp.focus();pick(findTown(inp.value),inp.value.trim())});
}

/* ---------- signature: tap a flavor, spin a cloud ---------- */
function hex(c){return [1,3,5].map(function(i){return parseInt(c.substr(i,2),16)})}
function mix(a,b,t){return a.map(function(v,i){return Math.round(v+(b[i]-v)*t)})}
function rgba(c,a){return 'rgba('+c.join(',')+','+a+')'}
function Cloud(cv){
  var x=cv.getContext('2d'),W=cv.width,H=cv.height,raf=0,cx=W/2,cy=H*.45,R=W*.355;
  /* the cloud's outline: a soft, lumpy, slightly top-heavy shape */
  function edge(a){return R*(1+.075*Math.sin(3*a+.6)+.05*Math.sin(5*a+2.1)+.035*Math.sin(8*a+.4))*(1+.05*Math.cos(a+Math.PI/2))}
  /* every strand is one long loose thread: it drifts in and out as it goes round, so threads cross instead of running parallel */
  function strand(q,hi,mid,lo){
    var a=Math.random()*6.283,len=.35+Math.random()*1.3,rho=Math.pow(Math.random(),.62)*q,dr=(Math.random()-.5)*.34,w=Math.random()*6.283,f=2+Math.random()*4,n=10,i,t,r,k,lit;
    lit=Math.cos(a+len/2+2.3)*.5+.5;
    x.beginPath();
    for(i=0;i<=n;i++){k=i/n;t=a+len*k;r=edge(t)*Math.min(1.03*q,Math.max(0,rho+dr*k+.05*Math.sin(t*f+w)));x[i?'lineTo':'moveTo'](cx+Math.cos(t)*r,cy+Math.sin(t)*r*1.02)}
    x.strokeStyle=Math.random()<.16+lit*.62?rgba(hi,.08+Math.random()*.34):rgba(Math.random()<.5?mid:lo,.06+Math.random()*.2);
    x.lineWidth=(.35+Math.random()*1.25)*W/640;x.stroke();
  }
  function puff(q,hi,mid,lo){var a=Math.random()*6.283,rr=Math.sqrt(Math.random())*q*.86,px=cx+Math.cos(a)*edge(a)*rr,py=cy+Math.sin(a)*edge(a)*rr,s=R*(.14+Math.random()*.24)*Math.min(1,q+.25);
    var l=(px-cx)*.55+(py-cy)*.8+R*(Math.random()-.5)*.8,c=l<-R*.12?hi:l<R*.38?mid:lo,g=x.createRadialGradient(px-s*.2,py-s*.25,0,px,py,s);g.addColorStop(0,rgba(c,.62));g.addColorStop(1,rgba(c,0));x.fillStyle=g;x.beginPath();x.arc(px,py,s,0,6.283);x.fill()}
  this.spin=function(color,sprinkle,instant){
    cancelAnimationFrame(raf);
    var c=hex(color),W3=[255,255,255],P=[54,42,69],hi=mix(c,W3,.9),mid=mix(c,W3,.5),lo=mix(c,P,.1),t0=0,DUR=1500,done=0,TOTAL=6500,PUFF=420,pd=0;
    x.clearRect(0,0,W,H);
    function part(p){
      var e=1-Math.pow(1-p,2.2),q=.12+.88*e,want=TOTAL*p;
      for(;pd<PUFF*Math.min(1,p*1.25);pd++)puff(q,hi,mid,lo);
      for(;done<want;done++)strand(q,hi,mid,lo);
      if(p>=1){
        for(var i=0;i<150;i++){var a=Math.random()*6.283,r=edge(a),l=R*(.05+Math.random()*.13),b=a+(Math.random()-.5)*2.4;x.beginPath();x.moveTo(cx+Math.cos(a)*r*.97,cy+Math.sin(a)*r*.99);x.quadraticCurveTo(cx+Math.cos(a)*(r+l*.6),cy+Math.sin(a)*(r+l*.6),cx+Math.cos(a)*r+Math.cos(b)*l,cy+Math.sin(a)*r+Math.sin(b)*l);x.strokeStyle=rgba(mix(c,W3,.6),.5);x.lineWidth=W/900;x.stroke()}
        if(sprinkle)for(i=0;i<46;i++){a=Math.random()*6.283;r=edge(a)*Math.sqrt(Math.random())*.86;x.save();x.translate(cx+Math.cos(a)*r,cy+Math.sin(a)*r);x.rotate(Math.random()*3);x.fillStyle=['#EA2F60','#8ED3C0','#A99CCB','#EFC94C','#8FD2E8'][i%5];x.beginPath();x.arc(0,0,W/190,0,6.3);x.rect(0,-W/190,W/52,W/95);x.arc(W/52,0,W/190,0,6.3);x.fill();x.restore()}
      }
    }
    if(instant||reduce){part(1);return}
    raf=requestAnimationFrame(function f(t){t0=t0||t;var p=Math.min(1,(t-t0)/DUR);part(p);if(p<1)raf=requestAnimationFrame(f)});
  };
}
var fl=data('flavors'),wall=$('#wall');
if(fl&&wall){
  var stage=$('.spin',wall),cvs=$$('canvas',stage),clouds=cvs.map(function(c){return new Cloud(c)}),live=0,list=$('.wall__l',wall),cap=$('.wall__c',wall),started=false;
  list.innerHTML=fl.flavors.map(function(f,i){return f.empty?($('.p-flavors')&&!CFG.live?'<li class="soon">Flavor 17: yours to add</li>':''):'<li><button type="button" data-f="'+i+'" aria-pressed="false">'+f.name+'</button></li>'}).join('');
  var spin=function(i,instant){var f=fl.flavors[i];started=true;
    $$('button',list).forEach(function(b){b.setAttribute('aria-pressed',String(+b.getAttribute('data-f')===i))});
    wall.style.setProperty('--tint',f.color);
    live=1-live;clouds[live].spin(f.color,f.name==='Confetti Cookie',instant);
    cvs[live].classList.add('on');cvs[1-live].classList.remove('on');
    stage.classList.remove('go');void stage.offsetWidth;if(!instant)stage.classList.add('go');
    var tub=f.img||(f.photo?f.photo.replace('img/','img/v2/'):'');
    cap.innerHTML='<b>'+f.name+'</b><a class="txt" href="'+(f.url||SHOP+'#'+f.handle)+'">'+(tub?'<img src="'+tub+'" alt="" width="64" height="80">':'')+'<span>Get a tub, '+(f.money||'$'+f.price)+'</span></a>'};
  list.addEventListener('click',function(e){var b=e.target.closest('[data-f]');if(b)spin(+b.getAttribute('data-f'))});
  var first=fl.flavors.map(function(f){return f.name}).indexOf('Watermelon');
  if('IntersectionObserver' in window&&!reduce)new IntersectionObserver(function(es,o){if(es[0].isIntersecting){o.disconnect();if(!started)spin(first)}},{threshold:.35}).observe(stage);
  else spin(first,true);
}

/* ---------- header, menu, sticky bar, reveals ---------- */
var hdr=$('.hdr'),bar=$('.mbar'),burger=$('.burger'),menu=$('#menu'),tick=false;
function scrolled(){tick=false;if(hdr)hdr.classList.toggle('solid',scrollY>40);
  if(bar){var h=$$('[data-hide-bar]').some(function(s){var r=s.getBoundingClientRect();return r.top<innerHeight-60&&r.bottom>90});bar.classList.toggle('on',!h)}}
addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(scrolled)}},{passive:true});addEventListener('resize',scrolled);scrolled();
if(burger){burger.addEventListener('click',function(){menu.showModal();root.classList.add('lock')});
  menu.addEventListener('close',function(){root.classList.remove('lock')});
  menu.addEventListener('click',function(e){if(e.target===menu||e.target.closest('.menu__x')||e.target.closest('a')||e.target.closest('[data-ck-open]'))menu.close()})}
if('IntersectionObserver' in window&&!reduce){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -10% 0px'});$$('.rv').forEach(function(e){io.observe(e)})}
else $$('.rv').forEach(function(e){e.classList.add('in')});

/* ---------- cart and product view (demo; Shopify's own cart and checkout on the live site) ---------- */
var cart=[];try{cart=JSON.parse(sessionStorage.getItem('pf-cart'))||[]}catch(e){}
var cd=$('#cart'),pv=$('#pv');
function money(n){return '$'+n.toFixed(2)}
function drawCart(){try{sessionStorage.setItem('pf-cart',JSON.stringify(cart))}catch(e){}
  var n=cart.reduce(function(a,i){return a+i.q},0),sum=cart.reduce(function(a,i){return a+i.q*i.p},0);
  $$('.js-count').forEach(function(c){c.textContent=n;c.parentNode.setAttribute('aria-label','Cart, '+n+(n===1?' item':' items'))});
  $('.cart__l',cd).innerHTML=n?cart.map(function(i,x){return '<li><img src="'+i.img+'" alt="" width="72" height="90"><div><b>'+esc(i.n)+'</b><span>'+money(i.p)+'</span><div class="qty"><button type="button" data-q="-1" data-i="'+x+'" aria-label="One less '+esc(i.n)+'">−</button><span>'+i.q+'</span><button type="button" data-q="1" data-i="'+x+'" aria-label="One more '+esc(i.n)+'">+</button></div></div></li>'}).join(''):'<li class="none">Nothing in here yet.<a class="btn" href="shop.html">Go to the shop</a></li>';
  $('.cart__f',cd).hidden=!n;$('.cart__s',cd).textContent=money(sum)}
function add(b){var n=b.getAttribute('data-name'),h=cart.filter(function(i){return i.n===n})[0];if(h)h.q++;else cart.push({n:n,p:+b.getAttribute('data-price'),q:1,img:b.getAttribute('data-img')});drawCart();if(pv&&pv.open)pv.close();openD(cd)}
function openD(x){if(!x.open){x.showModal();root.classList.add('lock')}}
if(cd){drawCart();cd.addEventListener('close',function(){root.classList.remove('lock');$('.cart__demo',cd).hidden=true});
  cd.addEventListener('click',function(e){if(e.target===cd||e.target.closest('.menu__x'))return cd.close();
    if(e.target.closest('a[href]'))return cd.close();
    var q=e.target.closest('[data-q]');if(q){var i=+q.getAttribute('data-i'),v=+q.getAttribute('data-q');cart[i].q+=v;if(cart[i].q<1)cart.splice(i,1);drawCart();var r=$('[data-i="'+i+'"][data-q="'+v+'"]',cd)||$('.menu__x',cd);r.focus()}
    if(e.target.closest('.cart__go'))$('.cart__demo',cd).hidden=false})}
d.addEventListener('click',function(e){if(e.target.closest('.js-cart')){e.preventDefault();openD(cd)}
  var a=e.target.closest('[data-add]');if(a){e.preventDefault();add(a)}
  var p=e.target.closest('[data-view]');if(p&&pv){e.preventDefault();view(p.getAttribute('data-view'))}});
function view(id){var p=d.getElementById(id);if(!p||!pv)return;var b=$('[data-add]',p),m=$('.prod__i',p).innerHTML;
  $('.pv__b',pv).innerHTML='<div class="pv__i">'+m+'</div><div><h2 id="pv-h">'+$('h3',p).textContent+'</h2><p class="pv__p">'+money(+b.getAttribute('data-price'))+'</p><p>'+(p.getAttribute('data-cat')==='tub'?'Made with 100% organic cane sugar and real fruit.':p.getAttribute('data-cat')==='cake'?'Order it for your party.':'Goes on top of any cake.')+'</p>'+b.outerHTML.replace('prod__a','btn btn--wide').replace(/>\+<|>Add<\//,function(x){return x[1]==='+'?'>Add to cart<':'>Add to cart</'})+'</div>';
  openD(pv)}
if(pv){pv.addEventListener('close',function(){root.classList.remove('lock')});pv.addEventListener('click',function(e){if(e.target===pv||e.target.closest('.menu__x'))pv.close()});
  var fromHash=function(){var h=location.hash.slice(1);if(h&&d.getElementById(h)&&$('[data-add]',d.getElementById(h)))view(h);if(h==='search')$('#q').focus()};fromHash();addEventListener('hashchange',fromHash)}
/* shop: filter and search */
var pg=$('#prods');if(pg){var kind='all',qi=$('#q');
  var sift=function(){var q=qi.value.trim().toLowerCase(),n=0;$$('.prod',pg).forEach(function(p){var s=(kind==='all'||p.getAttribute('data-cat')===kind)&&$('h3',p).textContent.toLowerCase().indexOf(q)>-1;p.hidden=!s;if(s)n++});$('#count').textContent=n+(n===1?' product':' products')};
  $('.filters').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;kind=b.getAttribute('data-filter');$$('.filters button').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});sift()});
  qi.addEventListener('input',sift)}
var nl=$('#news');if(nl)nl.addEventListener('submit',function(e){e.preventDefault();$('.ok',nl).hidden=false});
paint();
if(S.date&&S.town&&S.guests)askers.forEach(function(c){$('.ck__ans',c).innerHTML=answer();c.classList.add('is-answered')});
})();
