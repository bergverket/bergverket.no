// Subbass: høyttalerveggen. Rå WebGL2. Planet z=0 ligger alltid nøyaktig på CSS-pikslene,
// så knapper og tekst i HTML treffer membranene uansett hvor øyet står.
const FELLES = `#version 300 es
precision highp float;
#define PI 3.14159265
uniform vec2 uS; uniform vec3 uEye; uniform float uT; uniform vec4 uB[4]; uniform vec3 uPek;
vec4 proj(vec3 p){ float w=(uEye.z-p.z)/uEye.z; vec2 q=p.xy-uEye.xy+uEye.xy*w; return vec4(2.*q.x/uS.x-w, w-2.*q.y/uS.y, -p.z/900.*w, w); }
float bolge(vec2 c){ float e=0.; for(int i=0;i<4;i++){ vec4 b=uB[i]; if(b.w==0.) continue; float s=b.z*950.-length(c-b.xy); if(s>0.) e+=b.w*exp(-s/330.)*sin(min(s/52.,30.))*exp(-b.z*.9); } return e; }
// profil i enheter av radius. type 0 bass, 1 diskant, 2 horn
float prof(float r,float e,float ty){
  if(ty<.5){ if(r>.965) return .02; if(r>.79){ float t=(r-.79)/.175; return mix(e,.015,t)+.095*sin(PI*t); } if(r>.3) return e-.36*pow((.79-r)/.49,.86); return e-.36+.15*(1.-r*r/.09); }
  if(ty<1.5){ if(r>.93) return .02; if(r>.46) return .02-.17*(1.-pow((r-.46)/.47,1.4)); return e*.5-.13+.34*sqrt(max(0.,1.-r*r/.2116)); }
  if(r>.95) return .02; return -.95*pow(1.-r/.95,1.7);
}`;
const VH = FELLES + `
layout(location=0) in vec2 aV; layout(location=1) in vec4 aC; layout(location=2) in vec4 aT; layout(location=3) in vec3 aE;
out vec2 vL; out vec3 vP; out float vE; flat out vec4 vT; flat out vec2 vG; flat out vec4 vC;
void main(){ float th=aV.y,r=aV.x; vec2 d=vec2(cos(th),sin(th)); if(aT.x>1.5){ float n=5.; d/=pow(pow(abs(d.x),n)+pow(abs(d.y),n),1./n); }
 float e=aE.x+bolge(aC.xy); vec2 pk=aC.xy-uPek.xy; e-=uPek.z*exp(-dot(pk,pk)/26000.); e=clamp(e,-.3,.62);
 vL=d*r; vE=e; vT=aT; vG=aE.yz; vC=aC; float R=min(aC.z,aC.w); vP=vec3(aC.xy+d*r*aC.zw, aT.y+prof(r,e,aT.x)*R); gl_Position=proj(vP); }`;
