(()=>{const {$,$$,calm,Turn}=Kit;
// black water under their photo: it mirrors the trees, and a finger or a mouse leaves rings
const wt=$('.hero.wtr');if(wt){const cv=$('.blk',wt),im=$('picture img',wt),rate=$('.rate',wt),WL=.845;let W,H,L,R,gw,gh,a,b,px,tex,ok=0,near=1,raf=0,t0=0,last=0;
  const lay=()=>{const r=wt.getBoundingClientRect(),q=rate.getBoundingClientRect();W=r.width;H=r.height;L=Math.round(q.top-r.top-(W>900?26:14));wt.style.setProperty('--L',L+'px')};lay();
  const g=cv.getContext('webgl',{antialias:false,alpha:false,powerPreference:'low-power'});
  const start=()=>{if(!g||ok)return;const sh=(k,s)=>{const o=g.createShader(k);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw g.getShaderInfoLog(o);return o},P=g.createProgram();
    g.attachShader(P,sh(g.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
    g.attachShader(P,sh(g.FRAGMENT_SHADER,`precision highp float;uniform sampler2D I,G;uniform vec2 S,F;uniform float L,T,R,WL;
      vec3 ph(vec2 q){return texture2D(I,vec2((q.x-S.x*.5)/F.x+.5,1.-(1.-(L-q.y)/F.y))).rgb;}
      vec3 at(float x,float v){return texture2D(I,vec2((x-S.x*.5)/F.x+.5,v)).rgb;}
      void main(){vec2 q=vec2(gl_FragCoord.x/R,S.y-gl_FragCoord.y/R);float top=L-F.y*(1.-WL)*.8;vec2 gu=vec2(q.x/S.x,(q.y-top)/(S.y-top));
        vec2 n=vec2(0.),k0=vec2(0.);float d=q.y-L;if(gu.y>0.){k0=(texture2D(G,gu).rg-.502)*2.;n=k0;float z=.35+gu.y*1.1;
          n+=z*vec2(.035*sin(q.x*.05/z+q.y*.11/z+T*.9)+.03*sin(q.x*.021/z-q.y*.17/z-T*.7),.05*sin(q.y*.23/z+q.x*.018/z+T*1.1)+.035*sin(q.y*.41/z-q.x*.03/z-T*1.6));}
        float v=1.-(L-q.y)/F.y;vec3 c;
        if(d<0.){float w=smoothstep(WL,WL+.05,v);c=at(q.x+n.x*9.*w,min(v+n.y*7.*w/F.y,.999));}
        else{float am=smoothstep(-14.,70.,d);float x=q.x+n.x*(9.+37.*am),y=d*.92+n.y*(7.+45.*am);vec3 m=at(x,clamp(.999-max(y,0.)/F.y,.02,.999)),r=at(x,clamp(2.*WL-1.-y/F.y,.02,.999));c=mix(m,r,smoothstep(4.,46.,d));
          float k=d/(S.y-L);c*=mix(mix(vec3(1.),vec3(.62,.58,.5),smoothstep(0.,34.,d)),vec3(.20,.165,.11),smoothstep(0.,.45,k));c*=1.-.45*smoothstep(.5,1.,k);
          float e=max(0.,-k0.y)*1.3+max(0.,k0.x)*.6;c+=am*vec3(.52,.52,.42)*min(e*e*3.2+e*.34,.55)*(1.-.35*k);c*=1.-am*.5*min(1.,max(0.,k0.y));c+=vec3(.014,.011,.006);}
        gl_FragColor=vec4(c,1.);}`));g.linkProgram(P);g.useProgram(P);
    const bf=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,bf);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const l=g.getAttribLocation(P,'p');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);
    const tx=u=>{const t=g.createTexture();g.activeTexture(g.TEXTURE0+u);g.bindTexture(g.TEXTURE_2D,t);for(const [k,v] of [[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);return t};
    tx(0);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,im);tex=tx(1);const U=n=>g.getUniformLocation(P,n);g.uniform1i(U('I'),0);g.uniform1i(U('G'),1);g.uniform1f(U('WL'),WL);ok={U};fit();cv.classList.add('on');
    if(calm){draw(0);return}go();setTimeout(()=>drop(W*.62,L+(H-L)*.3,11,4.2),1100)};
  const fit=()=>{if(!ok)return;R=Math.min(devicePixelRatio||1,2);cv.width=Math.round(W*R);cv.height=Math.round(H*R);g.viewport(0,0,cv.width,cv.height);const ar=im.naturalWidth/im.naturalHeight,s=Math.max(W/ar,L);gw=Math.max(60,Math.round(W/(W>900?7:5)));top0=L-s*(1-WL)*.8;gh=Math.max(40,Math.round((H-top0)/(W>900?7:5)));a=new Float32Array(gw*gh);b=new Float32Array(gw*gh);px=new Uint8Array(gw*gh*4);
    g.uniform2f(ok.U('S'),W,H);g.uniform2f(ok.U('F'),s*ar,s);g.uniform1f(ok.U('L'),L);g.uniform1f(ok.U('R'),R);if(calm||!near)draw(0)};let top0=0;
  const drop=(x,y,r,p)=>{if(!a)return;const cx=x/W*gw,cy=(y-top0)/(H-top0)*gh,q=(r/W*gw+1)*1.5;for(let j=Math.max(1,cy-q|0);j<Math.min(gh-1,cy+q+1);j++)for(let i=Math.max(1,cx-q|0);i<Math.min(gw-1,cx+q+1);i++){const d=Math.hypot(i-cx,(j-cy)*1.5)/q;if(d<1)a[j*gw+i]-=p*(1-d*d)*(1-3*d*d)}};
  const step=()=>{for(let j=1;j<gh-1;j++)for(let i=1,k=j*gw+1;i<gw-1;i++,k++)b[k]=((a[k-1]+a[k+1])*.62+(a[k-gw]+a[k+gw])*.38-b[k])*.987;const t=a;a=b;b=t};
  const draw=t=>{for(let j=1;j<gh-1;j++)for(let i=1,k=j*gw+1;i<gw-1;i++,k++){const o=k*4;px[o]=Math.max(0,Math.min(255,128+(a[k+1]-a[k-1])*105));px[o+1]=Math.max(0,Math.min(255,128+(a[k+gw]-a[k-gw])*105))}
    for(let k=0;k<gw*gh;k++){const i=k%gw,j=k/gw|0;if(!i||!j||i===gw-1||j===gh-1){px[k*4]=px[k*4+1]=128}}
    g.activeTexture(g.TEXTURE1);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,gw,gh,0,g.RGBA,g.UNSIGNED_BYTE,px);g.uniform1f(ok.U('T'),t/1000);g.drawArrays(g.TRIANGLES,0,3)};
  let next=2600,acc=0;const tick=t=>{raf=0;if(!t0)t0=last=t;const dt=Math.min(60,t-last);last=t;acc+=dt;while(acc>=20){step();acc-=20}const q=t-t0;if(q>next){next=q+2300+Math.random()*1500;drop(W*(W>900?.33:.42)+Math.random()*40-20,L+8,7,1.6);if(Math.random()<.6)drop(W*(.1+.8*Math.random()),L+(H-L)*(.1+.8*Math.random()),5,1.5)}draw(q);if(near)go()};
  const go=()=>{if(!raf&&ok&&!calm)raf=requestAnimationFrame(tick)};
  let lx=-99,ly=0;const move=(x,y,p)=>{const r=wt.getBoundingClientRect();x-=r.left;y-=r.top;if(y<L-20)return;if(Math.hypot(x-lx,y-ly)<7)return;lx=x;ly=y;drop(x,y,8,p)};
  wt.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')move(e.clientX,e.clientY,.9)},{passive:true});wt.addEventListener('pointerdown',e=>{lx=-99;move(e.clientX,e.clientY,3)},{passive:true});wt.addEventListener('touchmove',e=>{const t=e.touches[0];move(t.clientX,t.clientY,1.15)},{passive:true});
  new IntersectionObserver(e=>{near=e[0].isIntersecting;last=performance.now();if(near)go()}).observe(wt);
  const again=()=>{const w=W,h=H,l=L;lay();if(w!==W||h!==H||l!==L)fit()};addEventListener('resize',again);if(document.fonts)document.fonts.ready.then(again);
  const boot=()=>{try{lay();start()}catch(e){console.warn(e)}};if(im.complete&&im.naturalWidth)boot();else im.addEventListener('load',boot,{once:true})}
// tours: the line and button under the cards follow the card in the middle
const tc=$('#tourcar');if(tc){const p=$('.under p',tc),b=$('.under .btn',tc);tc.addEventListener('slide',e=>{const d=e.detail.el.dataset;p.style.opacity=0;setTimeout(()=>{p.textContent=d.line;p.style.opacity=1},140);$('span',b).textContent=d.btn;b.href=d.url})}
// the 3D swamp
const SP={"heron":[[0.3215,0.7044],[0.2995,0.6989],[0.2788,0.6927],[0.2595,0.686],[0.2417,0.6788],[0.2255,0.6712],[0.211,0.6632],[0.1982,0.6548],[0.1871,0.6462],[0.1779,0.6374],[0.1705,0.6284],[0.1648,0.6193],[0.1609,0.6101],[0.1588,0.601],[0.1584,0.5919],[0.1597,0.5829],[0.1626,0.574],[0.167,0.5653],[0.173,0.5568]],"double":[[0.5587,0.6848],[0.5503,0.6863],[0.5416,0.6877],[0.5327,0.6888],[0.5236,0.6896],[0.5143,0.6901],[0.505,0.6904],[0.4957,0.6904],[0.4863,0.6902],[0.4771,0.6896],[0.468,0.6888],[0.4591,0.6878],[0.4503,0.6865],[0.4419,0.6849],[0.4338,0.6831],[0.426,0.6811],[0.4187,0.6788],[0.4118,0.6764],[0.4054,0.6738]],"single":[[0.3448,0.6269],[0.3464,0.6227],[0.3487,0.6185],[0.3517,0.6145],[0.3554,0.6105],[0.3598,0.6067],[0.3648,0.6029],[0.3704,0.5994],[0.3766,0.596],[0.3833,0.5928],[0.3905,0.5898],[0.3982,0.587],[0.4064,0.5845],[0.4149,0.5821],[0.4238,0.58],[0.433,0.5781],[0.4425,0.5765],[0.4522,0.5751],[0.4622,0.574]]},NM={double:'Double kayaks',single:'Single kayaks',heron:'Wading birds'};
const three=$('#swamp');if(three){const el=$('.turn',three),say=$('.say',three),btn=$('[data-say-btn]',three),BOOK='https://fareharbor.com/embeds/book/charlestonkayakcompany/',
  T={day:['<b>Daily at 10 am and 1:30 pm</b> when the swamp is flooded. $89 adults, $74 kids 7 to 12.','Book the swamp tour',BOOK+'?full-items=yes'],sunset:['<b>The same swamp at sunset.</b> $99 adults, $84 kids. Times change with the season.','Book a sunset paddle',BOOK+'?full-items=yes'],night:['<b>Thousands of fireflies</b>, early May through June, some of them flashing in sync. From $129 adults.','Book the firefly paddle',BOOK+'items/467582/?full-items=yes&flow=121442']};
  const spots={};let on='';const tag=document.createElement('p');tag.className='tag';tag.setAttribute('aria-live','polite');
  Object.keys(SP).forEach(k=>{const s=document.createElement('button');s.type='button';s.className='spot';s.setAttribute('aria-label',NM[k]);s.innerHTML='<i></i>';el.append(s);spots[k]=s;s.onclick=()=>open(on===k?'':k)});el.append(tag);
  const at=(k,p)=>{const i=Math.floor(p),f=p-i,a=SP[k][i],b=SP[k][Math.min(SP[k].length-1,i+1)];return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]};
  const place=p=>{const W=el.clientWidth,H=el.clientHeight;for(const k in spots){const q=at(k,p);spots[k].style.left=q[0]*W-22+'px';spots[k].style.top=q[1]*H-22+'px'}if(on){const q=at(on,p),w=tag.offsetWidth/2;tag.style.left=Math.max(w,Math.min(W-w,q[0]*W))+'px';tag.style.top=q[1]*H-58+'px'}};
  const open=k=>{on=k;for(const n in spots){spots[n].classList.toggle('open',n===k);spots[n].setAttribute('aria-expanded',n===k)}if(k)tag.textContent=NM[k];tag.classList.toggle('on',!!k);place(turn?turn.pos:9)};let turn;
  const text=m=>{const t=T[m];say.innerHTML=t[0];btn.firstChild.textContent=t[1]+' ';btn.href=t[2];three.dataset.m=m};
  const m0=three.dataset.mode;text(m0);
  turn=new Turn(el,{w:760,h:821,n:19,start:9,mode:m0,src:(m,i)=>`img/turn/${m}-${i}.webp`,move:place,
    // fireflies: a low glow, and one quick flash all together
    after:(t,g,now)=>{if(t.mode!=='night')return 0;t.load('night_on');const c=(now%2300)/2300,a=calm?.8:.42+.58*(c<.08?c/.08:c<.62?Math.pow(1-(c-.08)/.54,1.5):0);t.put(g,'night_on',a*t.fade);return calm?0:1}});
  place(9);if(document.fonts)document.fonts.ready.then(()=>place(turn.pos));
  $('.seg',three).addEventListener('pick',e=>{open('');text(e.detail.v);turn.set(e.detail.v)});
  $$('[data-turn]',three).forEach(b=>b.onclick=()=>turn.nudge(+b.dataset.turn));
  // a small turn by itself the first time it is seen
  if(!calm){const o=new IntersectionObserver(es=>{if(es[0].isIntersecting){o.disconnect();setTimeout(()=>{if(!turn.used){turn.to=12;turn.kick();setTimeout(()=>{if(!turn.used){turn.to=6;turn.kick()}},1100)}},700)}},{threshold:.55});o.observe(el)}
}
// the tide: a water line that falls and shows the bank
const box=$('#tidebox');if(box){const r=$('#tide'),hi=$('.hi',box),ln=$('path',box),fl=$('.flag',box),sy=$('.tsay');let v=0,to=0,raf=0,seen=0,t0=0;
  const L='Low tide is more adventurous: more wildlife on the banks, and sandbars to search for fossils and shark teeth. Finding fossils is almost guaranteed.',H='High tide is a mellow paddle. The current can carry you both ways, under the cypress canopy and past rice works more than 300 years old.';let st='';
  const draw=t=>{raf=0;v+=(to-v)*.11;if(Math.abs(to-v)<.05)v=to;const y=104-v*1.08,p=[],a=v<1||v>99?0:1.1;for(let i=0;i<=24;i++){const x=i/24*100;p.push([x,y+a*(Math.sin(i*.8+t/520)+.6*Math.sin(i*.37-t/760))])}
    const l=p.map(q=>q[0].toFixed(2)+'% '+q[1].toFixed(2)+'%').join(',');hi.style.clipPath=`polygon(${l},100% 101%,0 101%)`;ln.setAttribute('d','M'+p.map(q=>q[0].toFixed(2)+' '+q[1].toFixed(2)).join('L'));ln.style.opacity=a?1:0;
    const s=v>50?'High tide':'Low tide';if(s!==st){st=s;fl.textContent=s;sy.textContent=v>50?H:L;box.classList.toggle('high',v>50)}
    if(seen&&(v!==to||(a&&!calm)))raf=requestAnimationFrame(draw)};const kick=()=>{if(!raf)raf=requestAnimationFrame(draw)};
  r.addEventListener('input',()=>{to=+r.value;r.dataset.used=1;kick()});r.addEventListener('change',()=>{to=to>50?100:0;r.value=to;kick()});
  v=to=100;r.value=100;draw(0);
  new IntersectionObserver(es=>{seen=es[0].isIntersecting;if(seen){kick();if(!r.dataset.used&&!r.dataset.auto&&es[0].intersectionRatio>.5){r.dataset.auto=1;setTimeout(()=>{if(!r.dataset.used){to=0;const s=performance.now(),f=()=>{if(r.dataset.used)return;const k=Math.min(1,(performance.now()-s)/1500);r.value=100-100*k;if(k<1)requestAnimationFrame(f)};f();kick()}},500)}}},{threshold:[0,.55]}).observe(box)}
// months
$$('.mo').forEach(m=>{const li=k=>$(`.runs [data-r=${k}]`),put=(k,s,t)=>{const e=li(k);e.className=s;$('span',e).textContent=t};
  const go=i=>{$$('button',m).forEach((b,j)=>b.setAttribute('aria-pressed',i===j));const sw=[9,10,0,1,2,3].includes(i)?1:[8,11,4,5].includes(i)?2:0;
    put('swamp',sw===1?'on':sw===2?'may':'',sw===1?'Runs when the swamp is flooded. Check the calendar. $89 adults, 10 am and 1:30 pm.':sw===2?'Depends on the water. Check the calendar.':'Usually back when the water is, fall through spring.');
    put('fire',i===4||i===5?'on':'',i===4||i===5?'Early May through June. From $129 adults, very limited spots.':'Back in early May.');put('river','on','All year, timed to the tides. $78 adults.')};
  $$('button',m).forEach((b,i)=>b.onclick=()=>go(i));go(new Date().getMonth())});
// a few fireflies over the last photo
$$('canvas.flies').forEach(c=>{if(calm)return;const g=c.getContext('2d');let W,H,D=Math.min(2,devicePixelRatio||1),on=0,raf=0;const F=[...Array(26)].map((_,i)=>({x:Math.random(),y:.40+Math.random()*.34,r:1+Math.random()*1.4,p:Math.random()*6.3,s:.4+Math.random()*.7}));
  const size=()=>{W=c.clientWidth;H=c.clientHeight;c.width=W*D;c.height=H*D};size();addEventListener('resize',size);
  const spr=document.createElement('canvas');spr.width=spr.height=48;const q=spr.getContext('2d'),gr=q.createRadialGradient(24,24,0,24,24,24);gr.addColorStop(0,'rgba(240,255,150,1)');gr.addColorStop(.14,'rgba(222,240,60,.9)');gr.addColorStop(.4,'rgba(200,225,20,.22)');gr.addColorStop(1,'rgba(200,225,20,0)');q.fillStyle=gr;q.fillRect(0,0,48,48);
  const d=t=>{raf=0;g.clearRect(0,0,c.width,c.height);for(const f of F){const k=Math.max(0,Math.sin(t/1000*f.s+f.p));const a=Math.pow(k,5);if(a<.02)continue;g.globalAlpha=a;const x=(f.x+.012*Math.sin(t/2600+f.p))*W*D,y=(f.y+.01*Math.cos(t/2100+f.p*2))*H*D,z=f.r*13*D;g.drawImage(spr,x-z/2,y-z/2,z,z)}g.globalAlpha=1;if(on)raf=requestAnimationFrame(d)};
  new IntersectionObserver(e=>{on=e[0].isIntersecting;if(on&&!raf)raf=requestAnimationFrame(d)}).observe(c)});
})();
