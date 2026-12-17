/* Fiammo – raymarched dough ball that stretches into a pizza (WebGL, no libraries)
   FM.Dough(canvas) -> draw(s,[rx,ry,rz]) with s=[x,y,scale,morph,toppings,bake,opacity,glow]
   x,y in -1..1 screen space. morph 0 = proofed dough ball, 1 = stretched pizza.
   toppings 0..1 = sauce, then cheese, then basil. bake 0..1 = raw to leopard-spotted. */
{
FM.Dough=cv=>{
 const gl=cv.getContext('webgl',{premultipliedAlpha:true,alpha:true,antialias:false,preserveDrawingBuffer:!!window.__film});
 if(!gl)return null;
 const vs='attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}';
 const fs=`precision highp float;
uniform vec2 R;uniform vec3 P;uniform float M,T,B,O,E;uniform mat3 Q;
float hash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float smax(float a,float b,float k){float h=clamp(.5-.5*(b-a)/k,0.,1.);return mix(b,a,h)+k*h*(1.-h);}
const float RAD=1.02;
float cheeseT(){return clamp((T-.33)*3.,0.,1.);}
vec2 h2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
float cheeseMask(vec3 p){float r=length(p.xz);float ct=cheeseT();if(ct<=0.)return 0.;
 vec2 g=p.xz*2.5;vec2 i=floor(g),f=fract(g);float m=0.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y);vec2 rr=h2(i+o);vec2 d=o+.2+.6*rr-f;
  float w=.1*noise(vec3(p.xz*9.,rr.x*9.));float rad=ct*(.3+.16*rr.y)*(1.+.3*B);m=max(m,1.-smoothstep(rad-.05,rad,length(d)+w));}
 return m*(1.-smoothstep(.72,.8,r));}
float ball(vec3 p){float d=length(p*vec3(1.,1.08,1.))-.6;d=smax(d,-p.y-.5,.16);return d-.012*noise(p*5.);}
float pizza(vec3 p){
 float r=length(p.xz);
 vec2 q=vec2(r-RAD+.04,abs(p.y+.01)-.022);float base=length(max(q,0.))+min(max(q.x,q.y),0.)-.012;
 float rim=length(vec2(r-(RAD-.1),(p.y-.02)*1.35))-.1;
 rim-=.022*noise(vec3(p.xz*6.,2.))+.01*noise(p*18.);
 float d=smin(base,rim,.07);
 d-=.026*cheeseMask(p)*step(-.01,p.y);
 return d;}
float map(vec3 p){p=Q*p;if(M<=.001)return ball(p);if(M>=.999)return pizza(p);
 float s=mix(1.,.55,M);vec3 pp=p;
 return mix(ball(pp),pizza(pp),smoothstep(0.,1.,M));}
vec3 cen(){return vec3(P.x*R.x/R.y*1.67,P.y*1.67,0.);}
float scene(vec3 p){return map((p-cen())/P.z)*P.z;}
vec3 nor(vec3 p){vec2 e=vec2(.0018,-.0018);return normalize(e.xyy*scene(p+e.xyy)+e.yyx*scene(p+e.yyx)+e.yxy*scene(p+e.yxy)+e.xxx*scene(p+e.xxx));}
float leaf(vec2 p,vec2 c,float a,float s){p-=c;float cs=cos(a),sn=sin(a);p=vec2(cs*p.x-sn*p.y,sn*p.x+cs*p.y);p.y*=2.1;return length(p)-s;}
void main(){
 vec2 uv=(gl_FragCoord.xy*2.-R)/R.y;
 vec3 ro=vec3(0,0,3.2),rd=normalize(vec3(uv,-1.9));vec3 c=cen();
 vec3 oc=ro-c;float b=dot(oc,rd),cc=dot(oc,oc)-P.z*P.z*1.42;float h=b*b-cc;
 if(h<0.||O<.01){gl_FragColor=vec4(0);return;}
 float t=max(0.,-b-sqrt(h));bool hit=false;
 for(int i=0;i<90;i++){float d=scene(ro+rd*t);if(d<.0009){hit=true;break;}t+=d*.8;if(t>7.)break;}
 if(!hit){gl_FragColor=vec4(0);return;}
 vec3 p=ro+rd*t,n=nor(p);vec3 lp=Q*((p-c)/P.z);
 float r=length(lp.xz);
 // dough
 vec3 raw=vec3(.95,.9,.8);vec3 gold=vec3(.88,.6,.31);
 float nz=noise(lp*9.)*.6+noise(lp*26.)*.4;
 vec3 al=mix(raw,gold,B*smoothstep(.55,.95,r+.6*(1.-M)));
 al=mix(al,raw*.98,(1.-B)*.0);
 float ch=smoothstep(.78,.98,noise(lp*7.)*.7+noise(lp*19.)*.5)*B*(M>.5?smoothstep(.75,.9,r)+step(lp.y,-.02):1.);
 al=mix(al,vec3(.14,.08,.05),clamp(ch*1.2,0.,1.));
 al*=.9+.16*nz;
 float flour=(1.-B)*smoothstep(.55,.8,noise(lp*30.))*.25;al=mix(al,vec3(1.),flour);
 // toppings on the top face
 float top=M*smoothstep(-.01,.02,lp.y)*(1.-smoothstep(.79,.86,r));
 float sr=clamp(T*2.6,0.,1.)*.86;
 float sauce=top*(1.-smoothstep(sr-.05,sr,r+.03*noise(vec3(lp.xz*8.,3.))));
 vec3 sc=mix(vec3(.76,.13,.06),vec3(.55,.09,.04),B)*(.85+.25*noise(vec3(lp.xz*14.,5.)));
 al=mix(al,sc,sauce);
 float cm=cheeseMask(lp)*top;
 vec3 chc=mix(vec3(.99,.96,.88),vec3(.97,.84,.58),B);chc=mix(chc,vec3(.62,.36,.14),B*smoothstep(.6,.9,noise(vec3(lp.xz*11.,7.)))*.7);
 al=mix(al,chc,cm);
 float bt=clamp((T-.72)*4.,0.,1.);float lf=1.;
 if(bt>0.){
  lf=min(lf,leaf(lp.xz,vec2(.32,.18),.6,.17*bt));lf=min(lf,leaf(lp.xz,vec2(-.28,.3),2.1,.2*bt));
  lf=min(lf,leaf(lp.xz,vec2(-.12,-.38),-.9,.17*bt));lf=min(lf,leaf(lp.xz,vec2(.2,-.2),1.4,.17*bt));lf=min(lf,leaf(lp.xz,vec2(-.02,.02),.2,.18*bt));
 }
 float basil=top*(1.-smoothstep(-.005,.005,lf));
 al=mix(al,mix(vec3(.22,.45,.15),vec3(.12,.26,.08),B*.8),basil);
 // light
 float ao=clamp(scene(p+n*.08)/.08,0.,1.);
 vec3 L=normalize(vec3(-.55,.75,.8)),V=-rd,H=normalize(L+V);
 float dif=max(dot(n,L),0.),wrap=max(dot(n,L)*.5+.5,0.);
 float gloss=mix(18.,70.,sauce+cm*.6+basil);
 float spa=mix(.05,.45,sauce*.9+cm*.5+basil*.6)+B*.08;
 float sp=pow(max(dot(n,H),0.),gloss)*spa;
 float fr=pow(1.-max(dot(n,V),0.),3.);
 float sss=(1.-M)*.18*wrap;
 vec3 col=al*(.28+.95*dif+sss)*mix(.55,1.,ao);
 col+=sp*vec3(1.,.96,.9);
 col+=fr*mix(vec3(.34,.3,.27),vec3(1.,.45,.15)*1.7,E);
 col+=al*E*.55*vec3(1.,.42,.14)*max(-n.y+.3,0.);
 col=pow(col,vec3(.92));
 gl_FragColor=vec4(col*O,O);
}`;
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o};
 const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);gl.useProgram(pr);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 const U={};['R','P','M','T','B','O','E','Q'].forEach(k=>U[k]=gl.getUniformLocation(pr,k));
 const size=()=>{const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,innerWidth<700?1.5:1.25);cv.width=Math.max(1,r.width*d|0);cv.height=Math.max(1,r.height*d|0);gl.viewport(0,0,cv.width,cv.height)};
 size();new ResizeObserver(size).observe(cv);
 const rot=(ax,ay,az)=>{const[a,b,c]=[Math.cos(ax),Math.cos(ay),Math.cos(az)],[d,e,f]=[Math.sin(ax),Math.sin(ay),Math.sin(az)];
  return new Float32Array([b*c,b*f,-e,d*e*c-a*f,d*e*f+a*c,d*b,a*e*c+d*f,a*e*f-d*c,a*b])};
 return (s,r)=>{
  gl.uniform2f(U.R,cv.width,cv.height);
  gl.uniform3f(U.P,s[0],s[1],s[2]);
  gl.uniform1f(U.M,s[3]);gl.uniform1f(U.T,s[4]);gl.uniform1f(U.B,s[5]);gl.uniform1f(U.O,s[6]);gl.uniform1f(U.E,s[7]);
  gl.uniformMatrix3fv(U.Q,false,rot(r[0],r[1],r[2]));
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,3)};
};
}