const LYS = `
uniform vec3 uL[2]; uniform vec3 uLc[2]; uniform float uLys; uniform sampler2D uW;
const vec3 MINT=vec3(.335,.565,.41), BLEKK=vec3(.0065,.021,.017), TOMAT=vec3(1.,.105,.025), SMOR=vec3(.93,.66,.16), KREM=vec3(.92,.86,.7);
float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
out vec4 o;
vec3 ut(vec3 c){ c*=uLys; c=c*(1.+c*.12)/(1.+c*.62); return pow(c,vec3(1./2.2)); }
vec3 maling(vec3 base,vec2 p,inout float gl){ vec4 w=texture(uW,p/uS); float slit=smoothstep(.13,.3,vn(p*.31)*.6+vn(p*.075)*.55); w.r*=mix(.72,1.,slit); base=mix(base,BLEKK,w.b*(1.-w.r)*.94); base=mix(base,TOMAT,w.r); base=mix(base,KREM,w.g*.9); gl=max(gl,w.r); return base; }`;
const FH = FELLES + LYS + `
in vec2 vL; in vec3 vP; in float vE; flat in vec4 vT; flat in vec2 vG; flat in vec4 vC;
void main(){ float r=length(vL), ty=vT.x; vec2 d=vL/max(r,1e-4); float rr=r; if(ty>1.5){ float n=5.; rr=pow(pow(abs(vL.x),n)+pow(abs(vL.y),n),1./n); vec2 g=vec2(sign(vL.x)*pow(abs(vL.x),n-1.),sign(vL.y)*pow(abs(vL.y),n-1.)); d=normalize(g+1e-5); }
 float h=.012, s=(prof(rr+h,vE,ty)-prof(max(0.,rr-h),vE,ty))/(2.*h); s=clamp(s,-4.,4.); vec3 N=normalize(vec3(-d*s,1.));
 float th=atan(vL.y,vL.x), R=min(vC.z,vC.w); vec3 b; float gloss=.12, sp=18., gl=0.; vec2 rp=vC.xy+vL*vC.zw;
 if(ty<.5){ if(rr>.965){ b=vec3(.03,.042,.038); gloss=.5; sp=30.; } else if(rr>.79){ b=BLEKK*1.5; gloss=.55; sp=26.; }
   else if(rr>.3){ float f=vn(vec2(th*46.,rr*7.))*.55+vn(vec2(th*15.,rr*34.))*.45; b=mix(BLEKK*2.1,vec3(.028,.062,.05),f); gloss=.16; sp=10.; } else { b=BLEKK*1.8; gloss=.7; sp=60.; }
   if(rr<.965 && rr>.3) b=mix(b,TOMAT*(.85+.15*vn(vec2(th*40.,rr*9.))),vG.x); if(rr<=.3) b=mix(b,SMOR,vG.x); }
 else if(ty<1.5){ if(rr>.46){ b=vec3(.022,.038,.034); gloss=.4; } else { b=mix(SMOR,vec3(.93,.5,.1),.25); gloss=1.1; sp=70.; } if(rr>.46&&rr<.93) b=mix(b,TOMAT,vG.x*.9); }
 else { b=mix(MINT*.6,SMOR,.9); gloss=.35; b*=mix(1.,.5,smoothstep(.55,.0,rr)); float fin=abs(fract(vL.x*3.+.5)-.5); if(rr<.8) b*=.55+.45*smoothstep(.05,.13,fin); }
 b=maling(b,rp,gl);
 vec3 V=normalize(uEye-vP), c=vec3(0.); float dyp=max(0.,vT.y-vP.z)/R;
 float ao=mix(1.,.34,smoothstep(0.,.62,dyp)); if(ty<.5) ao*=1.-.5*exp(-pow((rr-.79)*30.,2.))-.45*exp(-pow((rr-.3)*28.,2.));
 for(int i=0;i<2;i++){ vec3 l=uL[i]-vP; float dl=length(l); l/=dl; float at=1./(1.+pow(dl/760.,2.)); vec2 q=vL+(l.xy/max(l.z,.12))*dyp*R/vC.zw; float qr=ty>1.5?pow(pow(abs(q.x),5.)+pow(abs(q.y),5.),.2):length(q); float sh=1.-smoothstep(.86,1.12,qr)*step(.03,dyp)*.86;
   float nl=max(0.,dot(N,l)); vec3 H=normalize(l+V); c+=uLc[i]*at*sh*(b*nl+gloss*pow(max(0.,dot(N,H)),sp)*.5); }
 c+=b*ao*(vec3(.13,.19,.18)+vec3(.05,.07,.07)*N.y*-1.); c=mix(c,TOMAT*(.55+.45*dot(c,vec3(.6))),gl*.42); c+=TOMAT*gl*.2*ao; c+=b*vG.x*.28; c+=mix(b,SMOR,.5)*vG.y*.75;
 o=vec4(ut(c),1.); }`;
