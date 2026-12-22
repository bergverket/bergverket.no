import { Noodle, drawNoodle, spline, resample } from './noodle.js';
import { Bolle, HEROBOLLE, NEST } from './bolle.js';
import { mat, pinne } from './mat.js';
import { rute, boks } from './rute.js';
import { GJESTER, DEG, seteSvg, kjokken, gard } from './folk.js';
import { Munn } from './munn.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], root = document.documentElement;
const RO = matchMedia('(prefers-reduced-motion: reduce)').matches, DEMO = new URLSearchParams(location.search).has('demo');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2;
let W = 0, vh = 0, mob = false, heat = 1, vibrer = 0;

/* ---------- Kinetiske overskrifter ---------- */
$$('.kin').forEach(h => {
  const t = h.textContent; let i = 0; h.setAttribute('aria-label', t); h.textContent = '';
  t.split(' ').forEach((o, n) => {
    if (n) h.append(' '); const s = document.createElement('span'); s.className = 'o'; s.ariaHidden = 'true';
    for (const c of o) { const b = document.createElement('span'); b.className = 'b'; b.textContent = c; b.style.setProperty('--i', i++); s.append(b); } h.append(s);
  });
  if (!RO) h.addEventListener('pointerover', e => { const b = e.target; if (!b.classList.contains('b') || !h.classList.contains('klar') || heat > 2) return; b.style.setProperty('--r', (Math.random() * 18 - 9) + 'deg'); b.classList.remove('dytt'); void b.offsetWidth; b.classList.add('dytt'); });
});
const kio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('inn'); setTimeout(() => e.target.classList.add('klar'), 1500); kio.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
$$('.kin').forEach(h => kio.observe(h));

/* ---------- Toppmeny ---------- */
const mk = $('.menyknapp'), nav = $('#nav'), lukk = () => { nav.classList.remove('apen'); mk.setAttribute('aria-expanded', 'false'); };
mk.addEventListener('click', () => mk.setAttribute('aria-expanded', String(nav.classList.toggle('apen'))));
nav.addEventListener('click', e => e.target.closest('a') && lukk());
document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('apen')) { lukk(); mk.focus(); } });
document.addEventListener('pointerdown', e => { if (!e.target.closest('.topp')) lukk(); });

/* ---------- Data ---------- */
const KRAFT = [
  { id: 'kylling', navn: 'Kylling og soya', pris: 139, farge: '#D9782A', al: ['soya'] },
  { id: 'miso', navn: 'Lys miso', pris: 145, farge: '#EBA94A', al: ['soya'], v: 1 },
  { id: 'tomat', navn: 'Tomat og chili', pris: 135, farge: '#E0431F', al: [], v: 1 },
  { id: 'kokos', navn: 'Kokos og lime', pris: 139, farge: '#F6D9A6', al: [], v: 1 },
];
const NUDLER = [
  { id: 'krollete', navn: 'Krøllete', pris: 0, al: ['hvete', 'egg'] }, { id: 'tynne', navn: 'Tynne', pris: 0, al: ['hvete'], v: 1 },
  { id: 'tykke', navn: 'Tykke', pris: 0, al: ['hvete'], v: 1 }, { id: 'ris', navn: 'Risnudler', pris: 10, al: [], v: 1 },
];
const TOPPING = [
  { id: 'egg', navn: 'Egg', pris: 22, al: ['egg'], ting: [['egg', .42, .34, { s: 1.12, rot: -.08 }], ['egg', .1, .56, { s: 1.04, rot: .12 }]] },
  { id: 'svin', navn: 'Svineside', pris: 35, al: [], ting: [['svin', -.42, .3, { s: 1.06, rot: -.1 }], ['svin', -.16, .08, { rot: .12 }]] },
  { id: 'tofu', navn: 'Sprø tofu', pris: 25, al: ['soya'], v: 1, ting: [['tofu', -.66, -.02, { s: .95 }], ['tofu', -.46, -.2, { s: .85 }], ['tofu', -.72, .28, { s: .8 }]] },
  { id: 'sopp', navn: 'Sopp', pris: 22, al: [], v: 1, ting: [['shiitake', .16, -.16, { s: .9 }], ['sopp', .72, .06, { s: .8, rot: .4 }], ['sopp', -.1, -.34, { s: .8, rot: -.3 }]] },
  { id: 'lok', navn: 'Vårløk', pris: 10, al: [], v: 1, ting: [[.2, .1], [.3, .2], [.02, .2], [-.1, .34], [-.3, .56], [.6, .5], [-.55, .5], [.34, .02], [-.2, .7], [.5, .66]].map(([x, y], v) => ['lok', x, y, { v, s: .95 + v % 3 * .12 }]) },
  { id: 'nori', navn: 'Nori', pris: 15, al: [], v: 1, ting: [['nori', .5, -.5, { s: 1.05, rot: .14, z: -.3 }], ['nori', .72, -.28, { rot: .3, z: -.3 }]] },
  { id: 'mais', navn: 'Mais', pris: 15, al: [], v: 1, ting: [[-.3, .7], [-.22, .76], [-.38, .76], [-.1, .8], [.78, .3], [.82, .2], [0, -.02], [-.6, .62], [.26, .74]].map(([x, y], v) => ['mais', x, y, { v, s: 1.2 }]) },
  { id: 'pakchoi', navn: 'Pak choi', pris: 20, al: [], v: 1, ting: [['pakchoi', .02, -.56, { s: 1.05, rot: -.2 }], ['pakchoi', -.44, -.46, { s: .9, rot: -.7 }]] },
];
const STYRKE = [['Null', 'Helt snilt. Barna godkjenner.'], ['Litt', 'En liten kile bak øra.'], ['Passe', 'Du kjenner det, og du smiler.'], ['Varm', 'Ta av deg genseren først.'], ['Vondt', 'Vi setter fram melk uten at du spør.'], ['Angre', 'Kokken kommer ut for å se på.']];
const MENY = [
  ['Boller', [
    ['Kylling og soya', 189, 'Kyllingkraft kokt natta over, svineside, egg og vårløk.', ['hvete', 'egg', 'soya']],
    ['Smørmiso', 195, 'Lys miso med en klatt smør, mais og svineside.', ['hvete', 'soya', 'melk']],
    ['Sint tomat', 179, 'Tomatkraft med chiliolje, sprø tofu og pak choi.', ['hvete', 'soya'], 1],
    ['Kokos og lime', 185, 'Risnudler, sopp, vårløk og masse lime.', ['soya'], 1],
    ['Soppbolla', 179, 'Mørk soppkraft, to slags sopp og nori.', ['hvete', 'soya'], 1],
    ['Den lille', 95, 'Halv bolle til folk under ti år. Egg hvis du vil.', ['hvete', 'egg', 'soya']],
  ]],
  ['Smått', [
    ['Dumplings, seks stykker', 98, 'Svin og ingefær, stekt på den ene siden.', ['hvete', 'soya']],
    ['Slått agurk', 59, 'Sesam, eddik og litt for mye hvitløk.', ['sesam', 'soya'], 1],
    ['Sprø kylling', 109, 'Med chilimajones. Del, eller la være.', ['hvete', 'egg', 'sennep']],
    ['Kimchi fra krukka', 49, 'Den som står på disken. Tre uker gammel.', ['fisk']],
  ]],
  ['Søtt og drikke', [
    ['Mykis med salt karamell', 62, 'Maskinen heter Berit og har fri på tirsdager.', ['melk']],
    ['Iste', 45, 'Laget samme morgen, med sitron.', [], 1],
    ['Kombucha fra fat', 62, 'Syrlig og kald. Vi brygger den bak disken.', [], 1],
    ['Brus', 45, 'Spør hva vi har i kjøleskapet.', [], 1],
  ]],
];

