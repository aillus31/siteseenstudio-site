/* The lemonade behind the sticker. Each flavor sinks in from the top and swirls into the others. */
const Drink=cv=>{const gl=cv.getContext('webgl',{alpha:false,antialias:false});if(!gl)return null;
const FS=`precision highp float;uniform vec2 R;uniform float T;uniform vec3 A,B,C;uniform vec3 M;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float f2o(vec2 p){return .62*n(p)+.38*n(p*2.1+3.3);}
float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=mat2(1.5,1.3,-1.3,1.5)*p+5.7;a*=.5;}return v;}
float s(float a,float b,float v){float t=clamp((v-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
void main(){vec2 u=gl_FragCoord.xy/R,p=gl_FragCoord.xy/min(R.x,R.y*.8)*1.7;float t=T*.045;
vec2 w=vec2(fb(p*.9+vec2(t,-t*1.4)),fb(p*.9+vec2(7.-t,3.+t)))-.47;vec2 q=p+w*2.1;vec2 w2=vec2(fb(q*1.1+t*1.3),fb(q*1.1+9.-t))-.47;q+=w2*1.3;
float d=1.-u.y;vec3 lemon=vec3(1.,.815,.13);vec3 c=lemon*lemon;float W=.035;vec3 S=c*W;
float f1=fb(q*.80+2.),f2=fb(q*.80+21.),f3=fb(q*.80+43.);
float a1=s(-.12,.34,M.x*1.75-d*1.15-.32+(f1-.47)*1.1),a2=s(-.12,.34,M.y*1.75-d*1.15-.32+(f2-.47)*1.1),a3=s(-.12,.34,M.z*1.75-d*1.15-.32+(f3-.47)*1.1);
float g1=a1*(.012+pow(max(f1*1.6,0.),7.5)),g2=a2*(.012+pow(max(f2*1.6,0.),7.5)),g3=a3*(.012+pow(max(f3*1.6,0.),7.5));
S+=A*A*g1+B*B*g2+C*C*g3;W+=g1+g2+g3;c=S/W;
float e=.012;vec2 Q=p+w*2.1+w2*.5;float l=f2o(Q*1.5+3.),lx=f2o((Q+vec2(e,0.))*1.5+3.)-l,ly=f2o((Q+vec2(0.,e))*1.5+3.)-l;float li=(-lx*.8+ly)/e;c*=1.+.10*clamp(li,-1.5,1.5);float lu=dot(c,vec3(.3,.55,.15));c=max(mix(vec3(lu),c,1.22),0.);
c*=mix(1.10,.80,s(.0,1.,d));c+=vec3(.05,.045,.03)*s(.62,.80,l);
// bubbles on their way up
for(int k=0;k<3;k++){float z=6.+float(k)*5.;vec2 g=p*z*.62;g.y-=T*(.34+.13*float(k));vec2 i=floor(g),o=fract(g)-.5;float r=h(i+float(k)*31.);if(r>.86){vec2 j=(vec2(h(i+3.),h(i+7.))-.5)*.5;float rr=.07+.10*h(i+11.);float dd=length(o-j);float px=z*.62*1.7/min(R.x,R.y*.8)*1.5;float m=1.-s(rr-px,rr+px,dd);vec2 nn=(o-j)/rr;float ed=s(.55,1.,length(nn));c=mix(c,c*1.18+.02,m*.6);c+=m*(ed*.10+.55*s(.32,.0,length(nn-vec2(-.38,.42))));}}
c=pow(clamp(c,0.,1.),vec3(.5));gl_FragColor=vec4(c+(h(gl_FragCoord.xy)-.5)/200.,1.);}`;
const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'],[gl.FRAGMENT_SHADER,FS]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)){console.warn(gl.getShaderInfoLog(o));return null}gl.attachShader(p,o)}gl.linkProgram(p);gl.useProgram(p);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(p,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
const U={};for(const k of ['R','T','A','B','C','M'])U[k]=gl.getUniformLocation(p,k);const hex=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16)/255);
const col=['#ffd021','#ffd021','#ffd021'],m=[0,0,0];
return{col,m,size(w,h){cv.width=w;cv.height=h},draw(T){gl.viewport(0,0,cv.width,cv.height);gl.uniform2f(U.R,cv.width,cv.height);gl.uniform1f(U.T,T);gl.uniform3fv(U.A,hex(col[0]));gl.uniform3fv(U.B,hex(col[1]));gl.uniform3fv(U.C,hex(col[2]));gl.uniform3fv(U.M,m);gl.drawArrays(gl.TRIANGLES,0,3)}}};
;window.Drink=Drink
