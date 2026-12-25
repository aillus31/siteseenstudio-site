/* Sweetgrass Charters preview. What happens inside the arch.
   SGArch draws the scene on a small WebGL canvas: the logo art (boat rocking, water moving, grass bending) or a real photo with its water moving.
   SGCast lays a second canvas over the page: the arm and net from the logo, and the throw that opens the arch onto the real photo. */
(function(){
'use strict';
var ASP=791/849; /* the arch, width over height */
var SC={logo:['logo-scene',-1],logofull:['logo-arch',-1],boat:['arch-boat3',0],dolphin:['arch-dolphin3',1],fishing:['arch-fishing',2],lessons:['arch-lessons',3],sunset:['arch-sunset2',9],dusk:['arch-sea',4],crew:['arch-crew2',9]};
var BOAT=[.5057,.8292];
function rock(t){return {a:Math.sin(t*.92)*.0105,y:Math.sin(t*1.31+.6)*.0052}}

var VS='attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
var FS='precision highp float;varying vec2 v;uniform sampler2D A,B,L,W,N;uniform float t,k,ia,ib,net,za,zb;uniform vec3 sl,lc;uniform vec4 b;'+
'float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*43.);}'+
'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}'+
/* ripples: small near the horizon, bigger close by */
'vec2 wave(vec2 u){float d=mix(.3,1.,smoothstep(.36,1.,u.y));return vec2(n(vec2(u.x*7.+3.,u.y*52./(.45+d)-t*.7))-.5,(n(vec2(u.x*9.+9.,u.y*44./(.45+d)+t*.5))-.5)*.55)*.019*d;}'+
'vec3 art(sampler2D T,vec2 u){vec3 m=texture2D(L,u).rgb;vec2 p=vec2(u.x-b.x,(u.y-b.y)/.9317);float c=cos(b.z),s=sin(b.z);vec2 r=vec2(p.x,p.y-b.w),d=(vec2(r.x*c+r.y*s,r.y*c-r.x*s)-p)*m.g;'+
'd.x+=m.b*(sin(t*1.25+u.x*13.+u.y*5.)*.0062+sin(t*2.3+u.x*29.)*.0022);d+=m.r*wave(u);vec3 o=texture2D(T,u+vec2(d.x,d.y*.9317)).rgb;'+
'float g=n(vec2(u.x*54.,u.y*170.-t*1.2))*n(vec2(u.x*21.+t*.35,u.y*64.)),l=exp(-pow((u.x-.727)*4.6,2.))*smoothstep(.5,.56,u.y);o+=m.r*l*smoothstep(.34,.62,g)*vec3(.95,.78,.42)*.6;'+
'float e=length(vec2(u.x-.7269,(u.y-.3863)/.9317));o+=vec3(1.,.8,.42)*exp(-e*e*70.)*(.10+.035*sin(t*.8));return o;}'+
'vec3 pic(sampler2D T,float id,vec2 u){float w=id>8.?0.:texture2D(W,vec2((clamp(u.x,.008,.992)+id)/5.,u.y)).r;vec3 c=texture2D(T,u+w*wave(u)*.85).rgb;float l=dot(c,vec3(.3,.59,.11));'+
/* small glints lying flat on the bright water */
'c+=w*smoothstep(.42,.9,l)*smoothstep(.36,.72,n(vec2(u.x*150.+t*.7,u.y*520.-t*2.1))*n(vec2(u.x*64.-t*.5,u.y*230.+t*1.3))*1.5)*.26;'+
/* the sun outside the arch spills over its edge onto the photo */
'float q=length((v-sl.xy)*vec2(1.,1.0733)),f=sl.z*(exp(-q*q*9.)*.85+exp(-q*q*1.7)*.3);return 1.-(1.-c)*(1.-lc*f*(.45+.55*l));}'+
'vec3 sc(sampler2D T,float id,float z,vec2 u){u=(u-vec2(.5,.55))/z+vec2(.5,.55);return id<0.?art(T,u):pic(T,id,u);}'+
'void main(){vec3 c;vec2 u=v;'+
'if(k<=0.)c=sc(A,ia,za,u);else if(k>=1.)c=sc(B,ib,zb,u);'+
'else if(net>.5){float m=smoothstep(.3,.7,texture2D(N,u).r);c=mix(sc(A,ia,za,u),sc(B,ib,zb,u),m);}'+
/* the tide comes up and carries the next picture in */
'else{float s=u.y-(mix(1.16,-.18,k)+.021*sin(u.x*7.+t*2.1)+.011*sin(u.x*18.-t*2.9)+.005*sin(u.x*41.+t*4.3)),f=exp(-max(s,0.)*9.);'+
'vec3 o=sc(A,ia,za,u);if(s>-.004){vec2 q=u+vec2(sin(u.y*64.-t*7.)*.013,-.03)*f;vec3 p=sc(B,ib,zb,clamp(q,0.,1.));p=mix(p,p*vec3(.5,.76,.74)+vec3(.03,.09,.09),f*.62);o=mix(o,p,smoothstep(-.003,.003,s));}'+
'c=o;c=mix(c,vec3(.98,.97,.9),clamp(exp(-abs(s-.003)*210.)*.92+exp(-abs(s-.022-.012*sin(u.x*23.+t*3.))*95.)*.34*n(vec2(u.x*38.,t*2.)),0.,1.));}'+
'gl_FragColor=vec4(c,1.);}';

window.SGArch=function(cv,first,ready,failed){
  var gl=null;try{gl=cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'})}catch(e){}
  if(!gl){failed();return null}
  function sh(ty,s){var o=gl.createShader(ty);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o}
  var P;try{P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw new Error('link')}catch(e){window.sgErr=String(e);failed();return null}
  gl.useProgram(P);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  var a=gl.getAttribLocation(P,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  var U={};['A','B','L','W','N','t','k','ia','ib','net','za','zb','sl','lc','b'].forEach(function(x){U[x]=gl.getUniformLocation(P,x)});
  ['A','B','L','W','N'].forEach(function(x,i){gl.uniform1i(U[x],i)});
  function tex(im){var o=gl.createTexture();gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,o);put(im);
    [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]].forEach(function(p){gl.texParameteri(gl.TEXTURE_2D,p[0],p[1])});return o}
  function put(im){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im)}
  var T={},wait={},lost=false,dead=false;
  function img(src,cb){var i=new Image();i.onload=function(){cb(i)};i.onerror=function(){cb(null)};i.src='img/'+src+'.webp'}
  function load(name,cb){if(T[name]){if(cb)cb();return}if(wait[name]){if(cb)wait[name].push(cb);return}wait[name]=cb?[cb]:[];
    img(SC[name]?SC[name][0]:name,function(i){if(!i||lost){dead=true;failed();return}T[name]=tex(i);wait[name].forEach(function(f){f()});delete wait[name]})}
  var mk=document.createElement('canvas');mk.width=128;mk.height=137;var mx=mk.getContext('2d');mx.fillRect(0,0,128,137);var NT=tex(mk);
  cv.addEventListener('webglcontextlost',function(e){e.preventDefault();lost=true;failed()});
  var S={a:first,b:null,k:0,net:0,za:1,zb:1,sun:[0,1,0],col:[1,.8,.5]},run=null;
  var need=[first,'water2'].concat(first==='logo'?['map']:[]),left=need.length;
  need.forEach(function(x){load(x,function(){if(!--left)ready()})});
  return {S:S,mask:mx,load:load,has:function(x){return !!T[x]},
    size:function(w){var s=Math.round(w*Math.min(window.devicePixelRatio||1,2));if(cv.width!==s||cv.height!==Math.round(s/ASP)){cv.width=s;cv.height=Math.round(s/ASP)}},
    /* go(name): bring the next picture in on the tide */
    go:function(name,ms,done){if(run&&run.to===name)return;if(!run&&S.a===name){if(done)done();return}
      load(name,function(){if(run){ /* someone scrolls fast: swap a picture that has barely come in, or hurry it along */
        var n=performance.now(),q=Math.min(1,(n-run.t)/run.d);if(q<.1){S.b=name;run.to=name;run.next=null;run.done=done;return}
        run.next=[name,Math.min(ms||1050,820),done];if(run.d>300){run.d=300;run.t=n-q*300}return}if(S.a===name){if(done)done();return}
        S.b=name;S.net=0;S.k=.0001;run={to:name,t:performance.now(),d:ms||1050,done:done}})},
    busy:function(){return !!run||S.net>0},
    draw:function(sec,now){if(lost||dead||!T[S.a])return;
      if(run){var q=Math.min(1,(now-run.t)/run.d);S.k=Math.max(.0001,q<.5?2*q*q:1-Math.pow(-2*q+2,2)/2);if(q>=1){var r=run;S.a=S.b;S.za=S.zb;S.b=null;S.k=0;run=null;if(r.done)r.done();if(r.next)this.go(r.next[0],r.next[1],r.next[2])}}
      var m=rock(sec);gl.viewport(0,0,cv.width,cv.height);
      gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,T[S.a]);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,T[S.b]||T[S.a]);
      gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,T.map||NT);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,T.water2||NT);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,NT);if(S.net)put(mk);
      gl.uniform1f(U.t,sec);gl.uniform1f(U.k,S.b?S.k:0);gl.uniform1f(U.ia,SC[S.a][1]);gl.uniform1f(U.ib,S.b?SC[S.b][1]:0);gl.uniform1f(U.net,S.net);gl.uniform1f(U.za,S.za);gl.uniform1f(U.zb,S.zb);gl.uniform3f(U.sl,S.sun[0],S.sun[1],S.sun[2]);gl.uniform3f(U.lc,S.col[0],S.col[1],S.col[2]);gl.uniform4f(U.b,BOAT[0],BOAT[1],m.a,m.y);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}};
};

