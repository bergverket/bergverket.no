import { hentPlagg, form, DT } from './plagg.js';
import { Motor, rgb } from './gl.js';
import { Rute } from './rute.js';
import { settOppButikk } from './butikk.js';
import { Lyd } from './lyd.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
const klem = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const DEMO = new URLSearchParams(location.search).has('demo'), RO = matchMedia('(prefers-reduced-motion: reduce)');
if (DEMO) root.classList.add('demo');

export const FARGER = {
  rim: { navn: 'Rim', verden: '#F4512C', verden2: '#EA4520', stoff: '#9FE0C4', for: '#FF9DB2', ton: '#FFC62E', blekk: '#2B0A06', papir: '#E6F6EE', felt: '#A6E3C8', feltblekk: '#2B0A06' },
  varsel: { navn: 'Varsel', verden: '#F59DBE', verden2: '#EE8DB1', stoff: '#FFC21A', for: '#FF6A3D', ton: '#F2502B', blekk: '#4A0A24', papir: '#FFF1C4', felt: '#FFC21A', feltblekk: '#4A0A24' },
  rabarbra: { navn: 'Rabarbra', verden: '#A5DDB4', verden2: '#94D0A5', stoff: '#D81E4E', for: '#FFC0C9', ton: '#F7C933', blekk: '#12301F', papir: '#FBE3E7', felt: '#C91746', feltblekk: '#FFF3F4' },
  tang: { navn: 'Tang', verden: '#FFC83A', verden2: '#F7BA22', stoff: '#0F7F4E', for: '#FF9A5C', ton: '#FF7A45', blekk: '#14301F', papir: '#DDF1E3', felt: '#0F7447', feltblekk: '#F3FBF3' },
};
const glf = f => ({ stoff: rgb(f.stoff), for: rgb(f.for), ton: rgb(f.ton), mork: rgb(f.blekk), verden: rgb(f.verden), verden2: rgb(f.verden2), bokstav: rgb(f.blekk) });
const T = { farge: 'rim', plagg: 'skur', v: .42, vv: .42, stans: false, F: glf(FARGER.rim), M: glf(FARGER.rim) };
export const tilstand = T;

/* ---------- farger ---------- */
$$('[data-farger]').forEach((d, i) => { for (const k in FARGER) { const l = document.createElement('label'); l.title = FARGER[k].navn; l.innerHTML = `<input type="radio" name="farge${i}" value="${k}" aria-label="${FARGER[k].navn}"${k === T.farge ? ' checked' : ''}><i style="background:${FARGER[k].stoff === '#9FE0C4' ? '#A6E3C8' : FARGER[k].stoff}"></i>`; d.append(l); } d.addEventListener('change', e => settFarge(e.target.value)); });
function settFarge(k) {
  T.farge = k; const f = FARGER[k]; T.M = glf(f); for (const n of ['verden', 'verden2', 'stoff', 'papir', 'felt', 'feltblekk', 'ton', 'blekk']) root.style.setProperty('--' + n, f[n]); root.className = root.className.replace(/ ?t-\w+/g, '') + ' t-' + k;
  $$('[data-farger] input').forEach(i => i.checked = i.value === k); $$('.fargenavn').forEach(b => b.textContent = f.navn); $('meta[name=theme-color]').content = f.verden; if (RO.matches || T.stans) T.F = glf(f); T.nybilde = 1; T.tegn = 1; T.nyside = 1; dispatchEvent(new Event('farge'));
}

