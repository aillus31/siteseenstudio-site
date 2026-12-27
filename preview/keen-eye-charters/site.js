(()=>{const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];document.documentElement.classList.add('js');
// top bar gets a solid background as soon as the page moves
const hd=$('#hd'),bar=()=>hd.classList.toggle('on',scrollY>8);addEventListener('scroll',bar,{passive:true});bar();
// trips by length
const says={2:'“Two-hour charters are perfect for younger children.”',3:'“Stay in the creeks to chase redfish, trout, flounder, sharks and other species.”',4:'“Get out into the ocean a few miles to experience different species.”',6:'“Experience blue water fishing!”'};
const cards=$('#cards');function len(h){$$('.tabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.h==h));const on=$$('article',cards).filter(a=>{const y=a.dataset.h==h;a.classList.toggle('on',y);return y});cards.classList.toggle('two2',on.length==2);$('#say').textContent=says[h]}
$$('.tabs button').forEach(b=>b.onclick=()=>len(b.dataset.h));len(2);
// the text that writes itself
const tr=$('#tr'),kd=$('#kd'),dy=$('#dy'),nm=$('#nm'),bub=$('#bub'),go=$('#go'),cp=$('#cp');let n=4;
$$('article button',cards).forEach(b=>{const p=$('.r b',b.parentNode).textContent,o=new Option(b.dataset.t[0].toUpperCase()+b.dataset.t.slice(1)+', '+p,b.dataset.t);tr.append(o);b.onclick=()=>{tr.value=b.dataset.t;write();$('#text').scrollIntoView()}});
{const o=$$('option',tr).slice(1).sort((a,b)=>parseInt(a.value)-parseInt(b.value));o.forEach(x=>tr.append(x))}
const t=new Date(),iso=d=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);dy.min=iso(t);
function write(){const k=kd.value.trim().replace(/[.\s]+$/,''),d=dy.value&&new Date(dy.value+'T12:00').toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'}),who=n==1?"It's just me":`There are ${n} of us`,kids=k?`, kids ${k},`:'',an=/^(8|11|18)/.test(tr.value)?'an':'a';
let s=`Hi! ${who}${kids} and ${n==1?"I'd":"we'd"} like to ${tr.value?`book ${an} ${tr.value.replace(/fishing$/,'fishing trip').replace(/(half|full) day$/,'$1 day trip').replace(/trolling$/,'trolling trip')}`:'go out on the boat'}${d?` on ${d}`:''}. `;
s+=tr.value?(d?'Is that day open?':'What days are open?'):(d?'Which trip would you suggest for that day?':'Which trip would you suggest?');if(nm.value.trim())s+=` ${nm.value.trim()}`;
bub.textContent=s;go.href='sms:+18438148982?&body='+encodeURIComponent(s);cp.textContent='Copy the text'}
$$('#ppl button').forEach(b=>b.onclick=()=>{n=+b.textContent;$$('#ppl button').forEach(x=>x.setAttribute('aria-pressed',x==b));$('#ex').hidden=n<5;write()});
[tr,kd,dy,nm].forEach(f=>['input','change'].forEach(e=>f.addEventListener(e,write)));$('#fm').addEventListener('submit',e=>e.preventDefault());write();
cp.onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(bub.textContent)}catch(e){const r=document.createRange();r.selectNodeContents(bub);const s=getSelection();s.removeAllRanges();s.addRange(r);try{ok=document.execCommand('copy')}catch(_){ok=false}}cp.textContent=ok?'Copied':'Press and hold the text to copy it'};
})();
