// Fjordscenen: fjellene er en ferdig beregnet dybde/normal/skygge-tekstur, badstua er et sett lyspass.
// Alt lys, vann, skodde og vær regnes ut her, ut fra klokkeslettet.
const VS = `#version 300 es
in vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }`;

const FS = `#version 300 es
precision highp float;
out vec4 o;
uniform sampler2D tF,tN,tW,tV,tA,tK,tE;
uniform vec2 uR; uniform vec4 uCam;   // f, horisont (px fra topp), midt x, sprite-skala
uniform vec4 uWord;                   // x0, y-bunn, bredde, hoyde i tangensrom
uniform float uT,uSX,uBob,uTilt,uFogD,uFogH,uGlow,uStars,uAur,uLift,uWisp,uWordA,uDim;
uniform vec3 uTop,uHor,uFog,uSun,uAmb,uDeep; uniform vec3 uL; uniform vec4 uHz; uniform vec3 uKey; uniform float uDisc;
uniform vec4 uRip[12];
const float TX=.70, TY=.4512, EYE=2.1;
float sat(float x){return clamp(x,0.,1.);}
vec3 lin(vec3 c){return c*c*(c*.305306+.682171)+c*.0125229;}
float n1(vec2 q){return texture(tN,q).r;}
float fb(vec2 q){return n1(q)*.55+n1(q*2.13+.31)*.28+n1(q*4.31+.77)*.17;}
float hash(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}

vec3 sky(vec2 q){
  float h=max(q.y,0.);
  vec3 c=mix(uHor,uTop,1.-exp(-h*4.6));
  c=mix(c,uFog,exp(-h*22.)*.55);
  // tynne slørskyer
  float cl=smoothstep(.50,.78,fb(vec2(q.x*.42+uT*.0011,h*1.9+q.x*.12)))*smoothstep(.03,.2,h);
  vec3 lit=mix(uHor*1.12,uSun*.42+uHor*.5,.4);
  c=mix(c,lit,cl*.42*(1.-uStars*.85));
  if(uL.z>0.&&uDisc>0.){
    vec2 s=uL.xy/uL.z; float d=length(q-s);
    c+=uSun*uDisc*(exp(-d*d*2200.)*2.2+exp(-d*9.)*.42+exp(-d*2.6)*.16);
  }
  if(uStars>0.){
    vec2 g=q*150.; vec2 id=floor(g); float r=hash(id);
    vec2 f=fract(g)-.5-(vec2(hash(id+3.1),hash(id+7.7))-.5)*.7;
    float st=step(.93,r)*exp(-dot(f,f)*mix(60.,16.,step(.992,r)))*(.55+.45*sin(uT*1.3+r*400.));
    c+=vec3(.85,.92,1.)*st*uStars*smoothstep(.02,.35,h)*1.1;
  }
  if(uAur>0.){
    vec3 a=vec3(0.);
    for(int i=0;i<3;i++){
      float k=float(i);
      float w=q.x*(1.0+k*.25)+k*1.7;
      float b=.16+.075*k+.10*(n1(vec2(w*.13+uT*.0016,k*.37))-.5)*2.+.05*sin(w*3.1+uT*.05+k);
      float y=h-b; float ray=.35+.65*n1(vec2(w*1.5+uT*.006*(1.-k*.4),.13+k*.21));
      float e=smoothstep(-.012,.012,y)*exp(-max(y,0.)*(7.+k*2.));
      a+=mix(vec3(.10,1.,.52),vec3(.42,.22,.85),sat(y*4.2))*e*ray*(.6-.14*k);
    }
    c+=a*uAur*.62;
  }
  return c;
}
vec4 tile(vec2 uv,float i){ return texture(tF,vec2(uv.x,(i+clamp(uv.y,.0008,.9992))/5.)); }
float hz(vec2 uv,vec2 c){ vec2 a=vec2(clamp(uv.x,.001,.999),clamp(uv.y,.002,.998)); return pow(texture(tF,vec2((c.x+a.x)*.5,(4.+(c.y+a.y)*.5)/5.)).r,1.43); }

vec3 bank(vec3 c,float dist,float h,vec2 q){
  // lagdelt skodde: tykkere nede, med banker som driver
  float nn=fb(vec2(q.x*.33*(1.+dist*.02)-uT*.0022+dist*.071,h*.30+dist*.137+uT*.0007));
  float top=uFogH*(.45+1.25*nn);
  float dn=uFogD*(.25+1.7*smoothstep(top,top*.25,h));
  float f=1.-exp(-dist*dn*mix(1.,.62+.8*nn,sat(uFogH*2.)));
  vec3 fc=uFog;
  if(uL.z>0.&&uDisc>0.) fc+=uSun*uDisc*.20*exp(-length(q-uL.xy/uL.z)*3.4);
  return mix(c,fc,sat(f*uLift));
}
vec3 land(vec2 q,out float wdep){
  vec3 s=sky(q); wdep=1.;
  vec2 uv=vec2(q.x/TX*.5+.5,q.y/TY);
  if(uv.y>=.995) return s;
  uv.y=max(uv.y,0.);
  float d=tile(uv,0.).r;
  float cov=1.-smoothstep(.875,.985,d);
  if(cov<=0.) return s;
  float dist=.75*exp(min(d,.86)/.86*3.6889);
  vec3 n; n.x=tile(uv,1.).r*2.-1.; n.z=tile(uv,2.).r*2.-1.; n.y=sqrt(max(.02,1.-n.x*n.x-n.z*n.z));
  float a=tile(uv,3.).r;
  float ho=dot(uHz,vec4(hz(uv,vec2(0,0)),hz(uv,vec2(1,0)),hz(uv,vec2(0,1)),hz(uv,vec2(1,1))));
  float el=asin(uL.y);
  float vis=smoothstep(-.03,.035,el-ho);
  float forest=smoothstep(.40,.24,a);
  vec3 alb=mix(vec3(.80,.82,.86)*(a*a*.52+.42*smoothstep(.8,1.,a)),vec3(.40,.66,.26)*(a*a*1.25+.012),forest);
  float lam=max(dot(n,uL),0.);
  vec3 c=alb*(uSun*lam*vis*1.35+uAmb*(.55+.45*n.y)*1.05);
  c=bank(c,dist,q.y*dist,q);
  wdep=dist;
  return mix(s,c,cov);
}
vec3 village(vec3 c,vec2 q,float g){
  vec2 uv=vec2((q.x+.64)/.42,q.y/.042);
  if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.) return c;
  vec4 v=texture(tV,vec2(uv.x*.5,1.-uv.y)); vec4 w=texture(tV,vec2(uv.x*.5+.5,1.-uv.y));
  vec3 b=lin(v.rgb/max(v.a,.01))*(uAmb*.8+uSun*.45*uKey.x+uSun*.2*uKey.z);
  b=mix(b,uFog,(1.-exp(-uFogD*2.6))*uLift);
  c=mix(c,b,v.a);
  return c+vec3(1.,.56,.22)*w.r*(g*.95+.0);
}
vec3 word(vec3 c,vec2 q,float refl){
  vec2 uv=(q-uWord.xy)/uWord.zw;
  if(uWordA<=0.||uv.x<-.02||uv.x>1.02||uv.y<-.05||uv.y>1.05) return c;
  float m=texture(tW,vec2(uv.x,1.-uv.y)).r;
  float nn=fb(vec2(q.x*.55-uT*.0045,uv.y*.16+uT*.0016));
  float eat=smoothstep(-.10,.62,uv.y+(nn-.5)*1.25);
  vec3 wc=mix(vec3(1.),uFog/max(max(uFog.r,uFog.g),uFog.b),.16)*mix(.62,1.,sat(uHor.g*1.6+.28));
  return mix(c,wc,m*uWordA*mix(.34,1.,eat)*mix(1.,.62*smoothstep(.75,-.1,uv.y),refl));
}
vec3 world(vec2 q,float g,float refl){
  float d; vec3 c=land(q,d); c=village(c,q,g); c=word(c,q,refl);
  // slør foran ordet, lavt over vannet
  float w=fb(vec2(q.x*.62-uT*.0062,q.y*2.6+uT*.002));
  c=mix(c,uFog,sat(uWisp*smoothstep(.42,.80,w)*exp(-q.y*q.y*70.)*uLift));
  return c;
}
// badstua. del 0 = selve huset, 1 = speilbildet
vec4 hut(vec2 s,int part,float em){
  if(s.x<0.||s.x>1.||s.y<0.||s.y>1.) return vec4(0.);
  vec2 uv=part==0?vec2(s.x,(1.-s.y)*.66642):vec2(s.x*.5,.66642+(1.-s.y)*.33284);
  uv.y=part==0?min(uv.y,.6658):max(uv.y,.6672);
  vec4 a=texture(tA,uv); if(a.a<.004) return vec4(0.);
  vec3 alb=lin(a.rgb/a.a); vec3 k=texture(tK,uv).rgb; k*=k*1.9;
  vec3 e=texture(tE,uv).rgb; e=e*e*3.;
  float l=max(dot(alb,vec3(.3,.55,.15)),.012);
  vec3 hue=mix(vec3(1.),alb/l,.9);
  vec3 c=alb*uAmb*1.05+hue*uSun*(k.r*uKey.x+k.g*uKey.y+k.b*uKey.z);
  c+=e*em;
  c=mix(c,uFog,(1.-exp(-uFogD*.2))*uLift*.8);
  return vec4(c*a.a,a.a);
}
void main(){
  vec2 px=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y);
  vec2 q=vec2(px.x-uCam.z,uCam.y-px.y)/uCam.x;
  float ppm=uCam.w;                         // tangens per meter for badstua
  vec2 h=vec2(q.x-uSX,q.y); 
  float bob=uBob*ppm;
  vec2 hr=h; hr.y-=bob; hr=vec2(hr.x-hr.y*uTilt,hr.y+hr.x*uTilt);
  float SW=9.4*ppm, SH=7.117*ppm;
  vec3 c;
  if(q.y>=0.){ c=world(q,uGlow,0.); }
  else {
    float vb=-q.y; float dm=EYE/vb*(17.*ppm/1.);   // meter ut til vannpunktet
    vec2 w=vec2(q.x*dm,dm);
    float lod=dm;
    vec2 s=(texture(tN,w*vec2(.021,.034)+vec2(uT*.0035,-uT*.009)).gb-.5)*1.5
          +(texture(tN,w*vec2(.071,.10)+vec2(-uT*.011,uT*.013)).gb-.5)*.9
          +(texture(tN,w*vec2(.23,.31)+vec2(uT*.021,uT*.026)).gb-.5)*.42;
    s*=.045+.055*n1(w*.006+uT*.0012);
    // ringer
    for(int i=0;i<12;i++){
      vec4 r=uRip[i]; if(r.w<=0.) continue;
      vec2 dl=w-r.xy; float R=length(dl)+1e-3; float age=r.z;
      float fr=age*1.05; float e=exp(-pow((R-fr)*1.25,2.)*(1.6/(1.+age*.5)))*exp(-age*.62)*r.w;
      s+=dl/R*sin((R-fr)*8.5)*e*.15/(1.+dm*.02);
    }
    // små bølger ut fra flåten
    vec2 fc=w-vec2(uSX*17.,17.); float fr=length(fc*vec2(.8,1.));
    s+=normalize(fc)*sin(fr*5.2-uT*2.1)*exp(-max(fr-3.1,0.)*.55)*.006;
    vec2 rq=vec2(q.x+s.x*(vb*.9+.012),abs(vb+s.y*.62*(.10+vb)));
    vec3 r=world(rq,uGlow,1.);
    // badstua speilet
    float prox=sat(1.-dm/19.); 
    vec2 m=vec2(h.x+s.x*prox*.62,-h.y+s.y*prox*1.5);
    m.y+=bob; float sy=(m.y/ppm-1.05)/7.117; float sx=m.x/SW+.5;
    vec4 hh=hut(vec2(sx,sy),1,uGlow*1.05);
    r=r*(1.-hh.a)+hh.rgb;
    float cs=vb/sqrt(1.+vb*vb+q.x*q.x);
    float F=.04+.96*pow(1.-cs,3.1);
    c=mix(uDeep,r,F*.96);
    // blink av sol
    if(uL.z>0.&&uDisc>0.){ float gx=q.x-uL.x/uL.z; c+=uSun*uDisc*smoothstep(.028,.09,s.y+.012)*exp(-gx*gx*(30.+180.*vb))*1.1; }
    c+=uSun*.05*smoothstep(.05,.12,abs(s.x))*uKey.x;
    // lys fra vinduet ut over vannet
    c+=vec3(1.,.47,.16)*uGlow*.12*exp(-dot(fc*vec2(.23,.34),fc*vec2(.23,.34)));
    // skygge under flåten
    c*=1.-.55*exp(-pow(length((w-vec2(uSX*17.,17.6))*vec2(.36,.52)),4.));
    // skodde som ligger på vannet
    float w2=fb(vec2(q.x*.5-uT*.0052,vb*1.6+uT*.002));
    c=mix(c,uFog,sat((exp(-vb*13.)*(.25+uFogH*.9)*(.35+w2)+uWisp*.35*smoothstep(.55,.85,w2)*exp(-vb*7.))*uLift));
  }
  // damp fra pipa
  vec2 pp=vec2(hr.x/ppm,hr.y/ppm)-vec2(.01,2.70);
  if(pp.y>-.1&&pp.y<5.5&&abs(pp.x-pp.y*.45)<3.){
    float y=max(pp.y,0.); float cx=y*.34+.13*y*sin(y*.9-uT*.35)+.22*y*(n1(vec2(y*.05-uT*.012,.3))-.5);
    float wd=.09+y*.27; float dd=(pp.x-cx)/wd;
    float nn=fb(vec2((pp.x-cx)*.10/(1.+y*.25)+.2,y*.085-uT*.030));
    float a=exp(-dd*dd*1.3)*smoothstep(.0,.10,pp.y)*exp(-y*.55)*smoothstep(.22,.70,nn+.16*exp(-y*1.5));
    vec3 sc=uAmb*.62+uSun*(.22+.3*uKey.y)+vec3(1.,.5,.2)*uGlow*.05*exp(-y);
    c=mix(c,sc,sat(a*.92));
  }
  vec2 sp=vec2(hr.x/SW+.5,(hr.y/ppm+EYE+1.05)/7.117);
  vec4 H=hut(sp,0,uGlow);
  c=c*(1.-H.a)+H.rgb;
  // glød rundt vindu og lykt
  vec2 g1=(hr/ppm-vec2(-1.55,-.25)); c+=vec3(1.,.46,.15)*uGlow*.085*exp(-dot(g1,g1)*.42);
  vec2 g2=(hr/ppm-vec2(1.02,.12)); c+=vec3(1.,.5,.18)*uGlow*.12*exp(-dot(g2,g2)*3.);
  // mørkere nederst, så tekst på vannet alltid kan leses
  float bt=px.y/uR.y; c=mix(c,uDeep*.55,uDim*smoothstep(.70,1.,bt));
  c=c/(1.+max(c-.78,0.)*.7);
  c=mix(c*12.92,1.055*pow(max(c,vec3(.0031308)),vec3(1./2.4))-.055,step(.0031308,c));
  c+=(hash(gl_FragCoord.xy+fract(uT))-.5)/255.*1.6;
  o=vec4(c,1.);
}`;