const VK = FELLES + `
layout(location=0) in vec3 aV; layout(location=1) in vec4 aR; layout(location=2) in vec4 aK; layout(location=3) in vec4 aH;
out vec3 vP; out vec2 vQ; out float vSide; flat out vec4 vR; flat out vec4 vK; flat out vec4 vH;
void main(){ float dy=bolge(aR.xy+aR.zw*.5)*9.; vec3 p=vec3(aR.xy+aV.xy*aR.zw, aK.x+dy+aV.z*-190.); vSide=aV.z; vP=p; vQ=aV.xy*aR.zw; vR=aR; vK=aK; vH=aH; gl_Position=proj(p); }`;
const FK = FELLES + LYS + `
in vec3 vP; in vec2 vQ; in float vSide; flat in vec4 vR; flat in vec4 vK; flat in vec4 vH; uniform float uSide; uniform float uTone;
float bx(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
void main(){ vec3 V=normalize(uEye-vP), c=vec3(0.),N=vec3(0,0,1),b=MINT; float gl=0.,gloss=.16,ao=1.;
 if(uSide>.5){ b=MINT*.42*uTone; ao=exp(-vSide*3.4)*.7; vec2 m=vQ-vR.zw*.5; N=abs(m.x)/vR.z>abs(m.y)/vR.w?vec3(sign(m.x),0,0):vec3(0,sign(m.y),0); }
 else { vec2 p=vQ-vR.zw*.5; float e=bx(p,vR.zw*.5,7.); if(e>0.) discard;
  if(vH.w>0.){ vec2 l=(vR.xy+vQ-vH.xy)/vH.zw; float r=vK.y>1.5?pow(pow(abs(l.x),5.)+pow(abs(l.y),5.),.2):length(l); if(r<.95) discard; float k=(r-1.)*min(vH.z,vH.w); ao*=mix(.45,1.,smoothstep(0.,9.,k)); }
  float t=vn(vP.xy*1.1)*.5+vn(vP.xy*.21)*.5; b*=(.86+.24*t)*uTone; b=mix(b,BLEKK*4.,smoothstep(.8,.9,vn(vP.xy*.17+7.)*.55+vn(vP.xy*.9)*.45+smoothstep(-9.,0.,e)*.24)*.7);
  if(e>-6.){ float f=(e+6.)/6.; vec2 s=vec2(dFdx(e),-dFdy(e)); s=normalize(s+1e-5); N=normalize(vec3(s.x*f*1.2,s.y*f*1.2,1.)); }
  if(vK.z>0.){ vec2 a=abs(p)-(vR.zw*.5-vK.z); float s=length(a); float sr=max(2.2,vK.z*.3); if(s<sr){ b=vec3(.09,.1,.09); gloss=.8; N=normalize(vec3(a/sr*.7,1.)); if(abs(a.x+a.y)<sr*.24) b*=.2; } else ao*=smoothstep(sr-1.,sr+3.,s)*.4+.6; }
  if(vK.w>0.){ vec2 q=p-vec2(0.,vR.w*.5-vK.w); float s=bx(q,vec2(vR.z*.34,vK.w*.32),vK.w*.3); if(s<0.){ b=BLEKK*.6; ao*=.35+.65*smoothstep(0.,-14.,s)*0.; gloss=0.; } else ao*=smoothstep(-2.,5.,s)*.45+.55; }
  b=maling(b,vP.xy,gl); }
 for(int i=0;i<2;i++){ vec3 l=uL[i]-vP; float dl=length(l); l/=dl; float at=1./(1.+pow(dl/760.,2.)); vec3 H=normalize(l+V); c+=uLc[i]*at*(b*max(0.,dot(N,l))*(uSide>.5?.35:1.)+gloss*pow(max(0.,dot(N,H)),36.)*.3); }
 c+=b*vec3(.13,.19,.18); c=mix(c,TOMAT*(.55+.45*dot(c,vec3(.6))),gl*.42); c+=TOMAT*gl*.2; c*=ao; o=vec4(ut(c),1.); }`;
