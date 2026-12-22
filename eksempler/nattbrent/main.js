import { KAFFER, DEFS, pose } from './bags.js';
import { lagNatt } from './natt.js';
import { METODER } from './brygg.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rot = document.documentElement, DEMO = rot.classList.contains('demo');
const rolig = matchMedia('(prefers-reduced-motion:reduce)').matches && !DEMO;
if (rolig) rot.classList.add('rolig');
const kl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const kr = n => n.toLocaleString('nb-NO').replace(/\u00a0/g, ' ') + ' kr';
const liste = a => a.slice(0, -1).join(', ') + ' og ' + a[a.length - 1];
const stor = s => s[0].toUpperCase() + s.slice(1);
const finn = id => KAFFER.find(k => k.id === id);
const siOm = s => { const m = $('#melding'); m.textContent = ''; setTimeout(() => m.textContent = s, 60); };
document.body.insertAdjacentHTML('afterbegin', DEFS);

/* ---------- brenningen: én verdi, 0 til 1, styrer hele siden ---------- */
const SPREKK = .585;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const LYSE = [[0, '#cbd6a4'], [.3, '#e9d389'], [.45, '#e0b066'], [.585, '#cb8745']].map(([a, b]) => [a, hex(b)]);
const MORKE = [[.585, '#94501f'], [.72, '#7a3c19'], [.86, '#4c2312'], [1, '#20100a']].map(([a, b]) => [a, hex(b)]);
const fra = (R, r) => { r = kl(r, R[0][0], R[R.length - 1][0]); let i = 0; while (i < R.length - 2 && r > R[i + 1][0]) i++; const [a, b] = [R[i], R[i + 1]], t = (r - a[0]) / (b[0] - a[0]); return a[1].map((v, j) => v + (b[1][j] - v) * t); };
const TEMP = [[0, 20], [.15, 95], [.3, 145], [.45, 178], [.585, 196], [.65, 205.500], [1, 225]];
const temp = r => { let i = 0; while (i < TEMP.length - 2 && r > TEMP[i + 1][0]) i++; const [a, b] = [TEMP[i], TEMP[i + 1]]; return Math.round(a[1] + (b[1] - a[1]) * (r - a[0]) / (b[0] - a[0])); };
const FASER = [
  { til: .17, ord: 'GRESS', navn: 'Rå', t: 'Rå og grønn. Lukter høy og smaker ert. Dra videre, dette er ikke kaffe ennå.' },
  { til: .32, ord: 'HØY', navn: 'Tørker', t: 'Vannet damper ut av bønna. Den er fortsatt hard som en stein.' },
  { til: .46, ord: 'BRØD', navn: 'Gulner', t: 'Nå blir bønna gul, og det lukter nybakt brød i hele bakgården.' },
  { til: SPREKK, ord: 'TOAST', navn: 'Kanel', t: 'Kanelbrun og svulmende. Om noen få grader sprekker den.' },
  ...KAFFER.map((k, i) => ({ til: i === 5 ? 1.01 : (k.r + KAFFER[i + 1].r) / 2, ord: k.ord, navn: k.grad + 'brent', k, t: `${stor(liste(k.smak))}. ${k.grad}brent, ut av trommelen kl. ${k.kl}.` }))
];
const S = { mal: .825, r: DEMO || rolig ? .825 : 0, knekk: rolig || DEMO ? 1 : 0, fase: -1, valgt: 'to-blank' };
const flateEl = $$('input.brenn'), flagg = $('.flagg'), flaggT = $('.flagg span');
let bonner = null, tNaa = 0;

/* det store smaksordet: bredden i skriften justeres så ordet alltid fyller hele flata */
const ordboks = $('.ord'), MAAL = {}, ordEl = {};
FASER.forEach(f => { const s = document.createElement('span'); s.innerHTML = `<i>${f.ord}</i>`; ordboks.append(s); ordEl[f.ord] = s; });
function maalOrd() {
  const p = document.createElement('span'); p.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font:900 200px Anybody'; document.body.append(p);
  FASER.forEach(f => { p.textContent = f.ord; MAAL[f.ord] = [50, 60, 70, 80, 90, 100, 115, 130, 150].map(w => { p.style.fontStretch = w + '%'; return [w, p.offsetWidth / 200]; }); }); p.remove();
}
function leggOrd() {
  const W = ordboks.clientWidth, H = $('.hero').clientHeight, smal = innerWidth <= 760;
  const cap = smal ? Math.min(H * .27, W * .52) : Math.min(H * .385, W * .30); ordboks.style.setProperty('--ordh', cap * 1.02 + 'px');
  FASER.forEach(f => {
    const M = MAAL[f.ord], s = ordEl[f.ord]; let fs = cap / .72, w = 50;
    if (M[0][1] * fs > W) fs = W / M[0][1]; else { const e = W / fs; if (e >= M[8][1]) { w = 150; fs = W / M[8][1]; } else { let i = 0; while (M[i + 1][1] < e) i++; w = M[i][0] + (M[i + 1][0] - M[i][0]) * (e - M[i][1]) / (M[i + 1][1] - M[i][1]); } }
    s.style.fontSize = fs + 'px'; s.style.fontStretch = w.toFixed(1) + '%'; const sy = cap / (fs * .72);
    s.style.transform = `scaleY(${sy.toFixed(3)}) translateY(${(-(1 - KAP) * fs).toFixed(1)}px)`;
  });
}
let KAP = .86; // topplinja for versalene i forhold til linjeboksen, måles når skriften er lastet
function maalKap() { const c = document.createElement('canvas').getContext('2d'); c.font = '900 200px Anybody'; const m = c.measureText('H'), a = m.fontBoundingBoxAscent, d = m.fontBoundingBoxDescent; const topp = (200 - (a + d)) / 2 + a - m.actualBoundingBoxAscent; KAP = 1 - topp / 200; }

