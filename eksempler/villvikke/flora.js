// Flora: en liten WebGL2-motor som tegner blomster som ekte flater i rommet.
// Hver plante er en liste med deler (stilk, blad, kronblad, støvbærere). Vertex-shaderen
// bøyer, folder og åpner hver del, så vekst og vind koster nesten ingenting på CPU-en.

const DEG = Math.PI / 180;

/* ---------- små matematikkhjelpere ---------- */
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export function rng(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
function mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; }
function persp(fov, asp, n, f) { const t = 1 / Math.tan(fov / 2), d = 1 / (n - f); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) * d, -1, 0, 0, 2 * f * n * d, 0]); }
function ortho(l, r, b, t, n, f) { return new Float32Array([2 / (r - l), 0, 0, 0, 0, 2 / (t - b), 0, 0, 0, 0, -2 / (f - n), 0, -(r + l) / (r - l), -(t + b) / (t - b), -(f + n) / (f - n), 1]); }
function look(e, c, u) { const z = norm(sub(e, c)), x = norm(cross(u, z)), y = cross(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]); }
const linc = new Map();
export function lin(hex) { let c = linc.get(hex); if (!c) { c = [1, 3, 5].map(i => Math.pow(parseInt(hex.slice(i, i + 2), 16) / 255, 2.2)); linc.set(hex, c); } return c; }

