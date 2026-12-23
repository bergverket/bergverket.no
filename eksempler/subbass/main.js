import { Klokke, NETTER, SPOR } from './lyd.js';
import { Rig, stable } from './rig.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], root = document.documentElement;
const DEMO = new URLSearchParams(location.search).has('demo'), RO = matchMedia('(prefers-reduced-motion: reduce)');
let rolig = RO.matches && !DEMO; RO.addEventListener('change', e => { rolig = e.matches && !DEMO; vekk(); });
const K = new Klokke(), kr = n => n.toLocaleString('nb-NO') + ' kr', kl = (v, a, b) => Math.min(b, Math.max(a, v)), glatt = x => { x = kl(x, 0, 1); return x * x * (3 - 2 * x); };
window.__subbass = K;

/* ---------- Datoer: de neste fredagene og lørdagene ---------- */
const datoer = (() => { const u = [], d = new Date(); d.setHours(d.getHours() + 2); d.setHours(12, 0, 0, 0); while (d.getDay() !== 5) d.setDate(d.getDate() + 1); for (let i = 0; i < 3; i++) for (const j of [0, 1]) { const x = new Date(d); x.setDate(d.getDate() + i * 7 + j); u.push(x); } return u; })();
const stor = s => s[0].toUpperCase() + s.slice(1), dato = i => stor(datoer[i].toLocaleDateString('nb-NO', { weekday: 'long', day: 'numeric', month: 'long' }));
const PRIS = [220, 240, 240, 260, 220, 180];
$$('.natt').forEach((n, i) => { const t = n.querySelector('time'), d = datoer[i]; t.dateTime = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; t.innerHTML = `${stor(d.toLocaleDateString('nb-NO', { weekday: 'long' }))}<br>${d.toLocaleDateString('nb-NO', { day: 'numeric', month: 'long' })}`; });
$$('[data-dato]').forEach((e, i) => e.textContent = dato(i)); $('#neste').textContent = `${NETTER[0].navn}, ${dato(0).toLowerCase()}`;

/* ---------- Bølgene i programmet, i skala: 14 meter = full bredde ---------- */
const bolgevei = (hz, fase, amp) => { let d = ''; const l = 343 / hz * 100; for (let x = -20; x <= 1420; x += 14) d += (d ? 'L' : 'M') + x + ' ' + (50 + amp * Math.sin(x / l * Math.PI * 2 + fase)).toFixed(1); return d; };
const bolger = $$('.bolge').map(s => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.append(p); const b = { p, hz: +s.dataset.hz, li: s.closest('.natt') }; p.setAttribute('d', bolgevei(b.hz, .6, 36)); return b; });

/* ---------- Brettet ---------- */
const NAVN = { hatt: 'Hatt', klapp: 'Klapp', stikk: 'Stikk', sub: 'Sub', spark: 'Spark' }, knapper = [];
SPOR.forEach((s, tr) => { const r = document.createElement('div'); r.className = 'rad'; r.setAttribute('role', 'group'); r.setAttribute('aria-label', NAVN[s]); r.innerHTML = `<span aria-hidden="true">${NAVN[s]}</span>`; knapper[tr] = []; for (let i = 0; i < 16; i++) { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', `${NAVN[s]}, slag ${i + 1}`); b.dataset.t = tr; b.dataset.i = i; b.tabIndex = tr || i ? -1 : 0; r.append(b); knapper[tr][i] = b; } $('#spor').append(r); });
const visMonster = () => { knapper.forEach((r, t) => r.forEach((b, i) => b.setAttribute('aria-pressed', !!K.m[t][i]))); vekk(); };
$('#spor').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const { t, i } = b.dataset; K.m[t][i] = K.m[t][i] ? 0 : 1; b.setAttribute('aria-pressed', !!K.m[t][i]); trykket.set(b, performance.now() / 1000); if (K.m[t][i] && K.lyd && !K.gaar) smak(+t); vekk(); });
$('#spor').addEventListener('keydown', e => { const b = e.target.closest('button'); if (!b) return; let t = +b.dataset.t, i = +b.dataset.i; const d = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] }[e.key]; if (!d) return; e.preventDefault(); const n = knapper[(t + d[0] + 5) % 5][(i + d[1] + 16) % 16]; knapper.flat().forEach(k => k.tabIndex = -1); n.tabIndex = 0; n.focus(); });
const trykket = new WeakMap();
function smak(t, note) { const A = K.A, c = K.ctx.currentTime + .01; if (t === 0) A.hatt(c, 1, true); if (t === 1) A.klapp(c); if (t === 2) A.stikk(c, K.n.akk.map(a => K.n.rot + 12 + a)); if (t === 3) A.sub(c, note ?? K.n.rot - 12, .5); if (t === 4) A.spark(c); }