/* ---------- værspaken ---------- */
const NAVN = [[0, 'Yr'], [.18, 'Regn'], [.38, 'Skur'], [.62, 'Kuling'], [.86, 'Storm']], inn = $('#vaerspake');
{ let s = ''; ['Yr', 'Regn', 'Skur', 'Kuling', 'Storm'].forEach((n, i) => { const a = (-90 + i * 45) * Math.PI / 180, x = Math.sin(a), y = -Math.cos(a); s += `<path d="M${180 + x * 151} ${190 + y * 151}L${180 + x * 161} ${190 + y * 161}"/>`; if (i !== 2) s += `<text x="${180 + x * (i % 4 ? 176 : 140)}" y="${190 + y * (i % 4 ? 172 : 0) + (i % 4 ? 0 : 22)}">${n}</text>`; }); $('#v-streker').innerHTML = s; }
function visVaer() {
  const v = T.v; let n = 'Yr'; for (const [g, m] of NAVN) if (v >= g) n = m; $('#v-navn').textContent = n; const mm = (.2 + 13.8 * v * v).toFixed(v < .5 ? 1 : 0).replace('.', ','); $('#v-tall').textContent = `${Math.round(2 + 26 * v)} m/s, ${mm} mm i timen`;
  $('#v-arm').setAttribute('transform', `rotate(${-90 + v * 180} 180 190)`); $('#v-fylt').style.strokeDasharray = `${v * 100} 200`; inn.value = v * 100; inn.setAttribute('aria-valuetext', n);
}
function settVaer(v) { T.v = klem(v, 0, 1); visVaer(); if (T.stans && !RO.matches) stans(false); lyd.sett(T.v); T.sett = 1; T.tegn = 1; }
inn.addEventListener('input', () => settVaer(inn.value / 100));
{ const sk = $('#skive'); let dr = 0; const flytt = e => { const r = sk.getBoundingClientRect(), a = Math.atan2(e.clientX - (r.left + r.width / 2), (r.top + r.height * 190 / 214) - e.clientY); settVaer((klem(a, -Math.PI / 2, Math.PI / 2) / Math.PI) + .5); };
  sk.addEventListener('pointerdown', e => { dr = 1; sk.setPointerCapture(e.pointerId); flytt(e); inn.focus({ preventScroll: true }); e.preventDefault(); e.stopPropagation(); }); sk.addEventListener('pointermove', e => dr && flytt(e)); for (const n of ['pointerup', 'pointercancel']) sk.addEventListener(n, () => dr = 0); }
visVaer();
function stans(p) { T.stans = p; const k = $('#stansknapp'); k.setAttribute('aria-pressed', p); k.textContent = p ? 'Slipp været løs' : 'Stans været'; T.tegn = 1; lyd.sett(p ? 0 : T.v); }
$('#stansknapp').addEventListener('click', () => stans(!T.stans));
const lyd = new Lyd(); $('#lydknapp').addEventListener('click', e => { const p = lyd.bytt(T.v); e.currentTarget.setAttribute('aria-pressed', p); e.currentTarget.textContent = p ? 'Lyd på' : 'Lyd av'; });

/* ---------- topp og meny ---------- */
const topp = $('.topp'), hero = $('#hjem'), nav = $('#nav'), mk = $('.menyknapp');
mk.addEventListener('click', () => { const a = nav.classList.toggle('apen'); mk.setAttribute('aria-expanded', a); mk.textContent = a ? 'Lukk' : 'Meny'; }); const lukk = () => { nav.classList.remove('apen'); mk.setAttribute('aria-expanded', false); mk.textContent = 'Meny'; };
nav.addEventListener('click', e => e.target.closest('a') && lukk()); addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('apen')) { lukk(); mk.focus(); } });
const bar = $('.bv-bar'); const fast = () => { const r = hero.getBoundingClientRect(); topp.classList.toggle('fast', r.top < -130); topp.style.setProperty('--ty', Math.max(0, r.top) + 'px'); }; addEventListener('scroll', fast, { passive: true }); addEventListener('resize', fast); fast();

const butikk = settOppButikk({ T, FARGER, $, $$, proev: byttPlagg, RO });

