import{lagBlekk}from'./blekk.js';import{lagHud,S}from'./hud.js';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],R=document.documentElement;
const ro=matchMedia('(prefers-reduced-motion:reduce)').matches,DEMO=R.classList.contains('demo'),mobil=innerWidth<700;
const M={maake:['Måke med snus','Runa',13,3400],bolle:['Kniv i kanelbolle','Runa',12,3200],makrell:['Makrell','Runa',12,2900],fyrstikk:['Fyrstikk','Runa',8,1900],moll:['Møll','Iben',14,4200],nellik:['Nellik','Iben',11,3100],reke:['Reke','Iben',9,2600],paraply:['Vrengt paraply','Iben',10,2700],hoggorm:['Hoggorm','Tormod',13,3900],krabbe:['Krabbe som ser deg','Tormod',12,3800],nokkel:['Båtnøkkel med kork','Tormod',10,2800],ostehovel:['Ostehøvel','Tormod',9,2400]};
const kr=n=>n.toString().replace(/\B(?=(\d{3})+$)/g,'\u00a0')+'\u00a0kr';
// ---- motiver som alfa-kart ----
const raster=new Map();
function hent(id){if(!raster.has(id))raster.set(id,(async()=>{const im=new Image();im.src=`motiv/${id}.svg`;await im.decode();const c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,16,16,S-32,S-32);const d=x.getImageData(0,0,S,S).data,a=new Uint8Array(S*S);for(let i=0;i<a.length;i++)a[i]=d[i*4+3];return a})());return raster.get(id)}
const halv=(a,n)=>{const h=n>>1,o=new Uint8Array(h*h);for(let y=0;y<h;y++)for(let x=0;x<h;x++){const i=y*2*n+x*2;o[y*h+x]=(a[i]+a[i+1]+a[i+n]+a[i+n+1])>>2}return o};
const slor=(a,n,r)=>{const t=new Float32Array(n*n),o=new Float32Array(n*n),q=2*r+1;for(let y=0;y<n;y++){let s=0;for(let x=-r;x<n;x++){s+=(x+r<n?a[y*n+x+r]:0)-(x-r-1>=0?a[y*n+x-r-1]:0);if(x>=0)t[y*n+x]=s/q}}for(let x=0;x<n;x++){let s=0;for(let y=-r;y<n;y++){s+=(y+r<n?t[(y+r)*n+x]:0)-(y-r-1>=0?t[(y-r-1)*n+x]:0);if(y>=0)o[y*n+x]=s/q}}return o};
const hudkart=new Map();
async function hudMotiv(id){if(hudkart.has(id))return;const a=await hent(id),b=halv(a,S),c=halv(b,S/2),g=slor(slor(b,S/2,2),S/2,2),u=new Uint8Array(g.length);for(let i=0;i<g.length;i++)u[i]=Math.min(255,g[i]*1.28);hudkart.set(id,{nivå:[a,b,c],gammel:u})}

