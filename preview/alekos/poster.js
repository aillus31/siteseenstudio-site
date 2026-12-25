/* A poster for the night they're asking about. It redraws as they type the place and the date.
   Until the truck says yes, the picture itself carries "Date not confirmed yet". */
(()=>{const f=document.querySelector('form'),c=document.querySelector('.art canvas'),b=document.querySelector('.poster-save');if(!c)return;
const g=c.getContext('2d'),W=1080,H=1350,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const load=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=s});
let photo,logo,pop=1,raf=0;
const when=()=>{const a=(f.date.value||'').split('-').map(Number);if(a.length<3||a[0]<2000)return'';return new Date(a[0],a[1]-1,a[2]).toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})};
const key=(y,u)=>{g.strokeStyle='#9cc6f2';g.lineWidth=u*.8;g.lineJoin='miter';g.beginPath();const s=u*7,n=Math.ceil(W/s)+1;for(let i=0;i<n;i++){const x=i*s-2;g.moveTo(x,y+u*5);g.lineTo(x,y);g.lineTo(x+u*5,y);g.lineTo(x+u*5,y+u*3.4);g.lineTo(x+u*2.4,y+u*3.4);g.lineTo(x+u*2.4,y+u*2);g.moveTo(x-u*.4,y+u*5);g.lineTo(x+s+u*.4,y+u*5)}g.stroke()};
/* the biggest size at which the name fits on two lines */
const fit=(t,max,w)=>{for(let z=max;z>52;z-=4){g.font=z+'px Marcellus, Georgia, serif';const l=[''];for(const x of t.split(/\s+/)){const k=l.length-1,y=(l[k]+' '+x).trim();if(g.measureText(y).width<=w)l[k]=y;else l.push(x)}if(l.length<3&&l.every(q=>g.measureText(q).width<=w))return{z,l}}
  let s=t;g.font='52px Marcellus, Georgia, serif';while(s.length>4&&g.measureText(s+'…').width>w)s=s.slice(0,-1);return{z:52,l:[s+'…']}};
const draw=()=>{raf=0;const place=f.where.value.trim().replace(/\s+/g,' '),d=when();
  g.fillStyle='#0f2a52';g.fillRect(0,0,W,H);
  if(photo){const s=W/photo.naturalWidth;g.drawImage(photo,0,-H*.07,W,photo.naturalHeight*s)}
  let q=g.createLinearGradient(0,H*.36,0,H*.72);q.addColorStop(0,'rgba(15,42,82,0)');q.addColorStop(.62,'rgba(15,42,82,.92)');q.addColorStop(1,'#0f2a52');g.fillStyle=q;g.fillRect(0,H*.36,W,H*.64);
  q=g.createLinearGradient(0,0,0,260);q.addColorStop(0,'rgba(15,42,82,.75)');q.addColorStop(1,'rgba(15,42,82,0)');g.fillStyle=q;g.fillRect(0,0,W,260);
  if(logo)g.drawImage(logo,60,52,132,132);
  g.textBaseline='alphabetic';g.font='600 34px Figtree, system-ui, sans-serif';g.textAlign='right';const tg='Date not confirmed yet',tw=g.measureText(tg).width;g.fillStyle='#fff';g.beginPath();g.roundRect(W-60-tw-52,84,tw+52,68,34);g.fill();g.fillStyle='#12274a';g.fillText(tg,W-86,130);
  g.textAlign='left';const n=fit(place||'your neighborhood',148,W-120),lh=n.z*1.04,base=1130-(n.l.length-1)*lh;
  g.fillStyle='#9cc6f2';g.font='500 46px Figtree, system-ui, sans-serif';g.fillText('Alekos Greek Gyros, coming to',62,base-n.z*.86-30);
  g.save();g.globalAlpha=place?1:.5;g.fillStyle='#fff';g.font=n.z+'px Marcellus, Georgia, serif';n.l.forEach((t,i)=>g.fillText(t,58,base+i*lh+(1-pop)*18));g.restore();
  g.font='600 52px Figtree, system-ui, sans-serif';g.fillStyle=d?'#fff':'rgba(255,255,255,.55)';g.fillText(d||'Pick a date',62,1222);
  key(1288,7);
  c.setAttribute('aria-label',`Poster: Alekos Greek Gyros, coming to ${place||'your neighborhood'}${d?', '+d:''}. Date not confirmed yet.`);
  b.hidden=!(place&&d)};
const ask=()=>{if(!raf)raf=requestAnimationFrame(draw)};
f.where.addEventListener('input',ask);f.date.addEventListener('input',()=>{ask();if(calm)return;const t0=performance.now(),s=t=>{const k=Math.min(1,(t-t0)/320);pop=1-Math.pow(1-k,3);draw();if(k<1)requestAnimationFrame(s)};requestAnimationFrame(s)});
b.addEventListener('click',()=>{try{c.toBlob(async x=>{if(!x)return;const n='alekos-poster.jpg',file=new File([x],n,{type:'image/jpeg'});
  if(matchMedia('(pointer:coarse)').matches&&navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file]});return}catch(e){if(e.name==='AbortError')return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(x);a.download=n;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)},'image/jpeg',.9)}catch(e){b.hidden=true}});
Promise.all([load('img/hero-1104.webp'),load('img/logo.webp'),document.fonts?Promise.all([document.fonts.load('80px Marcellus'),document.fonts.load('600 40px Figtree')]):0]).then(r=>{photo=r[0];logo=r[1];draw()});draw()})();