// Døgnet. Fargene er de samme som siden bruker til papir, tekst og knapper.
const K = [
 // t, topp, horisont, skodde, sol, solstyrke, omgivelse, styrke, tetthet, hoyde, slor, glod, stjerner, nordlys, vann, papir, aksent
 [4.8 ,'#16294a','#5f7e9f','#6a88a5','#ffd2a6',0  ,'#6f93c4',.24,.13,.55,.75,.75,.35,.12,'#0a1a2a','#c3d2df','#1d4468'],
 [6.2 ,'#40648f','#b9c6d2','#93acc2','#ffcfa8',.25,'#8fb0d4',.50,.19,.85,1.0,.45,0,0,'#10293a','#d5e1e9','#1b4a70'],
 [7.5 ,'#5f8db8','#dde2e2','#b9ccd9','#ffe0bd',1.3,'#a3c0dd',.62,.15,.62,.95,.22,0,0,'#143544','#dfe9ee','#17507a'],
 [10  ,'#5c9fd2','#d5e9f1','#cfe2ec','#fff0dc',2.5,'#aed0ec',.72,.035,.16,.42,.10,0,0,'#0f4350','#e9f2f4','#0f5570'],
 [14  ,'#4a96d0','#d8edf3','#d6e8ee','#fff4e4',2.8,'#b4d5ee',.76,.022,.08,.22,.10,0,0,'#0c4a55','#edf5f3','#0b5a68'],
 [17.2,'#6d9fc4','#f6e3c0','#ecdcc4','#ffd9a0',2.6,'#b3bfd2',.66,.040,.12,.34,.25,0,0,'#173f4b','#e8ece0','#2b4a70'],
 [19  ,'#6883ae','#ffcb86','#f3bd8d','#ffae5c',2.5,'#a59ab4',.50,.060,.18,.50,.62,0,0,'#1d2f42','#fbdcb8','#30346b'],
 [20.2,'#4d5288','#f79a64','#c98a83','#ff7a3c',.9,'#7f7ba8',.36,.065,.22,.55,.90,.0,0,'#161f36','#efb79c','#43264f'],
 [21.2,'#232f5e','#96708c','#5f5c82','#ff7a3c',0  ,'#5a65a0',.24,.065,.26,.55,1.0,.35,0,'#0c142a','#3b3a62','#ffbf85'],
 [22.4,'#0c1836','#2c4a6e','#27405f','#a9c4ff',.10,'#4766a6',.150,.055,.24,.55,1.05,.9,.6,'#050c1b','#14233f','#ffc48a'],
 [24.2,'#060d1f','#1a3350','#1a3049','#a9c4ff',.12,'#3f5e9c',.115,.05,.22,.5,1.05,1,1,'#030814','#0c1730','#ffc48a']
];
const h2 = h => [1,3,5].map(i => parseInt(h.substr(i,2),16)/255);
const L1 = c => c<=.04045?c/12.92:((c+.055)/1.055)**2.4;
const lum = c => .2126*L1(c[0])+.7152*L1(c[1])+.0722*L1(c[2]);
const mix = (a,b,f) => a+(b-a)*f, clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
export function day(t){
  let i=0; while(i<K.length-2 && t>K[i+1][0]) i++;
  const a=K[i],b=K[i+1],f=clamp((t-a[0])/(b[0]-a[0]),0,1);
  return a.map((v,j)=> typeof v==='string' ? h2(v).map((c,k)=>mix(c,h2(b[j])[k],f)) : mix(v,b[j],f));
}
export const css = c => `rgb(${c.map(v=>Math.round(v*255)).join(' ')})`;
export function theme(t){
  const d=day(t), paper=d[15], dark=lum(paper)<.18, top=d[1];
  return { paper:css(paper), dark, ink:dark?'#eef2f8':(t>18?'#221d3d':t<8.6?'#10253a':'#0d2f38'), accent:css(d[16]), onAccent:lum(d[16])<.2?'#fff':'#1b1420',
    fog:css(d[3]), hor:css(d[2]), top:css(top), deep:css(d[14]), navInk:lum(top)<.16?'#fff':'#0b1f30' };
}

