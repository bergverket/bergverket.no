import { createScene, theme, day, wordRatio } from './scene.js';
const $=s=>document.querySelector(s), root=document.documentElement, demo=new URLSearchParams(location.search).has('demo');
const calm=matchMedia('(prefers-reduced-motion:reduce)'); let still=calm.matches&&!demo;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), mix=(a,b,f)=>a+(b-a)*f, ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};

/* ---------- ledige plasser. Regnes ut av datoen, så de er like hver gang ---------- */
const CAP=8, now=new Date(), OPEN=5, LAST=23;
const days=Array.from({length:14},(_,i)=>new Date(now.getFullYear(),now.getMonth(),now.getDate()+i));
const rnd=n=>{let t=(n*2654435761)>>>0;t=Math.imul(t^t>>>15,1|t);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296};
function free(d,h){
  if(h<OPEN||h>LAST) return 0;
  if(d===0&&h<=now.getHours()) return 0;
  const D=days[d], key=D.getFullYear()*372+D.getMonth()*31+D.getDate(), r=rnd(key*24+h), we=[0,5,6].includes(D.getDay());
  const pop=[.35,.45,.5,.45,.3,.25,.3,.35,.3,.3,.35,.5,.7,.82,.85,.78,.62,.45,.3][h-OPEN]+(we?.1:0);
  if(d===state.d0&&h===19) return 3;
  if(r<.10&&pop<.6) return CAP;
  return CAP-Math.round(clamp(pop+(r-.5)*.75,0,1)*CAP);
}
const state={d0:now.getHours()<19?0:1,d:0,h:19,type:'felles',n:2}; state.d=state.d0;
const kl=h=>String(h).padStart(2,'0'), kr=n=>n.toLocaleString('nb-NO').replace(/\s/g,'\u00a0')+' kr';
const pris=h=>h<12?{p:195,all:1290}:{p:245,all:1690};
const names=['søndag','mandag','tirsdag','onsdag','torsdag','fredag','lørdag'], mnd=['jan.','feb.','mars','april','mai','juni','juli','aug.','sep.','okt.','nov.','des.'];
const dname=i=>i===0?'i dag':i===1?'i morgen':`${names[days[i].getDay()]} ${days[i].getDate()}. ${mnd[days[i].getMonth()]}`;
const pl=n=>n===1?'1 ledig plass':`${n} ledige plasser`;
const cap=s=>s[0].toUpperCase()+s.slice(1);

const moods=[[5,'Blå time. Skodda ligger på vannet, og kaia er tom.'],[7,'Skodda letter. Du rekker en runde før jobb.'],[9,'Rolig formiddag. God plass på benken.'],[12,'Lyst og klart. Du ser helt inn til breen.'],[15,'Ettermiddagssol på dekket.'],[17,'Lyset blir varmere, og det gjør folk også.'],[19,'Sola står lavt i fjordgapet. Dette er timen folk spør etter.'],[20,'Siste sol går ned bak fjellet.'],[21,'Det skumrer. Vi tenner lykta ved døra.'],[22,'Mørkt på fjorden og stjerner over taket.'],[24,'Da stenger vi. Nordlyset får klare seg selv.']];
const mood=h=>moods.filter(m=>m[0]<=h).pop()[1];

/* ---------- farger ---------- */
let lastTheme='';
function paint(t){
  const c=theme(t), k=JSON.stringify(c); if(k===lastTheme) return; lastTheme=k;
  const s=root.style; s.setProperty('--paper',c.paper);s.setProperty('--ink',c.ink);s.setProperty('--accent',c.accent);s.setProperty('--on',c.onAccent);s.setProperty('--fog',c.fog);s.setProperty('--hor',c.hor);s.setProperty('--topc',c.top);s.setProperty('--deep',c.deep);s.setProperty('--nav',c.navInk);
  root.classList.toggle('dark',c.dark);
}
const themeMeta=()=>$('meta[name=theme-color]').content=theme(clock.to).top;

