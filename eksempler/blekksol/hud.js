// Prøvebenken: en tegnet arm eller legg med form, og et motiv som bretter seg rundt den.
export const S=1024;
const D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function sp(p,step=9,closed=false){const n=p.length,g=i=>closed?p[(i+n)%n]:i<0?[2*p[0][0]-p[1][0],2*p[0][1]-p[1][1]]:i>=n?[2*p[n-1][0]-p[n-2][0],2*p[n-1][1]-p[n-2][1]]:p[i],o=[];
 for(let i=0;i<(closed?n:n-1);i++){const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2),t1=Math.sqrt(D(a,b))||.01,t2=t1+(Math.sqrt(D(b,c))||.01),t3=t2+(Math.sqrt(D(c,d))||.01),m=Math.max(2,Math.ceil(D(b,c)/step));
  for(let k=0;k<m;k++){const t=t1+(t2-t1)*k/m,L=(p,q,u,v)=>[(p[0]*(v-t)+q[0]*(t-u))/(v-u),(p[1]*(v-t)+q[1]*(t-u))/(v-u)],A=L(a,b,0,t1),B=L(b,c,t1,t2),C=L(c,d,t2,t3);o.push(L(L(A,B,0,t2),L(B,C,t1,t3),t1,t2))}}
 if(!closed)o.push(p[n-1]);return o}
const yVed=(c,x)=>{let a=0,b=c.length-1;while(b-a>1){const m=(a+b)>>1;c[m][0]<x?a=m:b=m}const t=(x-c[a][0])/(c[b][0]-c[a][0]||1);return c[a][1]+(c[b][1]-c[a][1])*t};
const DEL={
 arm:{cm:33,start:[600,-.12],hud:[262,930],topp:sp([[-60,148],[120,160],[260,172],[380,166],[520,176],[700,218],[850,258],[960,276],[1260,290]]),bunn:sp([[-60,520],[120,520],[260,508],[400,512],[540,498],[700,462],[850,432],[960,420],[1260,414]])},
 legg:{cm:29,start:[560,.05],hud:[222,946],topp:sp([[-60,110],[100,118],[220,128],[380,150],[560,182],[740,222],[880,246],[980,250],[1260,250]]),bunn:sp([[-60,500],[100,496],[220,506],[360,546],[480,552],[620,512],[760,446],[880,412],[980,408],[1260,408]])}
};
const SV='#0B1513',HV='#FDFAFA';
function penn(c){const bane=(p,lukk)=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));lukk&&c.closePath()};
 const strek=(p,w,a=.1,b=.1,f=SV)=>{const s=sp(p,6),n=s.length,L=[],R=[];s.forEach((q,i)=>{const u=s[Math.max(0,i-1)],v=s[Math.min(n-1,i+1)],l=D(u,v)||1,t=i/(n-1);let k=1;if(a&&t<a)k=.15+.85*Math.sin(t/a*1.57);if(b&&t>1-b)k=Math.min(k,.15+.85*Math.sin((1-t)/b*1.57));const h=w*k/2,x=-(v[1]-u[1])/l*h,y=(v[0]-u[0])/l*h;L.push([q[0]+x,q[1]+y]);R.unshift([q[0]-x,q[1]-y])});c.fillStyle=f;bane(L.concat(R),1);c.fill()};
 const flate=(p,f,w=9)=>{const s=sp(p,6,true);bane(s,1);if(f){c.fillStyle=f;c.fill()}if(w){c.lineWidth=w;c.strokeStyle=SV;c.lineJoin='round';c.stroke()}};
 const kant=(p,f,w=9)=>{bane(p,1);if(f){c.fillStyle=f;c.fill()}if(w){c.lineWidth=w;c.strokeStyle=SV;c.lineJoin='round';c.stroke()}};
 const rute=(x,y,r,f=SV)=>{c.fillStyle=f;c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r*.62,y);c.lineTo(x,y+r);c.lineTo(x-r*.62,y);c.fill()};
 return{bane,strek,flate,kant,rute}}