/* ---------- motoren ---------- */
let M = null, P = null, rute = new Rute(11), W = 0, H = 0, HH = 0, dpr = 1, kval = 1, sprut = new Float32Array(150 * 5), liv = [], opp = [], tid = 0, vaat = .4, blits = 0, nesteLyn = 9, lynT = 9, dreie = 0, dreiMaal = 0, dreiFart = 0, visk = null, dirr = -1, kand = 0; const lager = {}, stille = {};
const statisk = p => ({ pos: p.pos.slice(), nor: p.nor.slice(), fast: p.fast, T3: p.T3, hem: p.hem, sl: p.sl });
async function hent(n) { return lager[n] || (lager[n] = hentPlagg(n).then(p => { stille[n] = statisk(p); return p; })); }
async function byttPlagg(n) { if (!M) return; const p = await hent(n); if (P && P.navn === n) return; p.x.set(p.ro); p.xp.set(p.ro); P = p; T.plagg = n; T.sett = 1; T.tegn = 1; T.maal = 1; opp = []; }

function maal() {
  const w = root.clientWidth, h = $('#vaer').clientHeight || innerHeight, hh = Math.round(hero.getBoundingClientRect().height); const mob = w < 700; const d = Math.min(devicePixelRatio || 1, mob ? 1.5 : 2, DEMO ? 1 : 2);
  if (w === W && h === H && hh === HH && d === dpr && !T.maal) return; const flyttet = w !== W || h !== H; W = w; H = h; HH = hh; dpr = d; T.maal = 0; M.storrelse(W, H, dpr, kval, HH); if (flyttet) bokstaver(); T.tegn = 1; T.nyside = 1;
}
function bokstaver() { // tegner bokstavene i et atlas og setter dem opp i én eller to rader
  const c = document.createElement('canvas'), x = c.getContext('2d'), S = 520, font = '400 condensed ' + S + 'px "League Gothic"'; c.width = 2048; c.height = 1024; x.font = font; const pos = {}; let cx = 8, cy = 0; const topp = S * .10, rad = S * .97;
  for (const b of new Set('STYRTREGN')) { const w = x.measureText(b).width; if (cx + w + 20 > 2048) { cx = 8; cy += rad; } x.fillText(b, cx + 6, cy + S * .84); pos[b] = [cx, cy, w + 12, w]; cx += w + 24; }
  const rader = ['STYRTREGN'], ut = [], KAP = .73; let y0;
  const bredde = r => [...r].reduce((s, b) => s + pos[b][3], 0) / S; let em = Math.min(...rader.map(r => W * (rader.length > 1 ? .91 : .955) / bredde(r))); if (rader.length > 1) em = Math.min(em, HH * .36 / KAP); else em = Math.min(em, (W < 900 ? HH * .30 : HH - 362) / KAP); const kap = em * KAP; y0 = rader.length > 1 ? 76 : W < 900 ? 84 : Math.max(68, Math.min((HH - kap) * .4, HH - 285 - kap));
  for (const r of rader) { let X = (W - bredde(r) * em) / 2; for (const b of r) { const [tx, ty, tw, aw] = pos[b], hoy = S * .90; ut.push(X - 6 * em / S, y0 - (S * .84 - S * KAP) * em / S, tw * em / S, hoy * em / S, tx / 2048, ty / 1024, tw / 2048, hoy / 1024); X += aw * em / S; } y0 += kap * 1.05; }
  M.bokstaver(c, ut);
}
function kamera() { const a = W / HH, h = { skur: 1.34, yr: 1.20, styrt: 1.70 }[P.navn], mid = { skur: 1.235, yr: 1.30, styrt: 1.06 }[P.navn]; const smal = W < 900; const vis = smal ? Math.max(h / .66, .98 / a) : h * (a > 1.9 ? 1.02 : 1.0); const z = vis / 2 / Math.tan(.21); const cy = smal ? .28 : -.02; return { x: smal ? 0 : -.03, y: cy - (mid - 1.25) / (vis / 2), z }; }

