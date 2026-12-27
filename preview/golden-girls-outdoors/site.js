(function(){
var $=function(i){return document.getElementById(i)},hd=$('hd'),sun=document.querySelector('.sun'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
// top bar, and the logo's sun turning as you scroll
function sc(){var y=scrollY;hd.classList.toggle('on',y>8);if(sun&&!calm&&y<1000)sun.style.setProperty('--r',(y*.05).toFixed(2))}
addEventListener('scroll',sc,{passive:true});sc();
function menu(o){hd.classList.toggle('op',o);$('mn').setAttribute('aria-expanded',o);$('mn').textContent=o?'Close':'Menu'}
$('mn').onclick=function(){menu(!hd.classList.contains('op'))};$('nav').addEventListener('click',function(e){if(e.target.closest('a'))menu(false)});
addEventListener('keydown',function(e){if(e.key=='Escape'&&hd.classList.contains('op')){menu(false);$('mn').focus()}});
document.addEventListener('click',function(e){if(hd.classList.contains('op')&&!hd.contains(e.target))menu(false)});
// one choice per group
function pick(b){[].forEach.call(b.parentNode.children,function(x){x.setAttribute('aria-pressed',x==b)})}
function got(id){var b=$(id).querySelector('[aria-pressed=true]');return b?b.textContent:''}
['what','who'].forEach(function(id){$(id).addEventListener('click',function(e){var b=e.target.closest('button');if(b){pick(b);$('er').textContent=''}})});
[].forEach.call(document.querySelectorAll('[data-w]'),function(a){a.addEventListener('click',function(){[].forEach.call($('what').children,function(b){if(b.textContent==a.dataset.w)pick(b)})})});
// calendar: up to three days
var now=new Date(),t0=new Date(now.getFullYear(),now.getMonth(),now.getDate()),m=0,days=[];
var last=new Date(t0.getFullYear(),t0.getMonth()+1,0).getDate(),m0=last-t0.getDate()<3?1:0;m=m0;
function draw(){var f=new Date(t0.getFullYear(),t0.getMonth()+m,1),n=new Date(f.getFullYear(),f.getMonth()+1,0).getDate(),g=$('gd');
$('mo').textContent=f.toLocaleDateString('en-US',{month:'long',year:'numeric'});$('pv').disabled=m<=0;$('nx').disabled=m>=11;g.textContent='';
for(var i=1;i<=n;i++){(function(d){var b=document.createElement('button'),k=d.getTime();b.type='button';b.textContent=d.getDate();if(d.getDate()==1)b.style.gridColumnStart=d.getDay()+1;
b.disabled=d<=t0;b.setAttribute('aria-label',d.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'}));b.setAttribute('aria-pressed',days.indexOf(k)>-1);
b.onclick=function(){var j=days.indexOf(k);if(j>-1)days.splice(j,1);else{if(days.length==3){days.shift()}days.push(k)}[].forEach.call(g.children,function(x){x.setAttribute('aria-pressed',days.indexOf(x._k)>-1)});$('er').textContent=''};b._k=k;g.appendChild(b)})(new Date(f.getFullYear(),f.getMonth(),i))}}
$('pv').onclick=function(){m--;draw()};$('nx').onclick=function(){m++;draw()};draw();
$('fm').onsubmit=function(e){e.preventDefault();var w=got('what'),er='',go;
if(!w){er='Pick what you would like to do.';go=$('what').children[0]}else if(!days.length){er='Tap at least one day.';go=$('nx')}else if(!$('rp').value.trim()){er='Add a phone number or email so we can answer.';go=$('rp')}
if(er){$('er').textContent=er;go.focus();return}
var l=days.slice().sort(function(a,b){return a-b}).map(function(k){return new Date(k).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})}),nm=$('nm').value.trim();
$('dt').textContent=w+(got('who')=='Just me'?', just you':', two of you');$('dd').textContent=(nm?nm+', these are your days: ':'Your days: ')+l.join(' or ')+'.';
$('fm').hidden=true;$('dn').hidden=false;$('dn').focus({preventScroll:true});$('dates').scrollIntoView()};
$('bk').onclick=function(){$('dn').hidden=true;$('fm').hidden=false;$('what').querySelector('button').focus({preventScroll:true})};
})();