/* ---------- Henteordre ---------- */
const ordre = []; let nr = 0;
const antallEl = $('#antall'), kurv = $('.kurv');
function leggTil(navn, pris, info = '') {
  const f = ordre.find(o => o.navn === navn && o.info === info); if (f) f.n++; else ordre.push({ id: ++nr, navn, pris, info, n: 1 });
  kurv.classList.remove('hopper'); void kurv.offsetWidth; kurv.classList.add('hopper'); ferdig = false; tegnLapp();
}
let ferdig = false;
const el = (t, a = {}, ...b) => { const e = document.createElement(t); for (const k in a) k in e ? e[k] = a[k] : e.setAttribute(k, a[k]); e.append(...b); return e; };
function tegnLapp() {
  const n = ordre.reduce((s, o) => s + o.n, 0); antallEl.textContent = n; antallEl.setAttribute('aria-label', n === 1 ? '1 ting i ordren' : `${n} ting i ordren`);
  if (ferdig) return; const L = $('#lapp'), bord = type() === 'bord'; L.classList.remove('ferdig'); L.replaceChildren();
  if (bord) { L.append(el('h3', { textContent: 'Bordet ditt' }), dl([['Gjengen', `${gjeng} personer`], ['Når', `${$('#dag').selectedOptions[0]?.text || ''}, klokka ${$('#kl').value}`], ['Plass', gjeng > 9 ? 'Hele langsida av disken' : 'Hjørnet nærmest gryta']]), el('p', { className: 'fot', textContent: 'Dere bestiller mat når dere kommer.', style: 'margin-top:16px' })); return; }
  L.append(el('h3', { textContent: 'Henteordren' }));
  if (!ordre.length) { L.append(el('p', { textContent: 'Tomt her ennå. Bygg en bolle eller plukk noe fra menyen.' }), el('p', { style: 'margin-top:10px' }, el('a', { className: 'lenke', href: '#bygg', textContent: 'Bygg en bolle' }))); return; }
  const ul = el('ul');
  for (const o of ordre) { const b = el('button', { type: 'button', textContent: '−', onclick: () => { if (--o.n < 1) ordre.splice(ordre.indexOf(o), 1); tegnLapp(); (L.querySelector('li button') || L).focus(); } }); b.setAttribute('aria-label', `Fjern én ${o.navn}`); ul.append(el('li', {}, el('b', { textContent: (o.n > 1 ? o.n + ' × ' : '') + o.navn }), el('span', { textContent: o.pris * o.n + ' kr' }), b, ...(o.info ? [el('small', { textContent: o.info })] : []))); }
  L.append(ul, el('p', { className: 'total' }, el('span', { textContent: 'Til sammen' }), el('span', { textContent: ordre.reduce((s, o) => s + o.n * o.pris, 0) + ' kr' })));
}
const dl = r => { const d = el('dl'); r.forEach(([a, b]) => d.append(el('dt', { textContent: a }), el('dd', { textContent: b }))); return d; };

/* ---------- Menyen ---------- */
$('#menyliste').append(...MENY.map(([navn, retter]) => el('div', { className: 'bolk' }, el('h3', { textContent: navn }), el('ul', { className: 'retter' }, ...retter.map(([n, pris, tekst, al, v]) => {
  const b = el('button', { type: 'button' }); b.setAttribute('aria-label', `Legg ${n} i henteordren`); b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4V20M4 12H20"/></svg>';
  b.onclick = () => { leggTil(n, pris); b.classList.add('ok'); clearTimeout(b.t); b.t = setTimeout(() => b.classList.remove('ok'), 900); };
  const li = el('li', { className: 'rett' }, el('h4', { textContent: n }), el('span', { className: 'kr', textContent: pris + ' kr' }), el('p', { textContent: tekst }), el('p', { className: 'al', textContent: (al.length ? 'Inneholder ' + al.join(', ') : 'Ingen vanlige allergener') + (v ? '. Vegansk.' : '.') }), b);
  li.al = al; li.v = v; return li;
})))));
$$('.filter button').forEach(b => b.addEventListener('click', () => {
  b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); const F = $$('.filter [aria-pressed=true]').map(x => x.dataset.f);
  $$('.rett').forEach(l => { const nei = F.some(f => f === 'vegansk' ? !l.v : l.al.includes(f)); l.classList.toggle('nei', nei); l.ariaHidden = nei ? 'true' : null; });
}));