/* ---------- Lyd av og på ---------- */
const lk = $('#lydknapp'), st = $('#start');
function visLyd() { const p = K.lyd && K.gaar; lk.setAttribute('aria-pressed', K.lyd); lk.querySelector('.lt').textContent = K.lyd ? 'Lyd på' : 'Skru på lyden'; $('.vol').hidden = !K.lyd; st.setAttribute('aria-pressed', p); st.textContent = !K.lyd ? 'Skru på lyden' : K.gaar ? 'Stopp' : 'Spill'; $$('[data-lyd]').forEach(b => b.textContent = K.lyd ? 'Skru av anlegget' : 'Skru på anlegget');
  $$('.hor').forEach((b, i) => { const a = p && K.natt === i; b.setAttribute('aria-pressed', a); b.textContent = a ? 'Stopp' : 'Hør natta'; b.setAttribute('aria-label', a ? `Stopp ${NETTER[i].navn}` : `Hør ${NETTER[i].navn}`); b.closest('.natt').classList.toggle('spiller', a); });
  $$('#grooves button').forEach((b, i) => b.setAttribute('aria-pressed', K.natt === i)); $('#tempo').value = K.bpm; $('#tempoverdi').textContent = K.bpm; vekk(); }
async function paa() { try { await K.paa(); } catch { $('.lydhjelp').textContent = 'Nettleseren slapp oss ikke til på lyden. Anlegget går videre uten.'; } if (!K.gaar) K.spill(true); for (const r of rigger) r.rig.dunk(r.rig.w / 2, r.rig.h, .4); visLyd(); }
function av() { K.av(); visLyd(); }
lk.onclick = () => K.lyd ? av() : paa(); $$('[data-lyd]').forEach(b => b.onclick = lk.onclick);
st.onclick = () => { if (!K.lyd) return paa(); K.spill(!K.gaar); visLyd(); };
$('#vol').oninput = e => K.volum(e.target.value / 100);
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (K.lyd) { K.avPause = true; av(); } } else { if (K.avPause) { K.avPause = false; paa(); } vekk(); } });
$('#tempo').oninput = e => { K.tempo(+e.target.value); $('#tempoverdi').textContent = K.bpm; };
const last = i => { K.last(i); visMonster(); visLyd(); };
NETTER.forEach((n, i) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<span>${n.navn}</span><span>${n.bpm}</span>`; b.setAttribute('aria-label', `${n.navn}, ${n.bpm} slag i minuttet`); b.onclick = () => last(i); $('#grooves').append(b); });
$$('.hor').forEach((b, i) => b.onclick = async () => { if (K.lyd && K.gaar && K.natt === i) return av(); last(i); if (!K.lyd) await paa(); else if (!K.gaar) K.spill(true); visLyd(); });
$('#tom').onclick = () => { K.m.forEach(r => r.fill(0)); visMonster(); };
$('#tilfeldig').onclick = () => { const r = p => Math.random() < p ? 1 : 0, M = K.m, rett = r(.55); for (let i = 0; i < 16; i++) { M[4][i] = rett ? +(i % 4 === 0) : +(i === 0 || i === 10) || r(i % 4 ? .1 : .25); M[3][i] = M[4][i] ? r(.2) : r(.38); M[1][i] = +(i % 8 === 4) || r(.04); M[0][i] = i % 4 === 2 ? 1 : r(.3); M[2][i] = r(i % 3 === 0 ? .34 : .07); } visMonster(); };

/* ---------- Filterknotten ---------- */
const kn = $('#knott'); let fv = 0;
function filter(v) { fv = kl(v, -1, 1); if (Math.abs(fv) < .035) fv = 0; K.filter(fv); kn.style.setProperty('--v', fv * 135 + 'deg'); const t = fv === 0 ? 'Åpent' : fv < 0 ? (fv < -.7 ? 'Gjennom en vegg' : 'Bare bunn') : (fv > .7 ? 'Som en mobil' : 'Uten bunn'); kn.setAttribute('aria-valuenow', Math.round(fv * 100)); kn.setAttribute('aria-valuetext', t); $('#filtertekst').textContent = t; }
let dra = null; kn.addEventListener('pointerdown', e => { dra = { x: e.clientX, y: e.clientY, v: fv }; kn.setPointerCapture(e.pointerId); }); kn.addEventListener('pointermove', e => { if (dra) filter(dra.v + ((e.clientX - dra.x) - (e.clientY - dra.y)) / 150); }); for (const n of ['pointerup', 'pointercancel']) kn.addEventListener(n, () => dra = null); kn.addEventListener('dblclick', () => filter(0));
kn.addEventListener('keydown', e => { const d = { ArrowUp: .05, ArrowRight: .05, ArrowDown: -.05, ArrowLeft: -.05, PageUp: .25, PageDown: -.25 }[e.key]; if (d) { e.preventDefault(); filter(fv + d); } if (e.key === 'Home') { e.preventDefault(); filter(-1); } if (e.key === 'End') { e.preventDefault(); filter(1); } });

/* ---------- Drop ---------- */
const dk = $('#drop'), dt = $('#droptekst'); let smelt = null, dmeld = '';
dk.onclick = async () => { if (!K.lyd && !DEMO) await paa(); if (fv) filter(0); smelt = null; K.slipp(); vekk(); };
const meld = t => { if (t !== dmeld) dt.textContent = dmeld = t; };

/* ---------- Veggene ---------- */
const rigger = []; let gl = true;
function lagRig(id, bygg, e) { if (!gl) return; const c = $(id); try { const rig = new Rig(c); const r = { rig, c, bygg, e, syn: false, dt: 16, n: 0 }; rigger.push(r); new IntersectionObserver(x => { r.syn = x[0].isIntersecting; if (r.syn) vekk(); }, { rootMargin: '60px' }).observe(c); new ResizeObserver(() => { r.ny = true; vekk(); }).observe(c); return r; } catch (f) { console.warn('Ingen WebGL2:', f.message); gl = false; rigger.length = 0; } }
const FONT = 'Gasoek, "Arial Black", sans-serif';
// maler et ord så det fyller hele boksen, uansett form
function ord(c, t, x, y, w, h) { c.save(); c.font = `400 200px ${FONT}`; c.textBaseline = 'alphabetic'; const luft = 13, B = [...t].map(g => { const m = c.measureText(g); return { g, l: m.actualBoundingBoxLeft, b: m.actualBoundingBoxLeft + m.actualBoundingBoxRight, a: m.actualBoundingBoxAscent, d: m.actualBoundingBoxDescent }; }), a = Math.max(...B.map(m => m.a)), bh = a + Math.max(...B.map(m => m.d)), bw = B.reduce((s, m) => s + m.b + luft, -luft);
  c.translate(x, y); c.scale(w / bw, h / bh); c.lineJoin = 'round'; c.globalCompositeOperation = 'source-over'; let X = 0; for (const m of B) { m.x = X + m.l; X += m.b + luft; }
  c.fillStyle = '#f00'; for (const m of B) c.fillText(m.g, m.x, a); c.strokeStyle = '#00f'; c.lineWidth = 7; for (const m of B) c.strokeText(m.g, m.x, a); c.restore(); }
lagRig('#vegg', (w, h) => { const smal = w <= 860, ph = $('.plate').offsetHeight + (smal ? 12 : 24); const m = smal ? 10 : w * .028, H = h - ph - (smal ? 24 : m * 1.5), g = H * .055;
  return { w, h, tone: .42, kasser: stable(w, h, smal ? w / 4 : Math.max(105, w / 12), smal ? 11 : 3), mal: c => { const y0 = smal ? 14 : m * .75, hh = (H - g) / 2; ord(c, 'SUB', m, y0, w - m * 2, hh); ord(c, 'BASS', m, y0 + hh + g, w - m * 2, hh); } }; });
lagRig('#brettvegg', (w, h) => { const o = $('#brett').getBoundingClientRect(), ks = [{ x: -40, y: -40, w: w + 80, h: h + 80, z: -95, skrue: 0 }]; knapper.forEach((r, t) => r.forEach((b, i) => { const q = b.getBoundingClientRect(), s = Math.min(q.width, q.height), g = 1.5; ks.push({ x: q.left - o.left + g, y: q.top - o.top + g, w: q.width - g * 2, h: q.height - g * 2, z: 0, type: t === 0 ? 1 : 0, skrue: s * .1, hoy: { x: q.left - o.left + q.width / 2, y: q.top - o.top + q.height / 2, rx: s * .44, ry: s * .44, t, s: i } }); })); return { w, h, kasser: ks }; });
lagRig('#gulvvegg', (w, h) => { const r = Math.min(h * .47, w * .47), cx = w / 2, cy = h / 2, ks = [{ x: cx - r * 1.07, y: 4, w: r * 2.14, h: h - 8, z: 0, type: 0, skrue: 20, str: 4, hoy: { x: cx, y: cy, rx: r, ry: r } }], x0 = cx - r * 1.07 - 6; if (x0 > 60) { const n = Math.max(1, Math.round(x0 / (h / 3))), u = x0 / n, rr = Math.round(h / u) || 1, uy = h / rr; for (let a = 0; a < n; a++) for (let b = 0; b < rr; b++) for (const x of [x0 - (a + 1) * u, w - x0 + a * u]) ks.push({ x: x + 3, y: b * uy + 3, w: u - 6, h: uy - 6, z: (a + b) % 2 ? -14 : 0, type: 0, skrue: 12, str: 2, hoy: { x: x + u / 2, y: (b + .5) * uy, rx: Math.min(u, uy) * .43, ry: Math.min(u, uy) * .43 } }); }
  return { w, h, kasser: ks, mal: c => { const s = r * .86; ord(c, 'SES', cx - s * .62, cy - s * .78, s * 1.24, s * .72); ord(c, 'NEDE', cx - s * .78, cy + s * .06, s * 1.56, s * .72); } }; });

/* ---------- Utslag: hvordan membranene beveger seg ---------- */
const spark = a => a < 0 || a > 1.2 ? 0 : Math.min(1, a / .014) * Math.exp(-a * 8) * Math.cos(a * 27) * .46, subb = a => a < 0 || a > 1.6 ? 0 : Math.sin(a * 66) * Math.exp(-a * 3.6) * .13, kort = (a, d = 22, s = .2) => a < 0 || a > .8 ? 0 : Math.min(1, a / .006) * Math.exp(-a * d) * s, smellU = a => a < 0 ? 0 : Math.exp(-a * 2.3) * Math.cos(a * 21) * .56;
let mus = [0, 0], mm = [0, 0], pek = null;
addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; mus = [e.clientX / innerWidth - .5, e.clientY / innerHeight - .5]; pek = [e.clientX, e.clientY]; }, { passive: true });
function stemning(p) { const d = K.drop, s = { u: 0, a: -1, lys: 1, laser: .55, royk: .55, sug: 0 }; if (d) { if (p >= d.start && p < d.hit) { s.u = (p - d.start) / (d.hit - d.start); s.lys = 1 - .62 * glatt(s.u); s.laser = .55 * (1 - glatt(s.u * 1.5)); s.royk = .55 - .3 * s.u; s.sug = glatt(s.u) * .2; } else if (p >= d.hit) { const a = s.a = (p - d.hit) * K.sd; s.lys = (1 + .34 * Math.exp(-a * .9)) * (.38 + .62 * glatt(a / .14)); s.laser = .55 + .75 * Math.exp(-a * .7); s.royk = .55 + 1.1 * glatt(a / .5) * Math.exp(-a * .55); } }
  if (!s.u) { const f = ((p % 4) + 4) % 4 / 4; s.lys *= 1 + .06 * Math.exp(-f * 3.5) - .02; } return s; }
function utslag(h, p, s, t) { let e, paa = 0, glo = 0; const k = h.k;
  if (h.t != null) { const na = ((Math.floor(p) % 16) + 16) % 16, b = knapper[h.t][h.s]; paa = K.m[h.t][h.s]; const fra = ((p - h.s) % 16 + 16) % 16 * K.sd, slaar = paa && K.aktiv(h.t, Math.floor(p) - ((na - h.s + 16) % 16)); e = slaar && (K.gaar || K.demo != null) ? [kort(fra, 11, .34), kort(fra, 13, .34), kort(fra, 8, .3), subb(fra) * 2.2 + kort(fra, 7, .2), spark(fra) * 1.1][h.t] : 0; glo = K.gaar || K.demo != null ? (na === h.s ? (paa ? .55 : .2) : 0) : 0; const tr = t - (trykket.get(b) ?? -9); e -= kort(tr, 9, .3); if (rolig) e = 0; }
  else { const dx = h.x - h.W / 2, dy = h.y - h.H, d = Math.hypot(dx, dy) / 2600 / K.sd, q = p - d, a = i => K.alder(i, q); if (k.str >= 3) e = spark(a(4)) + subb(a(3)); else if (k.type === 0 && k.str === 2) e = spark(a(4)) * .8 + subb(a(3)) * 1.1; else if (k.type === 1) e = kort(a(0), 26, .3); else if (k.type === 2) e = kort(a(2), 12, .2); else e = kort(a(1), 14, .24) + kort(a(2), 9, .17) + spark(a(4)) * .22; }
  if (s.u) e = e * (1 - s.u * .5) - s.sug + Math.sin(t * 74 + h.i * 2.1) * .035 * s.u * s.u; if (s.a >= 0) e += smellU(s.a - Math.hypot(h.x - h.W / 2, h.y - h.H) / 3200) * (h.t != null ? .5 : 1); return [e, paa, glo]; }
function tegnRig(r, p, t, s, o = {}) { const R = r.rig, b = r.c.getBoundingClientRect(); if (r.ny || !R.def) { r.ny = false; R.w = 0; const w = r.c.clientWidth, h = r.c.clientHeight; if (!w || !h) return; R.bygg(r.bygg(w, h)); for (const h2 of R.hoy) { h2.W = w; h2.H = h; } }
  R.ripp = R.ripp.filter(x => x.t == null || t - x.t < 2.6); const sv = rolig ? 0 : 1, beat = p / 4, bi = Math.floor(beat), bf = beat - bi, vk = i => Math.sin(i * Math.PI * 2 / 12 * 5), w = R.w, h = R.h;
  const px = pek && !rolig ? [pek[0] - b.left, pek[1] - b.top, .11] : [0, 0, 0];
  R.tegn({ t, lys: s.lys, royk: s.royk * (r === rigger[1] ? .45 : 1), laser: s.laser * (r === rigger[1] ? 0 : 1), vink: rolig ? .3 : vk(bi) + (vk(bi + 1) - vk(bi)) * glatt(bf * 2.2), drift: o.drift || [t * .035 * sv, -t * .05 * sv], vinkel: o.vinkel ?? (rolig ? 1 : undefined), oye: o.oye || [w / 2 + (mm[0] * .55 + Math.sin(t * .23) * .07 * sv) * Math.min(w, 1400), innerHeight / 2 - b.top + mm[1] * 260], pek: o.pek || px, e: q => utslag(q, p, s, t) }); }

/* ---------- Løkka ---------- */
const maler = $$('.maler i'), dunker = $$('[data-dunk]').map(e => ({ e, v: +e.dataset.dunk, syn: false })); { const io = new IntersectionObserver(x => x.forEach(q => { const d = dunker.find(d => d.e === q.target); d.syn = q.isIntersecting; if (!d.syn) d.e.style.transform = ''; })); dunker.forEach(d => io.observe(d.e)); }
const snittK = $$('.snitt .dk'); let snittSyn = false; new IntersectionObserver(x => { snittSyn = x[0].isIntersecting; vekk(); }).observe($('.snitt'));
bolger.forEach(b => new IntersectionObserver(x => { b.syn = x[0].isIntersecting; }).observe(b.li));
let gaar = false, forrige = 0, sisteSteg = -1, sisteNa = null;
function vekk() { if (!gaar && !DEMO && !document.hidden) { gaar = true; forrige = performance.now(); requestAnimationFrame(runde); } }
function runde(nu) {
  gaar = false; if (document.hidden) return; const t = performance.now() / 1000, dms = nu - forrige; forrige = nu; const p = K.pos(), s = rolig ? { u: 0, a: -1, lys: 1, laser: .5, royk: .55, sug: 0 } : stemning(p);
  mm = mm.map((v, i) => rolig ? 0 : v + (mus[i] - v) * .06);
  const steg = Math.floor(p), nyttSteg = steg !== sisteSteg; sisteSteg = steg; const d = K.drop;
  if (d) { if (p < d.hit) { const igjen = Math.ceil((d.hit - p) / 4); dk.style.setProperty('--u', kl((p - d.start) / (d.hit - d.start), 0, 1)); meld(igjen > 1 ? 'Holder pusten …' : 'Nå.'); } else { if (smelt !== d.hit) { smelt = d.hit; dk.style.setProperty('--u', 1); meld('Der ja.'); if (!rolig) for (const r of rigger) r.rig.dunk(r.rig.w / 2, r.rig.h * .9, .5); } if (p > d.hit + 16) { K.drop = null; dk.style.setProperty('--u', 0); meld('En gang til?'); } } } else if (dmeld && dmeld !== 'En gang til?') { dk.style.setProperty('--u', 0); meld('En gang til?'); }
  for (const r of rigger) if (r.syn && (!rolig || r.ny || nyttSteg || !r.rig.def || r.tegnet !== K.m.flat().join(''))) { tegnRig(r, p, t, s); r.tegnet = K.m.flat().join(''); root.classList.add('gl'); if (!rolig && dms < 200) { r.dt += (dms - r.dt) * .06; if (++r.n > 45 && r.dt > 25 && r.rig.skala > .5) { r.rig.skala *= .8; r.rig.str(); r.n = 0; r.dt = 16; } } }
  if (!gl && nyttSteg) { sisteNa?.forEach(b => b.classList.remove('na')); sisteNa = K.gaar ? knapper.map(r => r[((steg % 16) + 16) % 16]) : null; sisteNa?.forEach(b => b.classList.add('na')); }
  if (!rolig) { const a = K.alder(4, p), k = spark(a) * 2, sm = s.a >= 0 ? Math.exp(-s.a * 3) * Math.cos(s.a * 24) * 2.2 : 0;
    if (K.lyd) for (const q of dunker) if (q.syn) q.e.style.transform = `scale(${(1 + (k + sm) * .035 * q.v).toFixed(4)})`;
    maler.forEach((m, i) => m.style.transform = `scaleY(${K.lyd ? (.14 + .86 * Math.exp(-K.alder(4 - i, p) * 7)).toFixed(2) : .2})`);
    if (snittSyn) { const v = (1 + (spark(a) + (s.a >= 0 ? smellU(s.a) : 0)) * .2).toFixed(3); snittK.forEach(c => c.setAttribute('transform', `scale(${v})`)); }
    for (const b of bolger) if (b.syn && b.li.classList.contains('spiller')) b.p.setAttribute('d', bolgevei(b.hz, t * 5, 26 + 14 * Math.exp(-K.alder(3, p) * 4))); }
  const noe = rigger.some(r => r.syn) || snittSyn || K.lyd || d; if (noe && (!rolig || K.gaar)) vekk();
}
if (K.lyd === false) dunker.forEach(d => d.e.style.transformOrigin = '0 60%');

/* ---------- Trykk på membranene i de store veggene ---------- */
for (const r of [rigger[0], rigger[2]]) r?.c.addEventListener('click', e => { const b = r.c.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, h = r.rig.finn(x, y); if (!rolig) r.rig.dunk(x, y, h?.k.str >= 3 ? .5 : .36); if (K.lyd) { const sk = [0, 3, 5, 7, 10]; if (!h || (h.k.type === 0 && h.k.str >= 2)) smak(3, K.n.rot - 12 + sk[Math.floor(x / b.width * 4.99)]); else smak(h.k.type === 1 ? 0 : h.k.type === 2 ? 2 : 1); } vekk(); });

/* ---------- Meny ---------- */
const mk = $('.menyknapp'), nav = $('#nav'), meny = v => { nav.classList.toggle('apen', v); mk.setAttribute('aria-expanded', v); mk.textContent = v ? 'Lukk' : 'Meny'; }; mk.onclick = () => meny(!nav.classList.contains('apen')); nav.onclick = e => e.target.closest('a') && meny(false); addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('apen')) { meny(false); mk.focus(); } });

/* ---------- Billett ---------- */
let ant = 2; const valgt = () => +$('input[name=natt]:checked').value;
function lapp() { const i = valgt(), g = $('#garderobe').checked, linjer = [[`${ant} ${ant === 1 ? 'billett' : 'billetter'}`, ant * PRIS[i]]]; if (g) linjer.push([`${ant} ${ant === 1 ? 'jakke' : 'jakker'} i garderoben`, ant * 40]); if ($('#propper').checked) linjer.push([`${ant} par ørepropper`, 0]); const sum = linjer.reduce((a, l) => a + l[1], 0);
  $('#antall').textContent = ant; $('#sumknapp').textContent = $('#l-sum').textContent = kr(sum); $('#l-navn').textContent = NETTER[i].navn; $('#l-dato').textContent = dato(i) + ', dørene åpner 22.00'; $('#l-linjer').innerHTML = linjer.map(l => `<div><dt>${l[0]}</dt><dd>${l[1] ? kr(l[1]) : 'Gratis'}</dd></div>`).join('');
  let d = ''; const hz = +bolger[i].hz; for (let x = 0; x < 100; x++) { const a = 5 + 24 * Math.abs(Math.sin(x * hz * .0131 + i)) * (.45 + .55 * Math.abs(Math.sin(x * .37 + ant * 1.3))); d += `M${x * 3 + 1.5} ${30 - a}V${30 + a}`; } $('#l-kode').innerHTML = `<path d="${d}" stroke="#0b1f1a" stroke-width="1.8"/>`; }
$$('[data-ant]').forEach(b => b.onclick = () => { ant = kl(ant + +b.dataset.ant, 1, 8); lapp(); }); $('#bform').addEventListener('change', lapp);
$$('[data-velg]').forEach(a => a.addEventListener('click', () => { nyLapp(); $(`input[name=natt][value="${a.dataset.velg}"]`).checked = true; lapp(); }));
function nyLapp() { $('#kvittering').hidden = true; $('#lapp').classList.remove('betalt'); $('#l-status').textContent = 'Ikke betalt'; $('#bform').inert = false; }
$('#navn').oninput = () => { if ($('#navn').value.trim()) { $('#f-navn').hidden = true; $('#navn').removeAttribute('aria-invalid'); } }; $('#alder').addEventListener('change', () => { if ($('#alder').checked) $('#f-alder').hidden = true; });
$('#bform').onsubmit = e => { e.preventDefault(); const n = $('#navn').value.trim(), a = $('#alder').checked; $('#f-navn').hidden = !!n; $('#f-alder').hidden = a; $('#navn').toggleAttribute('aria-invalid', !n); if (!n) $('#navn').setAttribute('aria-invalid', 'true'); if (!n) return $('#navn').focus(); if (!a) return $('#alder').focus();
  $('#l-status').textContent = 'Kvittering'; $('#k-takk').textContent = `${n}, du står på lista. Ses nede.`; $('#kvittering').hidden = false; $('#lapp').classList.add('betalt'); $('#bform').inert = true; if (K.lyd) K.A.smell(K.ctx.currentTime + .02); $('#lapp').focus({ preventScroll: true }); $('#lapp').scrollIntoView({ block: 'center', behavior: rolig ? 'auto' : 'smooth' }); };
$('#igjen').onclick = () => { nyLapp(); $('#navn').value = ''; $('#alder').checked = false; $('#h-billett').scrollIntoView(); $('input[name=natt]:checked').focus({ preventScroll: true }); };
lapp(); visMonster(); visLyd();

/* ---------- Oppstart og film ---------- */
document.fonts.load('200px Gasoek', 'SUBAEDN').finally(() => { rigger.forEach(r => r.ny = true); if (DEMO) film(); else vekk(); });
function film() {
  $('.bv-bar').hidden = true; root.style.scrollBehavior = 'auto'; K.last(1); K.bpm = 120; visMonster(); K.drop = { start: 4, hit: 16 }; const s2 = document.createElement('style'); s2.textContent = '::-webkit-scrollbar{display:none}.hero{height:686px!important}'; document.head.append(s2);
  window.__demo = t => { t = ((t % 6) + 6) % 6; const p = K.demo = t * 8, s = stemning(p), T = t / 6 * Math.PI * 2, mal = $('#brett').offsetTop - 64 - 24; const y = mal * (glatt((t - 3.5) / .7) - glatt((t - 5.2) / .75)); scrollTo({ top: y, behavior: 'instant' });
    for (const r of rigger.slice(0, 2)) { const R = r.rig, b = r.c.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) continue; R.ripp = t >= 2 ? [{ x: R.w / 2, y: R.h * .9, amp: .5, t: 2 }] : []; tegnRig(r, p, t, s, { drift: [Math.cos(T) * .3, Math.sin(T) * .3], vinkel: T, pek: [0, 0, 0], oye: [b.width / 2 + Math.sin(T) * 250, innerHeight / 2 - b.top + Math.cos(T) * 70] }); }
    const v = Math.sin(kl((t - 4.1) / 1.2, 0, 1) * Math.PI) * -.7; kn.style.setProperty('--v', v * 135 + 'deg'); };
  root.classList.add('gl'); window.__demo(2.2);
}