const VO = `#version 300 es
void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0,1); }`;
const FO = `#version 300 es
precision highp float; out vec4 o; uniform vec2 uS; uniform vec2 uRes; uniform vec2 uDrift; uniform vec3 uL[2]; uniform vec3 uLc[2]; uniform float uRoyk; uniform float uLaser; uniform float uVink; uniform float uLys;
float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
void main(){ vec2 p=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)*uS.x/uRes.x; float u=min(uS.x,1100.);
 vec2 q=p/u*3.2+uDrift; float n=vn(q)*.55+vn(q*2.3-uDrift*.7)*.3+vn(q*5.1+uDrift)*.15; float bunn=smoothstep(.35,1.05,p.y/uS.y);
 float tk=uRoyk*(.25+.75*smoothstep(.28,.75,n))*(.35+.65*bunn); vec3 c=vec3(0.); 
 for(int i=0;i<2;i++){ vec2 a=vec2(i==0?-.06*uS.x:1.06*uS.x,-90.), l=uL[i].xy; vec2 d=normalize(l-a), v=p-a; float t=dot(v,d), w=abs(dot(v,vec2(-d.y,d.x))); float b=exp(-pow(w/(28.+t*.2),2.))*smoothstep(0.,120.,t)*exp(-t/(u*.9)); c+=uLc[i]*b*(.3+.7*n)*.05*(.35+uRoyk); }
 c+=vec3(.42,.6,.52)*tk*.13;
 if(uLaser>.001){ float s=0.; for(int k=0;k<2;k++){ float sg=k==0?1.:-1.; vec2 a=vec2(uS.x*(.5-.56*sg),-14.), v=p-a; float L=length(v); for(int i=0;i<6;i++){ float th=.62+uVink*sg*.16+(float(i)-2.5)*(.13+.05*uVink); vec2 d=vec2(cos(th)*sg,sin(th)); float t=dot(v,d), w=abs(dot(v,vec2(-d.y,d.x))); if(t>0.) s+=(smoothstep(1.7,.2,w)*.9+exp(-w*.22)*.16)*exp(-L/(u*.95)); } } c+=vec3(1.,.72,.3)*s*(.25+1.*smoothstep(.2,.8,n))*uLaser; }
 c*=min(uLys,1.15); float kant=length((p/uS-.5)*vec2(1.,.9)); o=vec4(c,clamp(tk*.18+smoothstep(.38,.74,kant)*.6,0.,.75)); }`;

const hash = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