function splash(dt, regn) { // kronene som slår opp der dråpene treffer skuldrene
  if (!opp.length || (kand += dt) > .5) { kand = 0; opp = []; for (let i = 0; i < P.nf; i += 2) if (P.nor[i * 3 + 1] > .34 && P.pos[i * 3 + 1] > 1) opp.push(i); }
  let ny = dt * 260 * regn * regn + rute.r(); while (ny > 1 && liv.length < 150) { ny--; const i = opp[Math.floor(rute.r() * opp.length)]; if (i !== undefined) liv.push([i, 0, rute.r(), .2 + rute.r() * .16]); }
  liv = liv.filter(l => (l[1] += dt / l[3]) < 1); liv.forEach((l, k) => { const o = l[0] * 3; sprut[k * 5] = P.pos[o]; sprut[k * 5 + 1] = P.pos[o + 1]; sprut[k * 5 + 2] = P.pos[o + 2]; sprut[k * 5 + 3] = l[1]; sprut[k * 5 + 4] = l[2]; }); return liv.length;
}
const vindAv = v => Math.pow(v, 1.15) * 1.02, regnAv = v => .10 + .90 * v;
const S = { tid: 0, vind: 0, regn: 0, vaat: .4, blits: 0, dis: 0, dreie: 0, kam: null, sprut, nSprut: 0, topp: 0, kant: 0 };
function fargeglid(k) { for (const n in T.F) for (let i = 0; i < 3; i++) T.F[n][i] += (T.M[n][i] - T.F[n][i]) * k; }

function vindIH2(v, t) { for (const h of synlige) { const s = -v * 13 - (v * 2.6) * Math.sin(t * 2.1 + h._f) - v * 1.2 * Math.sin(t * 5.3 + h._f * 2); h.style.transform = v < .02 ? '' : `skewX(${s.toFixed(2)}deg)`; } }
const synlige = new Set(), io = new IntersectionObserver(e => e.forEach(x => x.isIntersecting ? synlige.add(x.target) : synlige.delete(x.target))); $$('main h2, .vare h3, #s-str').forEach((h, i) => { h._f = i * 1.3; io.observe(h); });

/* Et lite kart av siden, så dråpene nedenfor forsiden har noe å bryte lyset i */
const sk = document.createElement('canvas'), sx = sk.getContext('2d'); let sNr = 0;
function side() {
  const s = 360 / W, h = Math.round(H * s); if (sk.width !== 360 || sk.height !== h) { sk.width = 360; sk.height = h; } const f = FARGER[T.farge], bg = { jakkene: f.papir, soyle: f.felt, storrelse: f.verden, lapp: f.blekk, butikk: f.papir }, fg = { soyle: f.feltblekk, lapp: f.papir };
  sx.fillStyle = f.verden; sx.fillRect(0, 0, 360, h);
  for (const id in bg) { const el = document.getElementById(id), r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > H) continue; sx.fillStyle = bg[id]; sx.fillRect(0, r.top * s, 360, r.height * s); sx.fillStyle = fg[id] || f.blekk;
    for (const t of el.querySelectorAll('h2,h3,p,dl,.bokstav,.knapp')) { const q = t.getBoundingClientRect(); if (q.bottom < 0 || q.top > H || !q.width) continue; if (/H\d|OUTPUT/.test(t.tagName)) { const fs = parseFloat(getComputedStyle(t).fontSize); sx.font = `${fs * s}px "League Gothic"`; sx.fillText(t.textContent.toUpperCase().slice(0, 14), q.left * s, (q.top + fs * .85) * s); } else { sx.globalAlpha = t.matches('.knapp') ? 1 : .35; for (let y = q.top + 6; y < q.bottom; y += 27) sx.fillRect(q.left * s, y * s, Math.min(q.width, 420) * s, (t.matches('.knapp') ? 27 : 11) * s); sx.globalAlpha = 1; } }
    if (id === 'lapp') { const q = $('#flatjakke').getBoundingClientRect(); sx.fillStyle = f.stoff; sx.fillRect((q.left + q.width * .3) * s, (q.top + q.height * .06) * s, q.width * .4 * s, q.height * .86 * s); sx.fillRect((q.left + q.width * .12) * s, (q.top + q.height * .38) * s, q.width * .76 * s, q.height * .3 * s); }
    for (const c of el.querySelectorAll('.heng canvas')) { const q = c.getBoundingClientRect(); if (q.bottom > 0 && q.top < H) sx.drawImage(c, q.left * s, q.top * s, q.width * s, q.height * s); } }
  M.side(sk);
}
function torre() { // tekst holdes tørr: dråper som kommer over den, forsvinner
  const ut = []; for (const t of document.querySelectorAll('main>section:not(.hero) :is(h2,h3,h4,.bokstav,p,dl,legend,label,.valg,.knapp,.lenke,table,summary,select,input,.farger,.kvitt)')) { const q = t.getBoundingClientRect(); if (q.bottom > 0 && q.top < H && q.width) ut.push([q.left - 3, q.top - 2, q.right + 3, q.bottom + 2]); } rute.torr = ut;
}

