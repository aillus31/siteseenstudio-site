(function(){
var d=document,$=function(s){return d.querySelector(s)},A=function(s){return [].slice.call(d.querySelectorAll(s))},R=d.documentElement,hd=$('#hd'),mb=$('.mb');
var hb=$('.top .two');function bar(){hd.classList.toggle('on',scrollY>24);hd.classList.toggle('atop',!!hb&&hb.getBoundingClientRect().bottom>80)}addEventListener('scroll',bar,{passive:true});bar();
function menu(o){R.classList.toggle('open',o);mb.setAttribute('aria-expanded',o);mb.setAttribute('aria-label',o?'Close menu':'Menu');d.body.style.overflow=o?'hidden':''}
mb.onclick=function(){menu(!R.classList.contains('open'))};A('#menu a,.bar .btn,.bar .name').forEach(function(a){a.addEventListener('click',function(){menu(false)})});
addEventListener('keydown',function(e){if(e.key=='Escape'&&R.classList.contains('open')){menu(false);mb.focus()}});
/* seasons: one opens, the others close to a strip. The year runs once, then stops on today's season */
var S=A('.yr button'),T;function pick(b){S.forEach(function(x){x.setAttribute('aria-expanded',x==b)})}
if(S.length){var m=new Date().getMonth(),now=m<2||m>10?3:m<5?0:m<8?1:2,still=matchMedia('(prefers-reduced-motion:reduce)').matches||!window.IntersectionObserver;
S.forEach(function(b){b.onclick=function(){clearTimeout(T);T=-1;pick(b)}});pick(S[still?now:(now+1)%4]);
if(!still)new IntersectionObserver(function(e,o){if(!e[0].isIntersecting)return;o.disconnect();var k=1;(function go(){if(T==-1)return;k++;pick(S[(now+k)%4]);if(k<4)T=setTimeout(go,900)})()},{threshold:.55}).observe($('.yr'))}
/* clips play while in view */
if(window.IntersectionObserver&&!matchMedia('(prefers-reduced-motion:reduce)').matches)A('video').forEach(function(v){new IntersectionObserver(function(e){e[0].isIntersecting?(v.play()||{catch:function(){}}).catch(function(){}):v.pause()},{threshold:.25}).observe(v)});
/* booking */
if($('#msg')){var P={4:650,6:850,8:1100},v=function(n){return $('[name='+n+']:checked').value},day=$('#d'),t=new Date();
day.min=new Date(t-t.getTimezoneOffset()*6e4).toISOString().slice(0,10);
var K={fly:'go fly fishing',light:'go light tackle fishing',both:'go fishing'};
var up=function(){var h=v('h'),n=+v('n'),p=P[h]+Math.max(0,n-2)*50,one=n==1,x=day.value&&new Date(day.value+'T12:00');
$('#tp').textContent='$'+p.toLocaleString('en-US');$('#tl').textContent=h+' hours, '+n+(one?' angler':' anglers');
var s='Hi, '+(one?'it’s just me and I’d':'there are '+n+' of us and we’d')+' like to '+K[v('k')]+' for '+h+' hours'+(x?' on '+x.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})+'. Is that day open?':'. What days are open?');
$('#msg').textContent=s;$('#sms').href='sms:+18439063630'+(/iP(hone|ad|od)|Mac/.test(navigator.userAgent)?'&':'?')+'body='+encodeURIComponent(s)};
A('.book input').forEach(function(i){i.addEventListener('input',up);i.addEventListener('change',up)});up();
A('[data-h]').forEach(function(a){a.addEventListener('click',function(){$('[name=h][value="'+a.dataset.h+'"]').checked=true;up()})});
$('#cp').onclick=function(){var b=this,s=$('#msg').textContent,ok=function(){b.textContent='Copied';setTimeout(function(){b.textContent='Copy the text'},1800)};
var old=function(){var a=d.createElement('textarea');a.value=s;d.body.appendChild(a);a.select();try{d.execCommand('copy')}catch(e){}a.remove();ok()};
navigator.clipboard&&isSecureContext?navigator.clipboard.writeText(s).then(ok,old):old()}}
})();