/* ---------- Bygg bolla ---------- */
const scene = $('#byggbolle'), bygg = new Bolle(scene, { body: '#FF7DB5', bodyShade: '#D9458A', bodyHi: '#FFB8D8', band: '#FFC21C', rim: '#FFFFFF', rimShade: '#FFC3DC', inner: '#D9458A', steam: '#17614B', floor: '#06362A' });
const valgt = { kraft: KRAFT[0], nudler: NUDLER[0], topping: new Set(['egg', 'lok', 'nori']) };
const ikon = (tegn) => { const c = el('canvas', { width: 156, height: 144 }); c.setAttribute('aria-hidden', 'true'); const x = c.getContext('2d'); x.translate(78, 72); tegn(x); return c; };
const flis = (type, gruppe, o, tegn, sjekk) => { const i = el('input', { type, name: gruppe, value: o.id, checked: sjekk }); return el('label', { className: 'flis' }, i, el('span', {}, ikon(tegn), o.navn, el('small', { textContent: gruppe === 'kraft' ? o.pris + ' kr' : o.pris ? '+' + o.pris + ' kr' : 'inkludert' }))); };
const E = (c, col, x, y, a, b) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fill(); };
$('#v-kraft').append(...KRAFT.map(k => flis('radio', 'kraft', k, c => { // en øse med kraft
  c.strokeStyle = '#FF7DB5'; c.lineWidth = 13; c.lineCap = 'round'; c.beginPath(); c.moveTo(34, 0); c.quadraticCurveTo(48, -30, 62, -58); c.stroke();
  c.fillStyle = '#D9458A'; c.beginPath(); c.ellipse(-8, 4, 54, 50, 0, 0, Math.PI); c.fill(); E(c, '#FFC3DC', -8, 4, 54, 22); E(c, k.farge, -8, 6, 44, 16); c.save(); c.globalAlpha = .55; E(c, '#fff', -24, 2, 12, 4); E(c, '#fff', 6, 9, 5, 2.4); c.restore();
}, k === valgt.kraft)));
$('#v-nudler').append(...NUDLER.map(k => flis('radio', 'nudler', k, c => {
  const N = NEST[k.id], n = { tynne: 7, tykke: 3, krollete: 4, ris: 4 }[k.id], w = { tynne: 8, tykke: 24, krollete: 12, ris: 15 }[k.id];
  for (let j = 0; j < n; j++) { const f = j - (n - 1) / 2, P = resample(spline(Array.from({ length: N.wave ? 26 : 5 }, (_, i, L = N.wave ? 25 : 4) => [-62 + 124 * i / L, f * (w + 5) + (N.wave ? Math.sin(i * 1.55 + j * .5) * 8 : Math.sin(i * 1.5 + .4) * 11)]), 2), 4); drawNoodle(c, P.map(p => p[0]), P.map(p => p[1]), P.map(() => w), 0, P.length - 1, { ...(N.col || {}), chunk: 60 }); }
}, k === valgt.nudler)));
$('#v-topping').append(...TOPPING.map(k => flis('checkbox', 'topping', k, c => {
  const s = { nori: .5, pakchoi: .62, egg: .7, svin: .72, tofu: .95, sopp: .9 }[k.id] || 1;
  if (k.id === 'lok') [[-26, -16, 0], [24, -22, 1], [0, 18, 2]].forEach(([x, y, v]) => { c.save(); c.translate(x, y); c.scale(1.05, 1.05); mat.lok(c, 0, v); c.restore(); });
  else if (k.id === 'mais') [[-28, -14], [20, -24], [30, 16], [-8, 22]].forEach(([x, y], v) => { c.save(); c.translate(x, y); c.scale(1.4, 1.4); mat.mais(c, 0, v); c.restore(); });
  else { c.translate(k.id === 'pakchoi' ? -14 : 0, k.id === 'nori' ? 20 : 0); c.scale(s, s); mat[k.id](c, 1.5, 0); }
}, valgt.topping.has(k.id))));

const slippe = (t, vent = 0) => TOPPING.find(x => x.id === t).ting.forEach(([k, x, y, o], i) => bygg.add(k, x, y, { ...o, tag: t, h: RO ? 0 : 1.15 + i * .06, wait: RO ? 0 : vent + i * .07 }));
let vistPris = 0, prisAnim;
function oppdater() {
  const T = TOPPING.filter(t => valgt.topping.has(t.id)), pris = valgt.kraft.pris + valgt.nudler.pris + T.reduce((s, t) => s + t.pris, 0), al = [...new Set([valgt.kraft, valgt.nudler, ...T].flatMap(x => x.al))];
  const vegan = [valgt.kraft, valgt.nudler, ...T].every(x => x.v);
  $('#innhold-bolle').textContent = (al.length ? `Inneholder ${al.join(', ')}.` : 'Ingen vanlige allergener.') + (vegan ? ' Helt vegansk.' : '');
  scene.setAttribute('aria-label', `Bolla di: ${valgt.kraft.navn} med ${valgt.nudler.id === 'ris' ? 'risnudler' : valgt.nudler.navn.toLowerCase() + ' nudler'} og ${T.length ? T.map(t => t.navn.toLowerCase()).join(', ') : 'ingen topping'}`);
  const p = $('#pris'); cancelAnimationFrame(prisAnim); const fra = vistPris, t0 = performance.now(); vistPris = pris;
  if (RO || !fra) p.textContent = pris; else { const f = n => { const q = clamp((n - t0) / 380, 0, 1); p.textContent = Math.round(fra + (pris - fra) * (1 - (1 - q) ** 3)); if (q < 1) prisAnim = requestAnimationFrame(f); }; prisAnim = requestAnimationFrame(f); p.animate([{ transform: 'none' }, { transform: 'translateY(-9px) scale(.94,1.14)' }, { transform: 'scale(1.08,.88)' }, { transform: 'none' }], { duration: 380, easing: 'ease-out' }); }
  $('#byggmelding').textContent = ''; return { pris, T };
}
$('#byggskjema').addEventListener('change', e => {
  const i = e.target; if (i.name === 'kraft') { valgt.kraft = KRAFT.find(k => k.id === i.value); bygg.setBroth(kraftfarge()); if (!RO) { bygg.splash(0, 0, 14); bygg.splash(-.3, .2, 6); bygg.sv += .025; } }
  if (i.name === 'nudler') { valgt.nudler = NUDLER.find(k => k.id === i.value); bygg.setNest(i.value); }
  if (i.name === 'topping') { if (i.checked) { valgt.topping.add(i.value); slippe(i.value); } else { valgt.topping.delete(i.value); if (RO) bygg.items = bygg.items.filter(x => x.tag !== i.value); else bygg.out(i.value); } }
  if (i.type !== 'range') oppdater(); if (RO) stille();
});
const bl = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const kraftfarge = () => bl(valgt.kraft.farge, '#D41A08', Math.max(0, heat - 1) * .15);
const styrke = $('#styrke');
function settHete(v, forst) {
  const for_ = heat; heat = v; root.dataset.heat = v; styrke.style.setProperty('--p', v * 20 + '%'); $('#styrketekst').textContent = STYRKE[v][0]; $('#styrkeinfo').textContent = STYRKE[v][1]; styrke.setAttribute('aria-valuetext', `${STYRKE[v][0]}. ${STYRKE[v][1]}`);
  bygg.heat = Math.max(0, v - 1); bygg.setBroth(kraftfarge());
  const naa = bygg.items.filter(i => i.tag?.startsWith('hete') && !i.leaving).map(i => +i.tag.slice(4));
  for (let n = 1; n <= 5; n++) { if (n <= v && !naa.includes(n)) { const a = n * 2.3; for (let j = 0; j < 2; j++) bygg.add(n > 3 && !j ? 'heilchili' : 'chili', Math.cos(a + j * 2.8) * .5, Math.sin(a + j * 2.8) * .6, { v: j, s: n > 3 && !j ? .8 : 1.2, rot: j, tag: 'hete' + n, h: RO ? 0 : 1.1, wait: RO ? 0 : (forst ? .9 : .05) + j * .12 }); } if (n > v && naa.includes(n)) RO ? bygg.items = bygg.items.filter(i => i.tag !== 'hete' + n) : bygg.out('hete' + n); }
  $('#styrketekst').style.transform = `scale(${1 + v * .06}) rotate(${v > 3 ? -3 : 0}deg)`;
  if (!forst && !RO && v > for_) { if (v > 2) { root.classList.remove('sjokk'); void root.offsetWidth; root.classList.add('sjokk'); setTimeout(() => root.classList.remove('sjokk'), 520); } vibrer = Math.max(0, v - 1) * .55; root.classList.add('dirrer'); clearTimeout(settHete.t); settHete.t = setTimeout(() => root.classList.remove('dirrer'), 4000); }
  if (RO) stille();
}
styrke.addEventListener('input', () => settHete(+styrke.value));
$('#byggskjema').addEventListener('submit', e => {
  e.preventDefault(); const { pris, T } = oppdater();
  leggTil(`Din bolle på ${valgt.kraft.navn.toLowerCase()}`, pris, `${valgt.nudler.id === 'ris' ? 'Risnudler' : valgt.nudler.navn + ' nudler'}. ${T.length ? T.map(t => t.navn).join(', ').toLowerCase().replace(/^./, c => c.toUpperCase()) : 'Uten topping'}. Styrke: ${STYRKE[heat][0].toLowerCase()}.`);
  const m = $('#byggmelding'); m.replaceChildren('Bolla ligger i ordren. ', el('a', { href: '#bestill', textContent: 'Gå til henting' }));
  if (!RO) { bygg.sv += .05; bygg.items.forEach(i => { if (!i.leaving) { i.vh = .02 + Math.random() * .014; i.h = .001; } }); }
});