function viskesteg(dt) { if (!visk) return; const el = $('#visker'), a0 = visk.a; visk.t += dt / .95; const e = visk.t < 1 ? .5 - .5 * Math.cos(visk.t * Math.PI) : 1; visk.a = mix(-100, 100, e) * visk.ret; sveip(a0, visk.a); el.style.transform = `rotate(${visk.a}deg)`; if (visk.t >= 1) { visk = null; el.style.visibility = 'hidden'; } }
function sveip(a0, a1) { const L = Math.hypot(W / 2, H) + 90, n = Math.max(1, Math.ceil(Math.abs(a1 - a0) / 2.6)); for (let k = 1; k <= n; k++) { const a = mix(a0, a1, k / n) * Math.PI / 180; rute.visk(W / 2 + Math.sin(a) * 90, H + 40 - Math.cos(a) * 90, W / 2 + Math.sin(a) * L, H + 40 - Math.cos(a) * L, 40); } }
$('#viskknapp').addEventListener('click', () => { if (!M || visk) return; dirr = -dirr; visk = { t: 0, a: -100 * dirr, ret: dirr }; const el = $('#visker'); el.style.height = Math.hypot(W / 2, H) + 90 + 'px'; el.style.visibility = 'visible'; if (RO.matches) { sveip(-100, 100); visk = null; el.style.visibility = 'hidden'; } T.tegn = 1; lyd.visk(); });