const poseplass = $('.poseplass'); poseplass.innerHTML = KAFFER.map(k => pose(k, { skygge: false })).join(''); const heroPoser = $$('.pose', poseplass);

function settFase(i) {
  const f = FASER[i], gml = FASER[S.fase]; S.fase = i;
  if (gml && gml !== f) { Object.values(ordEl).forEach(e => e.classList.remove('ute')); const g = ordEl[gml.ord]; g.classList.add('ute'); g.classList.remove('inne'); setTimeout(() => g.classList.remove('ute'), 430); }
  const s = ordEl[f.ord]; s.classList.remove('ute'); s.classList.add('etter'); void s.offsetWidth; s.classList.remove('etter'); s.classList.add('inne');
  $('#fase').textContent = f.t; heroPoser.forEach((p, j) => p.classList.toggle('fram', f.k === KAFFER[j])); rot.classList.toggle('raa', !f.k);
  if (f.k) { $('.hurtig-pris').textContent = kr(f.k.pris); $('.hurtig').setAttribute('aria-label', `Legg ${f.k.navn} i kurven, ${f.k.pris} kroner`); if (S.valgt !== f.k.id) velg(f.k.id, false); }
}
const FMK = '#1c0f08', FL = '#fff1d8'; let sistBg = '';
function farger() {
  const L = fra(LYSE, S.r), M = fra(MORKE, S.r), c = L.map((v, i) => Math.round(v + (M[i] - v) * S.knekk)), bg = `rgb(${c})`;
  if (bg === sistBg) return; sistBg = bg; rot.style.setProperty('--bg', bg); rot.style.setProperty('--fg', S.knekk > .5 ? FL : FMK);
}
$('.hero').style.setProperty('--r', S.r);
function vis() { // alt som følger verdien akkurat nå
  farger(); const i = FASER.findIndex(f => S.r < f.til); if (i !== S.fase) settFase(i);
  flagg.style.setProperty('--r', S.r); const T = temp(S.r) + '°'; if (flaggT.textContent !== T) flaggT.textContent = T;
}
function settMal(r, hopp) {
  S.mal = kl(r); if (hopp) S.r = S.mal; const f = FASER.find(f => S.mal < f.til);
  flateEl.forEach(e => { if (document.activeElement !== e || +e.value !== Math.round(S.mal * 1000)) e.value = Math.round(S.mal * 1000); e.setAttribute('aria-valuetext', `${temp(S.mal)} grader, ${f.navn.toLowerCase()}. Smaker ${f.k ? liste(f.k.smak) : f.ord.toLowerCase()}`); });
  puls();
}
flateEl.forEach(e => e.addEventListener('input', () => { inn.ferdig = true; settMal(+e.value / 1000); }));
$$('.steg button').forEach(b => b.addEventListener('click', () => { inn.ferdig = true; settMal(+b.dataset.r); }));

