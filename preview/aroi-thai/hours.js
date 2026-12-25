(()=>{const H={0:null,1:[16,20.5],2:[16,20.5],3:[16,20.5],4:[16,20.5],5:[16,20.5],6:[15,20]},D=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],$$=s=>document.querySelectorAll(s);
const f=(h,x)=>{const a=Math.floor(h),m=Math.round((h-a)*60);return`${a%12||12}${m?':'+String(m).padStart(2,'0'):''}${x?'':a<12?' AM':' PM'}`};
const n=new Date(new Date().toLocaleString('en-US',{timeZone:'America/New_York'})),d=n.getDay(),h=n.getHours()+n.getMinutes()/60,t=H[d];let s,o=0;const hol=/^(12-2[45]|12-31|1-1|7-4)$/.test((n.getMonth()+1)+'-'+n.getDate())||(n.getMonth()===10&&d===4&&n.getDate()>21&&n.getDate()<29);
if(t&&h>=t[0]&&h<t[1]){s=`Open now until ${f(t[1])}`;o=1}else if(t&&h<t[0])s=`Opens today at ${f(t[0])}`;else{let i=1;while(!H[(d+i)%7])i++;const k=(d+i)%7;s=`Opens ${i===1?'tomorrow':D[k]} at ${f(H[k][0])}`}
if(!hol)$$('[data-status]').forEach(e=>e.textContent=s);if(o&&!hol)$$('[data-dot]').forEach(e=>e.classList.add('on'));
$$('[data-hours]').forEach(u=>u.innerHTML=[1,2,3,4,5,6,0].map(i=>`<li class="${i===d?'td':''}"><span>${D[i]}</span><span>${H[i]?f(H[i][0],1)+' to '+f(H[i][1]):'Closed'}</span></li>`).join(''))})();