let treg = 0, raske = 0, sist = 0, steg = 0, maks = 4;
function bilde(dt, forced) {
  maal(); const r = hero.getBoundingClientRect(), iHero = r.bottom > 0 && r.top < H; tid += dt; T.vv += (T.v - T.vv) * Math.min(1, dt * 2.6); const v = T.vv; fargeglid(1 - Math.exp(-dt * 5));
  // lyn: sjelden, én myk puls
  if (v > .84 && dt && !RO.matches && !DEMO) { nesteLyn -= dt; if (nesteLyn < 0) { nesteLyn = 12 + Math.random() * 16; lynT = 0; lyd.torden(); } } lynT += dt; blits = lynT < 2 ? (lynT < .22 ? Math.sin(lynT / .22 * Math.PI / 2) : Math.exp(-(lynT - .22) * 2.4)) * .85 : 0;
  vaat += ((.30 + .70 * regnAv(v)) - vaat) * Math.min(1, dt * .8); dreiFart *= Math.exp(-dt * 2.6); dreiMaal += dreiFart * dt; dreie += (dreiMaal + peker.x * .22 - dreie) * Math.min(1, dt * 5);
  const kant = r.bottom, tett = kant > H ? null : y => y < kant ? 1 : .10; let ti = 0; viskesteg(dt || (visk ? 1 / 60 : 0));
  if (dt) ti = rute.steg(dt, regnAv(v), vindAv(v), W, H, tett); else rute.ns = rute.nl = 0; rute.tomVisk(); M.tegnVann(rute.smaa, rute.ns, rute.slett, rute.nl, rute.store, rute.n, ti, kant);
  Object.assign(S, { tid, vind: vindAv(v), regn: regnAv(v), vaat, blits, dis: klem((v - .3) * .34, 0, .24), dreie: dreie + .10 * Math.sin(tid * .5) * (RO.matches ? 0 : 1), topp: r.top, kant });
  if (iHero && P) { steg += dt; let n = Math.min(maks, Math.floor(steg / DT)); steg = Math.min(steg - n * DT, DT); while (n-- > 0) P.steg(S.vind); if (dt || forced) { P.oppdater(); M.last(P); } S.kam = kamera(); S.nSprut = splash(dt, S.regn); M.tegnScene(P, T.F, S); }
  rute.kant = kant; if (kant < H && (T.nyside || sNr++ % 20 === 0)) { side(); torre(); T.nyside = 0; } M.tegnUt(S); vindIH2(RO.matches ? 0 : v, tid);
}
function loop(t) {
  if (T.dod) return; requestAnimationFrame(loop); if (document.hidden) { sist = 0; return; } const d = sist ? (t - sist) / 1000 : 1 / 60; sist = t; const ro = RO.matches || T.stans;
  if (T.nybilde && T.klare && !butikk.opptatt) { T.nybilde = 0; butikkbilder(); }
  if (ro && !visk) { if (!T.tegn) return; T.tegn = 0; if (RO.matches && T.sett) { T.vv = T.v; T.sett = 0; if (P) for (let i = 0; i < 260; i++) P.steg(vindAv(T.v)); rute.tom(); M.tomVann(); for (let i = 0; i < 60; i++) { const ti = rute.steg(1 / 20, regnAv(T.v), 0, W, H, null); M.tegnVann(rute.smaa, rute.ns, rute.slett, rute.nl, rute.store, rute.n, ti); } vaat = .3 + .7 * regnAv(T.v); T.F = glf(FARGER[T.farge]); } bilde(0, 1); return; }
  bilde(Math.min(d, .05)); 
  // dynamisk oppløsning
  if (d > .026) treg++; else raske++; if (treg + raske > 50) { if (treg > 34) { if (kval > .55) { kval -= .15; T.maal = 1; } else maks = 2; } treg = raske = 0; }
}

/* ---------- pekeren: tørk ruta og snu jakka ---------- */
const peker = { x: 0, y: 0, ned: 0 };
hero.addEventListener('pointerdown', e => { if (e.target.closest('button,a,input,label,.spake')) return; peker.ned = 1; peker.px = e.clientX; peker.py = e.clientY; });
addEventListener('pointerup', () => peker.ned = 0); addEventListener('pointercancel', () => peker.ned = 0);
addEventListener('pointermove', e => {
  if (!M || !W) return; const x = e.clientX, y = e.clientY; peker.x = e.pointerType === 'mouse' ? x / W * 2 - 1 : 0; const px = peker.lx ?? x, py = peker.ly ?? y; peker.lx = x; peker.ly = y; if (Math.hypot(x - px, y - py) > 400) return;
  if (peker.ned) { dreiFart = klem(dreiFart + (x - px) * .012, -5, 5); dreiMaal += (x - px) * .0035; rute.visk(px, py, x, y, 46); T.tegn = 1; } else if (y > hero.getBoundingClientRect().bottom) { rute.visk(px, py, x, y, 30); if (T.stans) T.tegn = 1; }
}, { passive: true });
addEventListener('scroll', () => { T.tegn = 1; T.nyside = 1; }, { passive: true }); addEventListener('resize', () => T.tegn = 1);