/* ---------- tegneløkke: går bare når noe skjer og er synlig ---------- */
const hero = $('.hero'), canvas = $('.bonner'); let heroSynlig = true, raf = 0, sistT = 0, krymp = 1;
const inn = { t0: 0, ferdig: rolig || DEMO };
function ramme(now) {
  raf = 0; const ekte = Math.min(.4, (now - sistT) / 1000 || .016), dt = Math.min(.05, ekte); sistT = now; tNaa += ekte;
  let igjen = false;
  if (!inn.ferdig) { const p = kl((tNaa - .15) / 1.550); S.r = .825 * (p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2); if (p >= 1) inn.ferdig = true; igjen = true; flateEl.forEach(e => e.value = S.r * 1000); }
  else { const d = S.mal - S.r; if (Math.abs(d) > .0004) { S.r += rolig ? d : d * (1 - Math.exp(-ekte * 9)); igjen = true; } else S.r = S.mal; }
  const kM = S.r >= SPREKK ? 1 : 0;
  if (S.knekk !== kM) { if (rolig) S.knekk = kM; else { if (kM && S.knekk === 0) bonner?.sprekk(tNaa); S.knekk = kl(S.knekk + Math.sign(kM - S.knekk) * ekte / .26); } igjen = true; }
  vis();
  if (heroSynlig && bonner) { bonner.tegn(tNaa, dt, S.r, { rolig, inn: rolig ? 1 : tNaa / 1.500, rull: rolig ? 0 : kl(scrollY / innerHeight) }); if (!rolig) igjen = true; maalFart(ekte); }
  if (igjen && !document.hidden) raf = requestAnimationFrame(ramme);
}
function puls() { if (!raf && !DEMO) { sistT = performance.now(); raf = requestAnimationFrame(ramme); } }
document.addEventListener('visibilitychange', () => { if (!document.hidden) puls(); });
// senk oppløsningen hvis maskinen sliter
let fN = 0, fS = 0; function maalFart(dt) { fS += dt; if (++fN === 50) { if (fS / fN > .027 && krymp > .5) { krymp *= .75; storrelse(); } fN = fS = 0; } }
function storrelse() { if (bonner) bonner.storrelse(hero.clientWidth, hero.clientHeight, Math.min(devicePixelRatio, innerWidth <= 760 ? 1.500 : 2) * krymp); }
let sistW = 0, sistH = 0;
const passe = () => { if (innerWidth === sistW && Math.abs(hero.clientHeight - sistH) < 2) return; sistW = innerWidth; sistH = hero.clientHeight; leggOrd(); storrelse(); bunnlogo(); puls(); };
addEventListener('resize', passe);
function bunnlogo() { const p = $('.bunnlogo'), s = $('span', p); s.style.transform = ''; s.style.transform = `scale(${p.clientWidth / s.offsetWidth})`; }

$('.hero').addEventListener('pointermove', e => { if (!bonner) return; const b = hero.getBoundingClientRect(), p = bonner.pek, x = (e.clientX - b.left) / b.width * 2 - 1, y = 1 - (e.clientY - b.top) / b.height * 2; if (p.x < 5) { p.dx += x - p.x; p.dy += y - p.y; } p.x = x; p.y = y; });
$('.hero').addEventListener('pointerleave', () => { if (bonner) bonner.pek.x = bonner.pek.y = 99; });

/* ---------- butikken ---------- */
const poser = $('#poser'); $$('button', poser).forEach(b => { b.insertAdjacentHTML('afterbegin', pose(finn(b.dataset.id))); b.addEventListener('click', () => velg(b.dataset.id, true)); });
const valgt = $('#valgt'), F = n => valgt.elements[n].value;
const prisFor = (k, vekt) => vekt === '1 kg' ? Math.round(k.pris * 3.500 / 5) * 5 : k.pris;
function visPris() { const k = finn(S.valgt), p = prisFor(k, F('vekt')); $('#v-pris').textContent = kr(p); $('#v-kilo').textContent = F('vekt') === '1 kg' ? 'Du sparer ' + kr(k.pris * 4 - p) : kr(k.pris * 4) + ' per kilo'; }
function velg(id, fraBruker) {
  const k = finn(id); S.valgt = id; $$('button', poser).forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id));
  $('#v-navn').textContent = k.navn; $('#v-tekst').textContent = k.tekst; $('#v-fra').textContent = `${k.sted}, ${k.land}`; $('#v-smak').textContent = liste(k.smak); $('#v-temp').textContent = `${k.temp} grader`; visPris();
  const s = $('#a-kaffe'); if (s.options.length && !s.dataset.rort) { s.value = id; visAbo(); }
  if (fraBruker) { inn.ferdig = true; settMal(k.r); }
  { const li = $(`[data-id="${id}"]`, poser).parentElement; if (poser.scrollWidth > poser.clientWidth) poser.scrollTo({ left: li.offsetLeft - (poser.clientWidth - li.offsetWidth) / 2, behavior: rolig || !fraBruker ? 'auto' : 'smooth' }); }
}
valgt.addEventListener('change', visPris);
valgt.addEventListener('submit', e => { e.preventDefault(); const k = finn(S.valgt); leggTil({ id: k.id, mal: F('mal'), vekt: F('vekt'), pris: prisFor(k, F('vekt')) }, $(`[data-id="${k.id}"] .pose`, poser)); });
$('.hurtig').addEventListener('click', () => { const k = finn(S.valgt); leggTil({ id: k.id, mal: 'Hele bønner', vekt: '250 g', pris: k.pris }, heroPoser[KAFFER.indexOf(k)]); });