/* ---------- shadere ---------- */
const COMMON = `#version 300 es
precision highp float; precision highp int;
#define PI 3.14159265
`;
const VERT = COMMON + `
in vec2 g; in vec4 a0,a1,a2,a3,a4,a5,a6;
uniform mat4 uVP,uLVP; uniform vec3 uS[4]; uniform mat3 uHead; uniform vec3 uRef,uOrg;
uniform float uG,uO,uSc,uT,uWilt,uYaw,uLift;
out vec3 vP,vN; out vec2 vUV; out vec4 vL; flat out vec4 vA; flat out vec3 vB;
vec3 bez(float t){float m=1.-t;return m*m*m*uS[0]+3.*m*m*t*uS[1]+3.*m*t*t*uS[2]+t*t*t*uS[3];}
vec3 tang(float t){float m=1.-t;return normalize(3.*m*m*(uS[1]-uS[0])+6.*m*t*(uS[2]-uS[1])+3.*t*t*(uS[3]-uS[2])+vec3(0.,1e-4,0.));}
mat3 frame(float t){vec3 T=tang(t),N=normalize(uRef-T*dot(uRef,T)+vec3(1e-4,0.,0.));return mat3(N,T,cross(N,T));}
float O;
vec3 shp(float u,float v){
  float el=mix(a1.z,a1.y,O),len=a2.x,wid=a2.y,r0=a2.z*mix(.45,1.,O),h0=a2.w;
  if(a5.w>.5){
    float th=v*PI,ph=u*PI; vec3 s=vec3(sin(th)*cos(ph)*wid,(.5-.5*cos(th))*len,sin(th)*sin(ph)*wid);
    if(a4.x>0.) s.xz*=mix(1.,smoothstep(1.15,.2,v),a4.x);
    vec2 d=vec2(sin(el),cos(el)); return vec3(r0+s.y*d.x+s.x*d.y,h0+s.y*d.y-s.x*d.x,s.z);
  }
  float a=a4.x,b=a4.y,cu=mix(a3.y,a3.x,O),cup=a3.z*mix(1.25,1.,O);
  float vv=clamp(v,.0004,.9996);
  float pk=(a+b)>0.?pow(a/(a+b),a)*pow(b/(a+b)+1e-5,b):1.;
  float pr=pow(vv,a)*pow(1.-vv,b)/pk;
  float hw=wid*pr;
  float tl=1.-a4.z*(1.-sqrt(max(0.,1.-u*u*.985)));
  if(a4.w>0.) tl*=1.-a4.w*(.5-.5*cos(u*PI*a6.w+a6.z*0.))*smoothstep(.45,1.,v)*step(1.,a6.w);
  if(a4.w<0.) hw*=1.+a4.w*(.5-.5*cos(v*PI*2.*a6.w));
  float s=v*tl; float c2=abs(cu)<.01?.01:cu;
  float th=el+c2*s;
  float X=(cos(el)-cos(th))/c2*len, Y=(sin(th)-sin(el))/c2*len;
  vec2 n=vec2(-cos(th),sin(th));
  float cc=max(abs(cup),.01),sg=cup<0.?-1.:1.;
  float x=sin(cc*u)*hw/cc,off=(1.-cos(cc*u))*hw/cc*sg;
  float rf=a3.w*len*v*v*(sin(u*a6.w+a6.z*40.)+.34*sin(u*a6.w*1.55+a6.z*17.+v*5.))*(a4.w!=0.?0.:1.);
  rf+=a3.w*len*.35*sin(v*7.+a6.z*30.+u*2.)*v;
  off+=rf*mix(.35,1.,O);
  float tw=a1.w*v+(a5.w<-.5?(a1.x<-.01?-1.5708:1.5708):0.); float ct=cos(tw),st=sin(tw);
  float x2=x*ct-off*st,o2=x*st+off*ct;
  return vec3(r0+X+n.x*o2,h0+Y+n.y*o2,x2);
}
void main(){
  float kind=a5.w,tip=step(.999,a0.x),tt=mix(min(a0.x,uG),uG,tip);
  vUV=g; vA=vec4(a5.x,a5.y,a5.z,a6.z); vB=vec3(a6.y,kind,a2.x); O=1.;
  vec3 P,N;
  if(kind>1.5){
    float t=g.y*uG; mat3 F=frame(t); float an=g.x*PI; vec3 d=F[0]*cos(an)+F[2]*sin(an);
    float rad=a2.y*mix(1.,a2.z,g.y)*smoothstep(0.,.25,uG);
    P=bez(t)+d*rad; N=d;
  } else {
    float grow;
    if(a6.x>=0.){O=smoothstep(0.,1.,clamp((uO-a6.x*.5)/.5,0.,1.)); grow=mix(a1.z<-9.?0.:.42,1.,O)*smoothstep(0.,.18,uG);}
    else {O=smoothstep(a0.x,a0.x+.26,uG*1.27); grow=O;}
    float fl=sin(uT*1.7+a6.z*50.+a0.x*9.)*.02;
    float u=g.x,v=g.y; vec3 p=shp(u,v);
    float uu=clamp(u,-.95,.95),v1=clamp(v,.04,.94);
    vec3 du=shp(uu+.03,v1)-shp(uu-.03,v1),dv=shp(uu,v1+.03)-shp(uu,v1-.03);
    vec3 n=cross(du,dv); if(kind>.5) n=-n;
    float ca=cos(a1.x+fl),sa=sin(a1.x+fl); mat3 R=mat3(ca,0.,sa,0.,1.,0.,-sa,0.,ca);
    p=R*p*grow; n=R*n;
    float se=sin(a0.z+uWilt*.5*step(.01,a0.z)+fl),ce=cos(a0.z+uWilt*.5*step(.01,a0.z)+fl),sA=sin(a0.y),cA=cos(a0.y);
    if(a0.z!=0.||a0.w!=0.||a0.y!=0.){
      mat3 S=mat3(ce*cA,-se,ce*sA,se*cA,ce,se*sA,-sA,0.,cA);
      p=S*(p+vec3(0.,a0.w*O,0.)); n=S*n;
    }
    mat3 F=tip>.5?uHead:frame(tt);
    P=bez(tt)+F*p*uSc; N=F*n;
  }
  P+=uOrg; vP=P; vN=normalize(N+1e-6); vec4 l=uLVP*vec4(P+vN*.12,1.); vL=vec4(l.xyz*.5+.5,1.);
  gl_Position=uVP*vec4(P,1.);
}`;
const NOISE = `
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
`;
const LIGHT = `
uniform vec3 uEye,uFog; uniform highp sampler2DShadow uSh; uniform vec4 uEnv; uniform float uGround,uWilt;
const vec3 L=normalize(vec3(-.52,.74,.55));
float shadow(vec4 l){ if(uEnv.z<.5||l.x<0.||l.x>1.||l.y<0.||l.y>1.) return 1.; float s=0.; vec2 e=vec2(uEnv.w);
  s+=texture(uSh,vec3(l.xy+e*vec2(-.9,-.4),l.z-.0025)); s+=texture(uSh,vec3(l.xy+e*vec2(.4,-.9),l.z-.0025));
  s+=texture(uSh,vec3(l.xy+e*vec2(.9,.4),l.z-.0025)); s+=texture(uSh,vec3(l.xy+e*vec2(-.4,.9),l.z-.0025)); return s*.25;}
vec3 finish(vec3 c,vec3 P){
  float gr=smoothstep(uGround-4.,uGround+uEnv.y,P.y); c*=mix(vec3(.12,.2,.2),vec3(1.),gr);
  float d=clamp((length(uEye-P)-uEnv.x)*.011,0.,.42); c=mix(c,uFog,d);
  c=max(mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.22),0.); float m=max(c.r,max(c.g,c.b)),m2=m<.55?m:.55+.45*(1.-exp(-(m-.55)/.55)); c=c*m2/max(m,1e-4)+max(m-m2,0.)*.025; return pow(max(c,0.),vec3(1./2.2));}
`;
const FRAG = COMMON + `
in vec3 vP,vN; in vec2 vUV; in vec4 vL; flat in vec4 vA; flat in vec3 vB; out vec4 o;
uniform vec3 uPal[8];` + NOISE + LIGHT + `
void main(){
  vec3 N=normalize(vN),V=normalize(uEye-vP); float side=dot(N,V)>0.?1.:-1.; vec3 n=N*side;
  float u=vUV.x,v=vUV.y,sd=vA.w,pat=vA.z; float au=abs(u);
  vec3 A=uPal[int(vA.x+.5)],B=uPal[int(vA.y+.5)],acc=uPal[2];
  vec3 c; float trans=.55,spec=0.,sh=vB.x,ao=mix(.3,1.,smoothstep(0.,.62,v)),bump=0.;
  float fine=vn(vec2(u*26.+sd*90.,v*3.+sd*9.)),mid=vn(vec2(u*9.+sd*50.,v*2.2+sd*31.));
  if(vB.y>1.5){ c=mix(A,B,v); c*=.86+.28*vn(vec2(u*5.,v*60.+sd*9.)); trans=.12; ao=1.; spec=.12; }
  else if(vB.y>.5){ c=mix(A,B,smoothstep(.1,.95,v)); ao=mix(.55,1.,smoothstep(0.,.6,v)); trans=.18; spec=.22;
    if(pat>9.5){ // skjell under kornblomst
      vec2 q=vec2(u*7.,v*7.); q.x+=.5*mod(floor(q.y),2.); vec2 f=fract(q); float e=length(vec2(f.x-.5,f.y*.9)); c=mix(c,acc,smoothstep(.5,.62,e)*.75); }
  }
  else if(pat<.5){ // kronblad med årer
    c=mix(A,B,smoothstep(.12,.98,v+(mid-.5)*.22)); c*=.86+.2*fine+.1*mid;
    float vein=smoothstep(.16,.0,abs(fract(u*6.5+(mid-.5)*.35)-.5))*smoothstep(1.,.25,v); c=mix(c,A*.86,vein*.3);
    c=mix(c,min(B*1.18+.03,vec3(1.)),smoothstep(.72,1.,max(au*.95,v))*.55); bump=(fine-.5)*.22; }
  else if(pat<1.5){ // valmue: silkekrøll og svart øye
    float cr=vn(vec2(u*17.+sd*70.,v*7.+vn(vec2(u*6.,v*4.+sd*9.))*2.4)); 
    c=mix(A,B,smoothstep(.15,.95,v+(mid-.5)*.25)); c*=.78+.24*cr+.16*fine; bump=(cr-.5)*.75;
    float bl=smoothstep(.34,.25,v+(fine-.5)*.09+au*.06); c=mix(c,acc,bl*vB.x); c=mix(c,B*1.15,smoothstep(.93,1.,v)*.5); sh=1.; trans=.8; }
  else if(pat<2.5){ // blad med midtnerve og sidenerver
    c=mix(A,B,.25+.5*mid); float q=v*9.-au*2.1; float si=smoothstep(.13,.0,abs(fract(q)-.5)); c=mix(c,B*1.25,si*.32*smoothstep(1.,.5,au));
    float mr=smoothstep(.1,.02,au); c=mix(c,B*1.45,mr*.7); bump=(fract(q)-.5)*.3; if(side<0.) c=mix(c,B*1.1,.4); trans=.5; spec=.16; ao=mix(.6,1.,smoothstep(0.,.3,v)); }
  else if(pat<3.5){ // tunge med riller (prestekrage)
    float gr=cos(u*PI*3.); c=mix(A,B,smoothstep(0.,.35,v)); c*=.93+.07*gr; c*=.95+.08*fine; bump=gr*.22; trans=.42; ao=mix(.5,1.,smoothstep(0.,.32,v)); }
  else if(pat<4.5){ // voksbelagt eukalyptus
    c=mix(A,B,smoothstep(0.,1.,.45*mid+.55*v)); float q=v*6.-au*1.5; c=mix(c,B*1.3,smoothstep(.1,.0,abs(fract(q)-.5))*.18); c=mix(c,vec3(.72,.42,.3)*.9,smoothstep(.88,1.,au)*.28);
    c=mix(c,B*1.5,smoothstep(.07,.015,au)*.6); c=mix(c,vec3(.75,.88,.86),.16*vn(vUV*vec2(5.,6.)+sd*20.)); if(side<0.) c*=1.08; trans=.35; spec=.28; ao=mix(.65,1.,smoothstep(0.,.3,v)); }
  else if(pat<5.5){ // gress og parallellnervede blad
    c=mix(A,B,.3+.5*v); c*=.84+.26*vn(vec2(u*11.+sd*40.,v*2.)); c=mix(c,B*1.35,smoothstep(.09,.02,au)*.35); trans=.55; spec=.14; ao=mix(.55,1.,smoothstep(0.,.35,v)); }
  else if(pat<6.5){ // tulipan med flamme
    float fl=smoothstep(.62,.1,au+(fine-.5)*.3)*smoothstep(1.02,.2,v); c=mix(B,A,fl*.85); c=mix(c,acc,smoothstep(.2,.0,v+(mid-.5)*.06)*.8);
    c*=.86+.24*fine; float mr=smoothstep(.05,.0,au)*smoothstep(1.,.3,v); c=mix(c,A*.85,mr*.35); c=mix(c,B*1.2+.02,smoothstep(.82,1.,au)*.5); bump=(fine-.5)*.2; spec=.14; trans=.5; ao=mix(.55,1.,smoothstep(0.,.4,v)); }
  else if(pat<7.5){ // løvemunnleppe med gul gane
    c=mix(A,B,smoothstep(.1,.8,v)); c*=.88+.2*fine; bump=(fine-.5)*.2; }
  else { // julerose
    c=mix(A,B,smoothstep(.02,.5,v+(mid-.5)*.2)); float dots=smoothstep(.72,.8,vn(vec2(u*22.+sd*9.,v*30.)))*smoothstep(.62,.2,v); c=mix(c,acc,dots*.6);
    float vein=smoothstep(.12,.0,abs(fract(u*5.5+(mid-.5)*.3)-.5)); c=mix(c,A,vein*.22); trans=.4; }
  if(uWilt>0.){ vec3 dry=vec3(dot(c,vec3(.3,.6,.1)))*vec3(1.05,.72,.38); float w=uWilt*(.35+.65*smoothstep(.3,1.,max(v,au)+(mid-.5)*.5)); c=mix(c,dry,clamp(w,0.,.85)); }
  c*=sh;
  float d=dot(n,L)+bump*.5; float s=shadow(vL);
  float key=smoothstep(-.25,1.05,d)*mix(.3,1.,s);
  float back=max(-dot(n,L)+.1,0.)*trans*mix(.45,1.,s);
  vec3 amb=mix(vec3(.5,.47,.47),vec3(.88,.89,.9),n.y*.5+.5)*.72;
  vec3 cs=pow(c,vec3(1.28))*1.12; vec3 col=mix(cs,c,ao*s*.6+.1)*amb*ao*1.12+c*vec3(1.2,1.12,1.)*key*mix(.42,1.,ao)+c*sqrt(c)*back*vec3(1.35,1.1,.9);
  vec3 H=normalize(L+V); col+=spec*pow(max(dot(n,H),0.),26.)*s*vec3(1.,.97,.9);
  col+=c*pow(1.-max(dot(n,V),0.),3.)*.22;
  o=vec4(finish(col,vP),1.);
}`;
const DEPTHF = `#version 300 es
precision mediump float; void main(){}`;