export class Rig {
  constructor(canvas) { this.c = canvas; const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' }); if (!gl) throw Error('ingen webgl2'); this.gl = gl; this.skala = 1; this.ripp = []; this.synlig = false; this.oye = [0, 0]; this.mal = [0, 0];
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.borte = true; }); canvas.addEventListener('webglcontextrestored', () => { this.sett(); this.borte = false; this.bygg(this.def); });
    this.sett(); }
  sett() { const gl = this.gl, P = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw Error(gl.getProgramInfoLog(p)); const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[a] = gl.getUniformLocation(p, a); } return { p, u }; };
    this.pH = P(VH, FH); this.pK = P(VK, FK); this.pO = P(VO, FO);
    // høyttaler: ringer x segmenter i polarkoordinater
    const rr = [1, .967, .962, .93, .9, .876, .85, .82, .793, .788, .72, .62, .52, .47, .455, .42, .36, .305, .295, .24, .16, .08, 0], S = 44, v = [], ix = []; for (const r of rr) for (let i = 0; i <= S; i++) v.push(r, i / S * Math.PI * 2); for (let a = 0; a < rr.length - 1; a++) for (let i = 0; i < S; i++) { const k = a * (S + 1) + i; ix.push(k, k + S + 1, k + 1, k + 1, k + S + 1, k + S + 2); }
    const B = (d, t = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); return b; };
    this.vaoH = gl.createVertexArray(); gl.bindVertexArray(this.vaoH); B(new Float32Array(v)); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); this.bH = gl.createBuffer(); this.bE = gl.createBuffer(); this.inst(this.bH, [[1, 4], [2, 4]]); this.inst(this.bE, [[3, 3]]); B(new Uint16Array(ix), gl.ELEMENT_ARRAY_BUFFER); this.nH = ix.length;
    const f = [0,0,0, 1,0,0, 0,1,0, 1,0,0, 1,1,0, 0,1,0], q = (a, b) => [...a,0, ...b,0, ...a,1, ...b,0, ...b,1, ...a,1]; const box = [...f, ...q([0,0],[1,0]), ...q([1,0],[1,1]), ...q([1,1],[0,1]), ...q([0,1],[0,0])];
    this.vaoK = gl.createVertexArray(); gl.bindVertexArray(this.vaoK); B(new Float32Array(box)); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); this.bK = gl.createBuffer(); this.inst(this.bK, [[1, 4], [2, 4], [3, 4]]);
    this.vaoO = gl.createVertexArray(); gl.bindVertexArray(null); this.tex = gl.createTexture(); }
  inst(b, l) { const gl = this.gl; gl.bindBuffer(gl.ARRAY_BUFFER, b); const st = l.reduce((a, x) => a + x[1], 0) * 4; let o = 0; for (const [i, n] of l) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, st, o); gl.vertexAttribDivisor(i, 1); o += n * 4; } }
  // def: { w, h, kasser:[{x,y,w,h,z,type,port,skrue, hoy:[{x,y,rx,ry}]}], mal(ctx) }
  bygg(def) { if (!def) return; this.def = def; const gl = this.gl, { w, h } = def; this.w = w; this.h = h; this.str();
    const K = [], H = []; this.hoy = [];
    for (const k of def.kasser) { const s = k.hoy || null; K.push(k.x, k.y, k.w, k.h, k.z || 0, k.type || 0, k.skrue || 0, k.port || 0, s ? s.x : 0, s ? s.y : 0, s ? s.rx : 0, s ? s.ry : 0); if (s) { H.push(s.x, s.y, s.rx, s.ry, k.type || 0, k.z || 0, hash(H.length), 0); this.hoy.push({ ...s, k, i: this.hoy.length }); } }
    this.nK = def.kasser.length; this.E = new Float32Array(this.hoy.length * 3);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bK); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(K), gl.STATIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, this.bH); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(H), gl.STATIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, this.bE); gl.bufferData(gl.ARRAY_BUFFER, this.E, gl.DYNAMIC_DRAW);
    const t = document.createElement('canvas'), ts = Math.min(1.5, 2048 / Math.max(w, h)); t.width = w * ts; t.height = h * ts; const c = t.getContext('2d'); c.fillStyle = '#000'; c.fillRect(0, 0, t.width, t.height); c.scale(ts, ts); c.globalCompositeOperation = 'lighter'; def.mal?.(c, w, h);
    gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, t); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); }
  str() { const d = Math.min(devicePixelRatio || 1, innerWidth < 700 ? 1.5 : 2) * this.skala; const W = Math.round(this.w * d), H = Math.round(this.h * d); if (this.c.width !== W || this.c.height !== H) { this.c.width = W; this.c.height = H; } }
  dunk(x, y, amp = .3) { this.ripp.unshift({ x, y, amp, t: null }); this.ripp.length = Math.min(4, this.ripp.length); }
  finn(x, y) { return this.hoy.find(h => Math.abs(x - h.x) < h.rx && Math.abs(y - h.y) < h.ry); }
  // s: { t, lys, royk, laser, vink, drift:[x,y], oye:[x,y], pek:[x,y,a], e(h) -> [utslag, paa, glo] }
  tegn(s) { if (this.borte || !this.def) return; const gl = this.gl, { w, h } = this; gl.viewport(0, 0, this.c.width, this.c.height); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.clearColor(.018, .05, .042, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    this.hoy.forEach((q, i) => { const e = s.e(q); this.E[i * 3] = e[0]; this.E[i * 3 + 1] = e[1]; this.E[i * 3 + 2] = e[2]; });
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bE); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.E);
    const B = new Float32Array(16); this.ripp.forEach((r, i) => { r.t ??= s.t; const a = s.t - r.t; if (a < 2.6 && a >= 0) B.set([r.x, r.y, a, r.amp], i * 4); });
    const u = Math.max(w, 700), hh = Math.min(h, 1100), a = s.vinkel ?? s.t * .35, L = [w * (.3 + .16 * Math.sin(a)), s.oye[1] + hh * (-.42 + .1 * Math.cos(a)), 330, w * (.74 + .16 * Math.sin(a + 2.1)), s.oye[1] + hh * (-.22 + .16 * Math.cos(a + 1)), 420], C = [3.2, 2.85, 2.25, 2.3, 1.7, 1.2];
    const felles = P => { gl.useProgram(P.p); const U = P.u; gl.uniform2f(U.uS, w, h); gl.uniform3f(U.uEye, s.oye[0], s.oye[1], Math.max(760, Math.min(1150, u * .85))); if (U.uT) gl.uniform1f(U.uT, s.t); gl.uniform4fv(U.uB, B); if (U.uPek) gl.uniform3fv(U.uPek, s.pek); gl.uniform3fv(U.uL, L); gl.uniform3fv(U.uLc, C); gl.uniform1f(U.uLys, s.lys); gl.uniform1i(U.uW, 0); };
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tex);
    felles(this.pK); gl.bindVertexArray(this.vaoK); gl.uniform1f(this.pK.u.uTone, this.def.tone || 1); gl.uniform1f(this.pK.u.uSide, 0); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, this.nK); gl.uniform1f(this.pK.u.uSide, 1); gl.drawArraysInstanced(gl.TRIANGLES, 6, 24, this.nK);
    felles(this.pH); gl.bindVertexArray(this.vaoH); gl.drawElementsInstanced(gl.TRIANGLES, this.nH, gl.UNSIGNED_SHORT, 0, this.hoy.length);
    const O = this.pO; gl.useProgram(O.p); gl.bindVertexArray(this.vaoO); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniform2f(O.u.uS, w, h); gl.uniform2f(O.u.uRes, this.c.width, this.c.height); gl.uniform2fv(O.u.uDrift, s.drift); gl.uniform3fv(O.u.uL, L); gl.uniform3fv(O.u.uLc, C); gl.uniform1f(O.u.uRoyk, s.royk); gl.uniform1f(O.u.uLaser, s.laser); gl.uniform1f(O.u.uVink, s.vink); gl.uniform1f(O.u.uLys, s.lys); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null); }
}

