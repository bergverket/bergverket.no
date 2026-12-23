// Tegning: jakke, bokstaver, regn i lufta og vann på ruta. Ren WebGL2.
const HODE = `#version 300 es
precision highp float; precision highp int;
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float sq(float x){return x*x;}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
`;
const LYS = `
uniform vec3 uVerden,uVerden2; uniform float uBlits;
const vec3 K=normalize(vec3(-.55,.62,.56)), R1=normalize(vec3(.93,.12,.35)), B1=normalize(vec3(.35,.5,-.79));
float boks(vec3 d,vec3 c,float w,float r){return smoothstep(cos(w+r),cos(max(w-r*.7,.001)),dot(d,c));}
vec3 env(vec3 d,float r){
  vec3 e=mix(uVerden2*.35,uVerden*1.05,smoothstep(-.9,.7,d.y));
  e+=vec3(1.,.985,.95)*boks(d,K,.42,.08+r)*2.9/(1.+r*2.5);
  float st=smoothstep(.3+r,.0,abs(d.y-.1+d.x*.12)-.55)*boks(d,R1,.2,.05+r*.8);
  e+=vec3(1.,.97,.94)*st*1.7/(1.+r*2.);
  e+=vec3(1.)*boks(d,B1,.38,.1+r)*1.5;
  return e*(1.+uBlits*1.2);
}`;
const V_PLAGG = HODE + `
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec4 aR; layout(location=3) in vec4 aI; layout(location=4) in vec4 aU;
uniform mat4 uVP; uniform mat4 uM; out vec3 vP,vN; out vec4 vR,vI,vU;
void main(){vec4 p=uM*vec4(aP,1.);vP=p.xyz;vN=mat3(uM)*aN;vR=aR;vI=aI;vU=aU;gl_Position=uVP*p;}`;
const F_PLAGG = HODE + LYS + `
in vec3 vP,vN; in vec4 vR,vI,vU; out vec4 ut;
uniform vec3 uOye,uStoff,uFor,uTon,uMorkt; uniform float uVaat,uTid,uHem,uSl,uType; 
vec3 gN;
// høydefelt -> normal, med skjermderiverte (Mikkelsen)
vec3 bump(vec3 N,float h){vec3 sx=dFdx(vP),sy=dFdy(vP);vec3 a=cross(sy,N),b=cross(N,sx);float d=dot(sx,a);vec3 g=sign(d)*(dFdx(h)*a+dFdy(h)*b);vec3 q=abs(d)*N-g; float l=length(q); return l>1e-14?q/l:N;}
vec4 perler(vec2 uv,float str,float tett,float fart){ // xy: helning, z: maske, w: glans
  vec2 id=floor(uv/str),f=fract(uv/str)-.5; vec2 r=h22(id+17.); float liv=fract(uTid*fart*(.6+.8*r.y)+r.x*7.);
  float R=(.15+.23*r.y)*smoothstep(0.,.25,liv)*(1.-smoothstep(.93,1.,liv)); vec2 c=(r-.5)*(.9-2.*R); vec2 d=(f-c)*vec2(1.,.92); float l=length(d);
  float on=step(h11(dot(id,vec2(1.7,9.2))),tett); float m=on*smoothstep(R,R*.82,l);
  return vec4(d/max(R,.001)*m,m,R*str);
}
vec4 renn(vec2 uv,float br,float tett){ // renner som siger nedover
  float id=floor(uv.x/br); float r=h11(id+3.1),r2=h11(id+9.7); float x=fract(uv.x/br)-.5-(r-.5)*.5-.09*sin(uv.y*38.+r*40.)-.05*sin(uv.y*91.+r2*20.);
  float L=.55, ym=fract(uv.y/L+uTid*(.16+.2*r2)*.5+r*5.)*L, Rr=br*(.10+.05*r); // ym: 0 foran, stiger bakover
  float bred=ym<Rr?sqrt(max(0.,Rr*Rr-sq(Rr-ym))):Rr*mix(1.,.34,smoothstep(Rr,Rr*5.,ym)); float dx=x*br;
  float m=step(r2,tett)*smoothstep(bred,bred*.7,abs(dx))*step(.0004,bred)*smoothstep(.45,.12,ym); 
  return vec4(clamp(dx/max(bred,.0006),-1.,1.)*m,(ym<Rr?-(Rr-ym)/Rr:.0)*m,m,Rr);
}
float som(float d,float w){return exp(-sq(d/w));}
float sting(float d,float l,float p){float st=smoothstep(.34,.26,abs(fract(l/p)-.5));return smoothstep(.0011,.0005,abs(d))*st;}
void main(){
  vec3 N=normalize(vN),V=normalize(uOye-vP); bool bak=dot(N,V)<0.&&vI.x<.5&&uType<1.; 
  vec3 r=vR.xyz; float s=vR.w,del=vI.x,ao=clamp(vI.y,0.,1.),arm=vI.z,kant=vI.w; float ax=abs(r.x); float px=length(fwidth(r))+1e-6;
  if(bak)N=-N;
  vec3 c=uStoff; float ru=.42,coat=1.,h=0.,mork=0.; float metall=0.; vec3 F0=vec3(.045);
  float fin=smoothstep(.004,.0012,px); // tråd og korn bare når de får plass
  if(uType<1.&&!bak){
    if(del<.5){
      // sømmer
      float dA=s-.045; float erm=step(.165,ax)*step(1.12,r.y);
      float dY=r.y-1.335; float iA=step(s,.045);
      float dN=r.y-1.478; float dS=r.z+.012; float kropp=step(.17,ax)*step(r.y,1.17)*(1.-abs(arm));
      float dH=ax-.052; float hette=step(1.5,r.y);
      float dK=kant-.022; float dU=arm!=0.?s-uSl+.055:9.;
      float g=0.,st=0.; vec2 q;
      g+=som(dA,.0016)*erm; st+=(sting(dA-.006,r.z+r.y,.006)+sting(dA+.006,r.z-r.y,.006))*erm;
      g+=som(dY,.0016)*iA*step(arm,.1)*step(-.1,arm); st+=sting(dY-.006,r.x,.006)*iA;
      g+=som(dN,.002); st+=sting(dN+.006,atan(r.x,r.z)*.12,.006);
      g+=som(dS,.0016)*kropp;
      g+=som(dH,.0016)*hette; st+=(sting(dH-.006,r.z+r.y,.006)+sting(dH+.006,r.z+r.y,.006))*hette;
      float lk=arm!=0.?atan(r.z,ax-.6)*.07:(r.y>1.48?atan(r.x,r.y-1.67)*.12:atan(r.x,r.z)*.25);
      st+=sting(dK,lk,.006)+sting(dK-.005,lk,.006); g+=som(dU,.0016);
      h-=g*.0012; mork+=g*.55; h-=st*.0004; mork+=st*fin*.38;
      // nål-rynker langs sømmene
      float ry=(som(dA,.02)*erm*sin((r.y-r.z)*420.)+som(dN,.018)*sin(atan(r.x,r.z)*46.)+som(dU,.02)*sin(lk*560.))*.0005; h+=ry;
      // merkelapp på brystet
      vec2 m=(r.xy-vec2(.118,1.275))/vec2(.026,.013); if(uSl>0.&&arm==0.&&r.z>0.&&max(abs(m.x),abs(m.y))<1.){ c=uTon; float k=0.; for(int i=0;i<3;i++){vec2 z=m*vec2(2.,1.)-vec2(float(i)*.8-.8,0.); z.x-=z.y*.35; k=max(k,smoothstep(.06,.0,abs(z.x)-.13)*smoothstep(.06,.0,abs(z.y+float(i-1)*.12)-.5));} c=mix(c,uStoff,k); h+=.0006*smoothstep(1.,.85,max(abs(m.x),abs(m.y)));}
    } else if(del<4.5){
      vec2 p=vU.xy,W=vU.zw; float e=min(min(p.x,W.x-p.x),min(p.y,W.y-p.y)); float dk=e-.0095; float langs=min(p.x,W.x-p.x)<min(p.y,W.y-p.y)?p.y:p.x;
      float st=sting(dk,langs,.006); h-=st*.0004; mork+=st*fin*.38+som(e,.0025)*.35;
      if(del<2.5&&del>1.5){ // glidelås
        float x=p.x-W.x*.5,a=abs(x); float tape=smoothstep(.0135,.0128,a); c=mix(c,uMorkt,tape); mork+=som(a-.0135,.0015)*.4*(1.-tape);
        float pit=.0062; float y=p.y+(x>0.?pit*.5:0.); float t=abs(fract(y/pit)-.5); float tann=smoothstep(.3,.2,t)*smoothstep(.0052,.0046,a)*step(-.0012,a); 
        c=mix(c,uTon,tann); h+=tann*.0014; metall=tann; mork-=tape*mork*.8;
        float yy=W.y-.028-p.y; vec2 d=vec2(a,yy); float drag=smoothstep(.0008,0.,max(a-.0075,abs(yy)-.012)); float ring=smoothstep(.0008,0.,max(a-.0042,abs(yy-.034)-.024))*(1.-smoothstep(.0008,0.,max(a-.0018,abs(yy-.044)-.008))); float mm=max(drag,ring); c=mix(c,uTon,mm); h+=mm*.003; metall=max(metall,mm);
      }
      float kn=0.; if(del>3.5){float yk=mod(p.y+.03,.128)-.064; vec2 d=vec2(p.x-W.x*.5,yk); kn=length(d);} else if(del>2.5) kn=length(p-vec2(W.x*.5,.017)); else kn=9.;
      if(kn<.02){ float R=.0088; float m=smoothstep(R,R-.0008,kn); c=mix(c,uTon,m); h+=m*(sqrt(max(0.,1.-sq(kn/R)))*.004)+smoothstep(.0045,.004,kn)*m*-.0012; metall=max(metall,m*.8); mork+=som(kn-R-.001,.0016)*.5; }
    } else if(del<5.5){ c=mix(uFor,uStoff,step(vI.w,.4)); ru=.5; }
    else { c=vU.y>.7?uMorkt:uTon; float t=vU.y; h+=t>.7?0.:.0006*sin(t*150.+atan(N.x,N.z)*2.); ru=t>.7?.25:.6; coat=t>.7?1.:.2; }
  } else if(bak){ c=uFor; ru=.6; coat=.35; float sm=som(ax-.052,.006)*step(1.5,r.y)+som(r.y-1.478,.006); c=mix(c,uFor*.8+.12,sm*.5); }
  if(uType>=1.){ // tilbehør
    float u=vU.x,v=vU.y; if(uType<1.5){ float p=abs(fract(u*6.+.5)-.5)/6.*.8; float topp=step(v,.52); float g=som(p,.0025)*topp+som(v-.53,.006); h-=g*.0012; mork+=g*.5; for(int i=0;i<6;i++){float vv=.58+float(i)*.068; float st=smoothstep(.0035,.0015,abs(v-vv))*smoothstep(.36,.26,abs(fract(u*170.)-.5)); mork+=st*.3;h-=st*.0004;} if(dot(vN,V)<0.){c=uFor;} }
    else { vec2 m=(r.xy-vec2(0.,.02))/vec2(.062,.031); if(r.z>0.&&max(abs(m.x),abs(m.y))<1.){ c=uTon; float k=0.; for(int i=0;i<3;i++){vec2 z=m*vec2(2.,1.)-vec2(float(i)*.8-.8,0.); z.x-=z.y*.35; k=max(k,smoothstep(.06,.0,abs(z.x)-.13)*smoothstep(.06,.0,abs(z.y+float(i-1)*.12)-.5));} c=mix(c,uStoff,k);} float g=som(abs(r.x)-.105,.002)*step(0.,r.z); h-=g*.0012; mork+=g*.5; float st=sting(abs(r.x)-.111,r.y,.006); mork+=st*.4*fin; }
  }
  // gummiert overflate: nesten umerkelig korn
  vec2 sk=arm!=0.?vec2(atan(r.z,(ax-.185)*.788+(r.y-1.385)*.616)*.095,-s):(uType>0.&&uType<1.5?vec2(vU.x*.9,-vU.y*.42):vec2(atan(r.x,r.z+.02)*.24+step(.5,del)*.0,r.y));
  h+=(h22(floor(sk*900.)).x-.5)*.00006*fin;
  float vaat=bak||del>4.5&&del<6.5?0.:uVaat; vec3 Ng=N; if(del<4.5||del>5.5)N=bump(N,h);
  // vann på stoffet
  float dr=0.; vec2 gr=vec2(0.); if(vaat>.001&&metall<.5){
    vec4 a=perler(sk,.021,vaat*.62,.045),b=perler(sk+3.3,.0105,vaat*.75,.08),d=renn(sk,.034,vaat*.62);
    if(b.z>dr){dr=b.z;gr=b.xy;} if(a.z>dr){dr=a.z;gr=a.xy;} if(d.z>.05){dr=max(dr,d.z);gr=mix(gr,d.xy,d.z);} dr*=smoothstep(.0045,.0015,px);
  }
  vec3 sx=dFdx(vP),sy=dFdy(vP); vec2 ux=dFdx(sk),uy=dFdy(sk); vec3 T=sx*uy.y-sy*ux.y,B=sy*ux.x-sx*uy.x; float im=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-20)); T*=im;B*=im; if(dot(cross(T,B),N)*dot(cross(sx,sy),N)<0.){}
  float lg=length(gr); if(lg>.96)gr*=.96/lg; float dt=sign(ux.x*uy.y-ux.y*uy.x); vec3 Nd=normalize(N+(T*gr.x+B*gr.y)*dt*1.15*dr);
  float NV=max(dot(N,V),.001);
  vec3 alb=lin(c)*(1.-clamp(mork,0.,.85)); alb*=mix(1.,.86,vaat*.6);
  float inni=1.; if(bak){ inni=(.10+.55*smoothstep(-.12,.17,r.z)*smoothstep(1.0,1.62,r.y)); inni+=.3*smoothstep(uHem+.3,uHem,r.y); }
  // diffus
  float nk=dot(N,K); float dif=smoothstep(-.22,1.05,nk)*1.12; float aoS=pow(ao,1.25);
  vec3 L=vec3(1.,.985,.95)*dif*1.05*mix(aoS,1.,.18)+uVerden*(.24+.12*N.y)*ao*1.1+uVerden2*.30*max(0.,-N.y+.35)*ao+vec3(.95,.97,1.)*.16*max(0.,dot(N,R1))*ao;
  L*=1.+uBlits*1.1; vec3 col=alb*L;
  // tynn gummi slipper litt lys gjennom
  col+=alb*uVerden*.10*pow(1.-NV,2.)*ao;
  float fr=pow(1.-NV,5.); vec3 Rf=reflect(-V,N); float so=clamp(ao*1.25-.1,0.,1.);
  vec3 sp=env(Rf,ru)*(F0.x+.22*fr)*1.25*so;
  float cr=mix(.17,.07,vaat); sp+=env(Rf,cr)*(.022+.34*fr)*coat*mix(.55,1.35,vaat)*so;
  if(metall>0.){ vec3 mc=lin(c); col=mix(col,mc*.35*L,metall); sp=mix(sp,env(Rf,.22)*mix(mc,vec3(1.),.25)*.62*so,metall); }
  col+=sp;
  if(dr>.01){ // dråpen er en linse: mørk oppe mot lyset, lys nede
    vec3 Rd=reflect(-V,Nd); float fd=.03+.6*pow(1.-max(dot(Nd,V),0.),4.); float opp=dot(gr,normalize(vec2(-.6,.8)));
    vec3 dc=alb*L*(1.02-.42*opp)+alb*.28*smoothstep(.1,.95,-opp); dc+=env(Rd,.02)*fd*1.15*so; dc+=vec3(1.)*smoothstep(.24,.08,length(gr-vec2(-.36,.46)))*.8*so;
    col=mix(col,dc,dr);
  }
  col*=bak?inni*mix(.65,1.,ao):1.;
  col=col/(1.+max(0.,max(col.r,max(col.g,col.b))-.86)*.5);
  ut=vec4(pow(max(col,0.),vec3(1./2.2)),1.);
}`;
const V_BOK = HODE + `
layout(location=0) in vec2 aQ; layout(location=1) in vec4 aB; layout(location=2) in vec4 aT; // boks (x,y,w,h) i px, teksturboks
uniform vec2 uRes; uniform float uVind,uTid,uF; out vec2 vT; out float vL;
void main(){float i=float(gl_InstanceID);vec2 q=aQ;float f=uVind; float v=f*(.20+.07*sin(uTid*6.2832*.5-i*.55)+.05*sin(uTid*6.2832*1.1666-i*1.1));
 vec2 p=aB.xy+q*aB.zw; float y=1.-q.y; p.x+=aB.w*(y*v+y*y*f*.05*sin(uTid*6.2832*1.5-i*.9)); p.y+=aB.w*f*.035*sin(uTid*6.2832*.8333-i*.7+q.x*.8)*(.4+y); p.x+=f*aB.w*.03*sin(uTid*6.2832*.3333-i*.4);
 vT=aT.xy+q*aT.zw; vL=y; gl_Position=vec4(p.x/uRes.x*2.-1.,1.-p.y/uRes.y*2.,.999,1.);}`;