/* ---------- Krakkene ---------- */
$('#kjokken').innerHTML = kjokken(); $('#gard').innerHTML = gard();
const REKKE = [4, 13, 8, 1, 15, 10, 6, 0, 17, 9, 3, 12, 7, 14, 2, 11, 5, 16], KO = [6, 9, 13, 16, 12, 9, 7, 6, 8, 11, 15, 18, 22, 25, 27, 24, 20, 17, 13, 8];
let min = -1, seter = [];
const klokke = i => { const t = 690 + i * 30; return `${t / 60 | 0}.${String(t % 60).padStart(2, '0')}`; };
function byggRader() {
  const pr = W >= 1100 ? 18 : W >= 620 ? 9 : 6, b = Math.min(mob ? 100 : 92, (W - (mob ? 16 : 40)) / pr), R = $('#rader'); if (R.dataset.pr == pr) { R.style.setProperty('--b', b + 'px'); return; }
  R.dataset.pr = pr; R.style.setProperty('--b', b + 'px'); R.replaceChildren(); seter = [];
  for (let r = 0; r < 18 / pr; r++) { const rad = el('div', { className: 'rad' }, el('div', { className: 'disk' })); for (let i = 0; i < pr; i++) { const n = r * pr + i, k = el('button', { type: 'button', className: 'sete' }); k.style.setProperty('--f', -(n * .73 % 2.6) + 's'); k.onclick = () => sitt(n); seter.push(k); rad.append(k); } R.append(rad); }
  tegnSeter(true);
}
const opptatt = n => REKKE.indexOf(n) < Math.min(18, KO[+$('#tid').value]) && n !== min;
function tegnSeter(alt) {
  seter.forEach((k, n) => { const st = n === min ? 'deg' : opptatt(n) ? 'g' : 'l'; if (k.st === st && !alt) return; const folk = k.querySelector('.folk'); k.st = st; k.setAttribute('aria-label', `Krakk ${n + 1}, ${st === 'deg' ? 'her sitter du' : st === 'g' ? 'opptatt' : 'ledig'}`);
    const nytt = () => { k.innerHTML = seteSvg(st === 'deg' ? DEG : st === 'g' ? GJESTER[n] : null, st === 'deg'); if (!RO && !alt && st !== 'l') { const f = k.querySelector('.folk'); f.animate([{ transform: 'translateY(-46%) scale(.8,1.2)' }, { transform: 'translateY(2%) scale(1.16,.82)', offset: .5 }, { transform: 'scale(.95,1.06)', offset: .75 }, { transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.4,0,.6,1)' }); } };
    clearTimeout(k.t); if (folk && !RO && !alt) { folk.classList.add('borte'); k.t = setTimeout(nytt, 200); } else if (alt) nytt(); else k.t = setTimeout(nytt, n % 6 * 40); });
  const v = +$('#tid').value, L = seter.filter((_, n) => !opptatt(n) && n !== min).length, ko = Math.max(0, KO[v] - 18);
  $('#ledige').textContent = L ? (L === 1 ? '1 ledig krakk' : `${L} ledige krakker`) : 'Alle 18 krakkene er tatt'; $('#kotekst').textContent = ko ? `${ko} ${ko === 1 ? 'person' : 'personer'} i kø ut døra. Regn med ${ko * 3} minutter.` : L < 4 ? 'Kom nå, så rekker du det.' : 'Ingen kø. Bare å gå rett inn.';
  $('#tidtekst').textContent = klokke(v); $('#tid').style.setProperty('--p', v / 19 * 100 + '%'); $('#tid').setAttribute('aria-valuetext', `Klokka ${klokke(v)}`);
}
function sitt(n) { const p = $('#prat'); if (n === min) { min = -1; p.textContent = 'Du reiste deg. Krakken er fortsatt varm.'; } else if (opptatt(n)) p.textContent = `Krakk ${n + 1}: ${GJESTER[n].sier}`; else { min = n; p.textContent = `Krakk ${n + 1} er din. ${n < 6 ? 'Rett ved døra, så du ser hvem som kommer.' : n < 12 ? 'Midt foran gryta, så her er det varmt.' : 'Innerst ved vasken, stille og fint.'}`; } tegnSeter(); if (!RO) kick(seter[n]); }
$('#tid').addEventListener('input', () => { if (min >= 0) { min = -1; } tegnSeter(); });

/* ---------- Bestilling ---------- */
let gjeng = 8; const type = () => $('[name=type]:checked').value;
const AAPNE = { 0: [780, 1200], 2: [690, 1260], 3: [690, 1260], 4: [690, 1260], 5: [690, 1350], 6: [720, 1350] }, kl = t => `${t / 60 | 0}.${String(t % 60).padStart(2, '0')}`;
function dager() { const d = $('#dag'), bord = type() === 'bord', naa = new Date(), mi = naa.getHours() * 60 + naa.getMinutes(), gml = d.value; d.replaceChildren(); for (let i = bord ? 1 : 0; i < (bord ? 15 : 5); i++) { const q = new Date(naa); q.setDate(q.getDate() + i); const A = AAPNE[q.getDay()]; if (!A || (!i && mi > A[1] - 60)) continue; const t = q.toLocaleDateString('nb-NO', { weekday: 'long', day: 'numeric', month: 'long' }); d.append(el('option', { value: `${i}-${q.getDay()}`, textContent: i === 0 ? 'I dag' : i === 1 ? 'I morgen' : t[0].toUpperCase() + t.slice(1) })); } if ([...d.options].some(o => o.value === gml)) d.value = gml; tider(); }
function tider() { const [i, u] = $('#dag').value.split('-').map(Number), A = AAPNE[u], naa = new Date(), mi = naa.getHours() * 60 + naa.getMinutes(), bord = type() === 'bord', k = $('#kl'), gml = k.value; k.replaceChildren(); for (let t = A[0] + (bord ? 30 : 15); t <= A[1] - (bord ? 90 : 15); t += bord ? 30 : 15) if (i || t > mi + 20) k.append(el('option', { textContent: kl(t) })); const o = [...k.options].map(o => o.text); k.value = o.includes(gml) ? gml : o.includes('18.00') ? '18.00' : o[0]; }
function visType() { const b = type() === 'bord'; $('.bare-bord').hidden = !b; $('#send').textContent = b ? 'Spør om bordet' : 'Send henteordren'; $('#typehjelp').textContent = b ? 'Er dere færre enn seks, er det bare å komme. Er dere flere, holder vi av disken.' : 'Vi begynner å koke når det nærmer seg, så nudlene ikke blir myke på veien hjem.'; $('#ordrefeil').textContent = ''; ferdig = false; dager(); tegnLapp(); }
$$('[name=type]').forEach(r => r.addEventListener('change', visType)); $('#dag').addEventListener('change', () => { tider(); tegnLapp(); }); $('#kl').addEventListener('change', tegnLapp);
$$('.teller button').forEach(b => b.addEventListener('click', () => { gjeng = clamp(gjeng + +b.dataset.d, 6, 18); $('#gjeng').textContent = gjeng; tegnLapp(); }));
$('#navn').addEventListener('input', () => { $('#navn').removeAttribute('aria-invalid'); $('#navnfeil').textContent = ''; });
$('#bestillskjema').addEventListener('submit', e => {
  e.preventDefault(); const navn = $('#navn').value.trim(), bord = type() === 'bord'; $('#ordrefeil').textContent = '';
  if (!navn) { $('#navn').setAttribute('aria-invalid', 'true'); $('#navnfeil').textContent = 'Skriv et navn, så vet vi hvem vi skal rope på.'; $('#navn').focus(); return; }
  if (!bord && !ordre.length) { $('#ordrefeil').textContent = 'Ordren er tom. Bygg en bolle eller plukk noe fra menyen først.'; return; }
  const L = $('#lapp'), sum = ordre.reduce((s, o) => s + o.n * o.pris, 0), n = ordre.reduce((s, o) => s + o.n, 0), rader = [['Når', `${$('#dag').selectedOptions[0].text}, klokka ${$('#kl').value}`], bord ? ['Gjengen', `${gjeng} personer`] : ['Mat', `${n} ${n === 1 ? 'ting' : 'ting'}, ${sum} kr`]], b = $('#beskjed').value.trim(); if (b) rader.push(['Beskjed', b]);
  ferdig = true; const igjen = el('button', { type: 'button', className: 'lenke', textContent: 'Lag en ny', onclick: () => { ferdig = false; ordre.length = 0; $('#bestillskjema').reset(); visType(); $('#h-best').scrollIntoView({ block: 'center' }); $('[name=type]').focus({ preventScroll: true }); } });
  L.replaceChildren(el('h3', { textContent: bord ? `Vi holder av plass, ${navn}` : `Vi koker, ${navn}` }), dl(rader), el('p', { className: 'konsept', textContent: 'Dette er et konsept. Ingenting er sendt, lagret eller betalt.' }), igjen);
  L.classList.remove('ferdig'); void L.offsetWidth; L.classList.add('ferdig'); L.focus({ preventScroll: true }); const r = L.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight) L.scrollIntoView({ block: 'center' });
});

/* ---------- Åpningstider og dør ---------- */
{ const n = new Date(), u = n.getDay(), m = n.getHours() * 60 + n.getMinutes(), A = AAPNE[u]; $$('#timer tr').forEach(r => r.classList.toggle('idag', r.dataset.d.split(',').includes(String(u)))); $('#naa').textContent = !A ? 'Stengt i dag. Vi er tilbake i morgen klokka 11.30.' : m < A[0] ? `Vi åpner klokka ${kl(A[0])} i dag.` : m < A[1] ? `Åpent nå, fram til ${kl(A[1])}.` : 'Stengt for i dag. Kjøkkenet sover.'; }
const dor = $('#dor'), aapne = () => { const a = dor.classList.toggle('apen'); dor.setAttribute('aria-label', a ? 'Lukk døra' : 'Åpne døra'); }; dor.addEventListener('click', aapne); dor.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); aapne(); } });