// Fast gjenstand: papir, vaser, bånd
const VERT2 = COMMON + `
in vec3 p,n; in vec2 t; uniform mat4 uVP,uLVP; uniform vec3 uOrg; out vec3 vP,vN; out vec2 vUV; out vec4 vL;
void main(){vec3 P=p+uOrg; vP=P; vN=n; vUV=t; vec4 l=uLVP*vec4(P+n*.15,1.); vL=vec4(l.xyz*.5+.5,1.); gl_Position=uVP*vec4(P,1.);}`;
const FRAG2 = COMMON + `
in vec3 vP,vN; in vec2 vUV; in vec4 vL; out vec4 o; uniform vec3 uA,uB; uniform float uMat,uWater;` + NOISE + LIGHT + `
void main(){
  vec3 N=normalize(vN),V=normalize(uEye-vP); float side=dot(N,V)>0.?1.:-1.; vec3 n=N*side; vec3 H=normalize(L+V);
  float s=shadow(vL); float al=1.; vec3 c=uA,col;
  if(uMat<.5||uMat>2.5){ // papir
    float fib=vn(vUV*vec2(260.,40.))*.5+vn(vUV*vec2(60.,190.))*.5;
    if(uMat>2.5&&uMat<3.5){ vec2 q=vUV*vec2(15.,11.); q.x+=.5*mod(floor(q.y),2.); vec2 f=fract(q)-.5; float an=atan(f.y,f.x); float r=length(f); float fl=smoothstep(.02,-.02,r-.2-.09*cos(an*5.)); c=mix(uA,uB,fl); c=mix(c,uA,smoothstep(.07,.05,r)); }
    if(uMat>3.5){ float st=smoothstep(.46,.5,abs(fract(vUV.x*22.)-.5)*2.); c=mix(uA,uB,st); }
    if(side<0.&&uMat>2.5) c=uA*1.02; if(side<0.) c*=.9;
    c*=.95+.08*fib; float d=dot(n,L); col=c*(mix(vec3(.36,.38,.5),vec3(.72,.78,.9),n.y*.5+.5)*.7+vec3(1.15,1.08,1.)*smoothstep(-.3,1.,d)*mix(.35,1.,s)+max(-d,0.)*.25);
  } else if(uMat<1.5){ // glasert keramikk
    float rn=vn(vUV*vec2(40.,60.)); c=mix(uA,uB,smoothstep(.62,.7,vUV.y+.035*sin(vUV.x*31.)+.05*sin(vUV.x*12.)));
    c*=.95+.09*rn; float d=dot(n,L); col=c*(mix(vec3(.4,.4,.52),vec3(.75,.8,.92),n.y*.5+.5)*.6+vec3(1.15,1.08,1.)*smoothstep(-.3,1.,d)*mix(.45,1.,s));
    if(side>0.){ col+=pow(max(dot(n,H),0.),90.)*1.1; col+=smoothstep(.93,.98,dot(n,normalize(vec3(-.75,.25,.62))))*.35; col+=pow(1.-max(dot(n,V),0.),4.)*.3*uB; } else col*=.45;
  } else { // glass med vann
    float fr=pow(1.-max(dot(n,V),0.),2.2); float w=step(vP.y,uWater); c=mix(uA,uB,w*.7); al=.08+.62*fr+w*.1; col=mix(c,vec3(1.),fr*.35);
    float hl=smoothstep(.95,.985,dot(n,normalize(vec3(-.72,.12,.68))))+.6*smoothstep(.975,.99,dot(n,normalize(vec3(.8,.1,.6)))); if(side>0.){col=mix(col,vec3(1.),hl*.9); al=max(al,hl*.85);} 
    float line=smoothstep(.22,.0,abs(vP.y-uWater)); col=mix(col,vec3(1.),line*.6); al=max(al,line*.5);
    o=vec4(pow(col,vec3(1./2.2))*al,al); return;
  }
  o=vec4(finish(col,vP),1.);
}`;