/* ---------- klokka: én verdi styrer scene, farger og bestilling ---------- */
const clock={t:19,to:19}, tid=$('#tid'), thumb=$('#thumb'), dial=$('.dial'), hint=$('#hint');
let dialW=1;
const xOf=t=>32+(t-5)/19*(dialW-64);
function drawHours(){
  dialW=dial.clientWidth; const step=dialW<620?6:3; let s='';
  for(let h=5;h<=24;h++){const x=xOf(h),f=free(state.d,h),sel=0; s+=`<line x1="${x}" x2="${x}" y1="${36-f*2.6-2}" y2="${36+f*2.6+2}" opacity="${f?.95:.45}"/>`;
    if(dialW<620?[5,9,12,16,20,24].includes(h):true) s+=`<text x="${x}" y="88">${kl(h)}</text>`;}
  $('#hours').innerHTML=s; $('#hours').setAttribute('viewBox',`0 0 ${dialW} 92`); place();
}
function place(){ thumb.style.transform=`translate3d(${xOf(clock.t)}px,0,0)`; const m=Math.round(clock.t*60/15)*15; $('#thumbT').textContent=kl(Math.floor(m/60))+(m%60?':'+String(m%60).padStart(2,'0'):''); thumb.style.fontSize=m%60?'15px':''; hint.style.transform=`translate(${clamp(xOf(clock.t)-70,0,dialW-150)}px,-30px)`; }
function say(){
  const h=clamp(Math.round(clock.to),5,24), f=free(state.d,h), day=state.d>1?` ${dname(state.d).split(' ')[0]}`:state.d===0&&now.getHours()>=0?'':'';
  let line, target=h;
  if(h===24) line='Kl. 24 slukker vi lyset';
  else if(state.d===0&&h<=now.getHours()) line=`Kl. ${kl(h)} er passert i dag`;
  else line=`Kl. ${kl(h)}${day} er det ${f?pl(f):'fullt'}`;
  if(!f){ const o=near(h,x=>free(state.d,x)>0); target=o??h; }
  if($('#say').textContent!==line) $('#say').textContent=line;
  if($('#mood').textContent!==mood(h)) $('#mood').textContent=mood(h);
  const c=$('#heroCta'); c.textContent=`Bestill kl. ${kl(target)}`; c.dataset.h=target;
  tid.setAttribute('aria-valuetext',line);
}
const near=(h,ok)=>{for(let k=1;k<20;k++){if(h+k<=LAST&&ok(h+k))return h+k;if(h-k>=OPEN&&ok(h-k))return h-k;}return null;};
function setHour(h,{from}={}){ clock.to=h; if(still) clock.t=h; if(from!=='range') tid.value=h; say(); if(Number.isInteger(h)&&h<=LAST&&h!==state.h){state.h=h; syncForm();} wake(); if(still){paint(h);place();render();} }
tid.addEventListener('input',()=>{ const v=+tid.value; clock.to=v; if(still)clock.t=v; dial.classList.add('drag'); hint.classList.add('gone'); say(); wake(); if(still){paint(v);place();render();} });
tid.addEventListener('change',()=>{ dial.classList.remove('drag'); setHour(Math.round(+tid.value)); themeMeta(); });
tid.addEventListener('keydown',e=>{ const k={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,PageUp:3,PageDown:-3}[e.key]; let h=Math.round(clock.to); if(k) h+=k; else if(e.key==='Home')h=5; else if(e.key==='End')h=24; else return; e.preventDefault(); hint.classList.add('gone'); setHour(clamp(h,5,24)); });
$('#heroCta').addEventListener('click',()=>{ const h=+$('#heroCta').dataset.h; if(h!==clock.to) setHour(h); });

