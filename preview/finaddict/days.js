/* Pick a day, watch its tide: the marsh, the curve, the calendar and the request form all share one day. Needs tides.js.
   Flood day  = any month, a high of 6 ft or more between sunrise and sunset
   Low day    = October to March, a low of 0 ft or less in good daylight. A day with both counts as a low day
   (his seasons page: fall and winter floods still hold tailing fish, but the lower stages are mostly better)
   Both cut-offs are ours, from a local fishing article. The captain sets the real ones here. */
var RULE={flood:6,low:0};
(function(){
var d=document,$=function(s,r){return(r||d).querySelector(s)},$$=function(s,r){return[].slice.call((r||d).querySelectorAll(s))};
if(!window.Tides)return;
var T=new Tides(),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,clock=Tides.clock,C=Tides.today();
var ft=function(h){return(Math.abs(h)<.05?0:h).toFixed(1).replace('-','\u2212')+' ft'},pad=function(n){return('0'+n).slice(-2)};
var warm=function(m){return m>3&&m<10};
function of(D,k){return D.ev.filter(function(e){return k==='flood'?e.high&&e.h>=RULE.flood&&e.t>D.rise+30&&e.t<D.set:!warm(D.m)&&!e.high&&e.h<=RULE.low&&e.t>D.rise+90&&e.t<D.set-45})[0]||null}
function best(D){return D.k&&of(D,D.k)||of(D,'low')||of(D,'flood')}
function main(D){var b=best(D);if(b)return b;var w=warm(D.m),q=D.ev.filter(function(e){return e.high===w&&e.t>D.rise&&e.t<D.set});return q[0]||D.ev.filter(function(e){return e.t>D.rise&&e.t<D.set})[0]||D.ev[0]}
// the tide right now, in the opening
var chip=$('.nowtide');if(chip){var tick=function(){var n=T.now();if(!T.has(Date.now()/6e4))return;$('b',chip).textContent=ft(n.h)+(n.up?', rising':', falling');$('span',chip).textContent=(n.up?'High ':'Low ')+clock(n.next.t);chip.style.setProperty('--w',Math.max(.08,Math.min(.95,(n.h+.8)/7.4)));chip.hidden=false};tick();setInterval(tick,6e4)}
// a line under the date in the request form
var f=$('form'),dt=f&&$('[name=date]',f),say=f&&$('.daysay',f);
function tell(){if(!dt||!say)return;var q=(dt.value||'').split('-').map(Number),ok=q.length===3&&q[0]>2000;if(ok){var a=T.day(q[0],q[1],q[2]);ok=T.has(a.start)&&T.has(a.end)&&Date.UTC(q[0],q[1]-1,q[2])>=Date.UTC(C[0],C[1]-1,C[2])}
 say.hidden=!ok;if(ok){var x=main(a);say.textContent=(x.high?'High tide ':'Low tide ')+clock(x.t)+', '+ft(x.h)+'. Sunset '+clock(a.set)+'.'}}
if(dt){dt.min=C[0]+'-'+pad(C[1])+'-'+pad(C[2]);dt.addEventListener('input',tell);dt.addEventListener('change',tell);tell()}
var box=$('.tide');if(!box)return;
var cv=$('.turn canvas',box),x=cv.getContext('2d'),still=$('.turn img',box),svg=$('.curve svg',box),rg=$('#tide'),grid=$('.cal .cdays',box),mon=$('.cal b',box),tp=$$('.now .tp',box),go=$('.goday',box),tx=$('.txday',box),big=$('.read b',box),sm=$('.read span',box),pv=$('.cal .pv',box),nx=$('.cal .nx',box),leg=$('.leg',box);
var N=25,im=[],D=null,vy=C[0],vm=C[1],t=0,want=0,raf=0,used=0,A0=300,A1=1290; // the curve runs 5 AM to 9:30 PM
function load(){for(var i=0;i<N;i++)(function(i){var m=new Image();m.onload=function(){m.ok=1;paint()};m.src='img/tide/'+i+'.webp';im[i]=m})(i)}
function near(i){for(var k=0;k<N;k++){if(im[i-k]&&im[i-k].ok)return im[i-k];if(im[i+k]&&im[i+k].ok)return im[i+k]}}
function marsh(h){var p=Math.max(0,Math.min(N-1,(h+.5)/7*(N-1))),i=Math.floor(p),a=near(i),b=near(Math.min(N-1,i+1));if(!a)return;x.globalAlpha=1;x.clearRect(0,0,764,664);x.drawImage(a,0,0);if(b&&b!==a&&p-i>.02){x.globalAlpha=p-i;x.drawImage(b,0,0);x.globalAlpha=1}cv.style.opacity=1;still.style.visibility='hidden'}
var X=function(m){return(m-D.start-A0)/(A1-A0)*360},Y=function(h){return 92-(h+1.2)/8.4*76};
var K=1;function curve(){K=(svg.clientHeight/120)/((svg.clientWidth||360)/360)||1;var p='',i,m;for(i=0;i<=72;i++){m=D.start+A0+(A1-A0)*i/72;p+=(i?'L':'M')+X(m).toFixed(1)+' '+Y(T.at(m)).toFixed(1)}
 $('.w',svg).setAttribute('d',p+'V120H0Z');$('.ln',svg).setAttribute('d',p);var r=X(D.rise),s=X(D.set);$('.n1',svg).setAttribute('width',Math.max(0,r));$('.n2',svg).setAttribute('x',s);$('.n2',svg).setAttribute('width',Math.max(0,360-s));
 var b=best(D),mk=$('.mk',svg);mk.style.display=b?'':'none';if(b)mk.setAttribute('transform','translate('+X(b.t).toFixed(1)+' '+Y(b.h).toFixed(1)+') scale('+K.toFixed(3)+' 1)');
 $('.sunup',box).textContent='Sunrise '+clock(D.rise);$('.ss',box).textContent='Sunset '+clock(D.set)}
function paint(){if(!D)return;var h=T.at(t);marsh(h);var px=X(t),py=Y(h);$('.at',svg).setAttribute('transform','translate('+px.toFixed(1)+' '+py.toFixed(1)+') scale('+K.toFixed(3)+' 1)');$('.at line',svg).setAttribute('y2',(120-py).toFixed(1));big.textContent=clock(t);sm.textContent=ft(h)+(Math.abs(T.at(t+4)-h)<.004?'':T.at(t+4)>h?', rising':', falling');rg.value=t-D.start;rg.setAttribute('aria-valuetext',big.textContent+', '+sm.textContent)}
function glide(to,ms){want=to;cancelAnimationFrame(raf);if(calm||!ms){t=to;paint();return}var a=t,t0=performance.now(),st=function(n){var k=Math.min(1,(n-t0)/ms);k=k*k*(3-2*k);t=a+(to-a)*k;paint();if(k<1)raf=requestAnimationFrame(st)};raf=requestAnimationFrame(st)}
function card(){var b=best(D),i=b&&b.high?2:!warm(D.m)?0:1;tp.forEach(function(q,j){var on=j===i;q.classList.toggle('on',on);if(on){q.removeAttribute('tabindex');q.removeAttribute('aria-hidden')}else{q.tabIndex=-1;q.setAttribute('aria-hidden',true)}})}
function pick(y,m,dd,ms,k){var off=D?t-D.start:360;D=T.day(y,m,dd);D.k=k;t=D.start+off;var n=Tides.label(y,m,dd);curve();card();$('.which',box).textContent=n;$('span',go).textContent='Request '+n;tx.href='sms:+18432247462?&body='+encodeURIComponent('Hi, is '+n+' open for an inshore trip?');
 $$('button',grid).forEach(function(q){q.setAttribute('aria-pressed',+q.dataset.d===dd&&vm===m&&vy===y)});var b=main(D);glide(b.t,ms===undefined?900:ms)}
var FIN='<svg viewBox="0 0 20 14" aria-hidden="true"><path d="M2 13C5 9 6 5 5 0c6 2 11 7 13 13-5-1.500-11-1.500-16 0Z"/></svg>';
function month(y,m){vy=y;vm=m;mon.textContent=Tides.label(y,m,1,{month:'long',year:'numeric'});var first=new Date(Date.UTC(y,m-1,1)).getUTCDay(),n=new Date(Date.UTC(y,m,0)).getUTCDate(),h='',any={};
 for(var i=0;i<first;i++)h+='<i></i>';for(i=1;i<=n;i++){var q=T.day(y,m,i),past=Date.UTC(y,m-1,i)<Date.UTC(C[0],C[1]-1,C[2]),b=past?null:best(q);if(b)any[b.high?'flood':'low']=1;
  h+='<button type="button" data-d="'+i+'"'+(past?' disabled':'')+(b?' class="'+(b.high?'fl':'lo')+'"':'')+' aria-pressed="'+(D&&D.y===y&&D.m===m&&D.d===i)+'" aria-label="'+Tides.label(y,m,i,{weekday:'long',month:'long',day:'numeric'})+(b?', '+(b.high?'daylight flood tide, ':'daylight low tide, ')+ft(b.h)+' at '+clock(b.t):'')+'">'+i+(b?FIN:'')+'</button>'}
 grid.innerHTML=h;pv.disabled=y===C[0]&&m===C[1];nx.disabled=!T.has(T.day(m>11?y+1:y,m>11?1:m+1,28).end);
 leg.innerHTML=(any.low?'<span class="lo">'+FIN+'Low tide of 0 ft or less in daylight</span>':'')+(any.flood?'<span>'+FIN+'High tide of 6 ft or more in daylight</span>':'')||'No marked tides left this month'}
function step(k){var m=vm+k,y=vy;if(m<1){m=12;y--}if(m>12){m=1;y++}month(y,m)}
function seek(kind){var y=C[0],m=C[1],s=C[2]+1;for(var k=0;k<16;k++){for(var i=s,n=new Date(Date.UTC(y,m,0)).getUTCDate();i<=n;i++){var q=T.day(y,m,i);if(of(q,kind)&&T.has(q.end))return[y,m,i]}s=1;if(++m>12){m=1;y++}}return null}
$$('.tj button',box).forEach(function(b){b.addEventListener('click',function(){used=1;var q=seek(b.dataset.k);if(q){month(q[0],q[1]);pick(q[0],q[1],q[2],1500,b.dataset.k);$$('.tj button',box).forEach(function(o){o.setAttribute('aria-pressed',o===b)})}})});
grid.addEventListener('click',function(e){var b=e.target.closest('button');if(b){used=1;pick(vy,vm,+b.dataset.d);$$('.tj button',box).forEach(function(o){var z=best(D);o.setAttribute('aria-pressed',!!z&&(o.dataset.k==='flood')===!!z.high)})}});
pv.addEventListener('click',function(){step(-1)});nx.addEventListener('click',function(){step(1)});
rg.min=A0;rg.max=A1;rg.step=5;rg.addEventListener('input',function(){used=1;cancelAnimationFrame(raf);box.classList.add('used');t=D.start+ +rg.value;paint()});
// dragging the marsh itself moves the day along too
var tn=$('.turn',box),sx=null,s0;tn.addEventListener('pointerdown',function(e){sx=e.clientX;s0=t;cancelAnimationFrame(raf)});tn.addEventListener('pointermove',function(e){if(sx===null)return;var k=e.clientX-sx;if(Math.abs(k)<4)return;used=1;box.classList.add('used');try{tn.setPointerCapture(e.pointerId)}catch(z){}t=Math.max(D.start+A0,Math.min(D.start+A1,s0+k/tn.clientWidth*900));paint()});['pointerup','pointercancel','lostpointercapture'].forEach(function(e){tn.addEventListener(e,function(){sx=null})});
go.addEventListener('click',function(){if(!dt)return;dt.value=D.y+'-'+pad(D.m)+'-'+pad(D.d);tell();var q=$('[name=trip][value=inshore]',f);if(q&&!$('[name=trip]:checked',f)){q.checked=true;q.dispatchEvent(new Event('change',{bubbles:true}))}});
var lo=seek('low'),fl=seek('flood'),num=function(q){return q?q[0]*1e4+q[1]*100+q[2]:1/0},s=(num(fl)<num(lo)?fl:lo)||C;month(s[0],s[1]);pick(s[0],s[1],s[2],0);$$('.tj button',box).forEach(function(o){o.setAttribute('aria-pressed',(o.dataset.k==='flood')===!!(best(D)||{}).high)});
load();addEventListener('resize',function(){curve();paint()});
// once, by itself: the day runs from first light to the tide that matters
if(!calm&&'IntersectionObserver'in window){var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){io.disconnect();if(!used){var end=t;t=D.start+A0+30;glide(end,2600)}}},{threshold:.6});io.observe(tn)}
})();