/* ---------- produktbilder ---------- */
const sydvest = () => form((u, v) => { const a = u * 2 * Math.PI, x = Math.sin(a), z = Math.cos(a), bak = (1 - z) / 2; if (v < .52) { const t = v / .52 * Math.PI / 2, r = Math.sin(t) ** .86, f = 1 - .035 * Math.abs(Math.cos(a * 3)) ** 8 * Math.sin(t); return [.105 * r * x * f, .118 * Math.cos(t) ** .8, .122 * r * z * f, .75 + .25 * Math.cos(t)]; } const t = (v - .52) / .48, L = .052 + .10 * bak ** 1.4, b = .004 * Math.sin(a * 5 + 1) * t; return [(.105 + L * t * .92) * x, -t * (.012 + .075 * bak) - .05 * bak * t * t + b, (.122 + L * t) * z, .55 + .45 * t]; }, 160, 64);
const trekk = () => form((u, v) => { const a = u * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), n = 2 / 3.4, X = Math.sign(c) * Math.abs(c) ** n, Y = Math.sign(s) * Math.abs(s) ** n, r = Math.sin(Math.min(1, v * 1.12) * Math.PI / 2) ** .8 * (v > .86 ? 1 - (v - .86) * .55 : 1), z = .115 * (1 - v ** 3.2) - .075 * v ** 6, ry = v ** 5 * .0055 * Math.sin(a * 34) + .004 * Math.sin(X * 9 + Y * 5) * v; return [.150 * X * r + ry * c, .205 * Y * r + ry * s, z + ry * .6, 1 - .35 * v ** 6]; }, 220, 60);
const former = {}; const lerret = {};
function butikkbilder() {
  const F = glf(FARGER[T.farge]); for (const n of ['yr', 'skur', 'styrt']) if (stille[n]) { const c = lerret[n] || (lerret[n] = nyttLerret($(`[data-vare=${n}] .heng`), 640, 788, n)); M.bilde(stille[n], F, c, { hoyde: 1.76, midt: 1.035, dreie: c._d || 0 }); }
  former.sydvest ||= sydvest(); former.trekk ||= trekk(); for (const n of ['sydvest', 'trekk']) { const c = lerret[n] || (lerret[n] = nyttLerret($(`[data-ting=${n}] .tb`), 420, 326, n)); M.bilde(former[n], F, c, n === 'sydvest' ? { type: 1, hoyde: .36, midt: -.005, dreie: -.75 + (c._d || 0), vipp: .30 } : { type: 2, hoyde: .47, midt: 0, dreie: -.42 + (c._d || 0), vipp: .10 }); }
  T.tegn = 1; T.nyside = 1; dispatchEvent(new Event('bilder'));
}
function nyttLerret(boks, w, h, n) { const i = $('img', boks), c = document.createElement('canvas'); c.width = w; c.height = h; c.setAttribute('role', 'img'); c.setAttribute('aria-label', i.alt); i.replaceWith(c); c._d = 0; let v = 0; const tegn = () => { v = 0; T.nybilde = 1; }; c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); if (e.pointerType !== 'mouse') return; c._d = ((e.clientX - r.left) / r.width - .5) * 1.5; if (!v) v = requestAnimationFrame(tegn); }); c.addEventListener('pointerleave', () => { c._d = 0; tegn(); }); return c; }