/* ---------- scenen ---------- */
let sc=null, visible=true, running=false, last=0, sceneVis=true, booking=0, foot=0;
const heroEl=$('.hero'),bookEl=$('.book'),footEl=$('.foot'), wrap=$('.scene');
let scale=1;
function size(){ if(!sc) return; const w=wrap.clientWidth,h=wrap.clientHeight,d=Math.min(devicePixelRatio||1,w<760?1.5:2)*scale; sc.resize(w,h,d); camera(); }
function camera(){
  const w=wrap.clientWidth,h=wrap.clientHeight,vh=innerHeight,m=w<760, tall=h/w>1.1, b=booking, c=sc.cam;
  // hero: hele fjorden. bestilling: nærmere badstua, flyttet ut i det åpne feltet
  const f0=tall?Math.max(w*1.62,h*.62):Math.max(w/1.24,h*1.15), spr0=(tall?Math.min(w*1.24,h*.62):Math.min(w*.50,h*.86));
  const hy0=(tall?(vh<760?.40:.445):.545)*vh, two=w>1000;
  const f1=f0*(two?1.12:.92), spr1=two?Math.min((w-620)*1.02,h*.95):Math.min(w*1.05,vh*.56), hy1=two?vh*.56:vh*.31;
  const cx0=w*.5, cx1=two?(w-620)*.5:w*.5;
  c.f=mix(f0,f1,b); c.h=mix(hy0,hy1,b)/h; c.cx=mix(cx0,cx1,b)/w;
  const spr=mix(spr0,spr1,b); c.ppm=spr/9.4/c.f;
  c.sx=mix(tall?.0:.085,.0,b)*1;
  const ww=(tall?w*.94:Math.min(w*.90,h*1.9))/f0, wh=ww*wordRatio()*(tall?1.55:1);
  c.word=[-ww/2, tall?.115:.062, ww, wh]; sc.S.word=1-ss(0,.5,b); sc.S.dim=mix(.82,two?.2:0,b);
}
function render(){ if(!sc) return; sc.S.hour=clock.t; sc.draw(); }
const slow=[]; 
function tick(ts){
  if(!running) return; const dt=Math.min(.05,(ts-last)/1000||.016); const raw=ts-last; last=ts;
  const dist=clock.to-clock.t; clock.t=Math.abs(dist)<.004?clock.to:clock.t+dist*(1-Math.exp(-dt*(dial.classList.contains('drag')?14:4.2)));
  paint(clock.t); place();
  if(sc&&sceneVis){
    sc.S.time+=dt; const L=sc.S; L.lift=intro<1?mix(2.6,1,intro=Math.min(1,intro+dt/1.7)**.6):1; 
    render();
    // blir det tungt, senkes oppløsningen trinnvis
    if(raw>0&&raw<400){slow.push(raw); if(slow.length>45){const a=slow.reduce((x,y)=>x+y)/slow.length; slow.length=0; if(a>26&&scale>.6){scale*=.8;size();}}}
  }
  if(sceneVis||clock.t!==clock.to) requestAnimationFrame(tick); else running=false;
}
let intro=still||demo?1:0;
function wake(){ if(running||still||document.hidden||demo) return; running=true; last=performance.now(); requestAnimationFrame(tick); }
document.addEventListener('visibilitychange',()=>{ if(document.hidden) running=false; else wake(); });
function onScroll(){
  const vh=innerHeight, r=bookEl.getBoundingClientRect(), H=heroEl.getBoundingClientRect(), F=footEl.getBoundingClientRect();
  const b=(r.top<vh*1.05&&r.bottom>-10)?1:0; 
  const vis=H.bottom>0||b||F.top<vh; if(b!==booking){booking=b; if(sc){camera(); if(still)render();}} 
  if(vis!==sceneVis){sceneVis=vis; wake();} 
  $('.top').classList.toggle('on',H.bottom<90&&!(F.top<40)); if(!sceneVis&&sc&&!utsiktOk) utsikt();
}
addEventListener('scroll',onScroll,{passive:true});

/* ringer i vannet */
let lx=0,ly=0,lt=0;
function poke(e,a){ if(!sc||still) return; const r=wrap.getBoundingClientRect(); sc.drop(e.clientX-r.left,e.clientY-r.top,a); }
[heroEl,$('.view'),footEl].forEach(el=>{
  el.addEventListener('pointermove',e=>{ const d=Math.hypot(e.clientX-lx,e.clientY-ly); if(d>46&&e.timeStamp-lt>90){lx=e.clientX;ly=e.clientY;lt=e.timeStamp;poke(e,.55);} });
  el.addEventListener('pointerdown',e=>poke(e,1.3));
});

/* utsikten gjennom vinduet i snittet er den samme fjorden, på det klokkeslettet du har valgt */
let utsiktOk=false;
function utsikt(){ const c=$('#utsikt'); if(!sc) return; const g=sc.gl.canvas, x=c.getContext('2d'); 
  const b=booking; booking=0; camera(); const w=sc.S.word,p=sc.cam.ppm,d=sc.S.dim; sc.S.word=0; sc.S.dim=0; const sx=sc.cam.sx; sc.cam.sx=9; render();
  const f=sc.cam.f/wrap.clientWidth*g.width, sw=f*.62, sh=sw*180/520; x.drawImage(g,g.width*sc.cam.cx-sw*.5,g.height*sc.cam.h-sh*.82,sw,sh,0,0,520,180);
  sc.S.word=w; sc.S.dim=d; sc.cam.sx=sx; booking=b; camera(); utsiktOk=true; }

