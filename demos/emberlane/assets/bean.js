/* Emberlane – raymarched coffee bean (WebGL, no libraries)
   EL.Bean(canvas) -> draw(s,[rx,ry,rz],jitter) with s=[x,y,scale,morph,cherry,roast,opacity,ember]
   x,y in -1..1 screen space, morph 0 = cherry shape, 1 = bean */
{
EL.Bean=cv=>{
 const gl=cv.getContext('webgl',{premultipliedAlpha:true,alpha:true,antialias:false});
 if(!gl)return null;
 const vs='attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}';
 const fs=`precision highp float;
uniform vec2 R;uniform vec3 P;uniform float M,C,RO,O,E;uniform mat3 Q;
float hash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float smax(float a,float b,float k){float h=clamp(.5-.5*(b-a)/k,0.,1.);return mix(b,a,h)+k*h*(1.-h);}
float sdE(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float groove(vec3 p){float w=.06*sin(p.y*3.4);return length(vec2(p.x-w,p.z-.27))-.05;}
float bean(vec3 p){float d=sdE(p,vec3(.6,.84,.44));d=smax(d,p.z-.25,.14);float g=groove(p);g=smax(g,abs(p.y)-.66,.1);return smax(d,-g,.05);}
float cherry(vec3 p){float d=length(p*vec3(1.,1.05,1.))-.64;return smax(d,-(length(p-vec3(0,.7,0))-.13),.1);}
float map(vec3 p){p=Q*p;return mix(cherry(p),bean(p),M);}
vec3 cen(){return vec3(P.x*R.x/R.y*1.67,P.y*1.67,0.);}
float scene(vec3 p){return map((p-cen())/P.z)*P.z;}
vec3 nor(vec3 p){vec2 e=vec2(.0015,-.0015);return normalize(e.xyy*scene(p+e.xyy)+e.yyx*scene(p+e.yyx)+e.yxy*scene(p+e.yxy)+e.xxx*scene(p+e.xxx));}
void main(){
 vec2 uv=(gl_FragCoord.xy*2.-R)/R.y;
 vec3 ro=vec3(0,0,3.),rd=normalize(vec3(uv,-1.8));vec3 c=cen();
 vec3 oc=ro-c;float b=dot(oc,rd),cc=dot(oc,oc)-P.z*P.z*1.1;float h=b*b-cc;
 if(h<0.||O<.01){gl_FragColor=vec4(0);return;}
 float t=max(0.,-b-sqrt(h));bool hit=false;
 for(int i=0;i<72;i++){float d=scene(ro+rd*t);if(d<.0008){hit=true;break;}t+=d*.9;if(t>6.)break;}
 if(!hit){gl_FragColor=vec4(0);return;}
 vec3 p=ro+rd*t,n=nor(p);vec3 lp=Q*((p-c)/P.z);
 vec3 green=vec3(.52,.56,.36),red=vec3(.62,.04,.05);
 vec3 rc=mix(green,vec3(.78,.55,.27),smoothstep(0.,.3,RO));
 rc=mix(rc,vec3(.42,.22,.1),smoothstep(.25,.65,RO));
 rc=mix(rc,vec3(.13,.06,.03),smoothstep(.6,1.,RO));
 vec3 al=mix(rc,red,C);
 float nz=noise(lp*14.)*.5+noise(lp*40.)*.5;al*=.82+.3*nz;
 float gv=groove(lp);al*=mix(.35,1.,smoothstep(0.,.07,gv*M+(1.-M)));
 float ao=clamp(scene(p+n*.08)/.08,0.,1.);
 vec3 L=normalize(vec3(-.6,.8,.7)),V=-rd,H=normalize(L+V);
 float dif=max(dot(n,L),0.);
 float gloss=mix(mix(40.,90.,smoothstep(.7,1.,RO)),140.,C);
 float spa=mix(mix(.12,.5,smoothstep(.75,1.,RO)),.9,C);
 float sp=pow(max(dot(n,H),0.),gloss)*spa;
 float fr=pow(1.-max(dot(n,V),0.),3.);
 vec3 col=al*(.22+1.1*dif)*mix(.6,1.,ao);
 col+=sp*vec3(1.,.95,.88);
 col+=fr*mix(vec3(.35,.3,.26),vec3(1.,.42,.15)*1.6,E);
 col+=al*E*.5*vec3(1.,.4,.15)*max(-n.y,0.);
 col=pow(col,vec3(.9));
 gl_FragColor=vec4(col*O,O);
}`;
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o};
 const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);gl.useProgram(pr);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 const U={};['R','P','M','C','RO','O','E','Q'].forEach(k=>U[k]=gl.getUniformLocation(pr,k));
 const size=()=>{const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,innerWidth<700?1.5:1.25);cv.width=Math.max(1,r.width*d|0);cv.height=Math.max(1,r.height*d|0);gl.viewport(0,0,cv.width,cv.height)};
 size();new ResizeObserver(size).observe(cv);
 const rot=(ax,ay,az)=>{const[a,b,c]=[Math.cos(ax),Math.cos(ay),Math.cos(az)],[d,e,f]=[Math.sin(ax),Math.sin(ay),Math.sin(az)];
  return new Float32Array([b*c,b*f,-e,d*e*c-a*f,d*e*f+a*c,d*b,a*e*c+d*f,a*e*f-d*c,a*b])};
 return (s,r,j=0)=>{
  gl.uniform2f(U.R,cv.width,cv.height);
  gl.uniform3f(U.P,s[0]+(Math.random()-.5)*j*.012,s[1]+(Math.random()-.5)*j*.012,s[2]);
  gl.uniform1f(U.M,s[3]);gl.uniform1f(U.C,s[4]);gl.uniform1f(U.RO,s[5]);gl.uniform1f(U.O,s[6]);gl.uniform1f(U.E,s[7]);
  gl.uniformMatrix3fv(U.Q,false,rot(r[0],r[1],r[2]));
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,3)};
};
}
