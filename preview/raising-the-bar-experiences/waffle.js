/* The waffle. A heart waffle on a stick, like the ones in their wedding photos, drawn live so people can dress it.
   Sauce is a small height-field flow (it runs off the ridges and settles in the pockets); toppings are small 3D pieces rendered once and dropped on. */
const Waffle=(cv,top)=>{
const gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,preserveDrawingBuffer:true});if(!gl)return null;
const VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const LIB=`precision highp float;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return v;}
float sm(float a,float b,float v){float t=clamp((v-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}`;
const WF=LIB+`uniform vec2 R;uniform sampler2D A,B;uniform float SU,CI,G;
const vec3 LD=vec3(-.50,.60,.62);const float VW=1.94;
float d2(vec2 v){return dot(v,v);}
float heart(vec2 p){p.x=abs(p.x);p=(p-vec2(0.,-.66))/1.13;if(p.y+p.x>1.)return (sqrt(d2(p-vec2(.25,.75)))-.35355)*1.13;return sqrt(min(d2(p-vec2(0.,1.)),d2(p-.5*max(p.x+p.y,0.))))*sign(p.x-p.y)*1.13;}
float shape(vec2 p){p.x/=1.+.10*sm(-.72,-.18,p.y)*(1.-sm(-.18,.45,p.y));return heart(p*vec2(.98,1.02))-.095+.020*(n2(p*3.4+2.)-.5)+.006*(n2(p*17.)-.5);}
const float PT=.150;
vec2 wp(vec2 p){return p+.016*vec2(n2(p*4.)-.5,n2(p*4.+7.)-.5)+.007*vec2(n2(p*13.+3.)-.5,n2(p*13.+9.)-.5);}
float pocket(vec2 p){vec2 q=abs(fract(p/PT+vec2(.5,.38))-.5)*PT;q*=q;q*=q;float r=pow(q.x+q.y,.25);return 1.-sm(.038,.064,r);}
float wh(vec2 p){float d=shape(p);if(d>0.)return -.02;float e=clamp(-d/.075,0.,1.);float body=.13*sqrt(1.-(1.-e)*(1.-e));float in_=sm(.045,.085,-d);
vec2 w=wp(p);float cell=h1(floor(w/PT+vec2(.5,.38))+3.);float h=body+.016*(fb(p*3.)-.5)*in_;h-=(.050+.012*cell)*pocket(w)*in_;h+=.0050*(fb(p*22.)-.5)*(.4+e);float bb=n2(p*74.)*n2(p*41.+3.);h-=.0032*sm(.52,.74,bb)*e;return h;}
vec4 T(sampler2D s,vec2 p){return texture2D(s,(p*vec2(.5/.86,.5/.86))+.5);}
float lvl(vec2 p){vec4 t=T(A,p);return (t.r*255.*256.+t.g*255.)/65535.*.3-.05;}
float thk(vec2 p){return T(A,p).b*.12;}
float stick(vec2 p){vec2 q=abs(p-vec2(0.,-.78))-vec2(.066,.33);return length(max(q+.06,0.))+min(max(q.x+.06,q.y+.06),0.)-.06;}
void main(){vec2 p=(gl_FragCoord.xy/R-.5)*VW*vec2(1.,R.y/R.x);p.y+=.76-.5*VW*R.y/R.x;vec3 L=normalize(LD);
float d=shape(p),px=VW/R.x;vec4 o=vec4(0.);
// shadow on the counter
float ds=shape(p-vec2(.055,-.075)),dt=min(ds,stick(p-vec2(.018,-.028)));float sh=.30*(1.-sm(-.03,.06,shape(p-vec2(.022,-.03))))+.20*(1.-sm(-.12,.17,ds))+.24*(1.-sm(-.02,.045,stick(p-vec2(.016,-.022))));sh=min(sh,.46)*sm(0.,.10,VW*.5-abs(p.x))*sm(0.,.045,gl_FragCoord.y/R.x*VW);o=vec4(vec3(.10,.07,.05)*sh,sh);
float st=stick(p);if(st<px){float g=fb(vec2(p.x*60.,p.y*3.))*.5+.5*fb(vec2(p.x*150.,p.y*7.));vec3 w=mix(vec3(.80,.66,.48),vec3(.93,.83,.67),g);float ed=sm(-.012,.0,st);w*=1.-.16*ed;w*=.94+.10*(-p.x/.066)*.5;
w*=1.-.5*(1.-sm(-.03,.10,shape(p-vec2(.02,-.05))));float a=1.-sm(-px,px,st);o=mix(o,vec4(w,1.),a);}
if(d<px){float E=.0035;float h=wh(p);vec2 g=vec2(wh(p+vec2(E,0))-wh(p-vec2(E,0)),wh(p+vec2(0,E))-wh(p-vec2(0,E)))/(2.*E);
vec3 N=normalize(vec3(-g*.85,1.));float in_=sm(.045,.085,-d),pk=pocket(wp(p))*in_,ce=h1(floor(wp(p)/PT+vec2(.5,.38))+8.);
// light: sun from the upper left, cast shadows inside the pockets
float s=1.;for(int i=1;i<=9;i++){float t=float(i)*.0125;float k=wh(p+L.xy/L.z*t*.72)-(h+t*.72);s=min(s,1.-sm(-.004,.018,k));}
float ao=1.-.34*pk;ao*=.80+.20*sm(0.,.06,-d);
float br=fb(p*3.2+1.7),bl=fb(p*11.);
vec3 pale=vec3(.955,.79,.52),gold=vec3(.885,.60,.27),deep=vec3(.72,.385,.125),burnt=vec3(.44,.19,.05);
float rim=1.-sm(.03,.10,-d);float rk=sm(.25,.55,pocket(wp(p)))*(1.-sm(.55,.95,pocket(wp(p))))*in_;
float tone=.20+(.30+.34*ce)*pk+1.55*(br-.45)+.75*(bl-.5)*(.5+.5*(1.-pk))+.26*(1.-sm(.0,.045,-d))+.10*rim-.10*rk;
vec3 c=mix(pale,gold,sm(.05,.45,tone));c=mix(c,deep,sm(.42,.92,tone));c=mix(c,burnt,sm(.95,1.45,tone)*.8);
c*=.94+.12*fb(p*60.);c=c*c;
float nl=max(dot(N,L),0.);vec3 lit=vec3(1.30,1.22,1.08)*nl*s+vec3(.40,.42,.46)*ao*(.6+.4*N.z);
vec3 H=normalize(L+vec3(0.,0.,1.));vec3 w=c*lit+vec3(.16)*pow(max(dot(N,H),0.),26.)*s*(.5+.5*bl);
w+=c*vec3(.18,.08,.02)*(1.-s)*.5; // warm bounce
// sauce
float t=thk(p);if(t>.0008){vec4 C=T(B,p);vec3 sc=C.rgb*C.rgb;float op=C.a;float q=1.72/G;float l=lvl(p);
vec2 gv=vec2(lvl(p+vec2(q,0))-lvl(p-vec2(q,0)),lvl(p+vec2(0,q))-lvl(p-vec2(0,q)))/(2.*q);vec2 gt=vec2(thk(p+vec2(q,0))-thk(p-vec2(q,0)),thk(p+vec2(0,q))-thk(p-vec2(0,q)))/(2.*q);
vec2 gg=mix(gv,gt*2.2,.45);vec3 M=normalize(vec3(-gg*1.15-.03*g*(1.-sm(0.,.02,t)),1.));
float body=1.-exp(-t*mix(26.,420.,op));vec3 tint=mix(vec3(1.),sc*1.5+.02,1.-exp(-t*95.));
float ml=max(dot(M,L),0.),ss=mix(1.,s,.30);vec3 under=w*tint;vec3 k=sc*(vec3(1.28,1.2,1.1)*ml*ss+vec3(.42,.44,.48)*mix(1.,ao,.5));
vec3 a=mix(under,k,body);
vec3 r=reflect(vec3(0.,0.,-1.),M);float win=sm(.50,.66,r.y*.7-r.x*.62)*(1.-sm(.80,.95,r.y*.7-r.x*.62))*.0;float f=.04+.96*pow(1.-M.z,5.);
float sp=pow(max(dot(M,H),0.),240.)*2.6+pow(max(dot(M,H),0.),40.)*.22;float sky=sm(-.1,.7,r.y)*.10+sm(.05,.4,r.y-r.x*.6)*.10;
a+=vec3(1.,.98,.94)*(sp*ss+sky*(.35+f));a*=1.-.0*win;float cov=sm(.0012,.0052,t);w=mix(w*(1.-.25*sm(0.,.0012,t)),a,cov);}
// powdered sugar and cinnamon sugar
vec2 pr=mat2(.8,.6,-.6,.8)*p;float gr=fb(pr*58.),gs=n2(pr*150.+20.),cl=fb(p*5.+4.),up=mix(1.,.5,pk);
float z=SU*up*sm(.40,.80,.62*gr+.22*gs+.42*cl);w=mix(w,vec3(.90,.90,.93)*(.34+.70*nl*s+.16*ao),clamp(z*1.05+.05*SU*up,0.,.92));
float gt=fb(pr*52.+50.),gu=n2(pr*140.+70.);float y=CI*up*sm(.42,.78,.62*gt+.22*gu+.40*fb(p*5.+11.));w=mix(w,vec3(.26,.095,.026)*(.35+.9*nl*s),clamp(y*.95,0.,.86));w+=vec3(.5,.44,.34)*sm(.86,.97,n2(pr*150.+9.))*CI*s*.55;
w=pow(clamp(w,0.,1.4),vec3(1./2.2));w=w*(1.02)-.0;w=mix(w,w*w*(3.-2.*w),.22);
float a=1.-sm(-px,px,d);o=mix(o,vec4(clamp(w,0.,1.),1.),a);}
gl_FragColor=o;}`;
// toppings: one small piece per tile, ray-marched once
const PF=LIB+`uniform vec2 R;uniform float K,V;uniform vec3 C;uniform mat3 Q;
float bx(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float map(vec3 p){vec3 q=Q*p;
if(K<.5){q.x-=clamp(q.x,-.62,.62);return length(q)-.21;}
if(K<1.5){float y=q.z+.42;float yy=clamp(y/.92,0.,1.);float r=.58*sqrt(max(1.-yy*yy*(1.7-.7*yy),0.))*(1.-.38*yy);vec2 w=vec2(length(q.xy)-r,max(-y,y-.92));float d=(length(max(w,0.))+min(max(w.x,w.y),0.))*.55;return d-.05+.014*(n2(q.xy*7.+V)-.5);}
if(K<2.5){vec2 w=vec2(length(q.xy)-.47,abs(q.z)-.40);return length(max(w+.17,0.))+min(max(w.x+.17,w.y+.17),0.)-.17+.018*(n2(q.xy*4.+V)+n2(q.yz*4.)-1.);}
if(K<3.5){vec3 u=q+.13*vec3(n2(q.yz*3.1+V),n2(q.zx*3.1+V),n2(q.xy*3.1+V));float d=bx(u,vec3(.52+.12*sin(V),.40,.30),.07);d=max(d,dot(u,normalize(vec3(.6,.5,.4)))-.42);return d*.7+.03*(n2(u.xy*11.)-.5)+.025*(n2(u.yz*15.)-.5);}
if(K<4.5){q.z+=.13*sin(q.x*2.1+.6);float rib=.035*sin(q.x*15.);return (bx(q,vec3(.70,.70,.13),.07)-rib*.8+.018*(n2(q.xy*9.)-.5))*.7;}
if(K>8.5){float d=9.;for(int i=0;i<8;i++){float f=float(i);vec3 c=(.34+.14*h1(vec2(f,V+7.)))*normalize(vec3(h1(vec2(f+1.,V))-.5,h1(vec2(f+9.,V))-.5,h1(vec2(f+17.,V))-.36));float b=length(q-c)-(.25+.14*h1(vec2(f,V+3.)));float k=clamp(.5+.5*(d-b)/.05,0.,1.);d=mix(d,b,k)-.05*k*(1.-k);}return (d+.035*(n2(q.xy*6.+V)-.5)+.03*(n2(q.yz*7.)-.5))*.7;}
if(K>6.5){float l=length(q.xy);vec2 w=vec2(abs(l-.86)-.055,abs(q.z+.1)-.36);float cup=length(max(w,0.))+min(max(w.x,w.y),0.)-.035;cup=min(cup,max(l-.86,abs(q.z+.42)-.05));float lv=K<7.5?.06+.05*l*l+(V>80.?.020*sin(l*27.)*exp(-l*1.7)+.10*exp(-l*l*60.):0.):.02+.30*(1.-l*l)+.05*(fb(q.xy*4.+V)-.5)+.02*(n2(q.xy*40.)-.5);float f=max(l-.84,q.z-lv);return min(cup,f*.7);}
if(K<5.5){q.z+=.16*sin(q.x*2.6+V)+.10*cos(q.y*3.1+V);vec2 e=q.xy+.16*vec2(n2(q.yx*2.6+V)-.5,n2(q.xy*2.6+V)-.5);float d=max(length(e*vec2(1.,1.18))-.60,abs(q.z)-.085);return (d-.05+.05*(n2(q.xy*8.+V)-.5))*.62;}
float d=length(vec3(q.xy*.95,(q.z+.5)*1.25))-.62;for(int i=0;i<46;i++){float f=float(i)/45.;float a=f*15.4+.5;float R0=.72*pow(1.-f,.80);vec3 c=vec3(cos(a)*R0,sin(a)*R0,-.46+f*1.12);float b=length(q-c)-(.285-.16*f)*(1.+.05*sin(a*2.3));float k=clamp(.5+.5*(d-b)/.055,0.,1.);d=mix(d,b,k)-.055*k*(1.-k);}d=max(d,-(q.z+.62));return (d+.012*(n2(q.xy*6.)-.5))*.8;}
void main(){vec2 p=(gl_FragCoord.xy/R-.5)*2.5;vec3 o=vec3(p,2.);float t=0.;float m=0.;for(int i=0;i<110;i++){m=map(o-vec3(0,0,t));if(m<.0015)break;t+=m*.8;if(t>3.6)break;}
if(t>3.6||m>.02){gl_FragColor=vec4(0.);return;}
vec3 q=o-vec3(0,0,t);vec2 e=vec2(.004,0.);vec3 N=normalize(vec3(map(q+e.xyy)-map(q-e.xyy),map(q+e.yxy)-map(q-e.yxy),map(q+e.yyx)-map(q-e.yyx)));
vec3 L=normalize(vec3(-.50,.60,.62));float s=1.,k=.05;for(int i=0;i<18;i++){float h=map(q+L*k);s=min(s,9.*h/k);k+=clamp(h,.02,.12);if(k>1.6)break;}s=clamp(s,0.,1.);
float ao=clamp(.5+.5*map(q+N*.22)/.22,0.,1.);vec3 u=Q*q,c=C*C;float g=14.,sp=.05;
if(K<.5){g=90.;sp=.40;}else if(K<1.5){g=34.;sp=.22;}else if(K<2.5){g=10.;sp=.04;}
else if(K<3.5){float cr=sm(.60,.72,fb(u.xy*2.4+V));c=mix(c*(.7+.7*fb(u.xy*16.)),vec3(.82,.79,.72),cr*.85);}
else if(K<4.5){float sw=fb(u.xy*vec2(3.,9.)+V);c=mix(c,vec3(.30,.10,.025),sm(.40,.70,sw)*.85);c*=.85+.3*fb(u.xy*22.);sp=.10;g=60.;}
else if(K<5.5){c=mix(c,vec3(dot(c,vec3(.33))),.12)*(.72+.42*fb(u.xy*12.+V));sp=.05;}
if(K>1.5&&K<2.5)c*=.80;if(K>5.5&&K<6.5){c*=.74;sp=.05;g=22.;float a2=clamp(.5+.5*map(q+N*.09)/.09,0.,1.);ao*=.35+.65*a2;c*=mix(vec3(1.,.93,.84),vec3(1.),a2);}
if(K>8.5){float l=length(u);c=mix(vec3(.90,.52,.10),c,sm(.30,.62,l+.16*(n2(u.xy*5.+V)-.5)));c*=.93+.12*n2(u.xy*20.);sp=.05;g=20.;}else if(K>6.5){float l=length(u.xy);if(l<.815){if(K<7.5){if(V>50.&&V<70.){vec2 e2=u.xy+.34*vec2(fb(u.xy*2.6+4.)-.5,fb(u.xy*2.6+11.)-.5);float a3=atan(e2.y-.05,e2.x+.04)+length(e2)*8.5;float sw=pow(.5+.5*sin(a3),1.7)*sm(.72,.30,l);sw*=.55+.75*fb(e2*7.);c=mix(c,vec3(.74,.50,.28),clamp(sw,0.,1.)*.86);}g=160.;sp=.55;c*=mix(.8,1.25,sm(.86,.2,l)*0.+.5);}else{g=8.;sp=.03;c*=.86+.28*n2(u.xy*46.);}}else{c=vec3(.80);g=50.;sp=.25;}}
float nl=max(dot(N,L),0.);vec3 H=normalize(L+vec3(0,0,1));float wrap=K>5.5||(K>1.5&&K<2.5)?.35:.0;if(K>6.5)wrap=.15;
vec3 w=c*(vec3(1.30,1.22,1.08)*mix(nl,(nl+wrap)/(1.+wrap),1.)*mix(s,1.,wrap)+vec3(.44,.46,.52)*ao)+sp*pow(max(dot(N,H),0.),g)*s*vec3(1.,.98,.94)*2.;
w=pow(clamp(w,0.,1.),vec3(1./2.2));float ed=sm(0.,.14,N.z);gl_FragColor=vec4(w*ed,ed);}`;
const mk=(fs,us)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,fs]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);const u={};for(const k of us.split(' '))u[k]=gl.getUniformLocation(p,k);return{p,u}};
let W,P;try{W=mk(WF,'R A B SU CI G');P=mk(PF,'R K V C Q')}catch(e){console.warn(e.message);return null}
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
const tex=u=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t);for(const[a,b]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);return t};tex(0);tex(1);
// --- sauce flow on a small grid. Same shape as in the shader, without the fine grain
const G=216,X=1.72,nn=G*G,H0=new Float32Array(nn),S=new Float32Array(nn),F=new Float32Array(nn),CR=new Float32Array(nn),CG=new Float32Array(nn),CB=new Float32Array(nn),CO=new Float32Array(nn),EG=new Float32Array(nn),SB=new Float32Array(nn),IN=new Uint8Array(nn),ta=new Uint8Array(nn*4),tb=new Uint8Array(nn*4);
const PT=.150,ss=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)};
const heart=(x,y)=>{x=Math.abs(x)/(1+.10*ss(-.72,-.18,y)*(1-ss(-.18,.45,y)))*.98/1.13;y=(y*1.02+.66)/1.13;if(y+x>1)return(Math.hypot(x-.25,y-.75)-.35355)*1.13;const m=.5*Math.max(x+y,0);return Math.sqrt(Math.min(x*x+(y-1)**2,(x-m)**2+(y-m)**2))*Math.sign(x-y)*1.13};
const shape=(x,y)=>heart(x,y)-.095;
const fr=v=>v-Math.floor(v),h1=(x,y)=>{x=fr(x*123.34);y=fr(y*456.21);const d=x*(x+45.32)+y*(y+45.32);x+=d;y+=d;return fr(x*y)},n2=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return(h1(i,j)*(1-u)+h1(i+1,j)*u)*(1-v)+(h1(i,j+1)*(1-u)+h1(i+1,j+1)*u)*v};
const pocket=(x,y)=>{const X1=x+.016*(n2(x*4,y*4)-.5)+.007*(n2(x*13+3,y*13+3)-.5),Y1=y+.016*(n2(x*4+7,y*4+7)-.5)+.007*(n2(x*13+9,y*13+9)-.5),a=Math.abs(fr(X1/PT+.5)-.5)*PT,b=Math.abs(fr(Y1/PT+.38)-.5)*PT;return 1-ss(.038,.064,(a**4+b**4)**.25)};
const pos=i=>[((i%G)+.5)/G*X-X/2,(((i/G)|0)+.5)/G*X-X/2];
for(let i=0;i<nn;i++){const[x,y]=pos(i),d=shape(x,y);IN[i]=d<-.018?1:0;EG[i]=ss(.02,.05,-d);const e=Math.max(0,Math.min(1,-d/.075));H0[i]=d>0?-.02:.13*Math.sqrt(1-(1-e)**2)-.056*pocket(x,y)*ss(.045,.085,-d)}
const st0=v=>{F.set(S);for(let y=1;y<G-1;y++)for(let i=y*G+1,e=i+G-2;i<e;i++){const s=S[i];if(s<.0042||!IN[i])continue;const h=H0[i]+s;let avail=(s-.004)*.5;for(const j of[i-1,i+1,i-G,i+G]){if(!IN[j])continue;const df=h-H0[j]-S[j];if(df<=.004)continue;let q=Math.min(avail*.25,(df-.004)*.22*v);if(q<=0)continue;F[i]-=q;const b=Math.max(F[j],0),w=q/(b+q+1e-9);CR[j]+=(CR[i]-CR[j])*w;CG[j]+=(CG[i]-CG[j])*w;CB[j]+=(CB[i]-CB[j])*w;CO[j]+=(CO[i]-CO[j])*w;F[j]+=q}}S.set(F)};
const step=v=>{st0(v);st0(v)};
const pour=(x,y,r,a,c)=>{const g=v=>(v+X/2)/X*G,cx=g(x),cy=g(y),q=r/X*G;for(let j=Math.max(1,(cy-q*2)|0);j<Math.min(G-1,cy+q*2+1);j++)for(let i=Math.max(1,(cx-q*2)|0);i<Math.min(G-1,cx+q*2+1);i++){const k=j*G+i;if(!IN[k])continue;const d=((i+.5-cx)**2+(j+.5-cy)**2)/(q*q);const m=a*Math.exp(-d*1.6)*EG[k];if(m<2e-5)continue;const w=m/(S[k]+m);CR[k]+=(c[0]-CR[k])*w;CG[k]+=(c[1]-CG[k])*w;CB[k]+=(c[2]-CB[k])*w;CO[k]+=(c[3]-CO[k])*w;S[k]+=m}};
const send=()=>{SB.set(S);for(let y=1;y<G-1;y++)for(let i=y*G+1,e=i+G-2;i<e;i++)SB[i]=S[i]*.36+(S[i-1]+S[i+1]+S[i-G]+S[i+G])*.11+(S[i-G-1]+S[i-G+1]+S[i+G-1]+S[i+G+1])*.05;for(let i=0;i<nn;i++){const v=Math.max(0,Math.min(65535,(H0[i]+SB[i]+.05)/.3*65535))|0;ta[i*4]=v>>8;ta[i*4+1]=v&255;ta[i*4+2]=Math.min(255,SB[i]/.12*255);ta[i*4+3]=255;
let r=CR[i],g=CG[i],b=CB[i],o=CO[i];if(S[i]<4e-4&&i>G&&i<nn-G){for(const j of[i-1,i+1,i-G,i+G])if(S[j]>4e-4){r=CR[j];g=CG[j];b=CB[j];o=CO[j];break}}tb[i*4]=r*255;tb[i*4+1]=g*255;tb[i*4+2]=b*255;tb[i*4+3]=o*255}
for(const[u,d]of[[0,ta],[1,tb]]){gl.activeTexture(gl.TEXTURE0+u);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,G,G,0,gl.RGBA,gl.UNSIGNED_BYTE,d)}};
let su=0,ci=0;const draw=()=>{gl.viewport(0,0,cv.width,cv.height);gl.useProgram(W.p);gl.uniform2f(W.u.R,cv.width,cv.height);gl.uniform1i(W.u.A,0);gl.uniform1i(W.u.B,1);gl.uniform1f(W.u.SU,su);gl.uniform1f(W.u.CI,ci);gl.uniform1f(W.u.G,G);gl.drawArrays(gl.TRIANGLES,0,3)};
// --- toppings
const T={sprinkles:{k:0,n:120,s:.052,c:['#f7f4ee','#ff5fa2','#ffc21a','#e8372c','#2a7de1','#3fae49','#ff8a1f']},chips:{k:1,n:20,s:.098,c:['#4a2415']},marshmallows:{k:2,n:13,s:.150,c:['#fbf8f2']},oreos:{k:3,n:15,s:.150,c:['#2c201c','#241a17']},cinnamon:{k:4,n:9,s:.205,c:['#d99a52','#cf8b43']},pebbles:{k:5,n:64,s:.082,c:['#f2c230','#e8542f','#35a5b8','#7fbf4d','#f08a2c','#c95a86']},cream:{k:6,n:1,s:.66,c:['#fffdf8']},bacon:{k:3,n:30,s:.125,c:['#a8351c','#8c2614','#b5472a']},white:{k:1,n:22,s:.098,c:['#f7ecd2']},graham:{k:3,n:46,s:.072,c:['#cf9550','#b97c3a']},popcorn:{k:9,n:0,s:.2,c:['#fff6dc','#fdf0cd']}};
let sd=7;const rn=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
const hex=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16)/255);
const rot=(a,b,c)=>{const[ca,sa,cb,sb,cc,sc]=[Math.cos(a),Math.sin(a),Math.cos(b),Math.sin(b),Math.cos(c),Math.sin(c)];/* yaw c, then tilt a (x) and b (y) */return[cb*cc,cb*-sc,sb, sa*sb*cc+ca*sc,-sa*sb*sc+ca*cc,-sa*cb,-ca*sb*cc+sa*sc,ca*sb*sc+sa*cc,ca*cb]};
const SPR={},spr=(name,px)=>{const key=name+px;if(SPR[key])return SPR[key];const t=T[name],out=[],nv=t.k==0||t.k==5?18:t.k==6?1:8;
const z=Math.min(px,cv.width,cv.height);gl.useProgram(P.p);gl.uniform2f(P.u.R,z,z);gl.uniform1f(P.u.K,t.k);
for(let i=0;i<nv;i++){const c=document.createElement('canvas');c.width=c.height=z;gl.viewport(0,0,z,z);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
const f=t.k==6?0:t.k==0?.25:t.k==1?(i%4==0?1.5:.45):t.k==2?(i%2?1.45:.35):t.k==3?.5:t.k==9?1.3:.34;const m=rot((rn()-.5)*2*f,(rn()-.5)*2*f,rn()*6.283);
gl.uniform1f(P.u.V,rn()*40);gl.uniform3fv(P.u.C,hex(t.c[i%t.c.length]));gl.uniformMatrix3fv(P.u.Q,false,m);gl.drawArrays(gl.TRIANGLES,0,3);
c.getContext('2d').drawImage(cv,0,cv.height-z,z,z,0,0,z,z);const s=document.createElement('canvas');s.width=s.height=z;const x=s.getContext('2d');x.drawImage(c,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#1d0d05';x.fillRect(0,0,z,z);out.push([c,s])}
return SPR[key]=out};
// where each piece lands: spread out, inside the edge
const spots={};for(const k in T){const t=T[k],a=[];if(t.k==6){a.push([.01,.13,0,0]);spots[k]=a;continue}let g=t.s*(t.k==0?.95:t.k==5?1.05:1.45),y=0;while(a.length<t.n&&y++<9000){const x=(rn()-.5)*1.7,yy=(rn()-.5)*1.7;if(shape(x,yy)>-.05-t.s*.42)continue;if(a.some(b=>Math.hypot(b[0]-x,b[1]-yy)<g))continue;a.push([x,yy,rn()*99|0,.86+rn()*.28]);if(y%400==0)g*=.93}spots[k]=a}
let kinds=[],fall=null;const tx=top.getContext('2d'),bake=document.createElement('canvas'),bx=bake.getContext('2d');
const share=n=>[0,1,.82,.68,.58,.5,.45,.42][n];
const piece=(x,k,p,h)=>{const t=T[k],u=top.width/VW,px=Math.max(24,Math.min(t.k==6?520:260,Math.ceil(t.s*u*1.18/4)*4)),im=spr(k,px)[p[2]%spr(k,px).length],w=t.s*u*1.25*(p[3]||1)*(1+h*.55);
const cx=(p[0]+VW/2)*u,cy=(CY-p[1])*u,o=t.s*u;x.save();x.globalAlpha=.42*(1-h*.72);x.filter=NF?'none':`blur(${Math.max(1,o*(.05+h*.22)).toFixed(1)}px)`;x.drawImage(im[1],cx-w/2+o*(.09+h*.9),cy-w/2+o*(.12+h*1.2),w,w);x.restore();x.globalAlpha=Math.min(1,(1-h)*5);x.drawImage(im[0],cx-w/2,cy-w/2-h*o*.8,w,w);x.globalAlpha=1};
let CY=0;const VW=1.94;const NF=!('filter'in tx);
const ks=(k,n)=>spots[k].slice(0,Math.max(1,Math.round(spots[k].length*share(Math.min(7,n)))));
const rebake=skip=>{bake.width=top.width;bake.height=top.height;for(const k of kinds)if(k!=skip)for(const p of ks(k,kinds.length))piece(bx,k,p,0)};
const paint=()=>{tx.clearRect(0,0,top.width,top.height);tx.drawImage(bake,0,0)};
const bowl=(k,c,z,v=3)=>{cv.width=cv.height=z;gl.viewport(0,0,z,z);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(P.p);gl.uniform2f(P.u.R,z,z);gl.uniform1f(P.u.K,k);gl.uniform1f(P.u.V,v);gl.uniform3fv(P.u.C,c);gl.uniformMatrix3fv(P.u.Q,false,rot(0,0,0));gl.drawArrays(gl.TRIANGLES,0,3)};
// how each sauce is poured: [colour, see-through 0..1, angle, start, amount, width]
const SA={chocolate:[[.20,.085,.04,1],-.10,0,1,.024],vanilla:[[.97,.93,.82,1],.62,1.3,.95,.024],strawberry:[[.70,.05,.07,.4],-.72,2.1,1,.026],maple:[[.52,.20,.045,.10],.2,.6,1.25,.034],caramel:[[.76,.40,.11,.8],1.25,.4,.95,.024]},PN=1000;
const drip=(k,i)=>{const[c,an,ph,am,wd]=SA[k],t=i/PN,u=Math.asin(.985*Math.sin(t*Math.PI*11+ph))*.60,v=.74-t*1.46+Math.cos(t*31+ph)*.02;pour(u*Math.cos(an)-v*Math.sin(an),u*Math.sin(an)+v*Math.cos(an)+.02,wd,.0112*am*.0246/wd,c);if(i%4==0)step(.6)};
const settle=k=>{for(let i=0;i<(k=='maple'?90:45);i++)step(.6)};
const run=k=>{for(let i=0;i<PN;i++)drip(k,i);settle(k)};
const heap=(x,k,n,cx,cy,R)=>{const t=T[k],w0=k=='cream'?R*2.5:R*({sprinkles:.40,oreos:.92,marshmallows:.80,cinnamon:1.15,chips:.52,pebbles:.52,popcorn:.62})[k],im=spr(k,Math.min(480,Math.ceil(w0)));for(let i=0;i<n;i++){const j=(i*37+11)%n,a=j*2.39996+(rn()-.5)*.6,r=k=='cream'?0:R*Math.sqrt((j+.5)/n)*(.97+rn()*.08),w=w0*(.88+rn()*.24),[a1,b1]=im[rn()*im.length|0],X1=cx+Math.cos(a)*r-w/2,Y1=cy+Math.sin(a)*r-w/2;x.save();x.globalAlpha=.4;x.filter=`blur(${(w*.03).toFixed(1)}px)`;x.drawImage(b1,X1+w*.03,Y1+w*.05,w,w);x.restore();x.drawImage(a1,X1,Y1,w,w)}};
const api={bowl,heap,run,drip,settle,PN,draw,send,step,pour,shape,S,G,X,T,
size(w,h){cv.width=top.width=w;cv.height=top.height=h;CY=.76;for(const k in SPR)delete SPR[k];kinds.forEach(k=>warm(k));rebake();paint();draw()},
set(a,b){su=a;ci=b},clear(){S.fill(0);CO.fill(0)},
tops(list,add,now){kinds=list.slice();warm(add);rebake(add);if(!add||now){if(add)rebake();fall=null;paint();draw();return}
const a=ks(add,kinds.length),big=T[add].k==6,t0=performance.now(),st=big?0:Math.min(26,640/a.length),D=big?420:300;const me=fall={};
const f=t=>{if(fall!==me)return;let live=0;paint();a.forEach((p,i)=>{const v=(t-t0-i*st)/D;if(v<0){live=1;return}if(v<1)live=1;piece(tx,add,p,v>=1?0:1-v*v)});if(live)requestAnimationFrame(f);else{for(const p of a)piece(bx,add,p,0);paint();fall=null}};requestAnimationFrame(f)}};
const warm=k=>{if(k){const u=top.width/VW,t=T[k];spr(k,Math.max(24,Math.min(t.k==6?520:260,Math.ceil(t.s*u*1.18/4)*4)))}};
return api};
;window.Waffle=Waffle