/* ---------- timen: én linje fra 82 grader til 7 og opp igjen ---------- */
const kv=$('#kurve'), kx=kv.getContext('2d'), timeEl=$('.time'), degEl=$('#deg'), degN=$('#degN'), beats=[...document.querySelectorAll('.beats li')];
// minutter, grader
const PT=[[0,46],[8,80.5],[13,82],[17,82],[20.8,7.6],[23.6,7],[30.5,75],[37,81.6],[46,82]];
const S0=2.5,S1=43;
const sl=PT.map((p,i)=>{ if(!i||i===PT.length-1) return 0; const a=(p[1]-PT[i-1][1])/(p[0]-PT[i-1][0]),b=(PT[i+1][1]-p[1])/(PT[i+1][0]-p[0]); return a*b<=0?0:2*a*b/(a+b); });
function temp(m){ let i=0; while(i<PT.length-2&&m>PT[i+1][0]) i++; const [a,A]=PT[i],[b,B]=PT[i+1],h=b-a,u=clamp((m-a)/h,0,1),u2=u*u,u3=u2*u; return (2*u3-3*u2+1)*A+(u3-2*u2+u)*h*sl[i]+(-2*u3+3*u2)*B+(u3-u2)*h*sl[i+1]; }
const cross=(a,b)=>{const s=temp(a)>27;while(a<b&&(temp(a)>27)===s)a+=.02;return a}, IN=cross(17,21), UT=cross(23.6,30);
let kw=0,kh=0,kd=1,kp=0,kpT=0,kRun=false,kt=0,kLive=false;
function kSize(){ timeEl.classList.toggle('live',!still); kLive=!still; const r=kv.getBoundingClientRect(); kw=r.width;kh=r.height;kd=Math.min(2,devicePixelRatio||1); kv.width=kw*kd;kv.height=kh*kd; kDraw(); }
const hot=[165,49,26],cold=[12,70,92];
function kDraw(){
  const m=kw<760, x=kx; x.setTransform(kd,0,0,kd,0,0); x.clearRect(0,0,kw,kh);
  const mn=mix(S0,S1,kp), T=temp(mn), yT=v=>mix(kh*(m?.60:.71),kh*(m?.41:.43),(v-7)/75), sea=yT(27);
  const ppm=kLive?(m?kw*.115:kw*.062):kw/46, dx=kLive?kw*(m?.30:.36):0, X=q=>kLive?dx+(q-mn)*ppm:q*ppm, dy=yT(T);
  const wave=q=>Math.sin(q*.011+kt*.7)*3.2+Math.sin(q*.023-kt*1.1)*2+splash(q);
  // plasket: vannflaten bølger ut fra der linja går ned og kommer opp
  function splash(q){ let s=0; for(const [c,k] of[[IN,1],[UT,.6]]){ const a=(mn-c)*1.6; if(a>0&&a<9){const d=Math.abs(q-X(c))/ (m?46:80), f=a*1.5; s+=Math.sin((d-f)*2.6)*Math.exp(-((d-f)**2)*.5)*Math.exp(-a*.42)*26*k;} } return s; }
  const g=x.createLinearGradient(0,sea,0,kh); g.addColorStop(0,'#1c7383');g.addColorStop(.35,'#0f5068');g.addColorStop(1,'#08293c');
  x.fillStyle=g; x.beginPath(); x.moveTo(0,kh); for(let q=0;q<=kw+8;q+=8) x.lineTo(q,sea+wave(q)); x.lineTo(kw+8,kh); x.fill();
  x.strokeStyle='rgba(255,255,255,.55)'; x.lineWidth=2; x.beginPath(); for(let q=0;q<=kw+8;q+=8) x[q?'lineTo':'moveTo'](q,sea+wave(q)); x.stroke();
  // lysstriper ned i vannet
  x.fillStyle='rgba(190,235,235,.05)'; for(let i=0;i<6;i++){const a=((i*.19+.05)*kw*1.15-(kLive?mn*ppm*.12:0))%(kw*1.15);const b=(a+kw*1.15)%(kw*1.15);x.beginPath();x.moveTo(b,sea+4);x.lineTo(b+46+i*6,sea+4);x.lineTo(b-60+i*5,kh);x.lineTo(b-190,kh);x.fill();}
  // selve linja
  const a0=kLive?mn-dx/ppm-1:0, a1=kLive?mn:46; const lg=x.createLinearGradient(0,yT(82),0,yT(7)); lg.addColorStop(0,'#ffe3b0');lg.addColorStop(.45,'#ffffff');lg.addColorStop(1,'#a8ecf2');
  x.strokeStyle=lg; x.lineWidth=m?7:10; x.lineCap='round'; x.lineJoin='round'; x.beginPath(); let first=true;
  for(let q=Math.max(0,a0);q<a1;q+=.06){x[first?'moveTo':'lineTo'](X(q),yT(temp(q)));first=false;} x.lineTo(X(a1),yT(temp(a1))); x.stroke();
  // dråper fra plasket, følger scrollen
  x.fillStyle='#dff6f6'; for(const [c,k] of[[IN,1],[UT,.75]]){ const a=(mn-c)*.62; if(a>0&&a<1.7) for(let i=0;i<20;i++){const u=rnd(i+91)*2-1,v=.55+rnd(i+17)*.6,px=X(c)+u*(m?80:170)*a,py=sea-(v*a*2.1-a*a*2.15)*(m?120:210)*k,r=(m?2:3.2)*(1.5+rnd(i+5)*2)*(1-a/1.9); if(py<sea&&r>0){x.beginPath();x.ellipse(px,py,r*.8,r*1.15,u*a,0,7);x.fill();}} }
  if(kLive){
    // bobler
    if(T<24){x.strokeStyle='rgba(225,250,250,.8)';x.lineWidth=1.6; for(let i=0;i<15;i++){const c=(kt*(.22+rnd(i+3)*.25)+rnd(i+40))%1,py=mix(dy+(m?16:26),sea+10,c),px=dx-(m?12:22)+Math.sin(kt*2+i*2)*7+(rnd(i+70)-.5)*(m?44:90);x.beginPath();x.arc(px,py,2+rnd(i+8)*(m?4:7),0,7);x.stroke();}}
    // damp
    const st=ss(62,80,T); if(st>0){x.lineWidth=m?3:4; for(let i=0;i<4;i++){const c=(kt*.16+i*.25)%1;x.strokeStyle=`rgba(255,226,196,${st*.5*Math.sin(c*Math.PI)})`;x.beginPath();for(let j=0;j<=12;j++){const yy=dy-24-c*46-j*(m?4:6.5),xx=dx-30+i*20+Math.sin(j*.55+kt*1.2+i*2)*(5+j*.5);x[j?'lineTo':'moveTo'](xx,yy);}x.stroke();}}
    x.fillStyle='#fff'; x.beginPath(); x.arc(dx,dy,m?13:20,0,7); x.fill(); x.fillStyle=T>40?'#c9502a':'#127089'; x.beginPath(); x.arc(dx,dy,m?6:9,0,7); x.fill();
    degN.textContent=Math.round(T); degEl.style.transform=`translate3d(${dx+(m?26:46)}px,${dy-degEl.offsetHeight*.5}px,0)`;
    const f=ss(18,60,T), c=hot.map((v,i)=>Math.round(mix(cold[i],v,f))), c2=c.map((v,i)=>Math.round(Math.min(255,v*1.12+[22,18,14][i]))); $('.air').style.background=`linear-gradient(rgb(${c}),rgb(${c2}) ${sea/kh*100}%)`;
    const b=mn<18?0:mn<UT-.4?1:2; beats.forEach((e,i)=>{e.classList.toggle('on',i===b);e.classList.toggle('past',i<b)});
  } else { x.fillStyle='#fff'; x.font=`${m?26:44}px "Krona One"`; x.textAlign='center'; x.fillText('82°',X(m?12:13),yT(82)-22); x.fillText('7°',X(22.4),yT(7)+(m?40:62)); x.fillText('82°',X(m?41:42),yT(82)-22); }
}
let kVis=false;
function kTick(ts){ if(!kVis||document.hidden||still){kRun=false;return;} const r=timeEl.getBoundingClientRect(); kpT=clamp(-r.top/(r.height-innerHeight),0,1); kp+= (kpT-kp)*.16; kt=ts/1000; kDraw(); requestAnimationFrame(kTick); }
const kWake=()=>{ if(!kRun&&kVis&&!still){kRun=true;requestAnimationFrame(kTick);} };
new IntersectionObserver(e=>{kVis=e[0].isIntersecting;kWake();},{rootMargin:'10%'}).observe(timeEl); document.addEventListener('visibilitychange',kWake);