const F_BOK = HODE + `in vec2 vT; in float vL; uniform sampler2D uTx; uniform vec3 uFarge; out vec4 ut; void main(){float a=texture(uTx,vT).a; ut=vec4(uFarge*a,a);}`;
const V_BG = `#version 300 es
layout(location=0) in vec2 aQ; out vec2 vQ; void main(){vQ=aQ;gl_Position=vec4(aQ*2.-1.,1.,1.);}`;
const F_BG = HODE + `in vec2 vQ; uniform vec3 uA,uB; uniform float uBlits,uAsp; out vec4 ut; void main(){vec2 q=(vQ-vec2(.36,.72))*vec2(uAsp,1.); float l=length(q); vec3 c=mix(uA,uB,smoothstep(.1,1.35,l)); c=mix(c,vec3(1.),uBlits*.34*(1.-.4*l)); c+=(h22(gl_FragCoord.xy).x-.5)/200.; ut=vec4(c,1.);}`;
const V_REGN = HODE + `
layout(location=0) in vec2 aQ; uniform mat4 uVP; uniform vec3 uOye; uniform float uTid,uVind,uRegn; uniform vec2 uZ; out float vA; out vec2 vQ;
void main(){float i=float(gl_InstanceID)+uZ.x*77.;vec2 r=h22(vec2(i,3.3)),r2=h22(vec2(i,8.1)); float z=mix(uZ.x,uZ.y,r2.x); float H=3.4,n=floor(2.+r2.y*3.); // hele antall fall på 6 s
 float fart=n*(1.+0.)*2.; float f=fract(r.y+uTid*fart/6.*1.5); float sk=.05+uVind*.62; float y=2.7-f*H; float x=(r.x-.5)*5.6+(f-.5)*H*sk; 
 vec3 p=vec3(x,y,z),d=normalize(vec3(sk,-1.,0.)); vec3 v=normalize(p-uOye),s=normalize(cross(d,v)); float L=.05+.11*r2.y*(.5+uVind),w=.0011+.0007*r.x; p+=d*(aQ.y-.5)*L*2.+s*(aQ.x-.5)*w*2.4; 
 vQ=aQ; vA=step(r2.x*.9+.0*r.y,1.)*step(h11(i*1.7),uRegn)*(.35+.4*r2.y); gl_Position=uVP*vec4(p,1.);}`;