export async function createScene(canvas, opt){
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:false});
  if(!gl) throw new Error('webgl2');
  const load=s=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=s;});
  const sh=(ty,s)=>{const x=gl.createShader(ty);gl.shaderSource(x,s);gl.compileShader(x);return x;};
  const P=gl.createProgram(); const v=sh(gl.VERTEX_SHADER,VS), f=sh(gl.FRAGMENT_SHADER,FS);
  gl.attachShader(P,v);gl.attachShader(P,f);gl.linkProgram(P);
  const [fj,bs,ky,gl0]=await Promise.all(['fjell','badstue','sol','glod'].map(n=>load(`img/${n}.webp`)).concat(document.fonts.load('100px "Krona One"','SKODDA')).slice(0,4));
  if(!gl.getProgramParameter(P,gl.LINK_STATUS)) throw new Error(gl.getShaderInfoLog(f)||gl.getShaderInfoLog(v)||'link');
  await document.fonts.load('100px "Krona One"','SKODDA');
  gl.useProgram(P);
  const b=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,b); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const lp=gl.getAttribLocation(P,'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp,2,gl.FLOAT,false,0,0);
  const U={}; for(let i=0,n=gl.getProgramParameter(P,gl.ACTIVE_UNIFORMS);i<n;i++){const u=gl.getActiveUniform(P,i);U[u.name.replace('[0]','')]=gl.getUniformLocation(P,u.name);}
  let unit=0;
  const tex=(name,src,{mip=false,repeat=false,pm=false}={})=>{
    const t=gl.createTexture(); gl.activeTexture(gl.TEXTURE0+unit); gl.bindTexture(gl.TEXTURE_2D,t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,pm); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
    if(src.data) gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,src.w,src.w,0,gl.RGBA,gl.UNSIGNED_BYTE,src.data); else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
    const w=repeat?gl.REPEAT:gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
    if(mip) gl.generateMipmap(gl.TEXTURE_2D);
    gl.uniform1i(U[name],unit++); return t;
  };
  tex('tF',fj); tex('tA',bs,{pm:true}); tex('tK',ky); tex('tE',gl0);
  tex('tN',noiseTex(256),{mip:true,repeat:true}); tex('tW',wordTex(opt.word),{mip:true}); tex('tV',villageTex(),{pm:true});

  const rip=[]; let W=0,H=0,dpr=1;
  const cam={f:1,h:.56,cx:.5,s:1,sx:0}, S={hour:19,time:0,lift:1,word:1,dim:.8,ripples:rip};
  function resize(w,h,d){ W=w;H=h;dpr=d; canvas.width=Math.round(w*d);canvas.height=Math.round(h*d); gl.viewport(0,0,canvas.width,canvas.height); }
  function toWater(x,y,c){ const u=(x-c.cx*W)/c.f, vb=(y-c.h*H)/c.f; if(vb<.012) return null; const dm=2.1/vb*(17*c.ppm); return [u*dm,dm]; }
  function drop(x,y,a=1){ const w=toWater(x,y,cam); if(!w||w[1]>60) return; rip.push({x:w[0],z:w[1],t:S.time,a}); if(rip.length>12) rip.shift(); }
  function draw(){
    const t=S.hour,d=day(t),L=a=>a.map(L1),mul=(a,k)=>a.map(v=>v*k);
    // solas bane: opp bak oss, over venstre skulder, ned i fjordgapet
    const moon=t>21.4||t<4.9, th=(moon?52:(t-6)*12.65)*Math.PI/180, el=moon?.62:Math.max(-.2,Math.sin(Math.PI*(t-6)/14.5)*.80);
    const l=[-Math.sin(th)*Math.cos(el),Math.sin(el),-Math.cos(th)*Math.cos(el)];
    const deg=clamp(th*180/Math.PI,0,165), hz=[0,0,0,0]; if(deg<45){hz[1]=deg/45;hz[0]=1-hz[1];}else if(deg<90){hz[2]=(deg-45)/45;hz[1]=1-hz[2];}else{hz[3]=(deg-90)/75;hz[2]=1-hz[3];}
    const k1=sm(105,45,deg), k3=sm(45,95,deg)*sm(172,125,deg), k2=sm(100,160,deg);
    const u=(n,...a)=>{ if(U[n]) gl[`uniform${a.length}f`](U[n],...a); };
    u('uR',canvas.width,canvas.height); u('uCam',cam.f*dpr,cam.h*canvas.height,cam.cx*canvas.width,cam.ppm);
    u('uWord',...cam.word); u('uSX',cam.sx); u('uT',S.time);
    u('uBob',Math.sin(S.time*.9)*.022+Math.sin(S.time*.53+1)*.016); u('uTilt',Math.sin(S.time*.62+.6)*.0032);
    u('uTop',...L(d[1]));u('uHor',...L(d[2]));u('uFog',...L(d[3])); u('uSun',...mul(L(d[4]),d[5])); u('uAmb',...mul(L(d[6]),d[7]*1.9)); u('uDeep',...L(d[14]));
    u('uFogD',d[8]);u('uFogH',d[9]);u('uWisp',d[10]);u('uGlow',d[11]);u('uStars',d[12]);u('uAur',d[13]);
    u('uL',...l);u('uHz',...hz);u('uKey',k1,k2,k3);u('uDisc',moon?0:sm(-.06,.04,el)); u('uLift',S.lift);u('uWordA',S.word);u('uDim',S.dim);
    const r=new Float32Array(48); rip.forEach((q,i)=>{const age=S.time-q.t; if(age>=0&&age<7) r.set([q.x,q.z,age,q.a],i*4);}); gl.uniform4fv(U.uRip,r);
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
  return {gl,S,cam,resize,draw,drop,rip};
}