// ---- blekket ----
const cv=$('#blekk'),scene=$('.scene'),h1=$('#tittel'),be=$$('[data-be]');let blekk=null;
if(!ro)try{blekk=lagBlekk(cv,{mobil})}catch(e){}
const rekke=['moll','makrell','hoggorm','maake','krabbe'];
const kl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=kl((x-a)/(b-a));return x*x*(3-2*x)};
const merk=id=>be.forEach(b=>b.setAttribute('aria-pressed',b.dataset.be===id));
if(!blekk){R.classList.add('uten-gl');cv.remove();be.forEach(b=>b.addEventListener('click',()=>{merk(b.dataset.be);$('img',scene).src=`motiv/${b.dataset.be}.svg`;$('img',scene).alt='Tegning: '+M[b.dataset.be][0].toLowerCase()}));if(DEMO)window.__demo=()=>{}}
else startBlekk();
async function startBlekk(){
 const st=blekk.st;let W,H,kvalitet=1,pr;
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();stopp=true;document.body.classList.remove('blekk-pa');cv.style.display='none'});
 await Promise.all([document.fonts.load('100px Oi','Blekksøl'),document.fonts.load('18px Albert','a')]).catch(()=>{});
 const maks=()=>Math.min(devicePixelRatio||1,mobil?1.5:2);
 function ordbilde(){const f=getComputedStyle(h1),r=h1.getBoundingClientRect(),q=Math.min(2,maks()*1.2),c=document.createElement('canvas'),pad=r.height*.2;c.width=Math.min(4096,Math.round(r.width*q));c.height=Math.round((r.height+pad*2)*q);const x=c.getContext('2d'),fx=c.width/r.width;
  for(const e of $$('span',h1)){const b=e.getBoundingClientRect();x.font=`${f.fontSize} Oi`;if('letterSpacing'in x)x.letterSpacing=f.letterSpacing;const t=x.measureText(e.textContent),h=t.fontBoundingBoxAscent+t.fontBoundingBoxDescent;x.setTransform(fx*b.width/(e.offsetWidth||b.width),0,0,q*b.height/h,(b.left-r.left)*fx,(b.top-r.top+pad)*q);x.fillText(e.textContent,0,t.fontBoundingBoxAscent)}
  blekk.ord(c);ordPad=pad}
 let ordPad=0;
 function mål(){W=innerWidth;H=innerHeight;pr=maks()*kvalitet;blekk.storrelse(W,H,pr);ordbilde();plasser()}
 function plasser(){const a=scene.getBoundingClientRect(),b=h1.getBoundingClientRect();const s=a.width*1.02;st.mrect=[(a.left+a.width/2)/W,(a.top+a.height/2)/H,s/W,s/H];st.orect=[b.left,b.top-ordPad,b.width,b.height+ordPad*2];
  const hb=$('.hero').getBoundingClientRect();heroSynlig=hb.bottom>60;st.dyp=ss(.12,.62,hb.bottom/H);st.harMot=heroSynlig?1:0;st.harOrd=heroSynlig?1:0;
  const f=st.fri;f.fill(0);if(W>760)$$('.hero-tekst,.be').forEach((e,i)=>{const r=e.getBoundingClientRect();f.set([r.left+r.width/2,r.top+r.height/2,r.width/2-6,r.height/2-6],i*4)});else{const r=$('.hero-tekst').getBoundingClientRect(),q=$('.be').getBoundingClientRect();f.set([W/2,(r.top+r.bottom)/2,W/2,r.height/2],0);f.set([W/2,(q.top+q.bottom)/2,W/2,q.height/2-4],4)}
  const t=$('.topp').getBoundingClientRect();f.set([W/2,t.top+26,W/2,18],8)}
 let heroSynlig=true,stopp=false;
 blekk.motiv('moll',await hent('moll'));let naa='moll';mål();document.body.classList.add('blekk-pa');addEventListener('resize',()=>{clearTimeout(mål.t);mål.t=setTimeout(mål,120)});
 const FORM=3.0;
 if(DEMO){await Promise.all(['makrell','moll'].map(async i=>blekk.motiv(i,await hent(i))));
  let sist=-1;const DT=1/40;
  const steg=i=>{const t=i*DT;const halvdel=t<3?0:1,u=t-halvdel*3,id=halvdel?(u<1.02?'makrell':'moll'):(u<1.02?'moll':'makrell');blekk.motiv(id);if(id!==naa){naa=id;merk(id)}
   const mx=st.mrect[0],my=st.mrect[1],b=halvdel?-1:1;
   if(u<1.02){st.form=1;st.samle=0;st.svinnR=.35;st.svinnG=.25;st.heles=0;const p=x=>[mx+b*(-.30+.62*x),my-.12+.26*Math.sin(x*3.3+(halvdel?1.6:0))];if(u>.06&&u<.82){const a=p((u-.06)/.76),c=p((u-.06-DT)/.76);blekk.drag(c[0],c[1],a[0],a[1],b*1.7,Math.cos(u*5)*1.3,{rad:.062,frad:.05,riv:.8,sv:.012,gr:.035})}
    blekk.steg(DT,{alt:u>.5?(u-.5)/.5:0})}
   else{const q=(u-1.02);st.form=kl(q/1.5);st.samle=1-ss(.8,1.5,q);st.svinnR=.4+ss(.35,1.3,q)*6;st.svinnG=.5+ss(.6,1.5,q)*6;st.heles=0;blekk.steg(DT,{nullstill:1})}};
  window.__demo=t=>{const m=Math.round((((t%6)+6)%6)/DT);plasser();if(m<sist||sist<0||m-sist>80){blekk.tom();st.tid=0;st.form=1;st.samle=0;sist=0;blekk.motiv('moll')}for(;sist<m;sist++)steg(sist);if(m===0){st.form=1;st.samle=0}blekk.tegn();blekk.gl.finish()};
  window.__demo(0);return}
 // ---- vanlig drift ----
 let løkke=0,forrige=0,uro=0,pause=false,ventId=null,tFase=0,modus='hold',tHold=0,sisteScroll=scrollY,treg=0,peker=null;
 const lyst=async id=>{ventId=id;hent(id).then(a=>{blekk.motiv(id,a);blekk.motiv(naa)});merk(id);if(modus!=='opp'){modus='opp';tFase=0}vekk()};
 be.forEach(b=>b.addEventListener('click',()=>{if(pause)settPause(false);lyst(b.dataset.be)}));
 const pk=$('.pause');const settPause=p=>{pause=p;pk.setAttribute('aria-pressed',p);if(p){modus='hold';st.form=1;st.samle=0;blekk.tom();blekk.tegn()}else vekk()};pk.addEventListener('click',()=>settPause(!pause));
 const dytt=(x,y)=>{if(pause)return;const n=performance.now();if(peker&&n-peker.t<140){const dt=Math.max(.008,(n-peker.t)/1000),dx=(x-peker.x)/W,dy=(y-peker.y)/H;if(Math.abs(dx)+Math.abs(dy)<.0006)return;kø.push([peker.x/W,peker.y/H,x/W,y/H,kl(dx*W/H/dt,-3,3),kl(dy/dt,-3,3)])}peker={x,y,t:n};vekk()};const kø=[];
 addEventListener('pointermove',e=>{if(e.pointerType!=='touch')dytt(e.clientX,e.clientY)},{passive:true});addEventListener('touchmove',e=>dytt(e.touches[0].clientX,e.touches[0].clientY),{passive:true});addEventListener('touchend',()=>peker=null,{passive:true});
 addEventListener('scroll',vekk,{passive:true});document.addEventListener('visibilitychange',()=>{if(!document.hidden)vekk()});
 function vekk(){uro=performance.now();if(!løkke&&!document.hidden&&!stopp&&!pause){forrige=0;løkke=requestAnimationFrame(rute)}}
 async function rute(n){løkke=0;if(stopp||document.hidden||pause)return;const ekte=forrige?(n-forrige)/1000:1/60;forrige=n;const dt=Math.min(ekte,1/30);
  // for tungt? skru ned oppløsningen
  treg=ekte>.027?treg+1:Math.max(0,treg-.5);if(treg>45&&pr>.95){kvalitet=Math.max(kvalitet*.8,.9/maks());treg=0;pr=maks()*kvalitet;blekk.storrelse(W,H,pr)}
  const ds=scrollY-sisteScroll;sisteScroll=scrollY;plasser();if(ds)st.rull=[0,ds/H];
  const q={};
  if(heroSynlig){tFase+=dt;
   if(modus==='hold'){st.form=1;st.samle=0;st.svinnR=.55;st.svinnG=.4;st.heles=.32;tHold+=dt;if(tHold>(mobil?8:10)){const i=rekke.indexOf(naa);lyst(rekke[(i+1)%rekke.length])}}
   if(modus==='opp'){st.heles=0;q.alt=kl(tFase/.9);if(tFase<dt*1.5){for(let i=0;i<5;i++){const a=i*1.257+Math.random(),x=st.mrect[0]+Math.cos(a)*st.mrect[2]*.24,y=st.mrect[1]+Math.sin(a)*st.mrect[3]*.24;blekk.drag(x,y,x+Math.cos(a+1.7)*.05,y+Math.sin(a+1.7)*.05,Math.cos(a+1.7)*1.1,Math.sin(a+1.7)*1.1,{rad:.09})}}
    if(tFase>1.15){const a=await hent(ventId);blekk.motiv(ventId,a);naa=ventId;modus='saml';tFase=0;st.form=0;q.alt=0;q.nullstill=1}}
   if(modus==='saml'){st.form=kl(tFase/(FORM-.7));st.samle=1-ss(1.4,2.6,tFase);st.svinnR=.35+ss(1.1,2.4,tFase)*4;st.svinnG=.35+ss(1.3,2.6,tFase)*3;st.heles=.5;q.nullstill=tFase<.05?1:0;if(tFase>FORM){modus='hold';tHold=0}}
  }else{st.svinnR=1.1;st.svinnG=.75;st.heles=1;st.samle=0}
  for(const[a,b,c,d,kx,ky]of kø.splice(0,6)){const s=kl(Math.hypot(kx,ky)*1.4);if(heroSynlig&&modus==='hold'&&tHold>5)tHold=5;blekk.drag(a,b,c,d,kx,ky,{rad:mobil?.05:.045,frad:.06,riv:.35+s*.65,sv:.012+s*.05,gr:.03+s*.07})}
  blekk.steg(dt,q);blekk.tegn();
  if(heroSynlig||n-uro<4500)løkke=requestAnimationFrame(rute);else{blekk.tom();blekk.tegn()}}
 vekk()}

