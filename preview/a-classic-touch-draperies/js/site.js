const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,root=document.documentElement,big=()=>innerWidth>=900;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const keep=(k,v)=>{try{if(v===undefined)return sessionStorage.getItem(k);if(v===null)sessionStorage.removeItem(k);else sessionStorage.setItem(k,v)}catch(e){return null}};
const gw=()=>big()?innerWidth*.25:36;
function run(ms,f,done){
  if(calm||!ms){f(1);if(done)done();return()=>{}}
  let t0=null,stop=false;
  const s=t=>{if(stop)return;if(t0===null)t0=t;const k=Math.min(1,(t-t0)/ms);f(k);if(k<1)requestAnimationFrame(s);else if(done)done()};
  requestAnimationFrame(s);return()=>{stop=true};
}
// A pair of curtains made from a photo of the real cloth. The photo keeps its own light; the folds deepen as the cloth gathers.
function curtains(cv,srcs){
  const gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false});
  const list=srcs.map(s=>({...s,t:null}));
  if(!gl){ // no 3D here: plain panels that slide
    const box=document.createElement('div');box.className='cv0';cv.replaceWith(box);
    const mk=i=>{const a=['left','right'].map(s=>{const d=document.createElement('div');d.style.cssText=`position:absolute;top:0;bottom:0;${s}:0;width:50.2%;background:url(${list[i].img.src}) ${s} top/auto 100%`;box.append(d);return d});return a};
    const P=list.map((_,i)=>mk(i));
    return{el:box,size(){},draw(L){P.forEach((p,i)=>{const l=L.find(x=>x.i===i);p.forEach((d,s)=>{d.hidden=!l;if(l)d.style.transform=`translateX(${(s?1:-1)*(ease(l.t)*(100-l.g/box.clientWidth*200)+(l.off||0)*30)}%)`})})}};
  }
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o};
  const pr=gl.createProgram();
  gl.attachShader(pr,sh(gl.VERTEX_SHADER,`#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`));
  gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,`#version 300 es
precision highp float;uniform sampler2D X;uniform vec2 R,Z;uniform float D,T,G,S,N,F;out vec4 o;
float e(float t){t=clamp(t,0.,1.);return t<.5?4.*t*t*t:1.-pow(-2.*t+2.,3.)/2.;}
void main(){
  vec2 p=vec2(gl_FragCoord.x/D,R.y-gl_FragCoord.y/D);float y=p.y/R.y,half_=R.x*.5,lag=.16;
  bool L=p.x<half_;float d=L?p.x:R.x-p.x;
  float k=e(T*(1.+lag)-y*lag),w0=half_+.6,w=mix(w0,G+min(G*.22,26.)*y*y,k)+S*y*y-F*G*1.5;
  if(w<1.||d>w+26.){discard;}
  if(d>w){float s=(1.-(d-w)/26.);o=vec4(0.,0.,0.,.3*s*s*smoothstep(0.,.05,k+.02));return;}
  float q=d/w,B=.62*k,f=6.2831853*N,c=q;
  for(int i=0;i<4;i++)c-=(c+B*sin(f*c)/f-q)/(1.+B*cos(f*c));
  float r=clamp(w/w0,.02,1.),m=sqrt(max(0.,2.*(1.-r*r)))*.62,a=f*c;
  float sl=-m*sin(a)/(r*(1.+B*cos(a)))*.34;
  vec3 n=normalize(vec3(-sl,0.,1.));float l=dot(n,normalize(vec3(L?.55:-.55,.1,.8)));
  float li=mix(1.,clamp(.2+.98*l,.0,1.25)*mix(.5,1.,.5+.5*cos(a)),min(1.,k*1.25));
  vec2 u=vec2((L?c*w0:min(R.x,Z.x)-c*w0)/Z.x,p.y/Z.y);
  vec3 col=texture(X,u).rgb*li;
  col*=1.-.35*smoothstep(3.5,0.,w-d);
  col*=mix(1.,.93,smoothstep(.0,.06,.06-y));
  float aa=clamp(w-d+.5,0.,1.);o=vec4(col*aa,aa);
}`));
  gl.linkProgram(pr);gl.useProgram(pr);
  const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(pr,'a'),2,gl.FLOAT,false,0,0);
  const U={};'XRZDTGSNF'.split('').forEach(n=>U[n]=gl.getUniformLocation(pr,n));
  const an=gl.getExtension('EXT_texture_filter_anisotropic');gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  const tex=i=>{const c=list[i];if(c.t)return c.t;if(!c.img.complete||!c.img.naturalWidth)return null;c.t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,c.t);try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,c.img);}catch(e){c.t=null;return null}gl.generateMipmap(gl.TEXTURE_2D);
    for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.MIRRORED_REPEAT],[gl.TEXTURE_WRAP_T,gl.MIRRORED_REPEAT]])gl.texParameteri(gl.TEXTURE_2D,k,v);if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);return c.t};
  let W=0,H=0,D=1;
  return{el:cv,warm(){list.forEach((_,i)=>tex(i))},size(){W=cv.clientWidth;H=cv.clientHeight;D=Math.min(devicePixelRatio||1,2);if(W*H*D*D>5e6)D=Math.sqrt(5e6/(W*H));cv.width=Math.round(W*D);cv.height=Math.round(H*D);gl.viewport(0,0,cv.width,cv.height)},
  // L: [{i: which cloth, t: 0 shut to 1 gathered, g: gathered width, off: slid away, s: sway}]
  draw(L){gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);for(const l of L){const t=tex(l.i);if(!t)continue;gl.bindTexture(gl.TEXTURE_2D,t);const c=list[l.i],zh=Math.max(H,c.min||0,c.wide?W*c.h/c.w*.62:0),zw=zh*c.w/c.h;gl.uniform1i(U.X,0);gl.uniform2f(U.R,W,H);gl.uniform2f(U.Z,zw,zh);gl.uniform1f(U.D,D);gl.uniform1f(U.T,l.t);gl.uniform1f(U.G,l.g);gl.uniform1f(U.S,l.s||0);gl.uniform1f(U.N,l.n||6);gl.uniform1f(U.F,l.off||0);gl.drawArrays(gl.TRIANGLES,0,3)}}};
}