function noiseTex(n){
  // verdistøy i flere oktaver, periodisk. r = høyde, g/b = helning
  let s=7; const rnd=()=>(s=(s*16807)%2147483647)/2147483647, h=new Float32Array(n*n);
  for(let o=0,g=8,a=1;o<5;o++,g*=2,a*=.52){
    const G=Float32Array.from({length:g*g},rnd);
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n*g,v=y/n*g,i=u|0,j=v|0;let fx=u-i,fy=v-j;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);const I=(i+1)%g,J=(j+1)%g;
      h[y*n+x]+=a*((G[j*g+i]*(1-fx)+G[j*g+I]*fx)*(1-fy)+(G[J*g+i]*(1-fx)+G[J*g+I]*fx)*fy);}
  }
  let lo=9,hi=-9;for(const v of h){lo=Math.min(lo,v);hi=Math.max(hi,v);}
  const d=new Uint8Array(n*n*4);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,k=6/(hi-lo),dx=(h[y*n+(x+1)%n]-h[y*n+(x+n-1)%n])*k,dy=(h[((y+1)%n)*n+x]-h[((y+n-1)%n)*n+x])*k;
    d[i*4]=(h[i]-lo)/(hi-lo)*255;d[i*4+1]=clamp(127.5+dx*127,0,255);d[i*4+2]=clamp(127.5+dy*127,0,255);d[i*4+3]=255;}
  return {data:d,w:n};
}
function wordTex(word){
  const c=document.createElement('canvas');c.width=2048;c.height=400;const x=c.getContext('2d');
  x.fillStyle='#000';x.fillRect(0,0,2048,400);x.fillStyle='#fff';x.font='400px "Krona One"';const m=x.measureText(word);
  const w=m.actualBoundingBoxRight+m.actualBoundingBoxLeft,h=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;
  x.setTransform(2040/w,0,0,392/h,4+m.actualBoundingBoxLeft*2040/w,4+m.actualBoundingBoxAscent*392/h);x.fillText(word,0,0);
  wordTex.ratio=h/w;return c;
}
export const wordRatio=()=>wordTex.ratio||.17;
function villageTex(){
  // en liten rekke naust og hus langs strandkanten. venstre halvdel farge, høyre halvdel lys i vinduene
  const c=document.createElement('canvas');c.width=2048;c.height=104;const x=c.getContext('2d');let s=21;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  const by=98; 
  const tree=(X,h)=>{x.fillStyle=r()<.5?'#2c4028':'#38502f';x.beginPath();x.moveTo(X,by-h);for(let k=1;k<=4;k++){x.lineTo(X+h*.07*k,by-h+h*.24*k);x.lineTo(X+h*.045*k,by-h+h*.23*k);}x.lineTo(X-h*.18,by);for(let k=4;k>0;k--){x.lineTo(X-h*.045*k,by-h+h*.23*k);x.lineTo(X-h*.07*k,by-h+h*.24*k);}x.fill();};
  const house=(X,w,h,col,roof,up=0)=>{const B=by-up,wh=h*.58,g=w*.42;
    x.fillStyle=col;x.fillRect(X,B-wh,w,wh);x.beginPath();x.moveTo(X,B-wh);x.lineTo(X+g/2,B-h);x.lineTo(X+g,B-wh);x.fill();
    x.fillStyle='rgba(0,0,0,.22)';x.fillRect(X+g,B-wh,w-g,wh);
    x.fillStyle=roof;x.beginPath();x.moveTo(X+g/2-1,B-h-2);x.lineTo(X+w-g/2+2,B-h-2);x.lineTo(X+w+3,B-wh+1);x.lineTo(X+g,B-wh+1);x.fill();
    const win=(a,b,ww,hh)=>{x.fillStyle='#e8ecec';x.fillRect(a-1,b-1,ww+2,hh+2);x.fillStyle='#33424c';x.fillRect(a,b,ww,hh);if(r()<.68){x.fillStyle=`rgba(255,0,0,${.45+.55*r()})`;x.fillRect(a+1023,b-1,ww+2,hh+2);}};
    if(h>34){win(X+g*.38,B-wh*.72,g*.24,wh*.3);for(let q=X+g+7;q<X+w-9;q+=14)win(q,B-wh*.66,6,wh*.32);}
    else{x.fillStyle='rgba(20,14,12,.6)';x.fillRect(X+g*.25,B-wh*.75,g*.5,wh*.75);}
  };
  for(let i=0;i<70;i++)tree(10+r()*980,24+r()*38);
  const W=['#e9e6dc','#e4e8e6','#b04a34','#d9b45e','#e9e6dc','#8e3527','#cfd6d2'];
  for(let X=40;X<960;X+=54+r()*46){if(r()<.75)house(X,40+r()*22,36+r()*20,W[r()*7|0],r()<.5?'#3a3d42':'#5a3a32',10+r()*18);}
  x.fillStyle='#6d6a63';x.fillRect(0,by-7,1000,13);x.fillStyle='#8b877d';x.fillRect(0,by-8,1000,3);
  for(let X=150;X<620;X+=34+r()*9)house(X,28,28+r()*5,['#8e3527','#9b3f2c','#d8d3c6','#7a5a3c'][r()*4|0],'#4a4643',2);
  x.fillStyle='#4a3a2c';for(let X=640;X<790;X+=16)x.fillRect(X,by-6,3,12);x.fillRect(636,by-9,160,4);
  for(const X of[655,700,742]){x.fillStyle='#e8ebea';x.beginPath();x.moveTo(X,by-4);x.lineTo(X+30,by-4);x.lineTo(X+26,by+4);x.lineTo(X+4,by+4);x.fill();x.fillRect(X+8,by-12,10,8);x.fillStyle='#8a8f92';x.fillRect(X+14,by-34,1.6,30);}
  x.fillStyle='rgba(255,0,0,.9)';for(let X=60;X<990;X+=118){x.fillRect(X+1024,by-24,4,4);}
  return c;
}