/* ---------- Nudelen ---------- */
const nc = $('#nudel'), nx = nc.getContext('2d'); let N, vei, noekkel, cur = 0, hale = 0, kantY = 0, nH = 0, dpr = 1, flyt = 0, intro = 0, MARG = 170;
function kick(e) { const b = boks(e), x = b.x + b.w / 2, y = b.y + b.h * .46; let j = 0, D = 1e9; for (let i = 0; i < N.n; i++) { const d = Math.hypot(N.x[i] - x, N.y[i] - y); if (d < D) { D = d; j = i; } } N.kick(j, 0, 9, 16); }
function leggNudel() {
  const d = N ? cur / N.n : 0; vei = rute(W, vh); N = new Noodle(vei.pts); noekkel = new Float32Array(N.n); let mx = 0; for (let i = 0; i < N.n; i++) noekkel[i] = mx = Math.max(mx, vei.pts[i][1]);
  cur = RO || DEMO ? N.n - 1 : d * N.n; if (hale) hale = 0; dpr = Math.min(devicePixelRatio || 1, 2); nH = vh + 2 * MARG; nc.width = W * dpr; nc.height = nH * dpr; nc.style.width = W + 'px'; nc.style.height = nH + 'px';
  if (!RO && !DEMO) for (let i = 0; i < 60; i++) N.step(0, vei.ordSlutt, null, 0);
}
function maal(sy) { if (sy + vh > root.scrollHeight - 160) return N.n - 1; const Y = sy + vh * .8; let a = 0, b = N.n - 1; while (a < b) { const m = (a + b + 1) >> 1; noekkel[m] <= Y ? a = m : b = m - 1; } return a; }
function tegnNudel() {
  const sy = scrollY; kantY = clamp(Math.round(sy - MARG), 0, Math.max(0, root.scrollHeight - nH)); nc.style.transform = `translate3d(0,${kantY}px,0)`;
  nx.setTransform(dpr, 0, 0, dpr, 0, 0); nx.clearRect(0, 0, W, nH); nx.translate(0, -kantY); const a = kantY - 40, b = kantY + nH + 40, Y = N.y, X = N.x;
  if (cur - hale > 1) drawNoodle(nx, X, Y, N.w, Math.floor(hale), Math.min(N.n - 1, Math.floor(cur)), { vis: i => Y[i] > a && Y[i] < b && X[i] > -60 && X[i] < W + 60, shadow: 'rgba(70,0,35,.26)', flow: flyt });
}
const ptr = { x: -1e4, y: -1e4, cx: -1e4, cy: -1e4, vx: 0, vy: 0, r: 60 };
addEventListener('pointermove', e => { ptr.vx = clamp(ptr.vx * .5 + (e.clientX - ptr.cx) * .5, -40, 40); ptr.vy = clamp(ptr.vy * .5 + (e.clientY - ptr.cy) * .5, -40, 40); if (ptr.cx < -9e3) ptr.vx = ptr.vy = 0; ptr.cx = e.clientX; ptr.cy = e.clientY; ptr.r = mob ? 40 : 58; }, { passive: true });
addEventListener('pointerdown', e => { ptr.cx = e.clientX; ptr.cy = e.clientY; }, { passive: true }); const slipp = e => { if (e.pointerType !== 'mouse' || e.type === 'pointerleave') ptr.cx = ptr.cy = -1e4; }; addEventListener('pointerup', slipp); addEventListener('pointercancel', slipp); document.addEventListener('pointerleave', slipp);