/* dyrene på posene følger pekeren med øynene */
if (!rolig && matchMedia('(hover:hover)').matches) { let venter = false; addEventListener('pointermove', e => { if (venter) return; venter = true; requestAnimationFrame(() => { venter = false; $$('.poser .pose, .poseplass .fram').forEach(p => { const b = p.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) return; const dx = e.clientX - b.left - b.width / 2, dy = e.clientY - b.top - b.height * .42, l = Math.hypot(dx, dy) || 1, f = Math.min(1, l / 160) * 4; p.style.setProperty('--px', dx / l * f); p.style.setProperty('--py', dy / l * f); }); }); }, { passive: true }); }

/* ---------- kurv ---------- */
const kurv = []; let nyNokkel = '';
const nokkel = v => [v.id, v.mal, v.vekt, v.abo || ''].join('|'), antall = () => kurv.reduce((s, v) => s + v.n, 0), delsum = () => kurv.reduce((s, v) => s + v.n * v.pris, 0);
const knapp = $('.kurvknapp'), FRI = 500, FRAKT = 59;
function leggTil(v, fraEl, n = 1) {
  const f = kurv.find(x => nokkel(x) === nokkel(v)); f ? f.n += n : kurv.push({ ...v, n }); nyNokkel = nokkel(v);
  siOm(`${finn(v.id).navn} ligger i kurven. ${antall()} ${antall() === 1 ? 'vare' : 'varer'}, ${kr(delsum())}.`);
  const land = () => { teller(); knapp.classList.remove('bump'); void knapp.offsetWidth; knapp.classList.add('bump'); };
  if (rolig || !fraEl) return land();
  const a = fraEl.getBoundingClientRect(), b = knapp.getBoundingClientRect(), c = fraEl.cloneNode(true); c.removeAttribute('style'); c.setAttribute('class', 'pose flyr'); c.style.width = a.width + 'px'; document.body.append(c);
  const x0 = a.left, y0 = a.top, s1 = 34 / a.width, x1 = b.left + b.width / 2 - 17, y1 = b.top + b.height / 2 - 25, topp = Math.max(24, Math.min(y0, y1 + 200) - 90), K = [];
  for (let i = 0; i <= 20; i++) { const t = i / 20, q = 1 - t, ym = topp * 2 - (y0 + y1) * .5; K.push({ transform: `translate(${q * q * x0 + 2 * q * t * (x0 * .45 + x1 * .55) + t * t * x1}px,${q * q * y0 + 2 * q * t * ym + t * t * y1}px) scale(${1 + (s1 - 1) * Math.pow(t, 1.400)}) rotate(${Math.sin(t * Math.PI) * -16 + t * 14}deg)`, transformOrigin: '0 0', opacity: i > 19 ? 0 : 1 }); }
  c.animate(K, { duration: 820, easing: 'cubic-bezier(.45,.05,.55,1)' }).finished.finally(() => { c.remove(); land(); });
}
function teller() { const n = antall(); $('.antall').textContent = n; $('#kurv-sr').textContent = n ? `, ${n} ${n === 1 ? 'vare' : 'varer'}` : ', tom'; }