/* ---------- innsiden ---------- */
const spots=[['ovn',64,57.5,'Vedovnen','Fyres med bjørk fra fem om morgenen. Hundre kilo stein holder varmen jevn, og døra har glass så du ser flammene.'],['benk',78.6,59.7,'To benker i osp','Øverst er det varmest, 82 grader. Nede ved føttene er det rundt 60. Osp blir ikke brennhet og flasser ikke.'],['utsikt',54,51.5,'Vinduet mot fjorden','Står akkurat i øyehøyde når du sitter. Utsikten her følger klokkeslettet du har valgt.'],['botte',60,71.6,'Bøtte og øse','Vann med litt bjørk i. Én øse holder lenge, og spør gjerne de andre først.'],['stige',17.8,63.5,'Stigen','Tre trinn, så er du i sjøen. Det er fire meter dypt på flo, og rekkverket er godt å holde i.'],['torv',50,20.5,'Torvtaket','Tjue centimeter jord og gress. Holder på varmen, og måsen liker det altfor godt.']];
const sp=$('#spots'), note=$('#note');
spots.forEach(([k,x,y,t,p],i)=>{ const b=document.createElement('button'); b.type='button'; b.className='spot'; b.style.left=x+'%'; b.style.top=y/1420*1130+'%'; b.setAttribute('aria-label',t); b.setAttribute('aria-pressed',i===0); b.onclick=()=>{ sp.querySelectorAll('button').forEach(q=>q.setAttribute('aria-pressed',q===b)); note.classList.remove('swap'); void note.offsetWidth; note.classList.add('swap'); note.children[0].textContent=t; note.children[1].textContent=p; }; sp.append(b); });
note.children[0].textContent=spots[0][3]; note.children[1].textContent=spots[0][4];