/* ---------- geometri ---------- */
function grid(nu, nv) {
  const v = [], ix = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const x = i / nu * 2 - 1, y = j / nv; v.push(mix(x, Math.sin(x * Math.PI / 2), .6), mix(y, .5 - .5 * Math.cos(y * Math.PI), .62)); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); }
  return { v: new Float32Array(v), i: new Uint16Array(ix), n: ix.length };
}
export function surface(fn, nu, nv) { // fn(u01, v01) -> [x,y,z]
  const P = [], N = [], T = [], I = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = i / nu, v = j / nv, p = fn(u, v), e = .002;
    const du = sub(fn(u + e, v), fn(u - e, v)), dv = sub(fn(u, Math.min(1, v + e)), fn(u, Math.max(0, v - e)));
    P.push(...p); N.push(...norm(cross(dv, du))); T.push(u, v);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
  return { P: new Float32Array(P), N: new Float32Array(N), T: new Float32Array(T), I: new Uint16Array(I) };
}

export const harGL = (() => { let r; return () => { if (r === undefined) { try { const c = document.createElement('canvas'); const g = c.getContext('webgl2'); r = !!g; g && g.getExtension('WEBGL_lose_context') && g.getExtension('WEBGL_lose_context').loseContext(); } catch { r = false; } } return r; }; })();