// The curtains between pages
const cover=$('.cover'),pimg=$('#pc'),CLOTH={img:pimg,w:1440,h:1800,min:760,wide:1};
const P=curtains($('.cover .cv'),[CLOTH]),folds=()=>big()?11:5;
const pdraw=t=>P.draw([{i:0,t,g:gw(),n:folds(),off:clamp((t-.72)/.28)*1.25}]);
const have=()=>pimg.complete&&pimg.naturalWidth>0;
function shutAll(ms,done){cover.classList.add('on');P.size();pdraw(1);run(ms,k=>pdraw(1-k),done)}
function openAll(ms,done){cover.classList.add('on');P.size();pdraw(0);root.classList.remove('wi');run(ms,k=>pdraw(k),()=>{cover.classList.remove('on');if(done)done()})}
// The page waits behind the curtains until its pictures are ready, then they open. own(ms): the page does its own opening
function hold(ms,start,own){
  const nav=performance.getEntriesByType('navigation')[0];
  const plain=()=>{root.classList.remove('wi','pre');root.classList.add('go');start(0);root.classList.add('done')};
  if(nav&&nav.type==='back_forward'){history.scrollRestoration='auto';const im=$$('img[data-first]');Promise.race([Promise.all(im.map(i=>i.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,1500))]).then(plain);return}
  history.scrollRestoration='manual';if(!location.hash)scrollTo(0,0);
  if(calm){plain();return}
  const wi=root.classList.contains('wi');root.classList.add('lock');
  const im=$$('img[data-first]').concat(wi?[pimg]:[]);
  Promise.race([Promise.all(im.map(i=>i.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,2500))]).then(()=>document.fonts.ready).then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
    root.classList.remove('pre');root.classList.add('go');start(ms);
    if(!own&&wi){if(have())openAll(720);else root.classList.remove('wi')}
    setTimeout(()=>{root.classList.remove('lock');root.classList.add('done');history.scrollRestoration='auto'},ms);
  })));
}
addEventListener('pageshow',e=>{if(e.persisted){root.classList.remove('wi','lock');cover.classList.remove('on')}});
let leaving=false;
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href]');if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target)return;
  if(!/^[\w-]+\.html(#.*)?$/.test(a.getAttribute('href')))return;
  if(a.classList.contains('here')){e.preventDefault();shut();scrollTo({top:0,behavior:calm?'auto':'smooth'});return}
  if(calm||!have())return;
  e.preventDefault();if(leaving)return;leaving=true;keep('ct-move','1');
  shutAll(460,()=>{root.classList.add('wi');cover.classList.remove('on');requestAnimationFrame(()=>{location.href=a.href;setTimeout(()=>{leaving=false},1500)})});
});
// phone menu
const mb=$('.mb'),menu=$('.menu');
function shut(){if(!menu.classList.contains('on'))return;menu.classList.remove('on');mb.setAttribute('aria-expanded','false');mb.setAttribute('aria-label','Menu');root.classList.remove('lock')}
mb.addEventListener('click',()=>{if(menu.classList.contains('on'))return shut();menu.classList.add('on');mb.setAttribute('aria-expanded','true');mb.setAttribute('aria-label','Close the menu');root.classList.add('lock')});
addEventListener('keydown',e=>{if(!menu.classList.contains('on'))return;if(e.key==='Escape'){shut();mb.focus()}if(e.key==='Tab'){const f=[mb,...$$('a',menu)],i=f.indexOf(document.activeElement);e.preventDefault();f[(i+(e.shiftKey?f.length-1:1))%f.length].focus()}});
addEventListener('resize',()=>{if(big())shut()});
// a list of names, one picture: the new picture parts like a curtain
function swap(box,src,alt,ok){const i=new Image();i.src=src;i.alt=alt;i.decode().catch(()=>{}).then(()=>{if(ok&&!ok())return;i.className='nw';box.append(i);while(box.children.length>2)box.firstElementChild.remove()})}
