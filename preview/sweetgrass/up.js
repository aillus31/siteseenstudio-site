/* the sun crosses the sky as you swipe from the morning's dolphin tour to the sunset cruise */
(function(){var K=window.Kit,s=document.querySelector('.day');if(!s||!K)return;var car=s.querySelector('.car'),t=s.querySelector('.car-t'),sun=s.querySelector('.sun'),gl=s.querySelector('.glint'),art=[].slice.call(s.querySelectorAll('.day__c article')),q=0,raf=0,seen=false,W,HZ,A;
function size(){var r=s.getBoundingClientRect(),b=t.getBoundingClientRect();W=r.width;HZ=b.bottom-r.top;A=b.height;s.style.setProperty('--HZ',HZ+'px');kick()}
function draw(){raf=0;var m=t.scrollWidth-t.clientWidth,to=m>10?t.scrollLeft/m:cur/3;q+=(to-q)*(K.calm?1:.2);if(Math.abs(to-q)<.001)q=to;
 // the sun travels round the top of the middle arch, whole all the way
 var li=t.children[0],w=li.offsetWidth,r=w/2,big=W>=900,R=r+(big?64:30),th=(158-136*q)*Math.PI/180,x=W/2+R*Math.cos(th),y=HZ-A+r-R*Math.sin(th),k=1+.22*Math.max(0,q-.6)/.4;if(!big)x=Math.max(30,Math.min(W-34,x));
 sun.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+k+')';gl.style.opacity=0;if(q!==to)kick()}
function kick(){if(!raf)raf=requestAnimationFrame(draw)}
var cur=0;car.addEventListener('slide',function(e){cur=e.detail.i;s.dataset.i=cur+1;art.forEach(function(x,i){x.classList.toggle('on',i===cur);x.inert=i!==cur});kick()});
t.addEventListener('scroll',kick,{passive:true});addEventListener('resize',size);addEventListener('load',size);document.fonts&&document.fonts.ready.then(size);size();
// a tap on a side arch brings it to the middle first
t.addEventListener('click',function(e){var li=e.target.closest('li');if(!li)return;var i=[].indexOf.call(t.children,li);if(i!==cur){e.preventDefault();car.go(i)}});
})();
