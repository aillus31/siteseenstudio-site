/* The real cone from Pure Fluff's own photo, cut out and drawn on a small WebGL canvas.
   It turns on its stick, picks up a flavor color strand by strand, sways a little and gives when you press it.
   tone.webp is the light and shade of the same cone, so every flavor gets its own rich shadows and pale sugar light.
   Used by site.js: var c = PFCloud(canvas, 'img/hero/cloud.webp', ready, failed) */
window.PFCloud=function(cv,src,ready,failed){
'use strict';
/* the cloud's outline in the photo: middle and half width for 65 rows, top to bottom (0 to 1) */
var LUT=[[0.5536,0.5536,0.5516,0.5369,0.5149,0.5062,0.4969,0.4692,0.4495,0.4445,0.4418,0.4413,0.4431,0.4455,0.4477,0.4549,0.4673,0.4749,0.4794,0.4822,0.4851,0.4907,0.4985,0.5003,0.5002,0.5,0.5006,0.5013,0.5014,0.5022,0.5031,0.504,0.5027,0.5007,0.4998,0.5013,0.5017,0.5008,0.4986,0.4951,0.4906,0.4841,0.4781,0.4751,0.4741,0.4748,0.4759,0.4767,0.4783,0.4798,0.4803,0.4803,0.4788,0.4738,0.4656,0.4584,0.4597,0.4803,0.473,0.436,0.4046,0.3869,0.3753,0.3794,0.3865],[0.0562,0.0562,0.0584,0.0763,0.1131,0.1477,0.1836,0.2253,0.255,0.2694,0.2792,0.2892,0.299,0.3079,0.3159,0.3271,0.3418,0.3513,0.3571,0.3608,0.3642,0.3693,0.3798,0.3908,0.4014,0.4097,0.4148,0.4201,0.4251,0.4303,0.436,0.4403,0.4435,0.4449,0.4447,0.4415,0.4388,0.4361,0.4321,0.4284,0.4257,0.4254,0.4243,0.419,0.4118,0.4046,0.4008,0.399,0.3955,0.3906,0.3842,0.3739,0.362,0.3493,0.3322,0.3078,0.2608,0.203,0.1864,0.1919,0.1696,0.1522,0.1406,0.1447,0.1517]];
var VS='attribute vec4 a;varying vec2 v,k;uniform float s,t,sw;void main(){vec2 b=vec2(.4,.95);vec2 q=b+(a.xy-b)*s;q.x+=sin(t*.9)*.004*sw*(1.-a.y);v=a.xy;k=a.zw;gl_Position=vec4(q.x*2.-1.,1.-q.y*2.,0.,1.);}';
var FS='precision highp float;varying vec2 v,k;uniform sampler2D T,M;uniform float t,p,th,bl,sw,en;uniform vec4 A,B;uniform vec3 Ad,Bd,q;uniform vec2 dq,ks;'+
'float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*43.);}'+
'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}'+
/* where a point on the surface was before the cone turned by a; the unseen back borrows the front */
'vec2 turn(vec2 u,float a){float s=(u.x-k.x)/k.y;if(abs(s)>.985||a==0.)return u;float o=mod(asin(s)+a+1.5708,6.28318);o=o<3.14159?o-1.5708:4.71239-o;return vec2(k.x+sin(o)*k.y*.985,u.y);}'+
'vec3 low(vec2 u){vec4 c=texture2D(T,u,5.);return c.rgb/max(c.a,.02);}'+
'vec3 px(vec2 u){vec4 c=texture2D(T,u);return c.a<.3?low(u):c.rgb/c.a;}'+
/* deep shade, flavor, sugar-white light */
'vec3 pour(float l,vec3 f,vec3 d){return mix(mix(d,f*.8+.2,smoothstep(0.,.5,l)),f*.16+.84*vec3(1.,.997,.99),smoothstep(.4,.92,l));}'+
'void main(){vec2 u=v,d=v-q.xy;float g=exp(-dot(d,d)*34.);u+=d*g*q.z*.55-dq*g;'+
'float e=smoothstep(.62,1.,abs((v.x-k.x)/k.y));u+=(vec2(n(v*7.+t*.35),n(v*7.+19.-t*.3))-.5)*.011*e*sw;'+
'float al=texture2D(T,u).a;if(al<.004)discard;vec3 c;float l;'+
'if(th==0.&&bl==0.){c=px(u);l=texture2D(M,u).r;}else{vec3 acc=vec3(0.);float a2=0.;for(int i=0;i<7;i++){vec2 w=turn(u,th+bl*(float(i)/6.-.5));acc+=clamp(px(w)/low(w),.55,1.5);a2+=texture2D(M,w).r-texture2D(M,w,5.).r;}c=low(u)*acc/7.;l=texture2D(M,u,5.).r+a2/7.;}'+
'float sx=clamp((u.x-k.x)/k.y,-.98,.98),as=asin(sx),lo=as+th,yy=u.y-.17*k.y*cos(as)+.012*sin(lo*2.+u.y*9.);'+
'float live=min(1.,abs(bl)*2.4);l+=(n(vec2(lo*2.2,yy*150.))*.6+n(vec2(lo*1.2,yy*64.-lo))*.4-.5)*.17*live;'+
'float hi=max(c.r,max(c.g,c.b)),bit=smoothstep(.10,.24,(hi-min(c.r,min(c.g,c.b)))/max(hi,.01))*step(v.y,.8);'+
'c=min(c*(1.+(l-texture2D(M,u,4.).r)*.42),vec3(1.));'+
'vec3 w=mix(c,mix(pour(l,vec3(.955,.885,.92),vec3(.93,.66,.76)),c,bit),en);'+
'vec3 ca=mix(w,mix(pour(l,A.rgb,Ad),c,bit*ks.x),A.a),cb=mix(w,mix(pour(l,B.rgb,Bd),c,bit*ks.y),B.a);'+
'float f=n(vec2(lo*2.6,yy*74.))*.30+n(vec2(lo*1.4+4.,yy*24.-lo*.6))*.38+n(vec2(lo*1.6,yy*6.+7.))*.32;'+
'float m=p>=1.?1.:p<=0.?0.:smoothstep(f-.17,f+.17,p*1.36-.18);c=mix(ca,cb,m);'+
'vec2 dn=d/(length(d)+.02);c*=1.+q.z*(dot(dn,vec2(.55,.83))*g*(1.-g)*.62-g*.05);'+
'gl_FragColor=vec4(clamp(c,0.,1.)*al,al);}';
var gl=null,opt={alpha:true,premultipliedAlpha:true,antialias:false,preserveDrawingBuffer:false,powerPreference:'low-power'};
try{gl=cv.getContext('webgl',opt)}catch(e){}
if(!gl){failed();return null}
function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o}
var P;try{P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw new Error('link')}catch(e){failed(e);return null}
gl.useProgram(P);
var N=LUT[0].length,V=[];for(var i=0;i<N;i++){var y=i/(N-1);V.push(0,y,LUT[0][i],LUT[1][i],1,y,LUT[0][i],LUT[1][i])}
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V),gl.STATIC_DRAW);
var a=gl.getAttribLocation(P,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,4,gl.FLOAT,false,0,0);
var U={};['s','t','sw','p','th','bl','en','A','B','Ad','Bd','ks','q','dq','T','M'].forEach(function(n){U[n]=gl.getUniformLocation(P,n)});
gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.clearColor(0,0,0,0);
var W={c:[1,1,1,0],d:[1,1,1],k:0},S={size:1,from:W,to:W,p:1,th:0,bl:0,en:0,poke:[.5,.5,0],drag:[0,0],sway:1},ok=false,lost=false;
cv.addEventListener('webglcontextlost',function(e){e.preventDefault();lost=true;failed()});
var left=2;
function load(url,unit,alpha){var im=new Image();im.onerror=function(){failed()};im.onload=function(){try{
  var c=document.createElement('canvas');c.width=c.height=1024;c.getContext('2d').drawImage(im,0,0,1024,1024);
  gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,alpha);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  if(!--left){ok=true;ready()}}catch(e){failed(e)}};im.src=url}
gl.uniform1i(U.T,0);gl.uniform1i(U.M,1);
load(src,0,true);load(src.replace('cloud.','tone.'),1,false);
return {state:S,
  resize:function(css){var w=Math.round(css*Math.min(window.devicePixelRatio||1,2));if(cv.width!==w){cv.width=cv.height=w}},
  draw:function(sec){if(!ok||lost)return;gl.viewport(0,0,cv.width,cv.height);gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(U.s,S.size);gl.uniform1f(U.t,sec);gl.uniform1f(U.sw,S.sway);gl.uniform1f(U.p,S.p);gl.uniform1f(U.th,S.th);gl.uniform1f(U.bl,S.bl);
    gl.uniform1f(U.en,S.en);gl.uniform4fv(U.A,S.from.c);gl.uniform4fv(U.B,S.to.c);gl.uniform3fv(U.Ad,S.from.d);gl.uniform3fv(U.Bd,S.to.d);gl.uniform2f(U.ks,S.from.k,S.to.k);gl.uniform3fv(U.q,S.poke);gl.uniform2fv(U.dq,S.drag);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,N*2)}};
};