const skuff = $('#skuff'), inni = $('.s-inn'); let steg = 'kurv';
const toppen = t => `<div class="s-topp"><h2 id="k-tittel" tabindex="-1">${t}</h2><button type="button" data-gjor="lukk">Lukk</button></div>`;
const summer = () => { const d = delsum(), f = d >= FRI ? 0 : FRAKT; return `<div class="summer"><div><span>Delsum</span><span>${kr(d)}</span></div><div><span>Frakt</span><span>${f ? kr(f) : 'Gratis'}</span></div><div class="tot"><span>Å betale</span><span>${kr(d + f)}</span></div></div>`; };
function tegnKurv() {
  steg = 'kurv'; const d = delsum();
  if (!kurv.length) { inni.innerHTML = toppen('Kurven') + `<div class="tom">${pose(finn(S.valgt))}<p>Her er det tomt ennå. ${stor(finn(S.valgt).dyrnavn)} stirrer litt.</p><button class="knapp" type="button" data-gjor="handle">Finn en kaffe</button></div>`; return; }
  inni.innerHTML = toppen('Kurven') + `<ul class="linjer">${kurv.map((v, i) => { const k = finn(v.id); return `<li class="${nokkel(v) === nyNokkel ? 'ny' : ''}">${pose(k, { skygge: false })}<div><b>${k.navn}</b><small>${v.abo ? v.abo : v.mal}, ${v.vekt}</small></div><span class="sum">${kr(v.n * v.pris)}</span><div class="teller"><button type="button" data-i="${i}" data-d="-1" aria-label="Én færre ${k.navn}">−</button><output>${v.n}</output><button type="button" data-i="${i}" data-d="1" aria-label="Én til ${k.navn}">+</button></div><button class="fjern" type="button" data-i="${i}" data-d="0" aria-label="Fjern ${k.navn}">Fjern</button></li>`; }).join('')}</ul>
  <div class="s-bunn"><div class="frakt"><span>${d >= FRI ? 'Du har fri frakt.' : `Handle for ${kr(FRI - d)} til, så er frakten gratis.`}</span><div><i style="--f:${kl(d / FRI)}"></i></div></div>${summer()}<button class="knapp" type="button" data-gjor="kasse">Til kassen</button></div>`; nyNokkel = '';
}
function tegnKasse() {
  steg = 'kasse'; inni.innerHTML = toppen('Kassen') + `<form novalidate><button class="s-tilbake" type="button" data-gjor="kurv" style="justify-self:start">Tilbake til kurven</button>
  <label class="felt">Navn<input type="text" name="navn" autocomplete="name" required aria-describedby="f-navn"><span class="feil" id="f-navn" hidden></span></label>
  <label class="felt">E-post<input type="email" name="epost" autocomplete="email" required aria-describedby="f-epost"><span class="feil" id="f-epost" hidden></span></label>
  <fieldset><legend>Hvordan vil du ha den?</legend><div class="valg"><label><input type="radio" name="lev" value="post" checked><span>I postkassen</span></label><label><input type="radio" name="lev" value="luke"><span>Henter i luka</span></label></div></fieldset>
  <p class="smatt">Dette er en konseptside. Du betaler ingenting, og det du skriver blir ikke sendt eller lagret.</p><div class="s-bunn"><div id="k-sum">${summer()}</div><button class="knapp" type="submit">Bestill</button></div></form>`;
  const f = $('form', inni); const luke = () => f.elements.lev.value === 'luke';
  f.addEventListener('change', e => { if (e.target.name === 'lev') { const d = delsum(), fr = luke() || d >= FRI ? 0 : FRAKT; $('#k-sum').innerHTML = `<div class="summer"><div><span>Delsum</span><span>${kr(d)}</span></div><div><span>${luke() ? 'Henting' : 'Frakt'}</span><span>${fr ? kr(fr) : 'Gratis'}</span></div><div class="tot"><span>Å betale</span><span>${kr(d + fr)}</span></div></div>`; } });
  f.addEventListener('submit', e => { e.preventDefault(); let forste; [['navn', v => v.trim().length > 1, 'Skriv navnet ditt.'], ['epost', v => /^\S+@\S+\.\S+$/.test(v.trim()), 'Skriv en e-postadresse, for eksempel kari@eksempel.no.']].forEach(([n, ok, m]) => { const i = f.elements[n], s = $('#f-' + n), feil = !ok(i.value); i.setAttribute('aria-invalid', feil); s.hidden = !feil; s.textContent = feil ? m : ''; if (feil) forste ||= i; }); if (forste) return forste.focus(); kvittering(f.elements.navn.value.trim().split(/\s+/)[0], luke()); });
}
function kvittering(navn, luke) {
  steg = 'kvitt'; const p = kurv.flatMap(v => Array(v.n).fill(v.id)).slice(0, 3);
  inni.innerHTML = toppen('').replace('id="k-tittel"', 'hidden') + `<div class="kvitt"><div class="rad">${p.map((id, i) => pose(finn(id)).replace('class="pose"', `class="pose" style="--i:${i}"`)).join('')}</div><h2 id="k-tittel" tabindex="-1">Takk, <span></span>!</h2><p>${luke ? 'Hadde dette vært en ekte butikk, kunne du hentet posene i luka fra klokka fem.' : 'Hadde dette vært en ekte butikk, ville vi fyrt opp trommelen i natt og sendt posene i morgen tidlig.'}</p><p><b>Dette er et konsept. Ingenting er sendt eller betalt.</b></p><button class="knapp" type="button" data-gjor="ferdig">Tilbake til siden</button></div>`;
  $('.kvitt h2 span').textContent = navn; kurv.length = 0; teller(); $('#k-tittel').focus(); inni.scrollIntoView?.({ block: 'start' });
}
function apne() { tegnKurv(); skuff.showModal(); rot.style.overflow = 'hidden'; $('#k-tittel').focus({ preventScroll: true }); }
function lukk(etter) { const f = () => { skuff.classList.remove('lukk'); skuff.close(); rot.style.overflow = ''; etter?.(); }; if (rolig) return f(); skuff.classList.add('lukk'); setTimeout(f, 270); }
knapp.addEventListener('click', apne); skuff.addEventListener('cancel', e => { e.preventDefault(); lukk(); });
skuff.addEventListener('click', e => {
  if (e.target === skuff) return lukk(); const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.d) { const i = +b.dataset.i, v = kurv[i], d = +b.dataset.d; v.n = d ? v.n + d : 0; const bort = v.n < 1; if (bort) kurv.splice(i, 1); teller(); tegnKurv(); siOm(kurv.length ? `Delsum ${kr(delsum())}` : 'Kurven er tom'); (bort ? $('#k-tittel') : $(`[data-i="${i}"][data-d="${d}"]`, inni))?.focus(); return; }
  ({ lukk: () => lukk(), ferdig: () => lukk(), handle: () => lukk(() => $('#kaffe').scrollIntoView()), kasse: () => { tegnKasse(); $('#k-tittel').focus(); }, kurv: () => { tegnKurv(); $('#k-tittel').focus(); } })[b.dataset.gjor]?.();
});