/* ---------- filmkroken ---------- */
async function demo() {
  T.dod = 1; const N = 120, dt = 6 / N, vaer = t => { const u = t / 6; const k = x => x * x * (3 - 2 * x); return u < .10 ? .10 : u < .34 ? mix(.10, 1, k((u - .10) / .24)) : u < .70 ? 1 : u < .90 ? mix(1, .10, k((u - .70) / .20)) : .10; };
  const st = [], vk = []; rute = new Rute(3); let v = .1; vaat = .5;
  for (let l = 0; l < 2; l++) { rute.s = 77; if (l) st.length = 0; for (let k = 0; k < N; k++) { const t = k * dt, w = vaer(t); for (let i = 0; i < 9; i++) P.steg(vindAv(w)); st.push([Float32Array.from(P.x), P.snor.lag.map(s => Float32Array.from(s.p)), w]); } }
  for (let k = 0; k < 10; k++) { const a = st[N - 10 + k], b = (k + 1) / 11; for (let i = 0; i < a[0].length; i++) a[0][i] = mix(a[0][i], st[0][0][i], b * b * (3 - 2 * b)); a[1].forEach((s, q) => { for (let i = 0; i < s.length; i++) s[i] = mix(s[i], st[0][1][q][i], b); }); }
  W = H = 0; maal(); let forr = -2; const lynk = 58;
  const tegn = k => {
    const [x, sn, w] = st[k], t = k * dt; P.x.set(x); P.snor.lag.forEach((s, q) => s.p.set(sn[q])); P.oppdater(); M.last(P); T.v = w; visVaer(); 
    if (k === 0) { rute.tom(); rute.s = 77; rute.rest = rute.restS = 0; liv = []; M.tomVann(); for (let i = 0; i < 34; i++) { const ti = rute.steg(dt, .5, .1, W, H); M.tegnVann(rute.smaa, rute.ns, rute.slett, rute.nl, rute.store, rute.n, ti); } }
    const vs = $('#visker'), u = (k - 108) / 12; let ti = rute.steg(dt, regnAv(w), vindAv(w), W, H); if (u > 0) { const a1 = mix(-100, 100, Math.min(1, u)), a0 = mix(-100, 100, Math.max(0, u - 1 / 12)); sveip(a0, a1); vs.style.visibility = 'visible'; vs.style.height = Math.hypot(W / 2, H) + 90 + 'px'; vs.style.transform = `rotate(${a1}deg)`; } else vs.style.visibility = 'hidden'; rute.tomVisk();
    M.tegnVann(rute.smaa, rute.ns, rute.slett, rute.nl, rute.store, rute.n, ti); const r = hero.getBoundingClientRect(), lk = (k - lynk) * dt; blits = lk < 0 || lk > 1.6 ? 0 : (lk < .2 ? lk / .2 : Math.exp(-(lk - .2) * 2.6)) * .6;
    Object.assign(S, { tid: t, vind: vindAv(w), regn: regnAv(w), vaat: .75, blits, dis: klem((w - .3) * .30, 0, .2), dreie: .16 * Math.sin(t / 6 * 2 * Math.PI), topp: r.top, kant: r.bottom, kam: kamera(), nSprut: splash(dt, regnAv(w)) }); M.tegnScene(P, T.F, S); M.tegnUt(S);
  };
  window.__demo = t => { const k = Math.round(((t % 6 + 6) % 6) / dt) % N; if (k === forr) { return; } if (k !== forr + 1) for (let i = 0; i < k; i++) tegn(i); tegn(k); forr = k; M.gl.finish(); };
  window.__demo(0);
}

/* ---------- start ---------- */
(async () => {
  try { if (!('DecompressionStream' in window)) throw new Error('gammel nettleser'); M = new Motor($('#vaer')); await Promise.all([document.fonts.load('400 100px "League Gothic"', 'STYRTREGN'), hent('skur').then(p => P = p)]); }
  catch (e) { M = null; console.info('Viser rolig utgave:', e.message); return; }
  root.classList.add('gl'); $('#vaer').addEventListener('webglcontextlost', e => { e.preventDefault(); T.dod = 1; root.classList.remove('gl'); }); T.sett = 1; T.tegn = 1; maal();
  if (DEMO) return demo();
  if (!RO.matches) { for (let i = 0; i < 40; i++) { const ti = rute.steg(1 / 12, regnAv(T.v), .2, W, H); M.tegnVann(rute.smaa, rute.ns, rute.slett, rute.nl, rute.store, rute.n, ti); } } requestAnimationFrame(loop);
  const io2 = new IntersectionObserver(async e => { if (!e.some(x => x.isIntersecting)) return; io2.disconnect(); for (const n of ['yr', 'styrt']) await hent(n).catch(() => 0); T.klare = 1; T.nybilde = 1; }, { rootMargin: '700px' }); io2.observe($('#rekke'));
})();
window.__test = { T, S, P: () => P, M: () => M, stat: () => ({ kval, maks, n: rute.d.length }) };
