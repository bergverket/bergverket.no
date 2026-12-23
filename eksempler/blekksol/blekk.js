// Levende blekk: stable fluids (Stam) i WebGL2 med halvflyt-teksturer.
// Fargestoffet har tre kanaler: r = svart pigment, g = grønt pigment, b = hvor oppløst tegningen er her.
const V=`#version 300 es
in vec2 p;out vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0,1);}`;
const H=`#version 300 es
precision highp float;precision highp sampler2D;in vec2 uv;out vec4 o;
uniform float asp,dt,tid;uniform vec2 rull;
uniform vec4 mrect;uniform float form,samle;
vec2 mot(vec2 u){return (u-mrect.xy)/mrect.zw+.5;}
float inne(vec2 m){vec2 d=step(vec2(0),m)*step(m,vec2(1));return d.x*d.y;}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.55+ns(p*2.03+7.1)*.3+ns(p*4.1+3.7)*.15;}
float myk(sampler2D t,vec2 m,float l){float e=exp2(l)/1024.*.5;return (textureLod(t,m+vec2(e,e),l).r+textureLod(t,m+vec2(-e,e),l).r+textureLod(t,m+vec2(e,-e),l).r+textureLod(t,m-vec2(e,e),l).r)*.25;}
`;
const S={
fart:`uniform sampler2D v,maske;uniform float damp;void main(){vec2 a=vec2(asp,1);vec2 c=uv+rull-dt*texture(v,uv+rull).xy/a;vec2 q=texture(v,c).xy;
 q*=exp(-dt*damp);vec2 m=mot(uv);vec2 r=(m-.5);float l=length(r);
 if(samle>0.){vec2 t=vec2(-r.y,r.x);float n=fb(m*3.2+tid*.35)-.5;q+=dt*samle*(t*2.6*exp(-l*l*5.)+vec2(fb(m*4.+11.+tid*.3)-.5,n)*1.9*exp(-l*l*4.));}
 o=vec4(q,0,1);}`,
virvel:`uniform sampler2D v;uniform vec2 px;void main(){float l=texture(v,uv-vec2(px.x,0)).y,r=texture(v,uv+vec2(px.x,0)).y,t=texture(v,uv-vec2(0,px.y)).x,b=texture(v,uv+vec2(0,px.y)).x;o=vec4(.5*(r-l-(b-t)),0,0,1);}`,
hold:`uniform sampler2D v,w;uniform vec2 px;uniform float kr;void main(){float l=texture(w,uv-vec2(px.x,0)).x,r=texture(w,uv+vec2(px.x,0)).x,t=texture(w,uv-vec2(0,px.y)).x,b=texture(w,uv+vec2(0,px.y)).x,c=texture(w,uv).x;
 vec2 f=vec2(abs(b)-abs(t),abs(l)-abs(r));f/=length(f)+1e-4;o=vec4(clamp(texture(v,uv).xy+f*kr*c*dt,-3.,3.),0,1);}`,
div:`uniform sampler2D v;uniform vec2 px;void main(){float l=texture(v,uv-vec2(px.x,0)).x,r=texture(v,uv+vec2(px.x,0)).x,t=texture(v,uv-vec2(0,px.y)).y,b=texture(v,uv+vec2(0,px.y)).y;o=vec4(.5*(r-l+b-t),0,0,1);}`,
trykk:`uniform sampler2D s,d;uniform vec2 px;void main(){float l=texture(s,uv-vec2(px.x,0)).x,r=texture(s,uv+vec2(px.x,0)).x,t=texture(s,uv-vec2(0,px.y)).x,b=texture(s,uv+vec2(0,px.y)).x;o=vec4((l+r+t+b-texture(d,uv).x)*.25,0,0,1);}`,
grad:`uniform sampler2D v,s;uniform vec2 px;void main(){float l=texture(s,uv-vec2(px.x,0)).x,r=texture(s,uv+vec2(px.x,0)).x,t=texture(s,uv-vec2(0,px.y)).x,b=texture(s,uv+vec2(0,px.y)).x;o=vec4(texture(v,uv).xy-.5*vec2(r-l,b-t),0,1);}`,
stot:`uniform sampler2D v;uniform vec4 seg;uniform vec2 kraft;uniform float rad;void main(){vec2 a=vec2(asp,1),p=uv*a,s=seg.xy*a,e=seg.zw*a,d=e-s;float h=clamp(dot(p-s,d)/max(dot(d,d),1e-7),0.,1.);float q=length(p-s-d*h);vec2 w=texture(v,uv).xy;float g=exp(-q*q/(rad*rad));o=vec4(mix(w,kraft,g*.85),0,1);}`,
// fargestoff: flyt + dragning mot tegningen + oppløsning
farge:`uniform sampler2D v,f,maske;uniform float svinnR,svinnG,heles,alt,nullstill;void main(){vec2 a=vec2(asp,1);vec2 vel=texture(v,uv+rull).xy;vec2 m=mot(uv);float in1=inne(m);
 vec2 dr=vec2(0);if(samle>0.){float e=.02;vec2 g=vec2(myk(maske,m+vec2(e,0),6.)-myk(maske,m-vec2(e,0),6.),myk(maske,m+vec2(0,e),6.)-myk(maske,m-vec2(0,e),6.));vec2 r=m-.5;dr=(g*1.7-r*.42*smoothstep(.22,.6,length(r)))*samle;}
 vec4 c=texture(f,uv+rull-dt*(vel+dr)/a);c.r*=exp(-dt*svinnR);c.g*=exp(-dt*svinnG);c.b=max(0.,c.b*(1.-nullstill)-dt*heles);
 if(alt>0.){float n=fb(m*5.+3.);float nd=max(c.b,smoothstep(n-.05,n+.3,alt*1.35)*in1);float k=(nd-c.b)*form*myk(maske,m,1.5)*in1;c.r+=k*1.5;c.g+=k*.75;c.b=nd;}
 o=c;}`,
soel:`uniform sampler2D f,maske;uniform vec4 seg;uniform float rad,sv,gr,riv;void main(){vec2 a=vec2(asp,1),p=uv*a,s=seg.xy*a,e=seg.zw*a,d=e-s;float h=clamp(dot(p-s,d)/max(dot(d,d),1e-7),0.,1.);vec2 z=p-s-d*h;float q=length(z)*(1.+.7*(fb(p*22.+tid)-.5));vec4 c=texture(f,uv);float g=exp(-q*q/(rad*rad)),g2=exp(-q*q/(rad*rad*2.6));
 c.r+=sv*g;c.g+=gr*g2;if(riv>0.){vec2 m=mot(uv);float nd=max(c.b,clamp(g2*riv*1.6,0.,1.)*inne(m));float k=(nd-c.b)*form*myk(maske,m,1.)*inne(m);c.r+=k*1.9;c.g+=k*.75;c.b=nd;}o=c;}`,
vis:`uniform sampler2D v,f,maske,ord;uniform vec4 orect;uniform vec2 px,flate;uniform float dyp,harOrd,harMot;uniform vec4 fri[4];
 const vec3 PAPIR=vec3(.949,.914,.918),SVART=vec3(.043,.082,.075),GRO=vec3(1.75,.16,.80);
 void main(){vec2 u=vec2(uv.x,1.-uv.y);vec2 vel=texture(v,u).xy;vec4 c=texture(f,u);
 float korn=.82+.36*ns(u*flate*.45)*ns(u*flate*.11+4.);
 float sv=max(c.r,0.),gr=max(c.g,0.),strek=0.;
 if(harMot>0.){vec2 m=mot(u);vec2 dv=vel/vec2(asp,1)/mrect.zw*.035;
  float n=fb(m*3.6+2.);float F=clamp(form*1.6-n*.6,0.,1.);F=form>=1.?1.:F*F*(3.-2.*F);
  float u1=1.-F;vec2 w=vec2(fb(m*4.2+tid*.32)-.5,fb(m*4.2+9.+tid*.28)-.5)*u1*u1*.42;float an=u1*u1*1.5*exp(-length(m-.5)*1.5);vec2 mr=m-.5;mr=mat2(cos(an),-sin(an),sin(an),cos(an))*mr+.5;
  vec2 mm=mr-dv+w;float in1=inne(mm);float skade=smoothstep(.12,.62,c.b);
  float lod=u1*4.6;float a=lod<.05?texture(maske,mm).r:myk(maske,mm,lod);
  float skarp=smoothstep(mix(.42,.16,u1),mix(.60,.62,u1),a);
  strek=skarp*in1*(1.-skade)*smoothstep(.0,.35,F);
  float glod=myk(maske,mm,4.6)*in1*(1.-skade)*F;gr+=glod*.30;sv+=myk(maske,mm,3.)*in1*(1.-skade)*F*u1*1.1;
 }
 vec2 P=u*flate;float vern=1.;for(int i=0;i<4;i++){if(fri[i].z<=0.)continue;vec2 d=abs(P-fri[i].xy)-fri[i].zw;float q=length(max(d,0.))+min(max(d.x,d.y),0.);vern*=smoothstep(-10.,96.,q);}
 sv*=korn;gr*=korn;
 float sb=1.-exp(-sv/korn*2.6);sb=max(smoothstep(.02,1.,sb)*vern,strek);float B=1.-exp(-sv*2.6);B=smoothstep(.02,1.,B)*mix(.0,1.,vern);B=max(B,strek);B*=dyp;
 gr=min(gr,mix(.42,1.6,min(vern,dyp)));gr+=(1.-dyp)*min(sv,.25)*.6;
 vec3 T=exp(-GRO*gr*.95);vec3 k=PAPIR*T;k=mix(k,SVART,B);
 float al=1.;if(dyp<1.){al=clamp(1.-min(min(k.r/PAPIR.r,k.g/PAPIR.g),k.b/PAPIR.b),0.,1.);k=al>0.?(k-PAPIR*(1.-al))/al:PAPIR;}
 if(harOrd>0.){vec2 q=(P-orect.xy)/orect.zw;q-=vel*vec2(.018,.036);if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){float L=smoothstep(.3,.7,texture(ord,q).r);vec3 bk=mix(SVART,PAPIR,smoothstep(.40,.66,sb));k=mix(k*al+PAPIR*(1.-al),bk,L);al=max(al,L);if(al<1.)k=clamp((k-PAPIR*(1.-al))/max(al,.001),0.,1.);}}
 o=vec4(k*al,al);}`
};
export function lagBlekk(cv,{mobil=false}={}){
 const gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,powerPreference:'high-performance'});
 if(!gl||!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float')))return null;
 gl.getExtension('OES_texture_float_linear');
 const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x},vs=sh(gl.VERTEX_SHADER,V),P={};
 for(const k in S){const p=gl.createProgram(),fs=sh(gl.FRAGMENT_SHADER,H+S[k]);gl.attachShader(p,vs);gl.attachShader(p,fs);gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)){console.warn(k,gl.getShaderInfoLog(fs)||gl.getProgramInfoLog(p));return null}const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name.replace('[0]','')]=[gl.getUniformLocation(p,a.name),a.type]}P[k]={p,u}}
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 const lag=(w,h)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);const ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);return{t,f,w,h,ok}};
 const kast=x=>x&&(gl.deleteTexture(x.t),gl.deleteFramebuffer(x.f));
 const test=lag(4,4);if(!test.ok)return null;kast(test);
 let W=1,HH=1,v=[],f=[],s=[],d,w,dpr=1;
 const blank=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,blank);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,1,1,0,gl.RED,gl.UNSIGNED_BYTE,new Uint8Array([0]));
 const T={motiv:new Map(),aktiv:blank,ord:blank};
 const st={form:1,samle:0,mrect:[.5,.5,.5,.5],orect:[0,0,1,1],harOrd:0,harMot:1,dyp:1,fri:new Float32Array(16),rull:[0,0],tid:0,svinnR:.5,svinnG:.35,heles:.35,damp:.9};
 const ut=(k,mål,q)=>{const{p,u}=P[k];gl.useProgram(p);let n=0;const sett=(a,x)=>{const e=u[a];if(!e)return;const[l,t]=e;if(t===gl.SAMPLER_2D){gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,x);gl.uniform1i(l,n++)}else if(t===gl.FLOAT)gl.uniform1f(l,x);else if(t===gl.FLOAT_VEC2)gl.uniform2fv(l,x);else gl.uniform4fv(l,x)};
  sett('asp',W/HH);sett('tid',st.tid);sett('mrect',st.mrect);sett('form',st.form);sett('samle',st.samle);if(u.maske)sett('maske',T.aktiv);for(const a in q)sett(a,q[a]);
  gl.bindFramebuffer(gl.FRAMEBUFFER,mål?mål.f:null);gl.viewport(0,0,mål?mål.w:cv.width,mål?mål.h:cv.height);gl.drawArrays(gl.TRIANGLES,0,3)};
 const bytt=a=>a.reverse();
 const api={gl,st,
  storrelse(cw,ch,pr){dpr=pr;const nyAsp=Math.abs(cw/ch-W/HH)>.03||!v.length;W=cw;HH=ch;cv.width=Math.round(cw*pr);cv.height=Math.round(ch*pr);
   if(nyAsp){[...v,...f,...s,d,w].forEach(kast);const a=cw/ch,n=mobil?112:128,m=mobil?384:560;const k=(b)=>a>1?[Math.round(b*a),b]:[b,Math.round(b/a)];const A=k(a>1?n:Math.round(n*.72)),B=k(a>1?m:Math.round(m*.72));v=[lag(...A),lag(...A)];s=[lag(...A),lag(...A)];d=lag(...A);w=lag(...A);f=[lag(...B),lag(...B)]}},
  motiv(id,bilde){if(bilde&&!T.motiv.has(id)){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,1024,1024,0,gl.RED,gl.UNSIGNED_BYTE,bilde);gl.generateMipmap(gl.TEXTURE_2D);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);T.motiv.set(id,t)}T.aktiv=T.motiv.get(id)||blank},
  ord(c){if(T.ord!==blank)gl.deleteTexture(T.ord);const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);const x=c.getContext('2d').getImageData(0,0,c.width,c.height).data,r=new Uint8Array(c.width*c.height);for(let i=0;i<r.length;i++)r[i]=x[i*4+3];gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,c.width,c.height,0,gl.RED,gl.UNSIGNED_BYTE,r);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);T.ord=t;st.harOrd=1},
  // x,y i 0..1; kraft i skjermhøyder per sekund
  drag(x0,y0,x1,y1,kx,ky,{rad=.055,sv=0,gr=0,riv=0,frad=rad}={}){const seg=[x0,y0,x1,y1];if(kx||ky){ut('stot',v[1],{v:v[0].t,seg,kraft:[kx,ky],rad:frad});bytt(v)}if(sv||gr||riv){ut('soel',f[1],{f:f[0].t,seg,rad,sv,gr,riv});bytt(f)}},
  steg(dt,{alt=0,nullstill=0}={}){st.tid+=dt;const px=[1/v[0].w,1/v[0].h],r=st.rull;
   ut('fart',v[1],{v:v[0].t,dt,rull:r,damp:st.damp});bytt(v);
   ut('virvel',w,{v:v[0].t,px});ut('hold',v[1],{v:v[0].t,w:w.t,px,dt,kr:12});bytt(v);
   ut('div',d,{v:v[0].t,px});const n=mobil?12:18;for(let i=0;i<n;i++){ut('trykk',s[1],{s:s[0].t,d:d.t,px});bytt(s)}
   ut('grad',v[1],{v:v[0].t,s:s[0].t,px});bytt(v);
   ut('farge',f[1],{v:v[0].t,f:f[0].t,dt,rull:r,svinnR:st.svinnR,svinnG:st.svinnG,heles:st.heles,alt,nullstill});bytt(f);st.rull=[0,0]},
  tom(){for(const x of[...v,...f,...s]){gl.bindFramebuffer(gl.FRAMEBUFFER,x.f);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)}},
  tegn(){ut('vis',null,{v:v[0].t,f:f[0].t,ord:T.ord,orect:st.orect,harOrd:st.harOrd,harMot:st.harMot,flate:[W,HH],px:[1/cv.width,1/cv.height],dyp:st.dyp,fri:st.fri})}
 };return api}