const slump=s=>()=>(s=(s*1664525+1013904223)>>>0)/4294967296;
// Åttebladsrose, som på en skikkelig vott
function rose(c,x,y,r,f){c.fillStyle=f;for(let i=0;i<8;i++){c.save();c.translate(x,y);c.rotate(i*Math.PI/4+Math.PI/8);c.beginPath();c.moveTo(0,-r*.1);c.lineTo(r*.3,-r*.48);c.lineTo(r*.3,-r*.98);c.lineTo(0,-r*.66);c.fill();c.restore()}}
export function lagHud(cv,{motiv,endret}){
 const ctx=cv.getContext('2d',{willReadFrequently:true}),bunn=document.createElement('canvas'),over=document.createElement('canvas');
 const st={del:'arm',tone:'#E9BD9F',motiv:'makrell',cm:12,vri:-4,alder:0,u:600,v:-20};let W,H,k,ox,oy,hudData,ut,ku,kv,ks,venter=0;
 const G=()=>DEL[st.del],geo=x=>{const g=G(),t=yVed(g.topp,x),b=yVed(g.bunn,x);return[(t+b)/2,(b-t)/2]};
 function kledning(c){const p=penn(c),g=G(),r=slump(9);const T=x=>yVed(g.topp,x),B=x=>yVed(g.bunn,x);
  if(st.del==='arm'){
   // oppbrettet skjorteerme
   p.flate([[-80,96],[100,112],[206,128],[214,330],[206,560],[100,574],[-80,584]],SV,9);
   for(let i=0;i<4;i++)p.strek([[-60,190+i*92],[60,196+i*90],[196,206+i*86]],9,.05,.05,HV);
   p.flate([[176,114],[268,126],[284,150],[290,336],[282,536],[266,562],[178,574],[190,340]],HV,10);
   p.strek([[206,150],[214,330],[204,536]],5);p.strek([[250,166],[262,330],[252,500]],4,.3,.3);
   for(let i=0;i<80;i++){const y=180+r()*370;c.fillStyle=SV;if(r()<(y-200)/380){c.beginPath();c.arc(222+r()*56,y,3.1,0,7);c.fill()}}
   // vott
   const x0=926;p.flate([[1150,266],[1290,230],[1420,250],[1470,340],[1420,436],[1290,462],[1150,446],[1080,430],[1080,284]],HV,10);
   p.flate([[1120,276],[1150,210],[1200,150],[1250,142],[1262,184],[1230,240],[1196,280]],HV,10);p.strek([[1150,240],[1190,196],[1226,176]],6);
   p.flate([[x0,262],[1000,258],[1092,262],[1104,350],[1092,440],[1000,438],[x0,432],[x0-10,346]],HV,10);
   for(let i=0;i<6;i++){const x=x0+22+i*28;p.strek([[x,268],[x-5,346],[x,430]],i%2?6:15,.02,.02)}
   rose(c,1200,358,66,SV);for(const[x,y,q]of[[1128,300,11],[1128,414,11],[1128,357,9],[1272,300,10],[1272,416,10]])p.rute(x,y,q);
  }else{
   // brettet bukse
   p.flate([[-80,60],[80,72],[190,84],[200,310],[190,566],[80,566],[-80,572]],SV,9);for(let i=0;i<2;i++)p.strek([[-60,200+i*180],[60,206+i*176],[176,214+i*170]],7,.05,.05,HV);
   p.flate([[160,70],[236,80],[250,110],[254,310],[246,540],[230,566],[160,566],[172,310]],HV,10);p.strek([[188,104],[198,310],[188,536]],5);
   for(let i=0;i<70;i++){const y=160+r()*380;c.fillStyle=SV;if(r()<(y-180)/400){c.beginPath();c.arc(204+r()*42,y,3.1,0,7);c.fill()}}
   // raggsokk og fot som peker opp
   p.flate([[1010,236],[1066,196],[1082,120],[1096,20],[1130,-26],[1184,-10],[1206,70],[1212,200],[1216,330],[1190,420],[1110,440],[1010,424]],HV,10);
   p.flate([[1088,60],[1096,16],[1130,-28],[1184,-12],[1204,56],[1150,72]],SV,8);p.flate([[1130,436],[1190,420],[1216,350],[1212,300],[1150,330],[1110,400]],SV,8);
   p.flate([[940,238],[1000,232],[1040,236],[1052,330],[1040,424],[1000,424],[940,420],[930,330]],HV,10);
   for(let i=0;i<4;i++){const x=958+i*24;p.strek([[x,240],[x-5,330],[x,420]],i%2?5:14,.02,.02)}
   for(let i=0;i<3;i++)p.strek([[1090,150+i*46],[1150,166+i*40],[1206,160+i*44]],i==1?14:6,.04,.04);
   for(let i=0;i<34;i++){c.fillStyle=SV;const y=210+r()*120;c.beginPath();c.arc(1070+r()*130,y,2.8,0,7);c.fill()}
  }}
 function grunn(){const c=bunn.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);c.setTransform(k,0,0,k,ox,oy);const p=penn(c),g=G(),r=slump(4),[a,b]=g.hud;
  // skygge i prikker under
  c.fillStyle=SV;for(let i=0;i<620;i++){const x=120+r()*1010,t=r()*r(),y=yVed(g.bunn,Math.min(1200,x))+6+t*74;if(r()>1-Math.abs(x-620)/640*1){continue}c.beginPath();c.arc(x,y,3.4*(1-t*.5),0,7);c.fill()}
  const form=[...g.topp.filter(q=>q[0]>a-90&&q[0]<b+90),...g.bunn.filter(q=>q[0]>a-90&&q[0]<b+90).reverse()];
  c.save();p.bane(form,1);c.fillStyle=st.tone;c.fill();c.clip();
  // skygge og lys følger formen
  const rgb=st.tone.match(/\w\w/g).map(h=>parseInt(h,16)),mrk=`rgb(${rgb.map((v,i)=>Math.round(v*[.70,.60,.58][i])).join()})`,lys=`rgb(${rgb.map(v=>Math.round(v+(255-v)*(.10+.24*Math.pow((rgb[0]*.3+rgb[1]*.6+rgb[2]*.1)/255,1.2)))).join()})`;
  const bånd=(s0,s1,f)=>{const o=[],n=[];for(let x=a-90;x<=b+90;x+=16){const[y,rr]=geo(x),bol=Math.sin(x*.011)*.03;o.push([x,y+rr*(s0+bol)]);n.unshift([x,y+rr*s1])}p.bane(o.concat(n),1);c.fillStyle=f;c.fill()};
  bånd(.80,1.1,mrk);bånd(-.70,-.56,lys);
  c.fillStyle=mrk;for(let i=0;i<5200;i++){const x=a-40+r()*(b-a+80),s=-.1+r()*1.0,[y,rr]=geo(x),d=Math.pow(Math.max(0,(s-.05)/.8),2.4);if(r()<d){c.beginPath();c.arc(x,y+rr*s,3.2,0,7);c.fill()}}
  for(let i=0;i<500;i++){const x=a-40+r()*(b-a+80),s=-1+r()*.3,[y,rr]=geo(x);if(r()<(-s-.72)*2.4){c.beginPath();c.arc(x,y+rr*s,2.8,0,7);c.fill()}}
  // føflekker og et par hår, det er en ekte arm
  c.fillStyle=mrk;for(const[x,s,q]of[[352,-.35,5],[838,.2,4.2],[866,.34,3]]){const[y,rr]=geo(x);c.beginPath();c.arc(x,y+rr*s,q,0,7);c.fill()}
  c.restore();
  const o=over.getContext('2d');o.setTransform(1,0,0,1,0,0);o.clearRect(0,0,W,H);o.setTransform(k,0,0,k,ox,oy);const q=penn(o),del=(l,x0,x1)=>l.filter(z=>z[0]>=x0&&z[0]<=x1);
  q.strek(del(g.topp,a-60,b+60),10,0,0);q.strek(del(g.bunn,a-60,b+60),16,0,0);
  if(st.del==='arm'){q.strek([[900,300],[912,340],[906,380]],6,.4,.4);q.strek([[300,470],[352,482],[410,478]],6,.4,.6)}else{q.strek([[880,300],[912,322],[918,352]],7,.4,.5);q.strek([[300,470],[380,500],[480,502]],6,.4,.6)}
  kledning(o);hudData=c.getImageData(0,0,W,H);ut=ctx.createImageData(W,H);
  // per punkt: hvor på den utbrettede huden er vi?
  ku=new Float32Array(W);kv=new Float32Array(W*2);for(let i=0;i<W;i++){const x=(i+.5-ox)/k;ku[i]=x;const[y,rr]=geo(Math.max(-60,Math.min(1250,x)));kv[i*2]=y;kv[i*2+1]=rr}
 }
 const storr=()=>st.cm*G().cm;
 function tegn(){venter=0;const m=motiv(st.motiv);const d=ut.data;d.set(hudData.data);
  if(m){const L=storr(),px=L*k,niv=px>760?0:px>330?1:2,T=m.nivå[niv],G2=m.gammel,n=S>>niv,ng=S>>1,co=Math.cos(st.vri*Math.PI/180)/L,si=Math.sin(st.vri*Math.PI/180)/L,al=Math.min(1,st.alder/20),R=L*.72;
   const i0=Math.max(0,Math.floor((Math.max(st.u-R,G().hud[0]-14))*k+ox)),i1=Math.min(W,Math.ceil((Math.min(st.u+R,G().hud[1]+14))*k+ox));
   const mk=parseInt(st.tone.slice(3,5),16)/255,ir=.02+mk*.07+al*.27*mk*1.4,ig=.04+mk*.08+al*.38*mk*1.4,ib=.05+mk*.07+al*.32*mk*1.4,styrke=.985-al*.09;
   for(let i=i0;i<i1;i++){const du=ku[i]-st.u,cy=kv[i*2],r=kv[i*2+1],j0=Math.max(0,Math.ceil((cy-r)*k+oy)),j1=Math.min(H,Math.floor((cy+r)*k+oy));
    for(let j=j0;j<j1;j++){const s=((j+.5-oy)/k-cy)/r;if(s<=-.999||s>=.999)continue;const dv=r*Math.asin(s)-st.v;const x=du*co+dv*si+.5,y=-du*si+dv*co+.5;if(x<0||y<0||x>=.998||y>=.998)continue;
     let fx=x*n-.5,fy=y*n-.5;if(fx<0)fx=0;if(fy<0)fy=0;let xi=fx|0,yi=fy|0;fx-=xi;fy-=yi;let q=yi*n+xi;let a=((T[q]*(1-fx)+T[q+1]*fx)*(1-fy)+(T[q+n]*(1-fx)+T[q+n+1]*fx)*fy)/255;
     if(al>0){const gx=(x*ng)|0,gy=(y*ng)|0;a=a*(1-al)+G2[gy*ng+gx]/255*al}
     if(a<.004)continue;a*=styrke;const o=(j*W+i)*4;d[o]*=1-a*(1-ir);d[o+1]*=1-a*(1-ig);d[o+2]*=1-a*(1-ib)}}}
  ctx.putImageData(ut,0,0);ctx.drawImage(over,0,0);endret&&endret(st,plass())}
 const be=()=>{if(!venter)venter=requestAnimationFrame(tegn)};
 const skjerm=(u,v)=>{const[y,r]=geo(u),f=cv.clientWidth/W;return[(u*k+ox)*f,((y+r*Math.sin(Math.max(-1.5,Math.min(1.5,v/r))))*k+oy)*f]};
 const plass=()=>{const L=storr()*.46,a=(st.vri+45)*Math.PI/180;const[x,y]=skjerm(st.u+Math.cos(a)*L*1.2,st.v+Math.sin(a)*L*1.2),m=skjerm(st.u,st.v);const w=cv.clientWidth,h=cv.clientHeight;return{x:Math.max(28,Math.min(w-28,x)),y:Math.max(28,Math.min(h-28,y)),mx:m[0],my:m[1]}};
 const fra=(cx,cy)=>{const b=cv.getBoundingClientRect(),f=W/b.width,x=((cx-b.left)*f-ox)/k,y=((cy-b.top)*f-oy)/k,[c,r]=geo(Math.max(-60,Math.min(1250,x)));return[x,r*Math.asin(Math.max(-1,Math.min(1,(y-c)/r)))]};
 const hold=()=>{const g=G().hud;st.u=Math.max(g[0]+30,Math.min(g[1]-30,st.u));const r=geo(st.u)[1];st.v=Math.max(-r*1.45,Math.min(r*1.45,st.v))};
 function storrelse(){const b=cv.getBoundingClientRect();if(!b.width)return;const p=Math.min(devicePixelRatio||1,b.width<700?2:1.5);const w=Math.round(b.width*p),h=Math.round(b.height*p);if(w===W&&h===H)return;W=w;H=h;for(const c of[cv,bunn,over]){c.width=W;c.height=H}
  k=Math.max(W/1360,H/690);if(b.width<700)k=H/650;const mid=b.width<700?590:620;ox=W/2-mid*k;oy=H/2-(st.del==='arm'?335:300)*k;grunn();be()}
 const inne=(x,y)=>{const[u,v]=fra(x,y);return Math.hypot(u-st.u,v-st.v)<storr()*.56};
 // peker
 const f=new Map();let g0=null;const start=()=>{const p=[...f.values()];if(p.length===1){const[u,v]=fra(...p[0]);g0={du:st.u-u,dv:st.v-v}}else if(p.length===2){g0={l:D(p[0],p[1]),a:Math.atan2(p[1][1]-p[0][1],p[1][0]-p[0][0]),cm:st.cm,vri:st.vri,m:fra((p[0][0]+p[1][0])/2,(p[0][1]+p[1][1])/2),u:st.u,v:st.v}}};
 cv.addEventListener('touchstart',e=>{if(e.touches.length>1||inne(e.touches[0].clientX,e.touches[0].clientY))e.preventDefault()},{passive:false});
 cv.addEventListener('pointerdown',e=>{if(!f.size&&!inne(e.clientX,e.clientY))return;cv.setPointerCapture(e.pointerId);f.set(e.pointerId,[e.clientX,e.clientY]);cv.classList.add('drar');start()});
 cv.addEventListener('pointermove',e=>{if(!f.has(e.pointerId))return;f.set(e.pointerId,[e.clientX,e.clientY]);const p=[...f.values()];if(p.length===1){const[u,v]=fra(...p[0]);st.u=u+g0.du;st.v=v+g0.dv}else{const m=fra((p[0][0]+p[1][0])/2,(p[0][1]+p[1][1])/2);st.cm=Math.max(5,Math.min(18,Math.round(g0.cm*D(p[0],p[1])/g0.l*2)/2));let a=g0.vri+(Math.atan2(p[1][1]-p[0][1],p[1][0]-p[0][0])-g0.a)*180/Math.PI;st.vri=Math.round((a+540)%360-180);st.u=g0.u+m[0]-g0.m[0];st.v=g0.v+m[1]-g0.m[1]}hold();be()});
 const slipp=e=>{f.delete(e.pointerId);f.size?start():cv.classList.remove('drar')};cv.addEventListener('pointerup',slipp);cv.addEventListener('pointercancel',slipp);
 cv.addEventListener('keydown',e=>{const s=e.shiftKey?30:9,q={ArrowLeft:[-s,0],ArrowRight:[s,0],ArrowUp:[0,-s],ArrowDown:[0,s]}[e.key];if(!q)return;e.preventDefault();st.u+=q[0];st.v+=q[1];hold();be()});
 return{st,storrelse,tegn:be,naa(){cancelAnimationFrame(venter);if(W)tegn()},plass,sett(o){const ny='del'in o&&o.del!==st.del||'tone'in o&&o.tone!==st.tone;if('del'in o&&o.del!==st.del){Object.assign(st,o);[st.u]=G().start;st.v=-20;if(W){oy=H/2-(st.del==='arm'?335:300)*k}}else Object.assign(st,o);hold();if(!W)return;if(ny)grunn();be()},
  hank(cx,cy){const b=cv.getBoundingClientRect(),m=plass(),x=cx-b.left-m.mx,y=cy-b.top-m.my,L=Math.hypot(x,y);st.cm=Math.max(5,Math.min(18,Math.round(L/(k*b.width/W)/(.46*1.2*G().cm)*2)/2));st.vri=Math.round((Math.atan2(y,x)*180/Math.PI-45+540)%360-180);be()},
  utsnitt(c){if(!W)return;const x=c.getContext('2d'),w=c.width,h=c.height,L=Math.max(storr()*1.5,420)*k,sw=Math.min(W,L*w/h>W?W:L*w/h),sh=sw*h/w,m=skjerm(st.u,st.v),f=W/cv.clientWidth;const sx=Math.max(0,Math.min(W-sw,m[0]*f-sw/2)),sy=Math.max(0,Math.min(Math.max(0,H-sh),m[1]*f-sh/2));x.fillStyle='#17B27A';x.fillRect(0,0,w,h);x.imageSmoothingQuality='high';x.drawImage(cv,sx,sy,sw,sh,0,0,w,h)}}}