/* ---------- motoren ---------- */
export class Flora {
  constructor(canvas, species, o = {}) {
    this.cv = canvas; this.species = species; this.o = o;
    const gl = this.gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
    if (!gl) throw new Error('webgl2');
    this.dead = false;
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.dead = true; });
    canvas.addEventListener('webglcontextrestored', () => { this.dead = false; this.init(); o.onrestore && o.onrestore(); });
    this.cam = { eye: [0, 20, 100], at: [0, 20, 0], fov: 28 };
    this.bounds = { c: [0, 20, 0], r: 40 };
    this.fog = [1, 1, 1]; this.fogStart = 1e4; this.ground = -1e4; this.groundSoft = 10;
    this.init();
  }
  prog(vs, fs, attrs) {
    const gl = this.gl, p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); this._sh = h; if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(gl.getShaderInfoLog(h)); }
    attrs.forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) console.error(gl.getProgramInfoLog(p));
    const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
    for (let i = 0; i < n; i++) { const nm = gl.getActiveUniform(p, i).name; u[nm.replace('[0]', '')] = gl.getUniformLocation(p, nm); }
    return { p, u };
  }
  init() {
    const gl = this.gl, A = ['g', 'a0', 'a1', 'a2', 'a3', 'a4', 'a5', 'a6'];
    this.P = this.prog(VERT, FRAG, A); this.D = this.prog(VERT, DEPTHF, A);
    this.S = this.prog(VERT2, FRAG2, ['p', 'n', 't']); this.SD = this.prog(VERT2, DEPTHF, ['p', 'n', 't']);
    const lod = this.o.lod ?? 1;
    this.grids = [grid(...(lod > 1 ? [20, 20] : lod ? [12, 13] : [6, 9])), grid(...(lod > 1 ? [7, 8] : [4, 5]))].map(m => {
      const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, m.v, gl.STATIC_DRAW);
      const ib = gl.createBuffer(); gl.bindVertexArray(null); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.i, gl.STATIC_DRAW); return { vb, ib, n: m.n };
    });
    this.cache = new Map(); this.solids = new Map();
    const z = this.shSize = this.o.shadow ?? 1024;
    if (z) {
      const tx = this.shTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx);
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, z, z);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      this.fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tx, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
  }
  geo(name, variant) {
    const key = name + variant; let g = this.cache.get(key); if (g) return g;
    const gl = this.gl, sp = this.species[name], parts = buildParts(sp, variant);
    g = parts.map((data, k) => {
      if (!data.length) return null;
      const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.grids[k].vb); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
      for (let i = 0; i < 7; i++) { gl.enableVertexAttribArray(i + 1); gl.vertexAttribPointer(i + 1, 4, gl.FLOAT, false, 112, i * 16); gl.vertexAttribDivisor(i + 1, 1); }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.grids[k].ib); gl.bindVertexArray(null);
      return { vao, n: data.length / 28, c: this.grids[k].n };
    });
    this.cache.set(key, g); return g;
  }
  solid(key, make) {
    let s = this.solids.get(key); if (s) return s;
    const gl = this.gl, m = make(), vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    [[m.P, 3], [m.N, 3], [m.T, 2]].forEach(([d, n], i) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 0, 0); });
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.I, gl.STATIC_DRAW); gl.bindVertexArray(null);
    s = { vao, n: m.I.length }; this.solids.set(key, s); return s;
  }
  size(w, h, dpr) { const W = Math.max(1, Math.round(w * dpr)), H = Math.max(1, Math.round(h * dpr)); if (this.cv.width !== W || this.cv.height !== H) { this.cv.width = W; this.cv.height = H; } }
  view() {
    this.vw = this.port ? this.port[0] : this.cv.width; this.vh = this.port ? this.port[1] : this.cv.height; const asp = this.vw / this.vh, c = this.cam, V = look(c.eye, c.at, [0, 1, 0]);
    const P = persp(c.fov * DEG, asp, 2, 600);
    if (c.shiftY) P[9] = c.shiftY; // vertikal linseforskyvning
    this.VP = mul(P, V);
    const { c: b, r } = this.bounds, d = norm([-.52, .74, .55]);
    const e = [b[0] + d[0] * r * 2, b[1] + d[1] * r * 2, b[2] + d[2] * r * 2];
    this.LVP = mul(ortho(-r, r, -r, r, r * .5, r * 3.6), look(e, b, [0, 1, 0]));
    return this.VP;
  }
  project(p) { const m = this.VP, w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [(m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w * .5 + .5, .5 - (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w * .5, w]; }
  plants(Q, list, t, col) {
    const gl = this.gl, u = Q.u;
    for (const p of list) {
      if (p.g < .004) continue;
      gl.uniform3fv(u.uS, p.S); gl.uniformMatrix3fv(u.uHead, false, p.H); gl.uniform3fv(u.uRef, p.ref); gl.uniform3fv(u.uOrg, p.org || ZERO);
      gl.uniform1f(u.uG, Math.min(1, p.g)); gl.uniform1f(u.uO, p.o); gl.uniform1f(u.uSc, p.sc); gl.uniform1f(u.uT, t + p.seed * 9); gl.uniform1f(u.uWilt, p.wilt || 0);
      if (col) { gl.uniform3fv(u.uPal, p.pal); }
      for (const g of this.geo(p.sp, p.variant)) if (g) { gl.bindVertexArray(g.vao); gl.drawElementsInstanced(gl.TRIANGLES, g.c, gl.UNSIGNED_SHORT, 0, g.n); }
      if (p.tail) { gl.uniform3fv(u.uS, p.tail); gl.uniform1f(u.uG, clamp(p.g * 1.6)); const g = this.geo('_hale', 0)[0]; gl.bindVertexArray(g.vao); gl.drawElementsInstanced(gl.TRIANGLES, g.c, gl.UNSIGNED_SHORT, 0, g.n); }
    }
  }
  things(Q, list, col) {
    const gl = this.gl, u = Q.u;
    for (const s of list) { const g = this.solid(s.key, s.make); gl.uniform3fv(u.uOrg, s.org || ZERO); if (col) { gl.uniform3fv(u.uA, lin(s.a)); gl.uniform3fv(u.uB, lin(s.b || s.a)); gl.uniform1f(u.uMat, s.mat); gl.uniform1f(u.uWater, s.water ?? -99); } gl.bindVertexArray(g.vao); gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0); }
  }
  shadows(list, solids, t) {
    const gl = this.gl; if (!this.shSize || this.dead) return;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.viewport(0, 0, this.shSize, this.shSize); gl.clearDepth(1); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.BLEND);
    gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(2, 3);
    gl.useProgram(this.D.p); gl.uniformMatrix4fv(this.D.u.uVP, false, this.LVP); gl.uniformMatrix4fv(this.D.u.uLVP, false, this.LVP); this.plants(this.D, list, t, false);
    const op = solids.filter(s => s.mat !== 2); if (op.length) { gl.useProgram(this.SD.p); gl.uniformMatrix4fv(this.SD.u.uVP, false, this.LVP); this.things(this.SD, op, false); }
    gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  draw(list, solids, t, clear = true) {
    const gl = this.gl; if (this.dead) return;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.vw, this.vh);
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND);
    if (clear) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); }
    if (this.shSize) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.shTex); }
    const env = Q => { const u = Q.u; gl.useProgram(Q.p); gl.uniformMatrix4fv(u.uVP, false, this.VP); gl.uniformMatrix4fv(u.uLVP, false, this.LVP); gl.uniform3fv(u.uEye, this.cam.eye); gl.uniform3fv(u.uFog, this.fog); gl.uniform4f(u.uEnv, this.fogStart, this.groundSoft, this.shSize ? 1 : 0, 1.3 / (this.shSize || 1)); gl.uniform1f(u.uGround, this.ground); gl.uniform1i(u.uSh, 0); };
    env(this.P); this.plants(this.P, list, t, true);
    if (solids.length) {
      env(this.S); this.things(this.S, solids.filter(s => s.mat !== 2), true);
      const gls = solids.filter(s => s.mat === 2);
      if (gls.length) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.enable(gl.CULL_FACE); gl.cullFace(gl.FRONT); this.things(this.S, gls, true); gl.cullFace(gl.BACK); this.things(this.S, gls, true); gl.disable(gl.CULL_FACE); gl.depthMask(true); gl.disable(gl.BLEND); }
    }
    gl.bindVertexArray(null);
  }
  frame(list, solids, t) { this.view(); this.shadows(list, solids, t); this.draw(list, solids, t); }
}
const ZERO = [0, 0, 0];