/* ---------- meny ---------- */
const mk = $('.menyknapp'), meny = $('#meny'); const veksle = a => { mk.setAttribute('aria-expanded', a); meny.classList.toggle('apen', a); mk.textContent = a ? 'Lukk' : 'Meny'; };
mk.addEventListener('click', () => veksle(mk.getAttribute('aria-expanded') !== 'true')); meny.addEventListener('click', e => e.target.closest('a') && veksle(false)); addEventListener('keydown', e => { if (e.key === 'Escape' && meny.classList.contains('apen')) { veksle(false); mk.focus(); } });

/* ---------- natta ---------- */
const nattEl = $('#natta'), natt = lagNatt(nattEl, { rolig });
let nattSynlig = false; const scene = $('.scene'); scene.classList.add('stille');
if (!rolig) { let v = false; const f = () => { v = false; const b = nattEl.getBoundingClientRect(); rot.classList.toggle('i-natt', b.top < 80 && b.bottom > 100); if (!nattSynlig) return; natt.sett(kl(-b.top / (b.height - innerHeight))); }; addEventListener('scroll', () => { if (!v) { v = true; requestAnimationFrame(f); } }, { passive: true }); addEventListener('resize', f); new IntersectionObserver(([e]) => { nattSynlig = e.isIntersecting; scene.classList.toggle('stille', !nattSynlig); f(); }).observe(nattEl); }

/* ---------- brygging ---------- */
const B = { m: 'hand', k: 2, t: 0, gaar: false, spol: 1, sist: 0, trinn: -1, ferdig: false }, tegning = $('.b-tegning'), tidEl = $('#b-tid'), startK = $('#b-start');
const mmss = s => Math.floor(s / 60) + '.' + String(Math.floor(s % 60)).padStart(2, '0'); const finnT = s => $(s, tegning);
function visBrygg() { const m = METODER[B.m]; $('#koppant').textContent = B.k; $('#b-kaffe').textContent = B.k * m.g + ' g'; $('#b-vann').textContent = (B.k * m.dl).toLocaleString('nb') + ' dl'; $('#b-mal').textContent = m.mal; $('#trinn').innerHTML = m.trinn(B.k).map(([t, s]) => `<li><b>${mmss(t)}</b><span>${s}</span></li>`).join('') + `<li><b>${mmss(m.tid)}</b><span>${m.ferdig}</span></li>`; markTrinn(true); }
function markTrinn(tving) { const m = METODER[B.m], T = [...m.trinn(B.k).map(x => x[0]), m.tid]; let i = -1; if (B.t > 0 || B.gaar) T.forEach((t, j) => { if (B.t >= t) i = j; }); if (i === B.trinn && !tving) return; const ny = i !== B.trinn; B.trinn = i; $$('#trinn li').forEach((l, j) => { l.classList.toggle('naa', j === i); j === i ? l.setAttribute('aria-current', 'step') : l.removeAttribute('aria-current'); }); if (ny && i >= 0) $('#b-live').textContent = $$('#trinn li')[i].lastElementChild.textContent; }
function nullstill(metode) { if (metode) { B.m = metode; tegning.innerHTML = METODER[metode].tegn(); } B.t = 0; B.gaar = B.ferdig = false; B.trinn = -1; startK.textContent = 'Start klokka'; tidEl.textContent = '0.00'; METODER[B.m].sett(finnT, { hand: 104, press: 200, kok: 75 }[B.m]); visBrygg(); }
function tikk(now) { if (!B.gaar) return; B.t += Math.min(1, (now - B.sist) / 1000) * B.spol; B.sist = now; const m = METODER[B.m]; if (B.t >= m.tid) { B.t = m.tid; B.gaar = false; B.ferdig = true; startK.textContent = 'Brygg en til'; } tidEl.textContent = mmss(B.t); m.sett(finnT, B.t); markTrinn(); if (B.gaar) requestAnimationFrame(tikk); }
startK.addEventListener('click', () => { if (B.ferdig) nullstill(); B.gaar = !B.gaar; startK.textContent = B.gaar ? 'Pause' : 'Fortsett'; if (B.gaar) { B.sist = performance.now(); requestAnimationFrame(tikk); } });
$('#b-spol').addEventListener('click', e => { B.spol = B.spol === 1 ? 20 : 1; e.currentTarget.setAttribute('aria-pressed', B.spol > 1); if (B.spol > 1 && !B.gaar && !B.ferdig) startK.click(); });
$$('.metoder button').forEach(b => b.addEventListener('click', () => { $$('.metoder button').forEach(x => x.setAttribute('aria-pressed', x === b)); nullstill(b.dataset.m); }));
$$('[data-k]').forEach(b => b.addEventListener('click', () => { B.k = kl(B.k + +b.dataset.k, 1, 6); visBrygg(); }));
nullstill('hand'); new IntersectionObserver(([e]) => tegning.classList.toggle('stille', !e.isIntersecting)).observe(tegning);