/* ---------- bestilling ---------- */
const form=$('#form');
$('#days').innerHTML=days.map((d,i)=>`<label><input type="radio" name="dag" value="${i}" ${i===state.d?'checked':''} aria-label="${dname(i)}"><span>${i===0?'I dag':names[d.getDay()].slice(0,3)+'.'}<b>${d.getDate()}</b>${mnd[d.getMonth()]}</span></label>`).join('');
function slots(){
  $('#slots').innerHTML=Array.from({length:LAST-OPEN+1},(_,i)=>{const h=i+OPEN,f=free(state.d,h); return `<label><input type="radio" name="tid" value="${h}" ${h===state.h?'checked':''} ${f?'':'disabled'} aria-label="Klokka ${kl(h)}, ${f?pl(f):'ikke ledig'}"><span>${kl(h)}<svg viewBox="0 0 44 8" aria-hidden="true">${Array.from({length:CAP},(_,k)=>`<rect class="${k<f?'f':''}" x="${k*5.6}" width="3.6" height="8"/>`).join('')}</svg></span></label>`;}).join('');
}
function syncForm(){
  let f=free(state.d,state.h); if(!f){ const o=near(state.h,x=>free(state.d,x)>0); if(o&&document.activeElement!==tid&&!dial.classList.contains('drag')&&false) state.h=o; }
  slots(); f=free(state.d,state.h); const p=pris(state.h), all=state.type==='hele', msg=$('#msg');
  $('#pF').textContent=`${kr(p.p)} per person`; $('#pH').textContent=`${kr(p.all)}, opptil ${CAP}`;
  const max=all?CAP:Math.max(1,f); state.n=clamp(state.n,1,max); $('#n').textContent=state.n; $('#minus').disabled=state.n<=1; $('#plus').disabled=state.n>=max;
  let ok=f>0, m='';
  if(!f){ const o=near(state.h,x=>free(state.d,x)>0); m=`Kl. ${kl(state.h)} er det ikke plass.`+(o?` Nærmeste ledige er kl. ${kl(o)}.`:' Prøv en annen dag.'); }
  else if(all&&f<CAP){ ok=false; const o=near(state.h,x=>free(state.d,x)===CAP); m=`Kl. ${kl(state.h)} er det noen der fra før.`+(o?` Hele badstua er ledig kl. ${kl(o)}.`:' Hele badstua er ledig en annen dag.'); }
  else if(!all) m=state.n>=f?`Da tar dere ${f===1?'den siste plassen':'resten av plassene'}.`:`${cap(pl(f))} kl. ${kl(state.h)}. Prisen er lavere før kl. 12.`; else m='Da har dere badstua for dere selv.';
  msg.textContent=m; state.ok=ok; state.sum=all?p.all:p.p*state.n;
  $('#sumTxt').textContent=`${cap(dname(state.d))} kl. ${kl(state.h)}`; $('#sum').textContent=ok?kr(state.sum):'Velg en annen time';
}
form.addEventListener('change',e=>{ const {name,value}=e.target; if(name==='dag'){state.d=+value; drawHours(); if(!free(state.d,state.h)){const o=near(state.h,x=>free(state.d,x)>0); if(o){state.h=o; clock.to=o; tid.value=o;}} say(); syncForm(); wake(); if(still)setHour(state.h);} else if(name==='tid'){ setHour(+value); syncForm(); $(`#slots input[value="${value}"]`).focus({preventScroll:true}); themeMeta(); } else if(name==='type'){state.type=value; syncForm();} });
$('#minus').onclick=()=>{state.n--;syncForm()}; $('#plus').onclick=()=>{state.n++;syncForm()};
form.addEventListener('submit',e=>{ e.preventDefault(); const N=form.navn,E=form.epost,bn=!N.value.trim(),be=!/^\S+@\S+\.\S+$/.test(E.value.trim()); N.setAttribute('aria-invalid',bn);E.setAttribute('aria-invalid',be);
  if(!state.ok){$('#err').textContent='Velg en time som er ledig først.';$('#msg').scrollIntoView({block:'center'});return;}
  if(bn||be){$('#err').textContent=bn&&be?'Vi trenger navn og e-post.':bn?'Hva heter du?':'E-posten ser ikke helt riktig ut.';(bn?N:E).focus();return;}
  $('#err').textContent=''; $('#doneH').textContent=`Sees ${dname(state.d)} kl. ${kl(state.h)}`;
  const row=[['Navn',N.value.trim()],['Time',state.type==='hele'?'Hele badstua':'Fellestime'],['Antall',state.n===1?'1 person':`${state.n} personer`],['Møt opp',`Kl. ${kl(state.h-1)}.45 ved det røde naustet`],['Pris',kr(state.sum)]];
  $('#doneL').replaceChildren(...row.map(([a,b])=>{const d=document.createElement('div'),t=document.createElement('dt'),v=document.createElement('dd');t.textContent=a;v.textContent=b;d.append(t,v);return d;}));
  form.hidden=true; const D=$('#done'); D.hidden=false; D.focus({preventScroll:true}); D.scrollIntoView({block:'center',behavior:still?'auto':'smooth'});
  if(sc&&!still) for(let i=0;i<4;i++) setTimeout(()=>sc.rip.push({x:sc.cam.sx*17-4+i*2.6,z:12.5-i%2,t:sc.S.time,a:1.2}),i*170);
});
$('#again').onclick=()=>{ $('#done').hidden=true; form.hidden=false; form.reset(); state.type='felles'; form.querySelector(`[name=dag][value="${state.d}"]`).checked=true; syncForm(); $('#h-book').scrollIntoView({block:'center'}); form.querySelector('[name=dag]:checked').focus({preventScroll:true}); };