/* ---------- plantedeler ---------- */
const partCache = new WeakMap();
function buildParts(sp, variant) {
  let m = partCache.get(sp); if (!m) partCache.set(sp, m = new Map());
  if (m.has(variant)) return m.get(variant);
  const strip = variant >= 10; const big = [], small = [], r = rng((variant % 10) * 77 + 13 + (sp.seed || 0));
  const add = (arr, d) => strip && d.d === -1 && (d.t ?? 1) < (sp.strip ?? .45) && d.k !== 2 ? r() : arr.push(
    d.t ?? 1, (d.sa || 0) * DEG, (d.se || 0) * DEG, d.sd || 0,
    (d.az || 0) * DEG, (d.el || 0) * DEG, (d.ec ?? d.el ?? 0) * DEG, (d.tw || 0) * DEG,
    d.l ?? 1, d.w ?? 1, d.r ?? 0, d.h ?? 0,
    (d.cu || 0) * DEG, (d.cc ?? d.cu ?? 0) * DEG, d.cup || 0, d.ruf || 0,
    d.a ?? .5, d.b ?? .3, d.rd ?? 0, d.tt || 0,
    d.p0 ?? 0, d.p1 ?? 1, d.pat || 0, d.rl ? -1 : d.k || 0,
    d.d ?? 0, d.sh ?? 1, d.sd2 ?? r(), d.f ?? 6);
  const j = (x, s) => x + (r() * 2 - 1) * s;
  sp.build({ big: d => add(big, d), small: d => add(small, d), r, j, stilk: (w = .22, tip = .7) => add(big, { k: 2, l: 1, w, r: tip, p0: 5, p1: 6 }) });
  const out = [big, small]; m.set(variant, out); return out;
}
export function palette(cols) { const f = new Float32Array(24); cols.forEach((c, i) => f.set(lin(c), i * 3)); return f; }

