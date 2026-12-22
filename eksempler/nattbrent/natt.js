/* Natta i brenneriet: gata, brenneriet og brennekurva, styrt av hvor langt du har rullet. */
import { KAFFER } from './bags.js';
const kl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (a, b, x) => { const t = kl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const rnd = s => { const v = Math.sin(s * 127.1) * 43758.5453; return v - Math.floor(v); };

function hus(x, w, h, tak, c, lys, seed) {
  const y = 735 - h, m = x + w / 2; let v = '';
  const n = Math.max(1, Math.floor(w / 42)), rad = Math.max(1, Math.floor(h / 62)), g = w / n;
  for (let r = 0; r < rad; r++) for (let i = 0; i < n; i++) {
    const vx = x + g * i + g / 2 - 9, vy = y + 16 + r * 56, k = rnd(seed * 31 + r * 7 + i * 3);
    v += `<rect x="${vx}" y="${vy}" width="18" height="26" fill="#0a0f30"/>${k > .35 ? `<g class="vindu" data-av="${(.05 + rnd(seed + r * 13 + i * 5) * .3).toFixed(2)}" data-paa="${(.8 + rnd(seed * 3 + i + r) * .16).toFixed(2)}"><rect x="${vx}" y="${vy}" width="18" height="26" fill="${k > .8 ? '#ffd98a' : '#f7a945'}"/></g>` : ''}<path d="M${vx + 9} ${vy}v26M${vx} ${vy + 10}h18" stroke="${c}" stroke-width="2"/>`;
  }
  return `<path d="M${x} 735V${y}L${m} ${y - tak}L${x + w} ${y}V735z" fill="${c}"/><path d="M${m} ${y - tak}L${x + w} ${y}V735H${m + w * .5 - 7}V${y + 2}z" fill="${lys}" opacity=".5"/>
  <path d="M${x - 7} ${y + 3}L${m} ${y - tak - 6}L${x + w + 7} ${y + 3}" fill="none" stroke="${lys}" stroke-width="7" stroke-linejoin="round"/><path d="M${m + w * .18} ${y - tak * .62}v${-tak * .5}h13v${tak * .5 + 13}z" fill="${c}"/>${v}`;
}
function mur(x, y, w, h) {
  let s = '';
  for (let r = 0; r * 11 < h; r++) for (let i = -1; i * 27 < w; i++) {
    const bx = Math.max(x, x + i * 27 + (r % 2 ? 13 : 0)), be = Math.min(x + w, x + i * 27 + (r % 2 ? 13 : 0) + 25); if (be - bx < 3) continue;
    const k = rnd(r * 57 + i * 13); if (k > .32) s += `<rect x="${bx}" y="${y + r * 11}" width="${be - bx}" height="9.500" fill="${k > .85 ? '#8c3f34' : k > .6 ? '#6f2f31' : '#7b3631'}"/>`;
  }
  return s;
}
const minipose = (x, y, c, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M2 0h14l2 6v21H0V6z" fill="${c}"/><path d="M2 0h14l.6 3H1.400z" fill="#000" opacity=".25"/><path d="M13 3h3l2 4v20h-4z" fill="#000" opacity=".2"/><rect x="3" y="16" width="11" height="8" fill="#fff1d8"/></g>`;

const sykkel = `<g id="n-sykkel"><ellipse cx="66" cy="26" rx="110" ry="6" fill="#000" opacity=".35"/>
 <g fill="none" stroke="#0b0d1c" stroke-width="5">${[-14, 132].map(x => `<g><circle cx="${x}" cy="0" r="${x < 0 ? 24 : 18}" ${x > 0 ? 'transform="translate(0 6)"' : ''}/><g class="hjul" stroke-width="1.600" stroke="#9fa8d8" ${x > 0 ? 'data-y="6"' : ''}><path d="${x < 0 ? `M${x - 22} 0h44M${x} -22v44M${x - 15} -15l30 30M${x + 15} -15l-30 30` : `M${x - 16} 6h32M${x} -10v32M${x - 11} -5l22 22M${x + 11} -5l-22 22`}"/></g></g>`).join('')}</g>
 <path d="M-14 0L8-6L-2-46M8-6L42-52M8-6H58L118 4M-14 0L-2-40M42-58L58-6M34-60h16" stroke="#e0482f" stroke-width="5.500" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
 <path d="M54-46h70l-8 42H60z" fill="#2f49cf"/><path d="M54-46h70l-1.500 8H55z" fill="#4b66ea"/><path d="M108-46h16l-8 42h-14z" fill="#1c2f9c"/>
 ${KAFFER.slice(0, 4).map((k, i) => minipose(56 + i * 16.500, -70 + (i % 2) * 3, k.farge, .92)).join('')}<path d="M54-46h70l-1 5H55z" fill="#4b66ea"/>
 <path d="M-12-48h20" stroke="#0b0d1c" stroke-width="7" stroke-linecap="round"/>
 <path d="M0-54L22-30L12-2" stroke="#0e1538" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 0h14" stroke="#f1e4cf" stroke-width="7" stroke-linecap="round"/>
 <path d="M-12-54c-2-20 6-42 20-50 9-4 18 2 16 12L14-52z" fill="#ffbf4a"/><path d="M-12-54c-2-20 6-42 20-50-6 16-6 34-8 50z" fill="#d98a1c"/><path d="M-5-70l22-3" stroke="#fff6df" stroke-width="4"/>
 <path d="M16-92L30-74L46-66" stroke="#ffbf4a" stroke-width="9.500" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="47" cy="-65" r="5" fill="#d79a78"/>
 <path d="M15-104l8 0 2-8h-11z" fill="#c98a68"/><path d="M12-124c0-8 20-9 22 1l3 6-3 2c0 8-5 10-12 9-7-2-10-9-10-18z" fill="#d79a78"/><path d="M8-120c-2-18 28-20 29-4l-5 2c-9-2-16 0-24 2z" fill="#e0482f"/><path d="M8-120c4 4 3 9 5 12l-5-3c-2-4-2-6 0-9z" fill="#3a1a12"/>
 <path d="M60-56l170-26v80z" fill="url(#n-lykt)" class="lykt"/></g>`;

const SCENE = () => `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice"><defs>
<linearGradient id="n-kveld" x2="0" y2="1"><stop offset="0" stop-color="#0d1240"/><stop offset=".5" stop-color="#26296f"/><stop offset=".82" stop-color="#7c3f6c"/></linearGradient>
<linearGradient id="n-natt" x2="0" y2="1"><stop offset="0" stop-color="#060820"/><stop offset=".8" stop-color="#141d58"/></linearGradient>
<linearGradient id="n-gry" x2="0" y2="1"><stop offset="0" stop-color="#141c55"/><stop offset=".45" stop-color="#4a3f86"/><stop offset=".82" stop-color="#ee7f6a"/></linearGradient>
<linearGradient id="n-dag" x2="0" y2="1"><stop offset="0" stop-color="#26408f"/><stop offset=".34" stop-color="#4c5fae"/><stop offset=".58" stop-color="#e8937e"/><stop offset=".84" stop-color="#ffd58c"/></linearGradient>
<radialGradient id="n-sol"><stop offset="0" stop-color="#fff3c4"/><stop offset=".22" stop-color="#ffd670"/><stop offset=".24" stop-color="#ffc65e" stop-opacity=".55"/><stop offset="1" stop-color="#ffb35a" stop-opacity="0"/></radialGradient>
<radialGradient id="n-mglo"><stop offset="0" stop-color="#ffe7b0" stop-opacity=".38"/><stop offset="1" stop-color="#ffe7b0" stop-opacity="0"/></radialGradient>
<linearGradient id="n-rom" x2="0" y2="1"><stop offset="0" stop-color="#ffcf70"/><stop offset="1" stop-color="#e2762a"/></linearGradient>
<radialGradient id="n-varm"><stop offset="0" stop-color="#fff0b8" stop-opacity=".9"/><stop offset="1" stop-color="#ffc04a" stop-opacity="0"/></radialGradient>
<linearGradient id="n-staal"><stop offset="0" stop-color="#1b2236"/><stop offset=".25" stop-color="#5c6888"/><stop offset=".45" stop-color="#2e3751"/><stop offset="1" stop-color="#121727"/></linearGradient>
<linearGradient id="n-messing"><stop offset="0" stop-color="#8d5414"/><stop offset=".35" stop-color="#ffd27a"/><stop offset="1" stop-color="#8a4d12"/></linearGradient>
<linearGradient id="n-gulv" x2="0" y2="1"><stop offset="0" stop-color="#ffbf5c" stop-opacity=".6"/><stop offset="1" stop-color="#ffbf5c" stop-opacity="0"/></linearGradient>
<linearGradient id="n-morgen" x2="0" y2="1"><stop offset="0" stop-color="#ff9d6a" stop-opacity="0"/><stop offset=".6" stop-color="#ff9d6a"/></linearGradient><linearGradient id="n-lykt"><stop offset="0" stop-color="#fff1c0" stop-opacity=".5"/><stop offset="1" stop-color="#fff1c0" stop-opacity="0"/></linearGradient>
<clipPath id="n-vin"><rect x="618" y="478" width="244" height="212"/></clipPath><clipPath id="n-glugge"><circle cx="736" cy="592" r="25"/></clipPath></defs>
<rect width="1600" height="900" fill="url(#n-kveld)"/><rect id="n-s1" width="1600" height="900" fill="url(#n-natt)"/><rect id="n-s2" width="1600" height="900" fill="url(#n-gry)"/><rect id="n-s3" width="1600" height="900" fill="url(#n-dag)"/>
<g id="n-stjerner" fill="#fff1d8">${Array.from({ length: 130 }, (_, i) => `<circle cx="${(rnd(i + 1) * 1600).toFixed(0)}" cy="${(Math.pow(rnd(i + 200), 1.300) * 560).toFixed(0)}" r="${(.7 + rnd(i + 400) * 1.500).toFixed(1)}" opacity="${(.35 + rnd(i + 600) * .65).toFixed(2)}"/>`).join('')}</g>
<g id="n-maane"><circle r="150" fill="url(#n-mglo)"/><circle r="46" fill="#ffe9b8"/><g fill="#ecc987"><circle cx="-14" cy="-12" r="10"/><circle cx="14" cy="10" r="13"/><circle cx="-12" cy="21" r="6"/><circle cx="19" cy="-19" r="5"/></g><path d="M16-43a46 46 0 0 1 0 86c20-22 20-64 0-86z" fill="#d9a863" opacity=".5"/></g>
<g id="n-sola"><circle r="210" fill="url(#n-sol)"/></g>
<path d="M0 620l130-70 120 40 190-130 150 90 140-60 200 80 180-110 170 80 140-60 180 90v320H0z" fill="#1a2260"/><path d="M0 660l200-60 170 50 210-80 240 70 220-90 200 80 160-50 200 60v200H0z" fill="#131a4c"/>
<g>${hus(-20, 130, 150, 60, '#1a1f52', '#2a3172', 2)}${hus(128, 96, 210, 54, '#141842', '#232a66', 5)}${hus(238, 150, 124, 70, '#1d2358', '#2f3780', 8)}${hus(404, 88, 186, 50, '#151a47', '#262d6c', 11)}${hus(500, 74, 140, 44, '#1b2055', '#2b3376', 21)}
${hus(1030, 92, 168, 50, '#171c4c', '#272e70', 14)}${hus(1134, 140, 130, 66, '#1d2359', '#2f3781', 17)}${hus(1290, 100, 214, 56, '#141945', '#242b69', 23)}${hus(1404, 210, 142, 78, '#1a2054', '#2b3377', 26)}</g>
<rect id="n-morgenlys" y="330" width="1600" height="406" fill="url(#n-morgen)"/>
<g><path d="M946 432v-92h34v92z" fill="#4c1f27"/><path d="M968 340h12v92h-12z" fill="#341419"/><path d="M940 330h46v14h-46z" fill="#6f2f31"/><g class="royk" fill="#cfd2ee"><circle cx="963" cy="322" r="17"/><circle cx="960" cy="322" r="14"/><circle cx="966" cy="322" r="19"/><circle cx="962" cy="322" r="15"/></g>
<rect x="590" y="440" width="420" height="295" fill="#5a2329"/>${mur(590, 452, 420, 283)}<rect x="960" y="440" width="50" height="295" fill="#1a0a18" opacity=".32"/>
<path d="M578 424h444v20H578z" fill="#8f4438"/><path d="M578 424h444v5H578z" fill="#c06a50"/><path d="M584 444h432v7H584z" fill="#2c0f1a" opacity=".6"/>
<path d="M640 424v-14M960 424v-14M800 424v-14M720 424v-14M880 424v-14" stroke="#1a1020" stroke-width="5"/><text x="800" y="412" text-anchor="middle" textLength="352" lengthAdjust="spacingAndGlyphs" style="font:900 52px Anybody;font-stretch:110%" fill="#4a1a20">NATTBRENT</text><text id="n-skilt" x="798" y="410" text-anchor="middle" textLength="352" lengthAdjust="spacingAndGlyphs" style="font:900 52px Anybody;font-stretch:110%" fill="#ffc65a">NATTBRENT</text>
<rect x="608" y="468" width="264" height="232" fill="#2a1018"/><rect x="618" y="478" width="244" height="212" fill="url(#n-rom)"/>
<g clip-path="url(#n-vin)"><circle cx="672" cy="520" r="104" fill="url(#n-varm)"/><path d="M672 478v26" stroke="#3a1712" stroke-width="3"/><path d="M652 520c2-22 38-22 40 0z" fill="#24304f"/><ellipse cx="672" cy="520" rx="20" ry="4" fill="#fff6d2"/>
 <path d="M618 666h244v26H618z" fill="#8a3f1c"/><path d="M618 666h244v4H618z" fill="#5f2712"/>
 <path d="M806 536h52v4h-52zM806 580h52v4h-52z" fill="#5a2814"/>${[[808, 509, 0], [823, 509, 1], [838, 509, 2], [808, 553, 3], [823, 553, 4], [838, 553, 5], [808, 639, 2], [823, 639, 0], [838, 639, 3]].map(a => minipose(a[0], a[1], KAFFER[a[2]].farge, .98)).join('')}
 <path d="M770 560h22V470" stroke="url(#n-staal)" stroke-width="13" fill="none"/>
 <path d="M700 494h72l-22 40h-28z" fill="url(#n-messing)"/><path d="M696 488h80v8h-80z" fill="#ffdd92"/><path d="M724 534h24v14h-24z" fill="#7a4410"/>
 <rect x="694" y="546" width="92" height="92" rx="20" fill="url(#n-staal)"/><path d="M706 636h70l8 34h-86z" fill="#19203a"/><path d="M714 646h50v16h-50z" fill="#090c1c"/><g class="flamme" id="n-ild">${[722, 732, 742, 752].map((x, i) => `<path d="M${x} 661c-7-5-3-10 0-14 4 5 8 9 1 14z" fill="${i % 2 ? '#ffe07a' : '#ff8a2c'}"/>`).join('')}</g>
 <circle cx="736" cy="592" r="42" fill="#26304e"/><circle cx="736" cy="592" r="42" fill="none" stroke="#7484b4" stroke-width="2.500"/>${Array.from({ length: 8 }, (_, i) => `<circle cx="${736 + 36 * Math.cos(i * .785 + .4)}" cy="${592 + 36 * Math.sin(i * .785 + .4)}" r="2.200" fill="#aab8e2"/>`).join('')}
 <circle cx="736" cy="592" r="28" fill="url(#n-messing)"/><circle cx="736" cy="592" r="25" fill="#200d06"/>
 <g clip-path="url(#n-glugge)"><g class="snurr" id="n-trommel"><circle cx="736" cy="592" r="25" fill="#2b1208"/>${Array.from({ length: 26 }, (_, i) => { const a = rnd(i) * 6.300, r = Math.sqrt(rnd(i + 50)) * 22; return `<ellipse cx="${(736 + r * Math.cos(a)).toFixed(1)}" cy="${(592 + r * Math.sin(a)).toFixed(1)}" rx="4.600" ry="3.200" class="nb" transform="rotate(${i * 47} ${(736 + r * Math.cos(a)).toFixed(1)} ${(592 + r * Math.sin(a)).toFixed(1)})"/>`; }).join('')}</g><path d="M716 578c6-9 16-12 24-10" stroke="#fff" stroke-opacity=".6" stroke-width="3" fill="none" stroke-linecap="round"/></g>
 <path d="M700 618l-18 22 12 5 18-18z" fill="#4d5a80"/>
 <path d="M632 648h84l-10 24h-64z" fill="#232c47"/><ellipse cx="674" cy="648" rx="44" ry="11" fill="#8593bd"/><ellipse cx="674" cy="648" rx="39" ry="8.500" fill="#1a0b06"/><g id="n-kar">${Array.from({ length: 34 }, (_, i) => { const a = rnd(i + 9) * 6.300, r = Math.sqrt(rnd(i + 77)); return `<ellipse cx="${(674 + r * 34 * Math.cos(a)).toFixed(1)}" cy="${(647 + r * 6.500 * Math.sin(a)).toFixed(1)}" rx="3.400" ry="2" fill="${i % 3 ? '#6b3417' : '#8f4c22'}"/>`; }).join('')}</g><path d="M642 648h64M674 648v-14" stroke="#c4cef0" stroke-width="2.600"/>
</g>
<path d="M679 478v212M740 478v212M801 478v212M618 531h244" stroke="#2a1018" stroke-width="5"/><path d="M604 696h272v9H604z" fill="#a9553f"/><path d="M604 703h272v4H604z" fill="#2c0f1a"/>
<path d="M620 480l60 0-62 90z" fill="#fff" opacity=".12"/>
<path d="M890 528h92v207h-92z" fill="#2a1018"/><path d="M898 536h76v199h-76z" fill="#24388f"/><path d="M898 536h9v199h-9z" fill="#3c55c4"/><path d="M908 548h56v74h-56z" fill="#ffc261"/><path d="M936 548v74M908 584h56" stroke="#24388f" stroke-width="4"/><circle cx="964" cy="646" r="4" fill="#ffd27a"/><path d="M908 640h40v78h-40z" fill="none" stroke="#1a2a72" stroke-width="3"/>
<path d="M918 512c2-15 34-15 36 0z" fill="#1a1020"/><ellipse cx="936" cy="512" rx="16" ry="3.500" fill="#fff0c0"/><path d="M920 514h32l36 220h-104z" fill="url(#n-gulv)" opacity=".5"/></g>
<rect y="735" width="1600" height="165" fill="#0b0e2a"/><path d="M0 735h1600v9H0z" fill="#39407c"/><path d="M0 744h1600v6H0z" fill="#070919"/>
<path d="M618 744h244l70 110H540z" fill="url(#n-gulv)" class="vlys"/><path d="M898 744h76l44 80H890z" fill="url(#n-gulv)" class="vlys" opacity=".8"/>
<g fill="#1d2353">${Array.from({ length: 80 }, (_, i) => `<rect x="${(rnd(i + 3) * 1600).toFixed(0)}" y="${756 + Math.floor(rnd(i + 90) * 9) * 15}" width="${(18 + rnd(i) * 26).toFixed(0)}" height="5" rx="2" opacity="${(.35 + rnd(i + 5) * .5).toFixed(2)}"/>`).join('')}</g>
<g id="n-kasser" transform="translate(1000 690)">${[[0, 12], [50, 12], [22, -22]].map(a => `<g transform="translate(${a[0]} ${a[1]})"><path d="M0 0h46v33H0z" fill="#b9783c"/><path d="M0 11h46M0 22h46" stroke="#6d3d18" stroke-width="2.500"/><path d="M36 0h10v33H36z" fill="#000" opacity=".22"/></g>`).join('')}</g>
<g id="n-kjor">${sykkel}</g></svg>`;

/* temperatur i trommelen, minutt for minutt */
const T = (m, slutt = 204, me = 11) => 60 + (slutt - 60) * (1 - Math.exp(-m / 5.2)) / (1 - Math.exp(-me / 5.2)) + 140 * Math.exp(-m * 2.4);
const Y = t => 100 - (t - 70) / (232 - 70) * 100;

const TID = [[0, 1380], [.10, 1410], [.13, 1414], [.47, 1425], [.52, 1428], [.56, 1470], [.72, 1650], [.76, 1740], [.86, 1815], [.96, 1860], [1, 1860]];

export function lagNatt(rot, { rolig = false } = {}) {
  const bilde = rot.querySelector('.bilde'), kurve = rot.querySelector('.kurve'), tid = rot.querySelector('.tid'), li = [...rot.querySelectorAll('.hendelser li')];
  bilde.innerHTML = SCENE();
  const $ = s => bilde.querySelector(s);
  const sti = (sl, me) => { let d = ''; for (let i = 0; i <= 90; i++) { const m = me * i / 90; d += (i ? 'L' : 'M') + (m / 13 * 100).toFixed(2) + ' ' + Y(T(m, sl, me)).toFixed(2); } return d; };
  const mE = i => 11 + i * .36;
  let mSpr = 0; while (T(mSpr + .01) < 196 || mSpr < 3) mSpr += .01;
  kurve.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none">${[100, 150].map(t => `<path d="M0 ${Y(t)}H100" stroke="#fff1d8" stroke-opacity=".28" stroke-width="1.500" vector-effect="non-scaling-stroke"/>`).join('')}<path d="M0 ${Y(196)}H100" stroke="#ff8b5e" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
  ${KAFFER.map((k, i) => `<path class="k" d="${sti(k.temp, mE(i))}" fill="none" stroke="${['#ffb39c', '#d9638f', '#f0533d', '#6f86ff', '#ffc42e', '#fff1d8'][i]}" stroke-width="${i ? 4 : 6}" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`).join('')}</svg>
  ${[100, 150].map(t => `<span class="akse" style="top:${Y(t)}%">${t} grader</span>`).join('')}<span class="akse under" style="top:${Y(196)}%">første sprekk, 196 grader</span>
  <div class="smell" style="left:${mSpr / 13 * 100}%;top:${Y(196)}%"><svg viewBox="-110 -110 220 220"><g fill="none" stroke-linecap="round">${Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8, r = i % 2 ? 60 : 84; return `<path d="M${Math.cos(a) * 32} ${Math.sin(a) * 32}L${Math.cos(a) * r} ${Math.sin(a) * r}" stroke="${i % 2 ? '#ffbf4a' : '#e0482f'}" stroke-width="${i % 2 ? 5 : 8}"/>`; }).join('')}</g></svg><p>Knepp!</p></div>
  <div class="punkt"><b></b></div>`;
  const ks = [...kurve.querySelectorAll('.k')], punkt = kurve.querySelector('.punkt'), pt = punkt.firstElementChild, smell = kurve.querySelector('.smell'), under = kurve.querySelector('.under');
  const vind = [...bilde.querySelectorAll('.vindu')], hjul = [...bilde.querySelectorAll('.hjul')], nb = [...bilde.querySelectorAll('.nb')], vlys = [...bilde.querySelectorAll('.vlys')];
  let sist = '', aktiv = -1, KW = 1, KH = 1;
  const maal = () => { if (!rolig) { const W = bilde.clientWidth, H = bilde.clientHeight; kurve.style.height = Math.max(84, H - 528 * Math.max(W / 1600, H / 900) - kurve.offsetTop - 8) + 'px'; } KW = kurve.clientWidth; KH = kurve.clientHeight; };
  maal(); addEventListener('resize', maal);
  const tegnTid = p => { let i = 0; while (i < TID.length - 2 && p > TID[i + 1][0]) i++; const [a, b] = [TID[i], TID[i + 1]], m = Math.floor(a[1] + (b[1] - a[1]) * kl((p - a[0]) / (b[0] - a[0])) + 1e-6) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + '.' + String(m % 60).padStart(2, '0'); };
  function sett(p) {
    const s = tegnTid(p); if (s !== sist) tid.textContent = sist = s;
    $('#n-s1').style.opacity = ss(.02, .2, p); $('#n-s2').style.opacity = ss(.66, .84, p); $('#n-s3').style.opacity = ss(.82, .98, p);
    $('#n-stjerner').style.opacity = ss(0, .15, p) * .7 + .3 - ss(.74, .9, p); $('#n-morgenlys').style.opacity = ss(.74, .96, p) * .26;
    const mv = p / .92; $('#n-maane').setAttribute('transform', `translate(${1130 + mv * 330} ${520 - Math.sin(mv * Math.PI) * 135})`); $('#n-maane').style.opacity = 1 - ss(.78, .9, p);
    $('#n-sola').setAttribute('transform', `translate(1190 ${800 - ss(.82, 1, p) * 250})`);
    vind.forEach(v => { v.style.opacity = (p < +v.dataset.av || p > +v.dataset.paa) ? 1 : 0; });
    $('#n-skilt').style.opacity = 1 - ss(.9, .98, p) * .55; vlys.forEach(v => v.style.opacity = 1 - ss(.82, .97, p));
    // brenningen
    const m = kl((p - .13) / .34) * 11, paa = p > .11 && p < .47, runde = kl((p - .55) / .17) * 5, r1 = p < .13 ? 0 : p < .5 ? m / 11 : 1;
    const farge = p < .13 ? '#3a2012' : r1 < .35 ? '#8fa46f' : r1 < .6 ? '#c39a4c' : r1 < .84 ? '#9c5a28' : '#6b3216'; nb.forEach(n => n.setAttribute('fill', farge));
    $('#n-kar').style.opacity = p > .47 && p < .8 ? 1 : 0; $('#n-ild').style.opacity = p < .74 ? 1 : 0; $('#n-kasser').style.opacity = p > .76 && p < .9 ? 1 : 0;
    kurve.style.opacity = 1 - ss(.75, .82, p);
    ks.forEach((k, i) => { const f = i ? kl(runde - i + 1) : m / 11; k.style.opacity = f > 0 ? (i || p < .55 ? 1 : .75) : 0; k.setAttribute('d', f >= 1 ? k.dataset.hel : delvis(k, i, f)); });
    const i = p < .55 ? 0 : Math.min(5, Math.ceil(runde)), f = i ? kl(runde - i + 1) : m / 11, mm = f * mE(i), te = T(mm, KAFFER[i].temp, mE(i));
    punkt.style.transform = `translate(${mm / 13 * KW}px,${Y(te) / 100 * KH}px)`; punkt.style.opacity = p > .12 ? 1 : 0; pt.textContent = Math.round(te) + '°';
    pt.style.right = mm < 2.4 ? 'auto' : ''; pt.style.left = mm < 2.4 ? '18px' : '';
    under.style.opacity = p < .55 && !(KW < 500 && te > 150 && m > 1) ? 1 : 0; // på mobil får graden plassen alene smell.classList.toggle('paa', p > .13 && m >= mSpr && p < .55);
    // sykkelen
    const sy = ss(.8, .985, p), sx = 300 + sy * 900; $('#n-kjor').setAttribute('transform', `translate(${sx} 776) scale(1.250)`); $('#n-kjor').style.opacity = p > .8 ? 1 : 0;
    hjul.forEach((h, j) => h.setAttribute('transform', `rotate(${sx * (j ? 2.500 : 1.900)} ${j ? 132 : -14} ${j ? 6 : 0})`));
    let a = 0; li.forEach((l, j) => { if (p >= +l.dataset.p - 1e-6) a = j; }); if (a !== aktiv) { li.forEach((l, j) => l.classList.toggle('paa', j === a)); aktiv = a; }
  }
  ks.forEach(k => k.dataset.hel = k.getAttribute('d'));
  function delvis(k, i, f) { const me = mE(i); let d = ''; const n = 60; for (let j = 0; j <= n; j++) { const m = me * f * j / n; d += (j ? 'L' : 'M') + (m / 13 * 100).toFixed(2) + ' ' + Y(T(m, KAFFER[i].temp, me)).toFixed(2); } return d; }
  if (rolig) { sett(.5); li.forEach(l => l.classList.add('paa')); tid.textContent = '23.45'; }
  else sett(0);
  return { sett };
}