/* ---------- abonnement ---------- */
$('.maane').innerHTML = `<svg viewBox="0 0 1000 1000"><defs><radialGradient id="m-f" cx=".36" cy=".34" r=".78"><stop offset="0" stop-color="#fff3cf"/><stop offset=".55" stop-color="#ffd98c"/><stop offset="1" stop-color="#d99a4c"/></radialGradient><radialGradient id="m-g"><stop offset=".62" stop-color="#ffd98c" stop-opacity=".3"/><stop offset="1" stop-color="#ffd98c" stop-opacity="0"/></radialGradient><clipPath id="m-k"><circle cx="500" cy="500" r="380"/></clipPath></defs><circle cx="500" cy="500" r="620" fill="url(#m-g)"/><circle cx="500" cy="500" r="380" fill="url(#m-f)"/><g clip-path="url(#m-k)"><path d="M300 250c70-60 190-40 210 30s-60 90-50 150-90 110-160 60-70-180 0-240zM560 330c60-30 130 10 130 70s-90 70-130 30-50-76 0-100zM520 560c90-40 220 0 210 100s-150 110-220 60-80-120 10-160zM250 600c50-20 110 10 110 60s-60 80-110 50-50-90 0-110z" fill="#e2ab62" opacity=".55"/>${[[420, 760, 52], [650, 240, 34], [780, 470, 44], [240, 420, 26], [600, 500, 22], [360, 180, 24], [820, 640, 26], [500, 210, 16], [300, 780, 22], [700, 790, 30]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#cf8f45"/><circle cx="${x + r * .16}" cy="${y + r * .18}" r="${r * .82}" fill="#f6cb80"/>`).join('')}</g><g class="fasemaane"><path id="m-skygge" fill="#0d1440" opacity=".96"/></g></svg>`;
const abo = $('#abo'), A = { n: 2, f: .5 }; $('#a-kaffe').innerHTML = KAFFER.map(k => `<option value="${k.id}">${k.navn}, ${k.grad.toLowerCase()}</option>`).join('');
const dato = d => d.toLocaleDateString('nb-NO', { weekday: 'long', day: 'numeric', month: 'long' });
function nesteFull() { // Meeus: middelfullmåne pluss de største leddene, treffer på under en time
  const g = Math.PI / 180, full = k => { const m = (357.5291 + 29.10535669 * k) * g, a = (201.5643 + 385.81693528 * k) * g, f = (160.7108 + 390.67050274 * k) * g; return (2451550.09765 + 29.530588853 * k - .40614 * Math.sin(a) + .17302 * Math.sin(m) + .01614 * Math.sin(2 * a) + .01043 * Math.sin(2 * f) - .00734 * Math.sin(a - m) - .00515 * Math.sin(a + m) - 2440587.5) * 864e5; };
  let k = Math.floor((Date.now() / 864e5 + 2440587.5 - 2451550.09765) / 29.530588853) - .5; while (full(k) < Date.now() + 432e5) k++; return new Date(full(k)); }
function visAbo() {
  const k = finn($('#a-kaffe').value), o = abo.elements.ofte.value, p = Math.round(k.pris * .9); $('#a-ant').textContent = A.n; $('#a-pris').textContent = `${kr(p * A.n)} per levering`;
  const i = new Date(Date.now() + 864e5); $('#a-neste').textContent = o === 'maane' ? `Neste fullmåne er ${dato(nesteFull())}.` : `Første pose kommer ${dato(i)}, og så ${o === 'uke' ? 'hver uke' : 'annenhver uke'}.`;
  return { k, p, o };
}
function maaneFase(f) { const R = 384, x = R * Math.cos(Math.PI * f); $('#m-skygge').setAttribute('d', f > .985 ? '' : `M500 ${500 - R}A${R} ${R} 0 0 0 500 ${500 + R}A${Math.abs(x)} ${R} 0 0 ${x > 0 ? 0 : 1} 500 ${500 - R}z`); }
const FAS = { uke: .27, to: .52, maane: 1 }; A.f = FAS.to; maaneFase(A.f); let mr = 0;
function glid() { const m = FAS[abo.elements.ofte.value]; A.f += (m - A.f) * (rolig ? 1 : .11); if (Math.abs(m - A.f) < .003) A.f = m; maaneFase(A.f); mr = A.f !== m ? requestAnimationFrame(glid) : 0; }
$('#a-kaffe').value = S.valgt; abo.addEventListener('change', e => { if (e.target.id === 'a-kaffe') e.target.dataset.rort = 1; visAbo(); if (!mr) glid(); });
$$('[data-a]').forEach(b => b.addEventListener('click', () => { A.n = kl(A.n + +b.dataset.a, 1, 8); visAbo(); }));
abo.addEventListener('submit', e => { e.preventDefault(); const { k, p, o } = visAbo(); leggTil({ id: k.id, mal: 'Hele bønner', vekt: '250 g', pris: p, abo: { uke: 'Hver uke', to: 'Annenhver uke', maane: 'Hver fullmåne' }[o] }, null, A.n); apne(); });
visAbo(); velg('to-blank', false);

/* ---------- start ---------- */
new IntersectionObserver(([e]) => { heroSynlig = e.isIntersecting; hero.classList.toggle('stille', !heroSynlig); puls(); }).observe(hero);
new IntersectionObserver(([e]) => { const v = !e.isIntersecting && e.boundingClientRect.top < 100; rot.classList.toggle('vis-mini', v); $('.mini input').tabIndex = v ? 0 : -1; }, { rootMargin: '-70px 0px 0px' }).observe($('.spor'));
settMal(.825, rolig || DEMO); vis();
await document.fonts.load('900 40px Anybody').catch(() => {}); maalKap(); maalOrd(); passe();
try {
  const { lagBonner } = await import('./beans.js'); bonner = lagBonner(canvas, { mobil: innerWidth <= 760 }); storrelse();
  if (!inn.ferdig) tNaa = 0; puls();
} catch (e) { // uten WebGL: tegnede bønner
  bonner = null; const b = (x, y, s, r) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><ellipse cx="22" cy="30" rx="100" ry="70" fill="#1a0903" opacity=".35"/><ellipse rx="100" ry="70" fill="#5a2b14"/><path d="M-92-26C-60-80 60-84 96-18 40-60-50-56-92-26z" fill="#9a5a30" opacity=".6"/><path d="M-98 4C-50 34-40-20 0 0S60-26 98-6" fill="none" stroke="#d6a56a" stroke-width="13"/><path d="M-98 7C-50 38-40-16 0 4S60-22 98-3" fill="none" stroke="#1c0b05" stroke-width="7"/></g>`;
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 1440 760'); s.setAttribute('preserveAspectRatio', 'xMidYMid slice'); s.setAttribute('class', 'bonner'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = b(740, 420, 2, -34) + b(400, 170, .8, 40) + b(1160, 190, .8, 80) + b(560, 610, .7, 10); canvas.replaceWith(s);
}