const F_REGN = HODE + `in float vA; in vec2 vQ; uniform vec3 uLys; uniform float uBlits; out vec4 ut; void main(){float a=vA*smoothstep(0.,.35,vQ.x)*smoothstep(1.,.65,vQ.x)*smoothstep(0.,.6,vQ.y)*smoothstep(1.,.92,vQ.y)*(.62+uBlits*.5); ut=vec4(uLys*a,a);}`;
const V_SPRUT = HODE + `
layout(location=0) in vec2 aQ; layout(location=1) in vec3 aP; layout(location=2) in vec2 aH; uniform mat4 uVP,uM; uniform vec3 uOye; out vec2 vQ; out float vL,vS;
void main(){vec3 p=(uM*vec4(aP,1.)).xyz;vec3 v=normalize(uOye-p);vec3 s=normalize(cross(vec3(0.,1.,0.),v)); float r=.030*(.6+.8*aH.y); p+=s*(aQ.x-.5)*r*2.+vec3(0.,1.,0.)*(aQ.y*r*1.5-.003)+v*.012; vQ=aQ;vL=aH.x;vS=aH.y;gl_Position=uVP*vec4(p,1.);}`;
const F_SPRUT = HODE + `in vec2 vQ; in float vL,vS; uniform vec3 uLys; out vec4 ut; void main(){float a=0.; for(int i=0;i<7;i++){float k=float(i),r=h11(k*3.7+vS*91.),r2=h11(k*7.1+vS*53.); float vx=(k-3.)/3.*(.6+.5*r),vy=1.+.9*r2; vec2 p=vec2(.5+vx*vL*.5,vy*vL-1.55*vL*vL*(1.1-.2*r)); float R=.030+.030*r*(1.-vL); a=max(a,smoothstep(R,R*.5,length((vQ-p)*vec2(1.,.8)))); } a*=smoothstep(1.,.65,vL); ut=vec4(uLys*a,a)*.85;}`;
// ---- vann på ruta ----
const V_DR = `#version 300 es
layout(location=0) in vec2 aQ; layout(location=1) in vec4 aD; layout(location=2) in vec2 aE; uniform vec2 uRes; out vec2 vQ; out float vA;
void main(){vec2 q=aQ*2.-1.; vQ=q; vA=aE.y; vec2 p=aD.xy+q*aD.zw; p.x-=q.y*aE.x*aD.w; gl_Position=vec4(p.x/uRes.x*2.-1.,1.-p.y/uRes.y*2.,0.,1.);}`;
const F_DR = `#version 300 es
precision highp float; in vec2 vQ; in float vA; uniform float uSlett; out vec4 ut; void main(){vec2 q=vQ; if(q.y<0.)q.y*=1.; float l=length(q); if(uSlett>.5){float a=smoothstep(1.,.7,l)*vA;ut=vec4(0.,0.,0.,a);return;} float a=smoothstep(1.,.35,l)*vA; vec2 n=q*1.25; n=n/max(1.,length(n)); ut=vec4(vec2(n.x,-n.y)*.5+.5,1.-l*l,1.)*a;}`;
const F_KOPI = `#version 300 es
precision highp float; in vec2 vQ; uniform sampler2D uTx; uniform float uK; out vec4 ut; void main(){ut=texture(uTx,vQ)*uK;}`;
const F_UT = HODE + `
in vec2 vQ; uniform sampler2D uScene,uVann,uSide; uniform vec2 uRes; uniform float uTopp,uHoyd,uKant,uDis,uDpr,uBlits,uRegn,uSc; out vec4 ut;
void main(){
  vec4 w=texture(uVann,vQ); float a=w.a; float m=smoothstep(.36,.52,a); vec2 n=a>.01?(w.rg/a*2.-1.):vec2(0.); 
  float y=(1.-vQ.y)*uRes.y; bool hero=y<uKant; vec2 asp=vec2(1.,uRes.x/uRes.y);
  float l=length(n); vec2 bry=-n*(.035+.10*l*l)*asp; 
  float opp=dot(n,normalize(vec2(-.55,.83)));
  float glimt=smoothstep(.30,.12,length(n-vec2(-.42,.50)))*.9; float kant=smoothstep(.55,1.,l);
  if(hero){
    vec2 uv=vec2(vQ.x,1.-(y-uTopp)/uHoyd); vec3 c; float dis=uDis*(1.-smoothstep(.02,.3,a));
    if(m>.001){ vec3 d=textureLod(uScene,clamp(uv+bry,.002,.998),1.+uSc).rgb; d*=1.10-.34*max(opp,0.)*kant+.30*smoothstep(.2,1.,-opp); d=mix(d,d*.62,kant*.35*smoothstep(-.4,.6,opp)); d+=glimt+.18*smoothstep(.45,.9,-opp)*kant; vec3 b=textureLod(uScene,uv,dis*1.3).rgb; b*=1.-.22*smoothstep(.12,.42,a)*(1.-m); c=mix(b,d,m);} 
    else { float ld=dis*1.3; c=textureLod(uScene,uv,ld).rgb; if(ld>.6){vec2 o=exp2(ld)*.9/uRes*uDpr; c=(c*2.+textureLod(uScene,uv+o,ld).rgb+textureLod(uScene,uv-o,ld).rgb+textureLod(uScene,uv+vec2(o.x,-o.y),ld).rgb+textureLod(uScene,uv+vec2(-o.x,o.y),ld).rgb)/6.; c=mix(c,vec3(1.),dis*.05);} c*=1.-.16*smoothstep(.10,.42,a); }
    ut=vec4(c,1.);
  } else {
    vec3 d=texture(uSide,clamp(vQ+bry*.55,.002,.998)).rgb; d*=1.03-.42*max(opp+.15,0.)*kant-.10*kant+.10*smoothstep(.2,1.,-opp)*l; d+=smoothstep(.24,.12,length(n-vec2(-.42,.50)))*.9; float sk=smoothstep(.10,.38,a)*(1.-m)*.20;
    ut=vec4(min(d,1.)*m*.94,m*.94+sk);
  }
}`;

