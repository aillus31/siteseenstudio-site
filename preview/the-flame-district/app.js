(function(){
var gen=window.__gen=(window.__gen||0)+1,live=function(){return window.__gen===gen},d=document,R=d.documentElement;R.classList.add('js');
var $=function(s,c){return (c||d).querySelector(s)},$$=function(s,c){return [].slice.call((c||d).querySelectorAll(s))},calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
// the studio's own ?mine link stays uncounted on every page
if(/[?&]mine\b/.test(location.search))$$('a[href]').forEach(function(a){var h=a.getAttribute('href');if(/^[a-z]+\.html$/.test(h))a.href=h+'?mine'});
// site menu
var bg=$('.burger'),top=$('.top');if(!$('.hero')&&!$('.first'))top.classList.add('still');function menu(o){top.classList.toggle('open',o);bg.setAttribute('aria-expanded',o);bg.setAttribute('aria-label',o?'Close the site menu':'Open the site menu');d.body.style.overflow=o?'hidden':''}
bg.onclick=function(){menu(!top.classList.contains('open'))};d.addEventListener('keydown',function(e){if(e.key==='Escape')menu(false)});$$('#nav a').forEach(function(a){a.addEventListener('click',function(){menu(false)})});
// schedule: Charleston time, past stops drop off, a stop that is on right now is marked
function now(){var p={};new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).formatToParts(new Date()).forEach(function(x){p[x.type]=x.value});return p.year+'-'+p.month+'-'+p.day+'T'+p.hour+':'+p.minute}
var N=now(),kind='all',more=$('.more'),all=!more;
function paint(){var on=0,cut=0;$$('.stops').forEach(function(l){var c=0,mx=+l.dataset.max||99;$$('.stop',l).forEach(function(s){var ok=s.dataset.d+'T'+s.dataset.e>N&&(kind==='all'||s.dataset.kind===kind)&&c<mx;if(ok&&!all&&on>=8){ok=false;cut++}s.hidden=!ok;if(ok){c++;on++}s.classList.toggle('now',ok&&s.dataset.d+'T'+s.dataset.b<=N)});var m=l.closest('.mon');if(m)m.hidden=!c});var z=$('.none');if(z)z.hidden=on>0;if(more)more.hidden=!cut}
paint();if(more)more.onclick=function(){all=true;paint()};
$$('[data-f]').forEach(function(b){b.onclick=function(){kind=b.dataset.f;$$('[data-f]').forEach(function(x){x.setAttribute('aria-pressed',x===b)});paint()}});
var s=$$('.stop:not(.priv)').filter(function(s){return s.dataset.d+'T'+s.dataset.e>N})[0],NX=null;
if(s)NX={on:s.dataset.d+'T'+s.dataset.b<=N,n:$('h3',s).textContent,a:[].slice.call($('p',s).childNodes).map(function(x){return x.textContent}).filter(Boolean).reverse().join(', '),g:$('.go',s).href,w:(s.dataset.d===N.slice(0,10)?'Today':new Date(s.dataset.d+'T12:00:00Z').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',timeZone:'UTC'}))+', '+$('.hrs',s).textContent};
$$('[data-next],[data-big]').forEach(function(x){x.classList.toggle('live',!!(NX&&NX.on));var t=function(k,v){var e=$(k,x);if(e)e.textContent=v};if(NX){t('[data-lab]',NX.on?'Cooking right now':'Next stop');t('[data-n]',NX.n);t('[data-w]',NX.w);t('[data-a]',NX.a);if($('[data-g]',x))$('[data-g]',x).href=NX.g}else if(x.hasAttribute('data-big'))x.hidden=true;else{t('[data-n]','See our schedule');t('[data-w]','Pop-ups around Charleston')}});
// opening film: tall cut on phones, three-across cut on wide screens
var play=function(v){v.muted=true;var p=v.play();p&&p.catch(function(){})};
var bgv=$('.bg');if(bgv){var mq=matchMedia('(min-width:900px)'),pick=function(){var k=mq.matches?'desk':'phone';bgv.poster=bgv.getAttribute('data-'+k+'-p');if(!calm){bgv.src=bgv.getAttribute('data-'+k);play(bgv)}};pick();mq.addEventListener&&mq.addEventListener('change',pick)}
// looping films rest while off screen
if(!calm){var lo=new IntersectionObserver(function(e){e.forEach(function(x){x.isIntersecting?play(x.target):x.target.pause()})},{threshold:.05});$$('.bg,video.auto').forEach(function(v){lo.observe(v)})}
// an iPhone in Low Power Mode won't start films by itself, so a tap starts whichever ones are on screen
if(!calm){var wake=function(){$$('.bg,video.auto,.sauce video').forEach(function(v){var r=v.getBoundingClientRect();if(v.paused&&!v.ended&&r.bottom>innerHeight*.2&&r.top<innerHeight*.8)play(v)})};d.addEventListener('touchend',wake,{passive:true});d.addEventListener('click',wake)}
// header: clear over the film, solid after it, out of the way while reading down
var ly=scrollY;addEventListener('scroll',function(){if(!live())return;var y=scrollY;top.classList.toggle('solid',y>40);if(Math.abs(y-ly)>6){top.classList.toggle('up',y>ly&&y>300);ly=y}},{passive:true});
// plates
var pl=$('.plates');if(pl){var im=$$('.pics img',pl),bt=$$('.plist button',pl),nt=$('.note',pl),cur=0,to=function(i){cur=(i+bt.length)%bt.length;im.forEach(function(x,j){x.classList.toggle('on',j===cur)});bt.forEach(function(x,j){x.setAttribute('aria-pressed',j===cur)});nt.textContent=bt[cur].dataset.note;nt.hidden=!bt[cur].dataset.note};
bt.forEach(function(b,i){b.onclick=function(){to(i)};b.onmouseenter=function(){if(matchMedia('(hover:hover)').matches)to(i)}});var pc=$('.pics',pl),sx=0,sy=0;pc.addEventListener('touchstart',function(e){sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});pc.addEventListener('touchend',function(e){var dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy))to(cur+(dx<0?1:-1))},{passive:true})}
// sauce: pours once when it comes on screen, then stops on the finished box
var sv=$('.sauce video');if(sv){var ag=$('.again');if(calm){sv.poster=sv.dataset.end;ag.hidden=true}else{var so=new IntersectionObserver(function(e){if(e[0].isIntersecting){so.disconnect();play(sv)}},{threshold:.55});so.observe(sv);ag.onclick=function(){sv.currentTime=0;play(sv);if(innerWidth<900)sv.scrollIntoView({block:'center',behavior:'smooth'})}}}
// booking form
var f=$('form');if(f){var el=f.elements,tk=$('.ticket'),bn=$('form .btn');f.querySelector('[type=date]').min=N.slice(0,10);
var when=function(){var a=new Date(el.date.value+'T12:00:00Z').toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',timeZone:'UTC'}),h=+el.time.value.slice(0,2);return a+' at '+((h+11)%12+1)+el.time.value.slice(2)+(h<12?' am':' pm')};
var say=function(n){var er=$('.err');er.hidden=!n;er.textContent=n>1?'Please fill in the '+n+' marked boxes.':'Please fill in the marked box.'};
f.addEventListener('input',function(e){if(e.target.classList.contains('bad')&&e.target.checkValidity()){e.target.classList.remove('bad');say($$('.bad',f).length)}tk.hidden=true;bn.hidden=false});
f.addEventListener('submit',function(e){e.preventDefault();var er=$('.err'),b=$$('input:not([type=radio])',f).filter(function(i){return !i.checkValidity()});$$('.bad',f).forEach(function(i){i.classList.remove('bad')});b.forEach(function(i){i.classList.add('bad')});say(b.length);if(b.length){var w=b[0].closest('.f2')||b[0].closest('label');w.parentNode.insertBefore(er,w);b[0].focus();return}
var fd=$$('[name=food]:checked',f).map(function(i){return i.value});$('[data-t=sum]').textContent=el.kind.value+', '+when()+', '+el.place.value+(el.guests.value?', about '+el.guests.value+' guests':'')+(fd.length?'. Cooking '+fd.join(', ').toLowerCase().replace(/, ([^,]*)$/,' and $1'):'')+'.';$('.done').textContent='This is a preview, so nothing was sent. On the live site, this goes straight to The Flame District.';bn.hidden=true;tk.hidden=false;tk.scrollIntoView({block:'center',behavior:calm?'auto':'smooth'})})}
})();