/* ---------- pakkelista, meny ---------- */
$('#pack').addEventListener('change',()=>{ const n=document.querySelectorAll('#pack :checked').length; $('#packed').textContent=['Kryss av mens du pakker.','Godt i gang.','Halvveis.','Nesten der.','Klar. Da er det bare å komme.'][n]; });
const top_=$('.top'), burger=$('.burger'); const menu=o=>{top_.classList.toggle('open',o);burger.setAttribute('aria-expanded',o);burger.firstElementChild.textContent=o?'Lukk':'Meny';};
burger.onclick=()=>menu(!top_.classList.contains('open')); $('#meny').addEventListener('click',e=>{if(e.target.closest('a'))menu(false)}); addEventListener('keydown',e=>{if(e.key==='Escape'&&top_.classList.contains('open')){menu(false);burger.focus();}});

/* ---------- start ---------- */
paint(19); drawHours(); say(); syncForm(); kSize(); onScroll();
const cur=$('#days input:checked'); if(cur) $('#days').scrollLeft=Math.max(0,cur.parentElement.offsetLeft-90);
const md=$('.map-draw'); md.scrollLeft=(md.scrollWidth-md.clientWidth)*.93;
document.fonts.ready.then(()=>{drawHours();kDraw();});
let rw=0; addEventListener('resize',()=>{ drawHours(); if(innerWidth!==rw||Math.abs(kh-innerHeight)>120){rw=innerWidth;} size(); kSize(); utsiktOk=false; if(still) render(); });
calm.addEventListener('change',()=>{ still=calm.matches; kSize(); render(); wake(); kWake(); });
new IntersectionObserver(e=>{ if(e[0].isIntersecting&&!sceneVis) utsikt(); }).observe($('.cut'));
try{
  sc=await createScene($('#scene'),{word:'SKODDA',preserve:true}); root.classList.add('gl'); size(); sc.S.time=still?14:3; render(); if(still) utsikt(),render(); wake();
  $('#scene').addEventListener('webglcontextlost',e=>{e.preventDefault();sc=null;root.classList.remove('gl');root.classList.add('nogl');});
}catch(e){ root.classList.add('nogl'); }

