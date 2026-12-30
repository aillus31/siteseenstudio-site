
(()=>{const n=document.querySelector('.night'),pan=n.querySelector('.pan'),K=['funnel','oreo','peanuts','ears','ice'];
const lamp=k=>n.querySelector('.lamp[data-k='+k+']'),hit=k=>n.querySelector('.hit[data-k='+k+']');
const M={funnel:[['cheesecake','Cheesecake funnel cake','Cheesecake pieces, fruit topping and whipped cream.'],['ctc2','Cinnamon Toast Crunch funnel cake','The cereal, caramel and whipped cream.'],['snickers-top','Snickers funnel cake','Snickers, chocolate, caramel and powdered sugar.'],['biscoff','Biscoff funnel cake','Biscoff cookies and whipped cream.'],['oreo','Oreo funnel cake','Crushed Oreos, chocolate and powdered sugar.']],
oreo:[['fried-oreos-close','Deep fried Oreos','Four to an order, with powdered or cinnamon sugar.'],['fried-cheesecake','Deep fried cheesecake','With sauce and whipped cream.']],
peanuts:[['','Boiled peanuts','Cajun or original.']],ears:[['ear','Elephant ear','This one has Fruity Pebbles. Get any funnel cake topping on yours.']],
ice:[['cup','Philly water ice','Cherry, tiger’s blood, strawberry lemonade, cotton candy and more.']]};
const food=n.querySelector('.food'),im=food.querySelector('img'),h=n.querySelector('.cap h2'),p=n.querySelector('.cap p'),nx=n.querySelector('.nx');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;let cur=null,i=0,run=[],raf;
const mid=k=>{const b=hit(k);return Math.max(0,Math.min(pan.scrollWidth-pan.clientWidth,b.offsetLeft+b.offsetWidth/2-pan.clientWidth/2))};
function glide(x,ms){cancelAnimationFrame(raf);if(calm||ms<1){pan.scrollLeft=x;return}const a=pan.scrollLeft,t0=performance.now();const f=t=>{const u=Math.min(1,(t-t0)/ms),e=u<.5?2*u*u:1-(2-2*u)**2/2;pan.scrollLeft=a+(x-a)*e;if(u<1)raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
const stop=()=>{run.forEach(clearTimeout);run=[];cancelAnimationFrame(raf)};
const row=k=>n.querySelector('.row5 [data-k='+k+']');
const allOn=()=>{stop();n.classList.add('on1');K.forEach(k=>row(k).classList.add('on'));[...K,'window'].forEach(k=>lamp(k).classList.add('on'))};
// a shake of powdered sugar over whatever was just served
const cv=food.querySelector('canvas');let sr;
function sugar(){cancelAnimationFrame(sr);if(calm)return;const w=cv.width=cv.clientWidth||400,H=cv.height=cv.clientHeight||430,g=cv.getContext('2d'),t0=performance.now()+220;
const P=Array.from({length:150},()=>({x:w*(.14+Math.random()*.72),y:-Math.random()*H*.35,v:H*(.55+Math.random()*.6),r:.7+Math.random()*Math.random()*2.6,d:Math.random()*.7,s:(Math.random()-.5)*26,e:H*(.3+Math.random()*.62)}));
const f=t=>{const T=(t-t0)/1000;g.clearRect(0,0,w,H);g.fillStyle='#fff';let live=T<0;for(const p of P){const k=T-p.d;if(k<0){live=true;continue}const y=p.y+p.v*k,o=y<p.e?.9:Math.max(0,.9-(y-p.e)/(H*.16));if(o<=0)continue;live=true;g.globalAlpha=o;g.beginPath();g.arc(p.x+Math.sin(k*3+p.x)*4+p.s*k,Math.min(y,p.e+4),p.r,0,7);g.fill()}if(live&&T<4)sr=requestAnimationFrame(f);else g.clearRect(0,0,w,H)};sr=requestAnimationFrame(f)}
function show(){const [f,t,d]=M[cur][i];food.className='food'+(f?' '+f:' none');if(f)im.src='img/'+f+'.webp';im.alt=t;h.textContent=t;p.textContent=d;nx.hidden=M[cur].length<2;if(f&&f!=='cup')sugar();if(!calm)[h,p].forEach((e,q)=>e.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:850,delay:120+q*90,fill:'backwards',easing:'cubic-bezier(.16,1,.3,1)'}))}
function pick(k){allOn();cur=k;i=0;n.classList.remove('picked');K.forEach(q=>{lamp(q).classList.toggle('sel',q===k);row(q).classList.toggle('sel',q===k)});show();void n.offsetWidth;n.classList.add('picked');glide(mid(k),500)}
function next(){if(M[cur].length<2)return;i=(i+1)%M[cur].length;show();if(!calm)food.animate([{transform:'translateX(16%)',opacity:0},{transform:'none',opacity:1}],{duration:900,easing:'cubic-bezier(.16,1,.3,1)'})}
const close=()=>{n.classList.remove('picked');cur=null};
K.forEach(k=>hit(k).onclick=row(k).onclick=()=>cur===k?close():pick(k));food.onclick=next;nx.onclick=next;n.querySelector('.cl').onclick=close;addEventListener('keydown',e=>e.key==='Escape'&&close());
for(const e of ['pointerdown','wheel','touchstart'])pan.addEventListener(e,()=>{if(run.length)allOn()},{passive:true});
pan.addEventListener('scroll',()=>{if(pan.scrollTop)pan.scrollTop=0},{passive:true});
if(calm){allOn();return}
pan.scrollLeft=1e5;const at=(ms,f)=>run.push(setTimeout(f,ms));
at(0,()=>lamp('window').classList.add('on'));
[...K].reverse().forEach((k,j)=>at(80+j*110,()=>{lamp(k).classList.add('on');row(k).classList.add('on')}));at(60,()=>glide(0,600));at(700,allOn)})();