const pers = (f, a, n, fj) => { const t = 1 / Math.tan(f / 2); return [t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (fj + n) / (n - fj), -1, 0, 0, 2 * fj * n / (n - fj), 0]; };
const mul = (a, b) => { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
const flytt = (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];
const rotY = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; };
const rotX = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; };
const rotZ = a => { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; };
export const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const linj = c => c.map(v => v ** 2.2);

export class Motor {
  constructor(canvas) {
    this.c = canvas; const gl = this.gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('uten webgl');
    const P = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); } return { p, u }; };
    this.pPlagg = P(V_PLAGG, F_PLAGG); this.pBok = P(V_BOK, F_BOK); this.pBg = P(V_BG, F_BG); this.pRegn = P(V_REGN, F_REGN); this.pSprut = P(V_SPRUT, F_SPRUT); this.pDr = P(V_DR, F_DR); this.pKopi = P(V_BG, F_KOPI); this.pUt = P(V_BG, F_UT);
    this.q = this.buf(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1])); this.vaoQ = this.vao([[0, this.q, 2]]); 
    this.dBuf = gl.createBuffer(); this.dMaks = 3000; gl.bindBuffer(gl.ARRAY_BUFFER, this.dBuf); gl.bufferData(gl.ARRAY_BUFFER, this.dMaks * 24, gl.DYNAMIC_DRAW); this.vaoD = this.vao([[0, this.q, 2], [1, this.dBuf, 4, 24, 0, 1], [2, this.dBuf, 2, 24, 16, 1]]);
    this.sBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.sBuf); gl.bufferData(gl.ARRAY_BUFFER, 200 * 20, gl.DYNAMIC_DRAW); this.vaoS = this.vao([[0, this.q, 2], [1, this.sBuf, 3, 20, 0, 1], [2, this.sBuf, 2, 20, 12, 1]]);
    this.bBuf = gl.createBuffer(); this.vaoB = this.vao([[0, this.q, 2], [1, this.bBuf, 4, 32, 0, 1], [2, this.bBuf, 4, 32, 16, 1]]);
    this.txBok = this.tex(4, 4, 1); this.txSide = this.tex(4, 4); this.nB = 0; this.masker = new WeakMap(); this.kval = 1; this.W = this.H = 0;
  }
  buf(d, t = 34962) { const gl = this.gl, b = gl.createBuffer(); gl.bindVertexArray(null); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); return b; }
  vao(l, idx) { const gl = this.gl, v = gl.createVertexArray(); gl.bindVertexArray(v); for (const [loc, b, n, st = 0, off = 0, div = 0] of l) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, st, off); if (div) gl.vertexAttribDivisor(loc, div); } if (idx) gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idx); gl.bindVertexArray(null); return v; }
  tex(w, h, mip) { const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }
  maal(w, h, mip, ms) { // teksturmål, ev. med kantutjevning og dybde
    const gl = this.gl, o = { w, h, t: this.tex(w, h, mip), f: gl.createFramebuffer() }; gl.bindFramebuffer(gl.FRAMEBUFFER, o.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, o.t, 0); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    if (ms) { const n = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)); o.m = gl.createFramebuffer(); o.rc = gl.createRenderbuffer(); o.rd = gl.createRenderbuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, o.m); gl.bindRenderbuffer(gl.RENDERBUFFER, o.rc); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.RGBA8, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, o.rc); gl.bindRenderbuffer(gl.RENDERBUFFER, o.rd); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, o.rd); }
    return o;
  }
  slett(o) { if (!o) return; const gl = this.gl; gl.deleteTexture(o.t); gl.deleteFramebuffer(o.f); if (o.m) { gl.deleteFramebuffer(o.m); gl.deleteRenderbuffer(o.rc); gl.deleteRenderbuffer(o.rd); } }
  storrelse(w, h, dpr, kval = this.kval, sh = h) { this.SH = sh; const gl = this.gl; this.W = w; this.H = h; this.dpr = dpr; this.kval = kval; this.c.width = Math.round(w * dpr); this.c.height = Math.round(h * dpr); this.slett(this.scene); this.scene = this.maal(Math.round(w * dpr * kval), Math.round(sh * dpr * kval), 1, 1); this.nyttVann(); }
  nyttVann() { const k = Math.min(1, this.dpr * .6), w = Math.round(this.W * k), h = Math.round(this.H * k); if (this.fast && this.fast.w === w && this.fast.h === h) return; this.slett(this.fast); this.slett(this.vann); this.fast = this.maal(w, h); this.vann = this.maal(w, h); }
  mesh(m) { let o = this.masker.get(m); if (o) return o; const gl = this.gl, p = gl.createBuffer(), n = gl.createBuffer(); for (const [b, d] of [[p, m.pos], [n, m.nor]]) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); } const f = this.buf(m.fast), i = this.buf(m.T3, 34963); o = { p, n, v: this.vao([[0, p, 3], [1, n, 3], [2, f, 4, 48, 0], [3, f, 4, 48, 16], [4, f, 4, 48, 32]], i) }; this.masker.set(m, o); return o; }
  last(m) { const gl = this.gl, o = this.mesh(m); gl.bindBuffer(gl.ARRAY_BUFFER, o.p); gl.bufferSubData(gl.ARRAY_BUFFER, 0, m.pos); gl.bindBuffer(gl.ARRAY_BUFFER, o.n); gl.bufferSubData(gl.ARRAY_BUFFER, 0, m.nor); }
  setU(P, o) { const gl = this.gl; gl.useProgram(P.p); for (const k in o) { const l = P.u[k]; if (l === undefined) continue; const v = o[k]; if (typeof v === 'number') gl.uniform1f(l, v); else if (v.length === 2) gl.uniform2fv(l, v); else if (v.length === 3) gl.uniform3fv(l, v); else gl.uniformMatrix4fv(l, false, v); } }
  bilder(cv, tx, mip, pm = true) { const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, tx); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, pm); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, !mip); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); if (mip) gl.generateMipmap(gl.TEXTURE_2D); }
  bokstaver(cv, data) { this.bilder(cv, this.txBok, 1); const gl = this.gl; this.nB = data.length / 8; gl.bindBuffer(gl.ARRAY_BUFFER, this.bBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.DYNAMIC_DRAW); }
  side(cv) { this.bilder(cv, this.txSide, 0); }
  plagg(m, F, S, vp, mod, oye, type = 0) { const gl = this.gl, o = this.mesh(m); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); this.setU(this.pPlagg, { uVP: vp, uM: mod, uOye: oye, uStoff: F.stoff, uFor: F.for, uTon: F.ton, uMorkt: F.mork, uVerden: linj(F.verden), uVerden2: linj(F.verden2), uVaat: S.vaat, uTid: S.tid, uHem: m.hem || 0, uSl: m.sl || 0, uType: type, uBlits: S.blits || 0 }); gl.bindVertexArray(o.v); gl.drawElements(gl.TRIANGLES, m.T3.length, gl.UNSIGNED_SHORT, 0); }

  // S: {tid, vind, regn, vaat, blits, dis, dreie, kam:{x,y,z,s}, topp, kant, sprut:Float32Array, nSprut}
  tegnScene(m, F, S) {
    const gl = this.gl, sc = this.scene, a = this.W / this.SH; gl.bindFramebuffer(gl.FRAMEBUFFER, sc.m); gl.viewport(0, 0, sc.w, sc.h); gl.depthMask(true); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
    this.setU(this.pBg, { uA: F.verden, uB: F.verden2, uBlits: S.blits, uAsp: a }); gl.bindVertexArray(this.vaoQ); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const k = S.kam, oye = [0, 1.25, k.z], fov = .42; const pr = pers(fov, a, .1, 20); pr[8] = -k.x; pr[9] = -k.y; const vp = mul(pr, flytt(-oye[0], -oye[1], -oye[2])); this.vp = vp;
    const lys = F.verden.map(v => v * .25 + .75);
    const regn = (z0, z1, n) => { this.setU(this.pRegn, { uVP: vp, uOye: oye, uTid: S.tid, uVind: S.vind, uRegn: 1, uZ: [z0, z1], uLys: lys, uBlits: S.blits }); gl.bindVertexArray(this.vaoQ); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); };
    if (this.nB) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.txBok); this.setU(this.pBok, { uRes: [this.W, this.SH], uVind: S.vind, uTid: S.tid, uFarge: F.bokstav }); gl.bindVertexArray(this.vaoB); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.nB); }
    regn(-1.6, -.4, Math.round(420 * S.regn));
    const mod = mul(flytt(0, 0, 0), mul(rotY(S.dreie), rotZ(-S.vind * .045))); if (m) this.plagg(m, F, S, vp, mod, oye);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    if (S.nSprut) { gl.bindBuffer(gl.ARRAY_BUFFER, this.sBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, S.sprut.subarray(0, S.nSprut * 5)); this.setU(this.pSprut, { uVP: vp, uM: mod, uOye: oye, uLys: lys }); gl.bindVertexArray(this.vaoS); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, S.nSprut); }
    regn(.2, 1.3, Math.round(170 * S.regn)); gl.depthMask(true);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, sc.m); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, sc.f); gl.blitFramebuffer(0, 0, sc.w, sc.h, 0, 0, sc.w, sc.h, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.bindTexture(gl.TEXTURE_2D, sc.t); gl.generateMipmap(gl.TEXTURE_2D);
  }
  draaper(d, n) { const gl = this.gl; if (!n) return; gl.bindBuffer(gl.ARRAY_BUFFER, this.dBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d.subarray(0, n * 6)); gl.bindVertexArray(this.vaoD); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); }
  // små: nye småprikker, slett: baner som tørkes, store: levende dråper
  tegnVann(smaa, ns, slett, nl, store, n, torke, kant = 1e9) {
    const gl = this.gl, f = this.fast; gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, f.f); gl.viewport(0, 0, f.w, f.h);
    if (torke) { gl.blendFunc(gl.ZERO, gl.CONSTANT_ALPHA); gl.blendColor(0, 0, 0, 1 - torke); gl.bindTexture(gl.TEXTURE_2D, this.txBok); this.setU(this.pKopi, { uK: 0 }); gl.bindVertexArray(this.vaoQ); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    const U = { uRes: [this.W, this.H] }; if (nl) { gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_ALPHA); this.setU(this.pDr, { ...U, uSlett: 1 }); this.draaper(slett, nl); }
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); this.setU(this.pDr, { ...U, uSlett: 0 }); this.draaper(smaa, ns);
    if (kant < this.H) { gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, f.w, Math.ceil((1 - Math.max(0, kant) / this.H) * f.h)); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.SCISSOR_TEST); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.vann.f); gl.disable(gl.BLEND); gl.bindTexture(gl.TEXTURE_2D, f.t); this.setU(this.pKopi, { uK: 1 }); gl.bindVertexArray(this.vaoQ); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.enable(gl.BLEND); this.setU(this.pDr, { ...U, uSlett: 0 }); this.draaper(store, n);
  }
  tomVann() { const gl = this.gl; for (const o of [this.fast, this.vann]) { gl.bindFramebuffer(gl.FRAMEBUFFER, o.f); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); } }
  tegnUt(S) { const gl = this.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.c.width, this.c.height); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); this.setU(this.pUt, { uRes: [this.W, this.H], uTopp: S.topp, uHoyd: this.SH, uKant: S.kant, uDis: S.dis, uDpr: this.dpr, uBlits: S.blits, uRegn: S.regn, uSc: Math.log2(this.dpr * this.kval) }); const u = this.pUt.u; [[u.uScene, this.scene.t], [u.uVann, this.vann.t], [u.uSide, this.txSide]].forEach(([l, t], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(l, i); }); gl.activeTexture(gl.TEXTURE0); gl.bindVertexArray(this.vaoQ); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  // Produktbilde på gjennomsiktig bunn, tegnet inn i et vanlig canvas
  bilde(m, F, cv, { type = 0, dreie = 0, hoyde = 1.3, midt = 1.25, vipp = 0, vaat = .55, tid = 1.7 } = {}) {
    const gl = this.gl, w = cv.width, h = cv.height; if (!this.pf || this.pf.w !== w || this.pf.h !== h) { this.slett(this.pf); this.pf = this.maal(w, h, 0, 1); } const o = this.pf;
    gl.bindFramebuffer(gl.FRAMEBUFFER, o.m); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); const fov = .42, z = hoyde / 2 / Math.tan(fov / 2), oye = [0, midt, z]; const vp = mul(pers(fov, w / h, .05, 20), flytt(0, -midt, -z));
    this.last(m); this.plagg(m, F, { vaat, tid }, vp, mul(flytt(0, midt, 0), mul(rotX(vipp), mul(rotY(dreie), flytt(0, -midt, 0)))), oye, type);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, o.m); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, o.f); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, o.f); const px = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    const im = new ImageData(w, h), d = new Uint32Array(im.data.buffer), s = new Uint32Array(px.buffer); for (let y = 0; y < h; y++) d.set(s.subarray((h - 1 - y) * w, (h - y) * w), y * w); for (let i = 3; i < px.length; i += 4) { const a = im.data[i]; if (a && a < 255) { im.data[i - 1] = Math.min(255, im.data[i - 1] * 255 / a); im.data[i - 2] = Math.min(255, im.data[i - 2] * 255 / a); im.data[i - 3] = Math.min(255, im.data[i - 3] * 255 / a); } }
    cv.getContext('2d').putImageData(im, 0, 0);
  }
}