/* ---------- opptak: seks sekunder i løkke, styrt av en fast klokke ---------- */
if(demo){
  const st=document.createElement('style'); st.textContent='.bv-bar,.top,.lead,.hint,.dock-row .cta,.mood{display:none!important}.hero{min-height:100svh}html{scrollbar-width:none}'; document.head.append(st); scale=1; dispatchEvent(new Event('resize'));
  // 06.30 -> 14 -> 19 -> 23 -> tilbake
  const key=[[0,6.6],[1.5,11.5],[3.1,19],[4.5,23.2],[5.0,23.2],[6,6.6]];
  window.__demo=async t=>{ t=((t%6)+6)%6; let i=0; while(i<key.length-2&&t>key[i+1][0]) i++; const [a,A]=key[i],[b,B]=key[i+1]; const back=i===4;
    // døgnet lukkes gjennom natta: 23.2 -> 24.2 | 4.8 -> 6.6
    const u=ss(a,b,t); let h=mix(A,B,u); if(back) h=u<.42?mix(23.2,24.2,u/.42):mix(4.8,6.6,(u-.42)/.58);
    clock.t=clock.to=h; paint(h); place(); say(); $('#thumbT').textContent=kl(clamp(Math.round(h),5,24)); thumb.style.fontSize='';
    const w=t/6; sc.S.lift=1; sc.rip.length=0; [[.4,300,560],[1.3,520,600],[2.2,860,640],[3.4,420,590],[4.6,250,620]].forEach(([s,x,y])=>{const age=((t-s)%6+6)%6; if(age<4.5){sc.S.time=0; const n=sc.rip.length; sc.drop(x/1200*innerWidth,y/750*innerHeight,1.3); if(sc.rip.length>n) sc.rip[n].age=age;}});
    // to faser av vannet blandes, så slutten møter starten
    const g=sc.gl, c2=window.__c2||(window.__c2=(()=>{const c=document.createElement('canvas');c.style.cssText='position:absolute;inset:0;width:100%;height:100%';wrap.append(c);return c;})());
    const cv=g.canvas; if(c2.width!==cv.width||c2.height!==cv.height){c2.width=cv.width;c2.height=cv.height;} const x=c2.getContext('2d');
    const pass=(T,al)=>{ sc.S.time=T; sc.rip.forEach(r=>r.t=T-r.age); render(); x.globalAlpha=al; x.drawImage(cv,0,0); };
    pass(20+t,1); const f=ss(4.6,6,t); if(f>0) pass(14+t,f); x.globalAlpha=1; };
  await window.__demo(3.1);
}