/* ---- Tett, symmetrisk stabling: basser nederst, horn og diskanter øverst ---- */
export function stable(w, h, u0, fro = 3) {
  const half = Math.max(2, Math.round(w / u0 / 2)), u = w / half / 2, R = Math.max(3, Math.ceil(h / u - .15)), uy = h / R, occ = Array.from({ length: R }, () => Array(half).fill(0)), ut = [], g = 2.5; let n = fro;
  const ledig = (r, c, a, b) => { if (c + a > half || r - b + 1 < 0) return false; for (let y = 0; y < b; y++) for (let x = 0; x < a; x++) if (occ[r - y][c + x]) return false; return true; };
  for (let r = R - 1; r >= 0; r--) for (let c = 0; c < half; c++) { if (occ[r][c]) continue; const d = r / (R - 1), z = hash(n++ * 1.7); const valg = d > .55 ? [[3, 3], [2, 2]] : d > .2 ? (z < .55 ? [[2, 2]] : z < .75 ? [[2, 1]] : []) : z < .55 ? [[2, 1]] : [];
    const [a, b] = valg.find(v => ledig(r, c, ...v)) || [1, 1]; for (let y = 0; y < b; y++) for (let x = 0; x < a; x++) occ[r - y][c + x] = 1;
    const kw = a * u, kh = b * uy, y = (r - b + 1) * uy, type = a === 2 && b === 1 ? 2 : a === 1 && d < .5 && z > .5 ? 1 : 0, dyb = [0, -26, 14, -12][Math.floor(hash(n * 3.1) * 4)];
    for (const x of [w / 2 + c * u, w / 2 - c * u - kw]) { const rad = Math.min(kw, kh) * .44; ut.push({ x: x + g, y: y + g, w: kw - g * 2, h: kh - g * 2, z: dyb, type, skrue: Math.max(8, Math.min(kw, kh) * .085), str: a, hoy: { x: x + kw / 2, y: y + kh / 2, rx: type === 2 ? kw * .43 : rad, ry: type === 2 ? kh * .36 : rad } }); } }
  return ut;
}