if (DEMO) { // seks sekunder som går i ring: grønn, mørk og tilbake
  window.__demo = async t => {
    const u = ((t % 6) + 6) % 6 / 6, e = .5 - .5 * Math.cos(u * 2 * Math.PI), v = kl(.03 + 1.0 * Math.pow(e, .8), 0, .985); S.r = S.mal = v; S.knekk = kl((v - SPREKK + .012) / .024); vis(); flateEl.forEach(x => x.value = v * 1000);
    const f = FASER[S.fase].k; heroPoser.forEach((p, i) => { const k = KAFFER[i], d = kl((v - (i ? (k.r + KAFFER[i - 1].r) / 2 : SPREKK)) / .022), ut = i < 5 ? kl((v - (k.r + KAFFER[i + 1].r) / 2) / .022) : 0; p.style.visibility = d > 0 && ut < 1 ? 'visible' : 'hidden'; p.style.transform = `translateY(${(1 - d * (2 - d)) * 112 + ut * ut * 112}%) rotate(${(1 - d) * 5}deg)`; }); void f;
    if (bonner) { let up = 0; for (let x = 0; x < 3; x += .01) { const q = x / 6; if (.03 + Math.pow(.5 - .5 * Math.cos(q * 2 * Math.PI), .8) >= SPREKK) { up = x; break; } } bonner.sprekk(up); bonner.tegn(((t % 6) + 6) % 6, .016, v, { demo: true }); }
  }; await window.__demo(3);
}