/* ---------- the throw ---------- */
var INK='#1c4541',CREAM='#f3ead0',TAU=6.28318;
var ARM=[.32364,.21555,.26043,.17314],NET=[.46018,.08009,.50316,.22261],SHOULDER=[.3363,.3369],HAND=[.574,.232];
function lerp(a,b,k){return a+(b-a)*k}
function sm(x){x=x<0?0:x>1?1:x;return x*x*(3-2*x)}
window.SGCast=function(cv,arch,box,done){ /* box() gives the arch and the canvas area in page pixels */
  var g=cv.getContext('2d'),arm=new Image(),net=new Image(),ok=0,W=0,H=0,D=1,B=null,t0=0,to='boat',mode='rest',drops=[];
  arm.onload=net.onload=function(){ok++};arm.src='img/arm.webp';net.src='img/net.webp';
  function size(){B=box();W=B.W;H=B.H;D=Math.min(window.devicePixelRatio||1,2);var w=Math.round(W*D),h=Math.round(H*D);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}}
  function P(u){return [B.x+u[0]*B.w,B.y+u[1]*B.w/ASP]}
  function about(p,a,s,s2){g.translate(p[0],p[1]);g.rotate(a);if(s)g.scale(s,s2||s);g.translate(-p[0],-p[1])}
  function pic(im,r){g.drawImage(im,B.x+r[0]*B.w,B.y+r[1]*B.w/ASP,r[2]*B.w,r[3]*B.w/ASP)}
  function figure(sec,turn,grow,fade){ /* the arm and net from the logo, riding with the boat */
    var m=rock(sec),c=P(BOAT);g.save();g.translate(0,m.y*B.w);about(c,m.a);about(P(SHOULDER),turn+Math.sin(sec*1.1)*.012);
    if(fade>0){g.save();g.globalAlpha=fade;about(P(HAND),Math.sin(sec*1.9)*.022,grow*(1+Math.sin(sec*2.6)*.012),grow*(1+Math.sin(sec*2.1+1)*.03));pic(net,NET);g.restore()}
    pic(arm,ARM);g.restore()}
  function hand(sec,turn){var m=rock(sec),s=P(SHOULDER),h=P(HAND),x=h[0]-s[0],y=h[1]-s[1],a=turn+m.a;return [s[0]+x*Math.cos(a)-y*Math.sin(a),s[1]+x*Math.sin(a)+y*Math.cos(a)+m.y*B.w]}
  function open(u,sec,turn){ /* the net at moment u, 0 to 1 */
    var h=hand(sec,turn),n=B.w,far=Math.hypot(Math.max(B.x+n/2,W-B.x-n/2),Math.max(B.y+n*.5,H-B.y-n*.5)),R1=far*1.55,R0=n*.17,e=Math.pow(u,1.12);
    var R=R0*Math.pow(R1/R0,e),k=sm(u*1.15),cx=lerp(h[0]+n*.2,B.x+n*.5,k),cy=lerp(h[1]-n*.03,B.y+n*.52,k)-Math.sin(Math.PI*Math.min(1,u*1.2))*n*.09,q=lerp(.5,1,sm(u*1.5)),tilt=lerp(-.34,.12,u),spin=.3+u*.9,ct=Math.cos(tilt),st=Math.sin(tilt);
    function rim(a,f){var r=R*(f||1)*(1+(.085*(1-u)+.02)*Math.sin(3*a+2+u*4)+(.045*(1-u)+.012)*Math.sin(5*a-u*6)+.012*Math.sin(11*a+u*9)),x=Math.cos(a)*r,y=Math.sin(a)*r*q;return [cx+x*ct-y*st,cy+x*st+y*ct]}
    return {R:R,R1:R1,far:far,rim:rim,spin:spin,horn:[lerp(h[0],cx,.3+.62*k),lerp(h[1],cy,.3+.62*k)+R*.05*(1-u)],hand:h,u:u}}
  function shape(c,o,f,map){c.beginPath();for(var i=0;i<120;i++){var p=o.rim(i/120*TAU,f);if(map)p=map(p);if(i)c.lineTo(p[0],p[1]);else c.moveTo(p[0],p[1])}c.closePath()}
  function drawNet(o,alpha){
    var s=Math.max(.75,Math.min(2.6,o.R/170)),K=o.R>220?40:30,M=16,w=lerp(1,3.2,o.u),i,j,d,pass;
    g.save();g.lineCap='round';g.lineJoin='round';
    g.globalAlpha=alpha*.13;g.fillStyle='#dfe9cf';shape(g,o,1);g.fill();
    if(o.u<.6){g.globalAlpha=alpha*(1-o.u/.6);g.strokeStyle=INK;g.lineWidth=1.5;g.beginPath();g.moveTo(o.hand[0],o.hand[1]);g.quadraticCurveTo((o.hand[0]+o.horn[0])/2,(o.hand[1]+o.horn[1])/2+14,o.horn[0],o.horn[1]);g.stroke()}
    g.strokeStyle=INK;
    var rays=[];for(d=-1;d<2;d+=2)for(i=0;i<K;i++){var line=[];for(j=0;j<=M;j++){var f=j/M,a=i/K*TAU+d*f*TAU/K*7.5+o.spin,p=o.rim(a),z=f/(f+(1-f)*w);line.push([o.horn[0]+(p[0]-o.horn[0])*z,o.horn[1]+(p[1]-o.horn[1])*z])}rays.push(line)}
    for(pass=0;pass<2;pass++){g.globalAlpha=alpha*(pass?.62:.4);g.lineWidth=(pass?.95:.6)*s;g.beginPath();var A=pass?8:0,Z=pass?M:8;for(i=0;i<rays.length;i++){g.moveTo(rays[i][A][0],rays[i][A][1]);for(j=A+1;j<=Z;j++)g.lineTo(rays[i][j][0],rays[i][j][1])}g.stroke()}
    g.globalAlpha=alpha;g.lineWidth=2.3*s;shape(g,o,1);g.stroke();g.lineWidth=1*s;g.globalAlpha=alpha*.7;shape(g,o,.965);g.stroke();
    for(i=0;i<44;i++){var a1=i/44*TAU+o.spin,p1=o.rim(a1,1.004),p2=o.rim(a1+.03,1.004),an=Math.atan2(p2[1]-p1[1],p2[0]-p1[0]);if(p1[0]<-30||p1[0]>W+30||p1[1]<-30||p1[1]>H+30)continue;
      g.save();g.translate(p1[0],p1[1]);g.rotate(an+(i%3-1)*.25);g.globalAlpha=alpha;g.fillStyle=INK;g.beginPath();g.ellipse(0,0,(5.2+i%2*1.4)*s*.8,3.1*s*.8,0,0,TAU);g.fill();if(i%2){g.fillStyle=CREAM;g.beginPath();g.ellipse(-.6*s,-.7*s,2.2*s*.8,1.1*s*.8,0,0,TAU);g.fill()}g.restore()}
    g.restore()}
  var WIND=330,LET=190,FLY=1050; /* wind up, let go, fly */
  return {size:size,ready:function(){return ok>1},mode:function(){return mode},
    rest:function(){mode='rest'},off:function(){mode='off';g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height)},
    throwIt:function(name){to=name;mode='throw';t0=performance.now();drops=[];for(var i=0;i<30;i++)drops.push([Math.random(),Math.random(),Math.random()])},
    draw:function(sec,now){if(mode==='off'||ok<2)return;
      g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);g.setTransform(D,0,0,D,0,0);
      if(mode==='rest'){figure(sec,0,1,1);return}
      var e=now-t0,A=arch.S,turn,grow=1,fade=1;
      if(e<WIND){turn=.27*sm(e/WIND)}
      else if(e<WIND+LET){var q=(e-WIND)/LET;turn=lerp(.27,-.36,q*q);grow=1+q*.28}
      else{var r=Math.min(1,(e-WIND-LET)/620);turn=-.36*(1-sm(r));fade=0}
      var u=(e-WIND-LET*.62)/FLY;if(e>=WIND+LET*.5)fade=Math.max(0,1-(e-WIND-LET*.5)/130);
      if(u<=0){figure(sec,turn,grow,fade);return}
      if(u>=1){mode='off';g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);A.a=to;A.b=null;A.k=0;A.net=0;A.za=1;done(to);return}
      var o=open(u,sec,turn),m=arch.mask;
      A.b=to;A.net=1;A.k=.5;A.zb=1+.16*Math.pow(1-u,2);
      m.fillStyle='#000';m.fillRect(0,0,128,137);m.fillStyle='#fff';shape(m,o,.985,function(p){return [(p[0]-B.x)/B.w*128,(p[1]-B.y)/(B.w/ASP)*137]});m.fill();
      g.save();g.beginPath();g.rect(0,0,W,H);for(var i=0;i<=72;i++){var p=o.rim(i/72*TAU,1);if(i)g.lineTo(p[0],p[1]);else g.moveTo(p[0],p[1])}g.closePath();g.clip('evenodd');figure(sec,turn,grow,fade);g.restore();
      drawNet(o,Math.min(1,u/.06)*(1-sm((o.R-o.far*.72)/(o.far*.62))));
      /* drops off the wet net */
      g.fillStyle=CREAM;drops.forEach(function(d){var k=u*1.25-d[2]*.2;if(k<=0||k>=1)return;var a=d[0]*TAU,v=(.35+d[1]*.75)*B.w,x=o.hand[0]+B.w*.2+Math.cos(a)*v*k,y=o.hand[1]+Math.sin(a)*v*k*.7+B.w*.9*k*k;g.globalAlpha=.85*(1-k);g.beginPath();g.arc(x,y,(1.1+d[2]*2.2)*(1+k),0,TAU);g.fill()});g.globalAlpha=1}}
};
window.SGRock=rock;
})();