/* ---------- Heroen ---------- */
const hc = $('#herobolle'), hero = new Bolle(hc), pc = $('#pinne'); let off = { x: 0, y: 0 }, pinneInn = 0, H;
HEROBOLLE.forEach(([k, x, y, o], i) => hero.add(k, x, y, { ...o, h: RO || DEMO ? 0 : 1.1 + (i % 5) * .05, wait: RO || DEMO ? 0 : .1 + Math.min(i, 12) * .055 + (i > 12 ? .25 + (i - 12) * .018 : 0) }));
function leggHero() {
  H = vei.h; const { cx, cy, R, T } = H, x = Math.min(0, cx - R * 1.2), y = Math.max(0, cy - R * 1.35), w = Math.min(W, cx + R * 1.2) - Math.max(0, x), h = cy + R * 1.16 - y; off = { x: Math.max(0, x), y };
  Object.assign(hc.style, { left: off.x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' }); hero.layout(w, h, cx - off.x, cy - y, R, Math.min(devicePixelRatio || 1, 1.75)); $('#hjem').style.setProperty('--hb', cy + R * 1.0 + 34 + 'px');
  const pw = T.x + 40, ph = 160, d = Math.min(devicePixelRatio || 1, 2), c = pc.getContext('2d'); pc.width = pw * d; pc.height = ph * d; Object.assign(pc.style, { width: pw + 'px', height: ph + 'px', top: T.y - 60 + 'px' }); c.scale(d, d); c.translate(T.x + 14, 66); c.rotate(Math.PI - .075); c.scale(1, -1); pinne(c, T.x + 120, mob ? 17 : 27);
}
const pinneY = t => Math.sin(t * TAU / 3) * (mob ? 2.5 : 5);
function tegnHero(t, inn = 1) {
  const { T } = H, x = T.x - off.x, y = T.y - off.y + pinneY(t), dx = (1 - inn) * -(T.x + 60), U = hero.U;
  hero.draw(t, { midY: -.16, mid: c => {
    c.save(); c.translate(x + 16 + dx, y - (mob ? 9 : 15)); c.rotate(Math.PI + .03); c.scale(1, -1); pinne(c, T.x + 120, mob ? 17 : 27); c.restore();
    if (inn < .5) return; const by = hero.cy - hero.R * .02, l = clamp(inn * 2 - 1, 0, 1);
    for (let j = 0; j < 6; j++) { const s = Math.sin(t * TAU / 3 + j) * 3 * U, tx = x + (-10 + j * 6) * U * 1.2, ty = by + (y - by) * l; const P = resample(spline([[tx - 34 * U + j * 5 * U, by + (j % 2) * 12 * U], [tx - 12 * U + s, by + (ty - by) * .5], [tx, ty - (mob ? 9 : 15) - j * 1.4 * U], [tx + 26 * U + j * 3 * U, by + (ty - by) * .52], [tx + (46 + j * 9) * U + s, by + 14 * U + (j % 3) * 8 * U]], 3), 4); drawNoodle(c, P.map(p => p[0]), P.map(p => p[1]), P.map(() => Math.max(5, 14 * U)), 0, P.length - 1, { chunk: 30, flow: j * 9 }); }
  } });
  pc.style.transform = `translate3d(${dx}px,${pinneY(t)}px,0)`;
}

/* ---------- Bolla i byggeren ---------- */
function leggBygg() { const r = scene.getBoundingClientRect(), R = Math.min(r.width * (mob ? .43 : .39), r.height * .47); bygg.layout(r.width, r.height, r.width / 2, r.height - R * 1.13 - (mob ? 0 : (r.height - R * 1.7) * .22), R, Math.min(devicePixelRatio || 1, 1.75)); }

/* ---------- Svette ---------- */
const sc = $('#svette'), sx = sc.getContext('2d'); let svette = [], svAktiv = false;
function svett(dt) {
  const paa = heat > 2 && iBygg; if (!paa && !svette.length) { if (svAktiv) { sc.style.display = 'none'; svAktiv = false; } return; }
  const d = Math.min(devicePixelRatio || 1, 1.5); if (!svAktiv || sc.width !== Math.round(W * d)) { svAktiv = true; sc.style.display = 'block'; sc.width = Math.round(W * d); sc.height = Math.round(innerHeight * d); }
  const maks = [0, 0, 0, 6, 14, 26][heat] * (mob ? .6 : 1); if (paa && svette.length < maks && Math.random() < heat * .022) svette.push({ x: Math.random() * W, y: -30, r: 7 + Math.random() * 11, v: 0, s: Math.random() * 60 | 0 });
  sx.setTransform(d, 0, 0, d, 0, 0); sx.clearRect(0, 0, W, innerHeight);
  for (const q of svette) { q.s--; if (q.s < 0) { q.fall = !q.fall; q.s = q.fall ? 14 + Math.random() * 50 : 20 + Math.random() * 60; } q.v += ((q.fall || !paa ? 5 + q.r * .5 : .25) - q.v) * .09; q.y += q.v; const r = q.r, l = r * (1.5 + q.v * .34), x = q.x, y = q.y;
    sx.fillStyle = '#8FD0F5'; sx.beginPath(); sx.moveTo(x, y - l); sx.bezierCurveTo(x + r * .3, y - l * .4, x + r, y - r * .3, x + r, y + r * .25); sx.arc(x, y + r * .25, r, 0, Math.PI); sx.bezierCurveTo(x - r, y - r * .3, x - r * .3, y - l * .4, x, y - l); sx.fill();
    sx.fillStyle = '#D8F1FF'; sx.beginPath(); sx.moveTo(x - r * .1, y - l * .62); sx.bezierCurveTo(x, y - l * .3, x + r * .52, y - r * .1, x + r * .42, y + r * .4); sx.bezierCurveTo(x + r * .2, y + r * .86, x - r * .5, y + r * .82, x - r * .68, y + r * .3); sx.bezierCurveTo(x - r * .76, y - r * .2, x - r * .2, y - l * .3, x - r * .1, y - l * .62); sx.fill();
    sx.fillStyle = '#fff'; sx.beginPath(); sx.ellipse(x - r * .3, y + r * .06, r * .17, r * .34, .3, 0, TAU); sx.fill(); }
  svette = svette.filter(q => q.y < innerHeight + 60);
}

/* ---------- Munnen ---------- */
const munn = new Munn($('#munn')), knapp = $('#slurp'); let slurper = 0, spist = false, ventet = 0;
function slurp() { if (slurper || cur < N.n - 3) return; let a = N.n - 2; while (a > 0 && N.hy[a] > scrollY - 80) a--; hale = Math.max(hale, a); slurper = .001; munn.pose('slurp'); knapp.textContent = 'Slurper …'; }
knapp.addEventListener('click', () => { if (RO) { munn.pose(munn.navn === 'glad' ? 'apen' : 'glad'); for (let i = 0; i < 60; i++) munn.step(0); spist = munn.navn === 'glad'; hale = spist ? N.n : 0; knapp.textContent = spist ? 'En nudel til' : 'Slurp'; stille(); return; }
  if (spist) { spist = false; let a = N.n - 2; while (a > 0 && N.hy[a] > scrollY - 60) a--; hale = 0; cur = a; ventet = -1.2; munn.pose('apen'); knapp.textContent = 'Slurp'; } else slurp(); });

/* ---------- Hovedløkka ---------- */
let sist = 0, acc = 0, T0 = 0, forY = 0, iHero = true, iBygg = false, iSlutt = false, byggStart = false;
const syn = () => { const v = (e, m = 0) => { const r = e.getBoundingClientRect(); return r.bottom > -m && r.top < vh + m; }; iHero = v($('#hjem')); iBygg = v($('#bygg')); iSlutt = v($('#munn'), 40); };
function steg(t) {
  const sy = scrollY, dv = sy - forY; forY = sy; ptr.x = ptr.cx; ptr.y = ptr.cy + sy; ptr.vx *= .86; ptr.vy *= .86; vibrer *= .985; if (vibrer < .04) vibrer = heat > 3 && iBygg ? .05 * heat : 0;
  // tegnes fram til dit du har kommet
  const m = maal(sy);
  if (intro < 1) { intro = Math.min(1, intro + 1 / 92); const e = intro < .5 ? 2 * intro * intro : 1 - (1 - intro) * (1 - intro) * 2; cur = Math.max(cur, e * m); }
  else if (cur < m) { let i = Math.floor(cur); if (N.hy[i] < sy - 500) { while (i < m && N.hy[i] < sy - 160) i++; cur = i; } cur = Math.min(m, cur + clamp((m - cur) * .1, 1.6, mob ? 46 : 34)); const j = Math.floor(cur); if (j % 5 === 0) N.kick(Math.max(2, j - 8), Math.sin(j) * 2.4, Math.cos(j * 1.7) * 2.4, 9); }
  let a = N.n, b = 0; const lo = sy - 260, hi = sy + vh + 260; for (let i = 0; i <= cur; i += 6) if (N.y[i] > lo && N.y[i] < hi) { if (i < a) a = i; b = i; } if (b > a) {
    if (Math.abs(dv) > 1) for (let i = a; i < b; i++) if (N.loose[i]) N.py[i] += clamp(dv, -60, 60) * .022; else N.px[i] += clamp(dv, -60, 60) * .012 * Math.sin(i * .17);
    if (iHero) { const y = pinneY(t), q = vei.tipp; for (let i = Math.max(0, q - 16); i < q + 6; i++) N.hy[i] = vei.pts[i][1] + y * Math.min(1, (i + 16 - q) / 10); }
    N.step(a, Math.min(b + 8, N.n - 2), ptr, t, vibrer);
  }
  if (iHero) { hero.step({ x: ptr.x - off.x, y: ptr.y - hY - off.y, vx: ptr.vx, vy: ptr.vy }); pinneInn = Math.min(1, pinneInn + 1 / 38); }
  if (iBygg) { if (!byggStart) startBygg(); const r = scene.getBoundingClientRect(); bygg.step({ x: ptr.cx - r.left, y: ptr.cy - r.top, vx: ptr.vx, vy: ptr.vy }); if (heat > 3) bygg.sv += Math.sin(t * 61) * .0011 * heat; }
  if (iSlutt) {
    munn.step(t);
    if (slurper) { slurper += 1 / 60; const f = clamp(slurper / 1.5, 0, 1); hale += (N.n - hale) * .02 + 1.5 + f * f * 26; flyt += 3 + f * 9; N.kick(clamp(Math.floor(hale) + 14, 2, N.n - 16), Math.sin(t * 40) * 9, 0, 10); if (hale >= N.n - 2) { hale = N.n; slurper = 0; spist = true; munn.pose('slikk'); munn.lick = 0; knapp.textContent = 'En nudel til'; } }
    else if (!spist && cur > N.n - 4) { ventet += 1 / 60; if (ventet > 1.1) { ventet = 0; slurp(); } }
  } else if (spist) { spist = false; hale = 0; ventet = 0; munn.pose('apen'); knapp.textContent = 'Slurp'; }
}
let hY = 0;
function startBygg() { byggStart = true; [...valgt.topping].forEach((t, i) => slippe(t, .15 + i * .3)); }
function runde(n) {
  requestAnimationFrame(runde); if (!sist) sist = n; const dt = Math.min(.05, (n - sist) / 1000); sist = n; acc += dt; let k = 0; syn();
  while (acc >= 1 / 60 && k < 3) { T0 += 1 / 60; steg(T0); acc -= 1 / 60; k++; } if (k === 3) acc = 0; if (!k) return;
  tegnNudel(); if (iHero) tegnHero(T0, 1 - Math.pow(1 - pinneInn, 3)); if (iBygg) bygg.draw(T0); svett(dt);
}
function stille() { if (!N) return; tegnNudel(); tegnHero(.5); bygg.broth = bygg.brothTo; bygg.nestPop = 1; bygg.draw(1); }

/* ---------- Oppstart og størrelse ---------- */
function legg() {
  W = root.clientWidth; const p = el('div', { style: 'position:absolute;height:100svh;width:0' }); document.body.append(p); vh = p.offsetHeight; p.remove(); mob = W < 901;
  byggRader(); const b = boks($('#hjem')); hY = b.y; $('#hjem').style.setProperty('--hb', (() => { const s = (W - 40) / 985, R = Math.min(W * .6, 330), Ty = 80 + 278 * s + Math.max(78 * s, 46); return Ty + R * .43 * .75 + 26 + R + 34 + 'px'; })());
  const old = nc.style.height; nc.style.height = '0'; leggNudel(); leggHero(); leggBygg(); syn(); if (RO) stille();
}
settHete(1, true); oppdater(); visType();
document.fonts.ready.then(() => {
  legg(); let gW = W, gH = root.scrollHeight, tm;
  new ResizeObserver(() => { clearTimeout(tm); tm = setTimeout(() => { if (root.clientWidth !== gW || Math.abs(root.scrollHeight - gH) > 1) { gW = root.clientWidth; const f = cur; legg(); gH = root.scrollHeight; if (cur < maal(scrollY)) cur = Math.max(cur, Math.min(f, N.n - 1)); if (!DEMO && RO) stille(); } }, 160); }).observe(document.body);
  if (RO) { startBygg(); $$('.kin').forEach(h => h.classList.add('inn')); munn.step(0); addEventListener('scroll', () => requestAnimationFrame(tegnNudel), { passive: true }); stille(); }
  else if (DEMO) demo(); else requestAnimationFrame(runde);
});

/* ---------- Deterministisk løkke til forhåndsvisning (?demo) ---------- */
function demo() {
  $$('.bv-bar, .topp, .hero-tekst').forEach(e => e.style.display = 'none'); legg(); scrollTo(0, 0); const X0 = N.hx.slice(), Y0 = N.hy.slice(), w = TAU / 6; hero.items.forEach((i, n) => { i.n = n; i.y0 = i.y; });
  window.__demo = async t => {
    t = ((t % 6) + 6) % 6; const g = i => 0.5 - .5 * Math.cos(w * t * 2 + i);
    for (let i = 0; i < N.n; i++) { const a = N.w[i] * .16, l = N.loose[i] ? 2.2 : 1, q = vei.tipp; N.x[i] = X0[i] + Math.sin(i * .05 - w * t * 2) * a * l; N.y[i] = Y0[i] + Math.cos(i * .043 - w * t * 2) * a * 1.3 * l + (i < q + 6 ? pinneY(t) - Math.cos(i * .043 - w * t * 2) * a * 1.3 : 0); }
    for (const i of hero.items) { const f = ((t / 6 * (i.r > .1 ? 1 : 2) + i.n * .137) % 1), d = .2, q = f / d; i.h = q < 1 ? 4 * q * (1 - q) * (i.r > .1 ? .17 : .3) : 0; i.sq = q >= 1 && q < 2.4 ? Math.sin((q - 1) * 9) * .16 * (2.4 - q) / 1.4 : 0; i.spin = i.k === 'nori' ? .3 : 1; i.landed = true; }
    flyt = Math.round(t / 6 * 46); hero.t = t; tegnNudel(); tegnHero(t);
  };
  window.__demo(0);
}