/* ---------- en plante med fjæring ---------- */
export class Plant {
  constructor(sp, def, o) {
    this.sp = sp; this.def = def; this.seed = o.seed ?? Math.random(); const r = rng(Math.floor(this.seed * 1e5) + 1);
    this.variant = Math.floor(r() * 3) + (o.strip ? 10 : 0); this.base = o.base; this.tip = o.tip.slice(); this.goal = o.tip.slice(); this.face = norm(o.face || [0, 1, .3]); this.faceGoal = this.face.slice(); this.spin = o.spin ?? r() * 6.28;
    this.sc = (o.sc ?? 1) * mix(.92, 1.08, r()); const cs = def.farger[o.farge ?? Math.floor(r() * def.farger.length)]; this.farge = cs; this.pal = palette(cs.pal);
    // litt fargevariasjon per blomst
    const w = mix(.93, 1.06, r()), hue = (r() - .5) * .07; for (let i = 0; i < 8; i++) { this.pal[i * 3] *= w * (1 + hue); this.pal[i * 3 + 2] *= w * (1 - hue); }
    this.g = o.g ?? 0; this.o = o.o ?? 0; this.wilt = 0; this.x = 0; this.z = 0; this.vx = 0; this.vz = 0; this.stiff = (def.stiv ?? 1) * mix(.8, 1.2, r()); this.S = new Float32Array(12); this.H = new Float32Array(9); this.ref = o.ref || norm([mix(-.5, .5, r()), 0, 1]); this.bow = [(r() - .5), (r() - .5)]; this.bind = o.bind; this.maxO = o.maxO ?? mix(.86, 1, r()); this.delay = o.delay || 0; this.r = r;
    if (o.tail) this.tailGoal = o.tail;
    this.pose();
  }
  wind(t, dt, amp = 1) {
    const [x, y, z] = this.tip, w = (Math.sin(t * .9 + x * .07 + z * .05) * .6 + Math.sin(t * 2.1 + x * .16 + this.seed * 6) * .28 + Math.sin(t * .37 + x * .02) * .7) * amp;
    const k = 26 * this.stiff, d = 3.4;
    this.vx += (w * 14 - k * this.x - d * this.vx) * dt; this.vz += (Math.cos(t * 1.1 + x * .09 + this.seed * 5) * 6 * amp - k * this.z - d * this.vz) * dt;
    this.x += this.vx * dt; this.z += this.vz * dt;
    const m = 9; if (Math.abs(this.x) > m) { this.x = m * Math.sign(this.x); this.vx *= -.2; } if (Math.abs(this.z) > m) { this.z = m * Math.sign(this.z); this.vz *= -.2; }
  }
  follow(dt) { const k = 1 - Math.exp(-dt * 5); for (let i = 0; i < 3; i++) { this.tip[i] += (this.goal[i] - this.tip[i]) * k; this.face[i] += (this.faceGoal[i] - this.face[i]) * k; } }
  pose() {
    const b = this.base, tp = this.tip, L = Math.hypot(tp[0] - b[0], tp[1] - b[1], tp[2] - b[2]), sw = L / 38;
    const wl = this.wilt, dx = this.x * sw, dz = this.z * sw, drop = (dx * dx + dz * dz) / (L * 1.6);
    const P3 = [tp[0] + dx, tp[1] - drop, tp[2] + dz];
    const A = norm([this.face[0] + this.vx * .012 + dx * .03, this.face[1], this.face[2] + dz * .03 + this.vz * .01]);
    if (wl) { const s = Math.sign(tp[0] - b[0] || 1) * mix(.6, 1, this.seed); A[1] -= wl * 1.9; A[0] += s * wl * .7; const n = norm(A); A[0] = n[0]; A[1] = n[1]; A[2] = n[2]; P3[1] -= wl * L * .24; P3[0] += s * wl * L * .2; }
    const nk = (this.def.nakke ?? .22) * L, bw = L * .1;
    const S = this.S; S[0] = b[0]; S[1] = b[1]; S[2] = b[2];
    const up = this.bind ? this.bind : [0, 1, 0];
    S[3] = b[0] + up[0] * L * .38 + this.bow[0] * bw; S[4] = b[1] + up[1] * L * .38; S[5] = b[2] + up[2] * L * .38 + this.bow[1] * bw;
    S[6] = P3[0] - A[0] * nk; S[7] = P3[1] - A[1] * nk + wl * L * .22; S[8] = P3[2] - A[2] * nk; S[9] = P3[0]; S[10] = P3[1]; S[11] = P3[2];
    const c = Math.cos(this.spin), s = Math.sin(this.spin); let X = Math.abs(A[1]) > .95 ? [1, 0, 0] : [0, 1, 0]; X = norm(cross(X, A)); const Z = cross(X, A);
    const X2 = [X[0] * c + Z[0] * s, X[1] * c + Z[1] * s, X[2] * c + Z[2] * s], Z2 = cross(X2, A); this.H.set([...X2, ...A, ...Z2]);
    // hodet følger stilkspissen mens den vokser
    this.head = P3;
    if (this.tailGoal) { const T = this.tail || (this.tail = new Float32Array(12)), q = this.tailGoal; const m = this.g; for (let i = 0; i < 3; i++) { T[i] = b[i]; T[9 + i] = q[i]; } T[3] = b[0] - up[0] * 2; T[4] = b[1] - up[1] * 3; T[5] = b[2] - up[2] * 2; T[6] = mix(b[0], q[0], .7); T[7] = mix(b[1], q[1], .7); T[8] = mix(b[2], q[2], .7); }
  }
  kick(ix, iz) { this.vx += ix; this.vz += iz; }
}
