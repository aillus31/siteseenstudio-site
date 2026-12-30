(()=>{const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const d=$('dialog.menu');$('.mn').onclick=()=>d.showModal();$('.x').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target.closest('a'))d.close()});
/* the header is dark over the opening, light after it */
const hero=$('.hero'),hd=$('.hd');if(hero){const f=()=>hd.classList.toggle('lt',hero.getBoundingClientRect().bottom<70);addEventListener('scroll',f,{passive:true});f()}
/* Saturday morning: as you scroll, the clock runs 8:00 to 10:00 and the loaves go. One stays: the pre-ordered one */
const c=$('.clock');if(c&&!matchMedia('(prefers-reduced-motion:reduce)').matches){const t=c.querySelector('time'),pin=c.querySelector('.pin'),L=$$('.table i');
const f=()=>{const r=c.getBoundingClientRect(),k=Math.max(0,Math.min(1,-r.top/(r.height-innerHeight)*1.18-.03)),m=Math.round(k*24)*5;t.textContent=(8+Math.floor(m/60))+':'+String(m%60).padStart(2,'0');
L.forEach(x=>x.classList.toggle('off',k>(+x.dataset.o+1)/11.5));const e=k>=.98,K=$('.table .keep'),T=K.parentNode;pin.classList.toggle('done',e);K.style.transform=e?`translate(${T.clientWidth/2-K.offsetLeft+T.offsetLeft-K.offsetWidth/2}px,${T.clientHeight*.62-(K.offsetTop-T.offsetTop)-K.offsetHeight/2}px)`:''};addEventListener('scroll',f,{passive:true});addEventListener('resize',f);f()}
/* the next market Saturday. Dates come from the bakery's own posts: change them here, and in cal/ */
const FROM='2027-01-02',TO='2027-03-27',END=12,now=new Date(new Date().toLocaleString('en-US',{timeZone:'America/New_York'})),dt=s=>{const a=s.split('-');return new Date(a[0],a[1]-1,a[2])},p=n=>String(n).padStart(2,'0');
let n=null;const today=new Date(now.getFullYear(),now.getMonth(),now.getDate());for(let x=new Date(Math.max(today,dt(FROM)));x<=dt(TO);x=new Date(x.getFullYear(),x.getMonth(),x.getDate()+1))if(x.getDay()===6&&!(+x===+today&&now.getHours()>=END)){n=x;break}
if(n){$$('[data-next]').forEach(e=>e.textContent=n.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'}));$$('[data-cal]').forEach(e=>e.href=`cal/market-${n.getFullYear()}-${p(n.getMonth()+1)}-${p(n.getDate())}.ics`)}else $$('[data-cal]').forEach(e=>e.remove())})();