// ---- toppmeny ----
const topp=$('.topp'),nav=$('#nav'),mk=$('.menyknapp');mk.addEventListener('click',()=>{const a=nav.classList.toggle('aapen');mk.setAttribute('aria-expanded',a)});nav.addEventListener('click',()=>{nav.classList.remove('aapen');mk.setAttribute('aria-expanded',false)});addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('aapen')){nav.classList.remove('aapen');mk.setAttribute('aria-expanded',false);mk.focus()}});
new IntersectionObserver(e=>topp.classList.toggle('oppe',e[0].isIntersecting)).observe(h1);

// ---- flash-ark ----
const ark=$$('.ark'),bunke=$('.bunke');let øv=0;
function vis(i,anim=true){i=(i+3)%3;if(i===øv&&anim)return;const g=ark[øv];øv=i;if(anim&&!ro){g.classList.remove('ut');void g.offsetWidth;g.classList.add('ut');g.addEventListener('animationend',()=>{g.classList.remove('ut');g.style.removeProperty('--dx')},{once:true})}
 const bak=g===ark[i]?[(i+1)%3,(i+2)%3]:[[0,1,2].find(k=>k!==i&&ark[k]!==g),ark.indexOf(g)];ark.forEach((a,k)=>{a.dataset.plass=k===i?0:1+bak.indexOf(k);$$('a',a).forEach(l=>k===i?l.removeAttribute('tabindex'):l.tabIndex=-1);k===i?a.removeAttribute('aria-hidden'):a.setAttribute('aria-hidden',true)});$$('[data-ark]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.ark===i))}
vis(0,false);$$('[data-ark]').forEach(b=>b.addEventListener('click',()=>vis(+b.dataset.ark)));$('[data-bla]').addEventListener('click',()=>vis(øv+1));
{let x0=null,y0,dx=0,drar=false;bunke.addEventListener('dragstart',e=>e.preventDefault());bunke.addEventListener('pointerdown',e=>{x0=e.clientX;y0=e.clientY;dx=0;drar=false});addEventListener('pointermove',e=>{if(x0===null)return;dx=e.clientX-x0;if(!drar&&Math.abs(dx)>10&&Math.abs(dx)>Math.abs(e.clientY-y0)){drar=true;ark[øv].classList.add('dras')}if(drar)ark[øv].style.setProperty('--dx',dx*.8+'px')});const slutt=()=>{if(x0===null)return;x0=null;const a=ark[øv];a.classList.remove('dras');if(drar&&Math.abs(dx)>70)vis(øv+(dx<0?1:2));else a.style.removeProperty('--dx');setTimeout(()=>drar=false,30)};addEventListener('pointerup',slutt);addEventListener('pointercancel',slutt);bunke.addEventListener('click',e=>{if(drar){e.preventDefault();e.stopPropagation()}},true)}

// ---- prøv på huden ----
const hud=$('#hud'),hank=$('.hank');const pris=()=>{const[,,c0,p]=M[H.st.motiv];return Math.max(1400,Math.round(p*Math.pow(H.st.cm/c0,1.25)/100)*100)};const sted=()=>H.st.del==='arm'?'underarmen':'leggen',cmT=()=>String(H.st.cm).replace('.',',')+' cm';
const H=lagHud(hud,{motiv:id=>hudkart.get(id),endret(st,p){hank.style.transform=`translate(${p.x}px,${p.y}px)`;$('#cm').value=st.cm;$('#vri').value=st.vri;$('#ut-cm').textContent=cmT();$('#ut-vri').textContent=st.vri+'°';$('#ut-alder').textContent=st.alder?st.alder+' år':'helt ny';$('#valgt').textContent=M[st.motiv][0];const inf=`av ${M[st.motiv][1]}, ${cmT()} på ${sted()}`;if($('#valgt-info').textContent!==inf)$('#valgt-info').textContent=inf;$('#valgt-pris').textContent=kr(pris());oppdater()}});
async function velg(id){const[,,cm]=M[id];await hudMotiv(id);$(`[name=motiv][value=${id}]`).checked=true;H.sett({motiv:id,cm});hud.setAttribute('aria-label',`Tegnet hud med ${M[id][0].toLowerCase()} på. Flytt motivet med piltastene.`)}
$$('[name=motiv]').forEach(r=>r.addEventListener('change',()=>velg(r.value)));$$('[name=del]').forEach(r=>r.addEventListener('change',()=>H.sett({del:r.value})));
$$('[name=tone]').forEach(r=>r.addEventListener('change',()=>{H.sett({tone:r.value});R.style.setProperty('--hud',r.value)}));
$('#cm').addEventListener('input',e=>H.sett({cm:+e.target.value}));$('#vri').addEventListener('input',e=>H.sett({vri:+e.target.value}));$('#alder').addEventListener('input',e=>H.sett({alder:+e.target.value}));
hank.addEventListener('pointerdown',e=>{hank.setPointerCapture(e.pointerId);const f=m=>H.hank(m.clientX,m.clientY),s=()=>{hank.removeEventListener('pointermove',f)};hank.addEventListener('pointermove',f);hank.addEventListener('pointerup',s,{once:true});hank.addEventListener('pointercancel',s,{once:true})});
$$('[data-motiv]').forEach(a=>a.addEventListener('click',()=>velg(a.dataset.motiv)));
let hudKlar=false;new IntersectionObserver((e,o)=>{if(e[0].isIntersecting&&!hudKlar){hudKlar=true;o.disconnect();H.storrelse();velg(H.st.motiv)}},{rootMargin:'900px'}).observe(hud);addEventListener('resize',()=>{if(hudKlar)H.storrelse()});

// ---- time ----
const JOBB={Runa:[2,3,4],Iben:[3,4,5],Tormod:[4,5,6]},UKE=['søndag','mandag','tirsdag','onsdag','torsdag','fredag','lørdag'],MND=['januar','februar','mars','april','mai','juni','juli','august','september','oktober','november','desember'];
const TID=['11:00','13:30','16:00'];const lang=d=>`${UKE[d.getDay()]} ${d.getDate()}. ${MND[d.getMonth()]}`;let hos='',dato=null,tid=null;
const FRI=['24.12','25.12','26.12','31.12','1.1','1.5','17.5'];
const opptatt=(d,i)=>(d.getDate()*7+d.getMonth()*5+i*11+hos.length)%5<2;
function oppdater(){const n=M[H.st.motiv];$('#t-navn').textContent=n[0];$('#t-info').textContent=`${cmT()} på ${sted()}, satt av ${n[1]}`;$('#t-pris').textContent=kr(pris());if(n[1]!==hos){hos=n[1];$$('.hos').forEach(e=>e.textContent=hos);dager()}clearTimeout(oppdater.t);oppdater.t=setTimeout(()=>H.utsnitt($('#snap')),180)}
function dager(){const b=$('#dager');b.textContent='';dato=null;tid=null;const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+2);let n=0;while(n<6){if(JOBB[hos].includes(d.getDay())&&!FRI.includes(d.getDate()+'.'+(d.getMonth()+1))){const e=new Date(d),l=document.createElement('label');l.className='valg';l.innerHTML=`<input type="radio" name="dag" value="${n}"><span>${UKE[e.getDay()].slice(0,3)}<b>${e.getDate()}. ${MND[e.getMonth()].slice(0,3)}</b></span>`;const i=$('input',l);i.setAttribute('aria-label',lang(e));i.addEventListener('change',()=>{dato=e;tider()});b.append(l);if(!n){i.checked=true;dato=e}n++}d.setDate(d.getDate()+1)}tider()}
function tider(){const b=$('#tider');b.textContent='';tid=null;TID.forEach((t,k)=>{const o=opptatt(dato,k)&&!(k===2&&opptatt(dato,0)&&opptatt(dato,1)),l=document.createElement('label');l.className='valg';l.innerHTML=`<input type="radio" name="tid" value="${t}"${o?' disabled':''}><span>${t}</span>`;const i=$('input',l);if(o)i.setAttribute('aria-label',t+', opptatt');i.addEventListener('change',()=>tid=t);if(!o&&!tid){i.checked=true;tid=t}b.append(l)})}
if(!hos){hos='Runa';dager()}
const feil=(id,t)=>{const e=$('#'+id);$('#'+id+'-f').textContent=t;t?(e.setAttribute('aria-invalid',true),e.setAttribute('aria-describedby',id+'-f')):(e.removeAttribute('aria-invalid'));return!t};
function alder(){const v=$('#fodt').value;if(!v)return'Vi må vite når du er født.';const[y,m,d]=v.split('-').map(Number),f=new Date(y+18,m-1,d,0),naa=new Date();if(y<1900||new Date(y,m-1,d)>naa)return'Sjekk årstallet.';if(f>dato)return`Du fyller 18 ${lang(f)} ${f.getFullYear()}. Da er du hjertelig velkommen.`;return''}
$('#skjema').addEventListener('submit',e=>{e.preventDefault();const n=$('#navn').value.trim(),m=$('#epost').value.trim();const ok=[['navn',feil('navn',n?'':'Hva heter du?')],['epost',feil('epost',/^\S+@\S+\.\S+$/.test(m)?'':'Skriv en e-postadresse vi kan svare på.')],['fodt',feil('fodt',alder())]];const f=ok.find(q=>!q[1]);if(f){$('#'+f[0]).focus();return}
 const k=$('#kvittering'),p=pris(),t=M[H.st.motiv];k.innerHTML=`<h3></h3><canvas width="780" height="450" role="img" aria-label="Motivet på huden"></canvas><dl></dl><p class="konsept"><b>Dette er et konsept, så ingenting er sendt, lagret eller betalt.</b></p><p>Hadde det vært ekte, ville ${t[1]} skrevet ut sjablongen kvelden før. Spis frokost.</p><button class="knapp mork" type="button">Endre timen</button>`;
 $('h3',k).textContent=`Vi sees, ${n.split(/\s+/)[0]}`;const dl=$('dl',k);for(const[a,b]of[['Motiv',t[0]],['Plass',`${cmT()} på ${sted()}`],['Hos',t[1]],['Når',`${lang(dato)} kl. ${tid}`],['Pris',kr(p)],['Depositum',kr(500)],['Igjen på dagen',kr(p-500)]]){const r=document.createElement('div'),x=document.createElement('dt'),y=document.createElement('dd');x.textContent=a;y.textContent=b;r.append(x,y);dl.append(r)}
 H.utsnitt($('canvas',k));$('#skjema').hidden=true;$('#skjema').style.display='none';k.hidden=false;k.focus({preventScroll:true});$('#time').scrollIntoView({behavior:ro?'auto':'smooth'});
 $('button',k).addEventListener('click',()=>{k.hidden=true;$('#skjema').hidden=false;$('#skjema').style.display='';$('#navn').focus()})});
