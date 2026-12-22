import { byggHus, STEG, tegnSvg } from './model.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rolig = matchMedia('(prefers-reduced-motion: reduce)'), demo = new URLSearchParams(location.search).has('demo');
const klem = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mellom = (a, b, v) => klem((v - a) / (b - a));
const myk = t => t * t * (3 - 2 * t), miks = (a, b, t) => a + (b - a) * t;
const root = document.documentElement;

const cfg = { storrelse: 15, tak: 'saltak', kledning: 'staende', farge: 'tjaere', vinduer: 3 };
const NAVN = { staende: 'stående kledning', liggende: 'liggende kledning', spile: 'spilekledning', malmfuru: 'malmfuru', tjaere: 'tjæresvart', rod: 'rød', hvit: 'hvit' };
const tekstValg = () => `${cfg.storrelse} m², ${cfg.tak}, ${NAVN[cfg.kledning]}, ${NAVN[cfg.farge]}, ${cfg.vinduer} ${cfg.vinduer === 1 ? 'vindu' : 'vinduer'}`;
let scene = null, hus = byggHus(cfg);

/* ================= oversikt ================= */
const tall = { m2: 15, uker: 6, kl: Math.round(hus.m2), st: hus.tell.stendere }; let tallTid = 0;
function oversikt(h) {
  const til = { m2: cfg.storrelse, uker: { 10: 4, 15: 6, 25: 9 }[cfg.storrelse] + (cfg.kledning === 'spile' ? 1 : 0) + (cfg.vinduer > 4 ? 1 : 0), kl: Math.round(h.m2), st: h.tell.stendere };
  const fra = { ...tall }, t0 = performance.now(), nr = ++tallTid;
  const vis = q => { for (const k in til) { tall[k] = miks(fra[k], til[k], q); $(`[data-o=${k}]`).textContent = Math.round(tall[k]); } };
  if (rolig.matches) vis(1); else (function s(n) { if (nr !== tallTid) return; const q = klem((n - t0) / 600); vis(1 - (1 - q) ** 3); if (q < 1) requestAnimationFrame(s); })(t0);
  $('#valgtekst').textContent = tekstValg().replace(/^./, c => c.toUpperCase());
}

/* ================= byggedelen ================= */
const del = $('#byggedel'), notater = $$('#notater li'), linje = $('#pekelinje'), punkt = $('#pekepunkt'), peker = $('.peker'), skinne = $('#skinne'), fylt = $('.fylt i'), kveldlag = $('.kveld'), topp = $('#topp'), sceneEl = $('#scene');
const ul = $('ul', skinne);
let W = 1, H = 1, topY = 0, A = 7.4, mobil = false, panelR = null, notR = [], heltR = [170, 640];
const na = { T: 1, exp: 0, kveld: 0, az: .62, el: .34, ppm: 60, cx: 0, cy: 0, my: 3 };
let bygger = null, vri = 0, vriFart = 0, drar = false, lysPaa = false, t0 = 0, synlig = true, gaar = false, sistN = -2, sistTid = 0, forsteBilde = true, musX = 0, lydPaa = false, wipe = 99;

notater.forEach((li, i) => { const l = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.textContent = $('h3', li).textContent; b.addEventListener('click', () => scrollTo({ top: topY + H * (i < 9 ? 1.05 + (i + .86) * STEGL : 7.2 / 7.4 * A) })); l.append(b); ul.append(l); });
const knapper = $$('button', ul);
let STEGL = .61;

function maal() {
  const r = sceneEl.getBoundingClientRect(); W = r.width; H = r.height; mobil = matchMedia('(max-width: 820px)').matches;
  topY = del.getBoundingClientRect().top + scrollY; A = $('.akter').offsetHeight / H; STEGL = (A - 1.9) / 9;
  panelR = $('#panel').getBoundingClientRect();
  notR = notater.map(li => ({ x: li.parentElement.parentElement.offsetLeft, y: li.parentElement.parentElement.offsetTop, w: li.offsetWidth, h: li.offsetHeight }));
  { const h = $('.hero h1'), g = $('.ingress'); heltR = [h.offsetTop + h.offsetHeight + 4, g.offsetTop + 6]; }
  peker.setAttribute('viewBox', `0 0 ${W} ${H}`);
  scene?.storrelse(W, H);
}

const AZ = [.5, .66, .9, 1.02, .86, .62, .44, .66, .8, .66], EL = [.42, .4, .3, .3, .42, .4, .24, .2, .2, .13];
function mal(p) { // ønsket tilstand for en scrollposisjon p, målt i skjermhøyder
  const m = { T: 1, exp: 0, kveld: 0 }, slutt = 1.05 + 9 * STEGL; let steg = -1, q = 0;
  if (p < 1.05) { m.exp = 1 - myk(mellom(.06, .5, p)); m.T = 1 - mellom(.3, .95, p); }
  else if (p < slutt) { const f = (p - 1.05) / STEGL; steg = Math.min(8, Math.floor(f)); q = f - steg; const a = STEG[steg][1], b = steg < 8 ? STEG[steg + 1][1] : 1; m.T = miks(a, b, klem(q * 1.18)); if (steg === 0 && q < .02) m.T = 0; }
  else { steg = 9; q = mellom(slutt, A, p); m.kveld = myk(mellom(slutt + .02, slutt + .5, p)); }
  const inn = myk(mellom(A - .02, A + .85, p)); // 0..1 inn i skissen
  if (inn > 0) { m.kveld = miks(m.kveld, lysPaa ? 1 : 0, myk(mellom(.1, .8, inn))); if (inn > .25) steg = -1; }
  if (rolig.matches) { if (p < 1.05) { m.exp = p < .55 ? 1 : 0; m.T = p < .8 ? 1 : 0; } else if (steg >= 0 && steg < 9) { m.T = 1; m.grense = steg < 8 ? STEG[steg + 1][1] - .0001 : 9; } if (steg === 9) m.kveld = 1; if (inn) m.kveld = lysPaa ? 1 : 0; }
  // kamera
  const h = mobil ? { w: 8.7, hh: 11, y0: heltR[0] / H, y1: heltR[1] / H, my: 3.02 } : { w: 12.9, hh: 9.3, y0: .21, y1: .985, my: 3.72 };
  const b = mobil ? { w: 7.5, hh: 6.4, y0: .27, y1: .9, my: 2.05 } : { w: 10.4, hh: 6.6, y0: .08, y1: .88, my: 2.05 };
  const L = hus.L, sw = 1 + (L - 5) * .13;
  const ppm = o => Math.min(W / o.w, H * (o.y1 - o.y0) / o.hh);
  const k1 = { ppm: ppm(h), cx: W * (mobil ? .5 : .56), cy: H * (h.y0 + h.y1) / 2, my: h.my };
  const k2 = { ppm: ppm(b), cx: mobil ? W * .5 : Math.max(W * .59, 420 + (W - 420) * .46), cy: H * (b.y0 + b.y1) / 2 + (mobil ? 0 : 10), my: b.my };
  const fri = mobil ? { x: 0, y: 58, w: W, h: H - (panelR?.height || 290) - 58 } : { x: 0, y: 64, w: W - (panelR?.width || 404) - W * .06, h: H - 64 };
  const k3 = { ppm: Math.min(fri.w / (mobil ? 7.1 : 8.8), fri.h / (mobil ? 5.2 : 6.6)) / sw, cx: fri.x + fri.w / 2, cy: fri.y + fri.h * .53, my: 2.1 };
  const e1 = myk(mellom(.15, 1.05, p));
  for (const k of ['ppm', 'cx', 'cy', 'my']) m[k] = miks(miks(k1[k], k2[k], e1), k3[k], inn);
  const f = klem((p - 1.05) / STEGL, 0, 9), i = Math.floor(f), g = myk(f - i), j = Math.min(9, i + 1);
  m.az = p < 1.05 ? miks(.62, AZ[0], myk(klem(p / 1.05))) : miks(AZ[i], AZ[j], g); m.el = p < 1.05 ? miks(.3, EL[0], myk(klem(p / 1.05))) : miks(EL[i], EL[j], g);
  m.az = miks(m.az, .66, inn); m.el = miks(m.el, .27, inn);
  if (rolig.matches && steg >= 0) { m.az = .66; m.el = .3; }
  m.steg = steg; m.p = p; m.inn = inn; m.q = steg === 9 ? .9 + .1 * q : klem((p - 1.05) / STEGL / 10, 0, .9);
  return m;
}

function notat(m) {
  if (m.steg !== sistN) {
    notater.forEach((li, i) => { li.classList.toggle('paa', i === m.steg); li.classList.toggle('forbi', i < m.steg); });
    knapper.forEach((b, i) => i === m.steg ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'));
    skinne.classList.toggle('paa', m.steg >= 0); peker.classList.toggle('paa', m.steg >= 0 && m.steg < 9); sistN = m.steg;
  }
  fylt.style.transform = `scaleX(${m.q.toFixed(4)})`;
  if (m.steg >= 0 && m.steg < 9 && scene) {
    const [x, y] = scene.projiser(hus.anker[m.steg]), n = notR[m.steg];
    if (mobil) { const y0 = n.y + n.h + 10, x0 = n.x + 1; linje.setAttribute('d', `M${x0} ${y0 - 4}V${y0 + 12}L${x.toFixed(1)} ${Math.max(y0 + 14, Math.min(y, y0 + 12 + Math.abs(x - x0))).toFixed(1)}V${y.toFixed(1)}`); }
    else { const y0 = n.y - 14, x0 = n.x, x1 = n.x + n.w + 26, dx = Math.min(Math.abs(y - y0), Math.max(0, x - x1)); linje.setAttribute('d', `M${x0} ${y0}H${(x - dx).toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}`); }
    punkt.setAttribute('cx', x.toFixed(1)); punkt.setAttribute('cy', y.toFixed(1));
  }
}

let treg = 0, bilder = 0;
function bilde(tid) {
  gaar = false; if (!synlig || document.hidden || demo) return;
  const dt = Math.min(.05, (tid - sistTid) / 1000 || .016); 
  if (tid - sistTid > 26 && tid - sistTid < 200) treg++; else treg = Math.max(0, treg - .5);
  sistTid = tid; if (!t0) t0 = tid; const s = (tid - t0) / 1000;
  if (scene && treg > 45 && scene.R.getPixelRatio() > 1) { scene.R.setPixelRatio(Math.max(1, scene.R.getPixelRatio() - .5)); scene.storrelse(W, H); treg = 0; }
  const p = klem((scrollY - topY) / H, 0, A + 1), m = mal(p), r = rolig.matches;
  if (!r && p < 1) { const inn = klem((s - .25) / 1.35); m.exp *= forsteBilde ? 1 : inn >= 1 ? 1 + .018 * Math.sin((s - 1.6) * .8) : 1 - Math.pow(1 - inn, 4); const ro = 1 - myk(klem(p)); m.az += (Math.sin(s * .22) * .16 + musX * .07 + (1 - Math.pow(1 - inn, 3)) * .12 - .12) * ro; }
  // dra for å rotere
  if (!drar) { vri += vriFart * dt; vriFart *= Math.exp(-dt * 3.2); if (Math.abs(vriFart) < .01) vriFart = 0; if (m.inn < .4 && vri) { vri *= Math.exp(-dt * 5); if (Math.abs(vri) < .001) vri = 0; } }
  const k = r || forsteBilde ? 1 : 1 - Math.exp(-dt * 8), kk = r || forsteBilde ? 1 : 1 - Math.exp(-dt * 6), foer = na.T;
  for (const n of ['T', 'exp', 'kveld']) { na[n] += (m[n] - na[n]) * (n === 'exp' && s < 1.7 ? 1 : k); if (Math.abs(m[n] - na[n]) < .0006) na[n] = m[n]; }
  for (const n of ['az', 'el', 'ppm', 'cx', 'cy', 'my']) { na[n] += (m[n] - na[n]) * kk; if (Math.abs(m[n] - na[n]) < .0002) na[n] = m[n]; }
  let T = na.T;
  if (bygger) {
    const f = bygger.T;
    if (bygger.fase === 'ned') { bygger.T -= dt * 2.4; if (r || bygger.T <= bygger.mal) { bygger.T = r ? 1 : bygger.mal; hus = scene.nyttHus(cfg); bygger.fase = 'opp'; panelR = $('#panel').getBoundingClientRect(); } }
    else { bygger.T += dt * .4; if (lydPaa) dunk(f, bygger.T); }
    T = Math.min(T, bygger.T); if (bygger.T >= 1) { bygger = null; nyMini(); }
  } else if (lydPaa && na.T > foer) dunk(foer, na.T);
  if (wipe < 9) { wipe += dt * 13; scene.front(wipe); if (wipe >= 9) nyMini(); }
  forsteBilde = false;
  const natt = na.kveld > .5; topp.classList.toggle('natt', natt); sceneEl.classList.toggle('natt', natt); $('#skisse').classList.toggle('natt', natt); kveldlag.style.opacity = na.kveld.toFixed(3);
  na.grense = m.grense || 9; scene?.tegn({ ...na, T, az: na.az + vri });
  if (!scene) $('#reserve').style.transform = mobil ? `translateY(${-m.inn * 15}%)` : `translateX(${-m.inn * 15}%)`;
  notat(m);
  gaar = true; requestAnimationFrame(bilde);
}
const start = () => { if (!gaar && synlig && !document.hidden && !demo) { gaar = true; sistTid = performance.now(); requestAnimationFrame(bilde); } };

/* små dunk når bitene lander */
let lyd = null, sistDunk = 0;
function dunk(a, b) {
  const l = scene?.landing; if (!l || !lyd) return; let n = 0; for (const x of l) { if (x > b) break; if (x > a) n++; }
  const t = lyd.currentTime; if (!n || t - sistDunk < .05) return; sistDunk = t;
  const o = lyd.createOscillator(), g = lyd.createGain(), f = 130 + Math.random() * 90; o.frequency.setValueAtTime(f * 2.2, t); o.frequency.exponentialRampToValueAtTime(f, t + .03); g.gain.setValueAtTime(Math.min(.22, .08 + n * .015), t); g.gain.exponentialRampToValueAtTime(.0008, t + .11); o.connect(g).connect(lyd.destination); o.start(t); o.stop(t + .12);
  const len = Math.floor(lyd.sampleRate * .02), bu = lyd.createBuffer(1, len, lyd.sampleRate), d = bu.getChannelData(0); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3; const s = lyd.createBufferSource(), bp = lyd.createBiquadFilter(), g2 = lyd.createGain(); bp.type = 'bandpass'; bp.frequency.value = 1700 + Math.random() * 900; g2.gain.value = .25; s.buffer = bu; s.connect(bp).connect(g2).connect(lyd.destination); s.start(t);
}
$('#lyd').addEventListener('click', e => { lydPaa = !lydPaa; if (lydPaa) { lyd ??= new (window.AudioContext || window.webkitAudioContext)(); lyd.resume(); } e.target.setAttribute('aria-pressed', lydPaa); e.target.textContent = lydPaa ? 'Lyd på' : 'Lyd av'; });

/* ================= skissen ================= */
const panel = $('#panel');
function reserve() { $('#reserve').innerHTML = tegnSvg(cfg); hus = byggHus(cfg); nyMini(); }
function endret(felt) {
  if (!scene) { reserve(); return oversikt(hus); }
  if (felt === 'farge') { scene.farge(cfg.farge, rolig.matches); if (rolig.matches) nyMini(); else wipe = -6; }
  else { const m = { storrelse: 0, tak: .2, vinduer: .2, kledning: .65 }[felt]; bygger = bygger ? { fase: 'ned', T: bygger.T, mal: Math.min(m, bygger.mal) } : { fase: 'ned', T: 1, mal: m }; }
  oversikt(byggHus(cfg)); start();
}
panel.addEventListener('change', e => { const n = e.target.name; if (!(n in cfg)) return; cfg[n] = n === 'storrelse' ? +e.target.value : e.target.value; endret(n); });
panel.addEventListener('submit', e => e.preventDefault());
const ant = $('#antall'), minus = $('[data-d="-1"]'), pluss = $('[data-d="1"]');
[minus, pluss].forEach(b => b.addEventListener('click', () => { const v = klem(cfg.vinduer + +b.dataset.d, 1, 5); if (v === cfg.vinduer) return; cfg.vinduer = v; ant.textContent = v; minus.disabled = v === 1; pluss.disabled = v === 5; endret('vinduer'); }));
$('#lys').addEventListener('click', e => { lysPaa = !lysPaa; e.target.setAttribute('aria-pressed', lysPaa); e.target.textContent = lysPaa ? 'Tilbake til dagslys' : 'Se det om kvelden'; });
const faner = $('#faner'), felter = $$('fieldset', panel);
felter.forEach((f, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = $('legend', f).textContent; b.addEventListener('click', () => velg(i)); faner.append(b); });
function velg(i) { felter.forEach((f, k) => { f.classList.toggle('aktiv', k === i); faner.children[k].setAttribute('aria-pressed', k === i); }); }
velg(0);

const dreie = $('#dreie'); let px = 0, pt = 0;
const grader = () => { const g = ((Math.round((.66 + vri) * 57.3) % 360) + 360) % 360; dreie.setAttribute('aria-valuenow', g); dreie.setAttribute('aria-valuetext', g + ' grader'); };
dreie.addEventListener('pointerdown', e => { drar = true; px = e.clientX; pt = e.timeStamp; vriFart = 0; dreie.setPointerCapture(e.pointerId); });
dreie.addEventListener('pointermove', e => { if (!drar) return; const d = -(e.clientX - px) * (mobil ? .011 : .0065), dt = Math.max(8, e.timeStamp - pt) / 1000; vri += d; vriFart = klem(miks(vriFart, d / dt, .4), -6, 6); px = e.clientX; pt = e.timeStamp; if (Math.abs(vri) > .1) dreie.classList.add('dradd'); });
const slipp = () => { if (!drar) return; drar = false; if (rolig.matches) vriFart = 0; grader(); };
['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => dreie.addEventListener(n, slipp));
dreie.addEventListener('keydown', e => { const d = { ArrowLeft: .26, ArrowDown: .26, ArrowRight: -.26, ArrowUp: -.26 }[e.key]; if (d) { e.preventDefault(); vri += d; dreie.classList.add('dradd'); grader(); } });
if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', e => { musX = e.clientX / innerWidth - .5; }, { passive: true });

let miniSkal = true, miniSynlig = false;
function nyMini() { miniSkal = true; if (miniSynlig) mini(); }
function mini() { if (!miniSkal || bygger) return; miniSkal = false; const el = $('#miniskisse'); if (scene) el.replaceChildren(scene.bilde(520, 330)); else el.innerHTML = tegnSvg(cfg).replace(/<ellipse[^>]*>/, ''); }

/* ================= skjøten ================= */
const benk = $('#benk'), fjoler = $('#fjoler'), skyver = $('#skyver'), skyvut = $('#skyvut'), maalG = $('#skjotmaal g');
const VEN = [[-220, -17], [-.4, -17], [0, -16.6], [0, -4.7], [-11, -4.7], [-11, 4.7], [0, 4.7], [0, 16], [-1, 17], [-220, 17]];
const HOY = [[0, -16.6], [.4, -17], [220, -17], [220, 17], [1, 17], [0, 16], [0, 4.4], [-9, 4.4], [-10, 3.5], [-10, -3.5], [-9, -4.4], [0, -4.4]];
const GAP = 18, CV = Math.cos(.3); let mmpx = .12, Bw = 0, Bh = 0, egen = false, sk = 0, skMal = 0, tett = false, skGaar = false, hoyreEl = null, sistW = 0;
function byggSkjot() {
  const w = benk.clientWidth; if (w === sistW) return; sistW = w;
  const mm = Math.min(250, Math.max(100, w / 6.2)); mmpx = mm / w; benk.style.setProperty('--mm', 1 / mmpx + 'px'); Bw = Math.ceil(w * .72); Bh = Math.round(90 / mmpx); benk.style.setProperty('--bh', Bh + 'px');
  const lagEl = (poly, v, x0) => {
    if (scene) return scene.fjol(poly, Bw, Bh, mmpx, v, x0);
    const P = p => `${((p[0] - x0) / mmpx).toFixed(1)} ${(Bh / 2 - (p[1] - 18) * CV / mmpx).toFixed(1)}`, d = 'M' + poly.map(P).join('L') + 'z', e = document.createElement('div'), y = Bh / 2 - (17 - 18) * CV / mmpx, dy = 28 / mmpx, xa = v ? 0 : (0 - x0) / mmpx, xb = v ? (0 - x0) / mmpx : Bw;
    let ring = ''; for (let r = 14; r < 200; r += 5 + (r % 7)) ring += `<ellipse cx="${v ? Bw * .55 : Bw * .5}" cy="${Bh * 1.1}" rx="${r * 3 / mmpx / 8}" ry="${r * 1.6 / mmpx / 8}"/>`;
    e.innerHTML = `<svg width="${Bw}" height="${Bh}"><defs><clipPath id="kp${v ? 1 : 2}"><path d="${d}"/></clipPath></defs><path fill="#efd2a5" d="M${xa} ${y}V${y - dy}H${xb}V${y}z"/><path fill="#d9ad74" d="${d}"/><g clip-path="url(#kp${v ? 1 : 2})" fill="none" stroke="#a8733f" stroke-width="2" opacity=".55">${ring}</g></svg>`; return e;
  };
  const vx = -Bw * mmpx, a = lagEl(VEN, true, vx), b = lagEl(HOY, false, -14);
  let c; if (a instanceof HTMLCanvasElement) { c = document.createElement('canvas'); c.width = a.width; c.height = a.height; c.getContext('2d').drawImage(a, 0, 0); } else c = a.cloneNode(true);
  for (const e of [a, b, c]) if (e instanceof HTMLCanvasElement) { e.style.width = Bw + 'px'; e.style.height = Bh + 'px'; }
  const x = w * .5; a.style.transform = c.style.transform = `translateX(${x - Bw}px)`; c.style.clipPath = `inset(0 0 ${Math.floor(Bh / 2 - (18 - 4.7) * CV / mmpx)}px 0)`;
  hoyreEl = b; fjoler.replaceChildren(a, b, c); settSkjot();
}
function settSkjot() {
  if (!hoyreEl) return; const w = sistW, g = GAP * (1 - sk), x = w * .5 + (g - 14) / mmpx; hoyreEl.style.transform = `translateX(${x.toFixed(2)}px)`;
  const y = v => Bh / 2 - (v - 18) * CV / mmpx, sx = w * .5 - 5 / mmpx, tx = w * .5 + (g - 5) / mmpx, yb = y(-17) + 20;
  const av = klem(sk * 1.4);
  maalG.innerHTML = `<g opacity="${1 - klem((sk - .72) * 6)}"><path d="M${sx} ${y(0)}V${yb}h-26"/><text x="${sx - 34}" y="${yb + 6}" text-anchor="end">Not, 11 mm dyp</text><path d="M${tx} ${y(0)}V${yb}h26"/><text x="${tx + 34}" y="${yb + 6}">Tapp, 10 mm</text></g><g opacity="${klem((sk - .9) * 10)}"><path d="M${w * .5} ${y(-17) + 6}V${yb + 6}"/><text x="${w * .5}" y="${yb + 26}" text-anchor="middle">Tett, med plass til å bevege seg</text></g>`;
  skyver.value = Math.round(sk * 100); skyvut.textContent = sk > .985 ? 'Tett' : `${Math.round(g)} mm fra hverandre`;
  const n = sk > .985; if (n && !tett && !rolig.matches) fjoler.animate([{ transform: 'none' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(2px)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); tett = n;
}
function skLop() { skGaar = false; const d = skMal - sk; sk = rolig.matches || Math.abs(d) < .002 ? skMal : sk + d * .2; settSkjot(); if (sk !== skMal) { skGaar = true; requestAnimationFrame(skLop); } }
const skTil = v => { skMal = klem(v); if (skMal > .95) skMal = 1; if (!skGaar) { skGaar = true; requestAnimationFrame(skLop); } };
skyver.addEventListener('input', () => { egen = true; skTil(skyver.value / 100); });
let bx0 = null, bs0 = 0;
benk.addEventListener('pointerdown', e => { bx0 = e.clientX; bs0 = sk; benk.setPointerCapture(e.pointerId); });
benk.addEventListener('pointermove', e => { if (bx0 === null) return; if (Math.abs(e.clientX - bx0) > 3) { egen = true; skTil(bs0 - (e.clientX - bx0) * mmpx / GAP * (bs0 > .9 ? 1 : 1)); } });
['pointerup', 'pointercancel'].forEach(n => benk.addEventListener(n, () => { bx0 = null; }));
function skScroll() { if (egen) return; const r = benk.getBoundingClientRect(); if (r.bottom < -100 || r.top > innerHeight + 100) return; const v = myk(mellom(innerHeight * .62, innerHeight * .16, r.top)); skTil(rolig.matches ? .45 : v); }

/* ================= krittsnora ================= */
const snor = $('#snor'), sp = $('path', snor); let sn = 0, snA = 0, snX = .5;
function snorTegn(t) { const w = snor.clientWidth || innerWidth, a = snA * Math.exp(-t * 3.4) * Math.cos(t * 62); snor.setAttribute('viewBox', `0 0 ${w} 120`); sp.setAttribute('d', `M0 60Q${w * snX} ${60 + a * 2} ${w} 60`); return Math.abs(snA * Math.exp(-t * 3.4)) > .4; }
function snorSlipp(a, x = .5) { snA = a; snX = x; const nr = ++sn; if (rolig.matches) return snorTegn(9); let s = 0; (function f(t) { if (nr !== sn) return; s ||= t; if (snorTegn((t - s) / 1000)) requestAnimationFrame(f); else snorTegn(9); })(0); }
snorTegn(9);

/* ================= observatører ================= */
new IntersectionObserver(e => { synlig = e[0].isIntersecting; start(); }).observe(del);
document.addEventListener('visibilitychange', start);
const io = new IntersectionObserver(l => l.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); const t = e.target;
  if (t.matches('.ark')) { t.classList.add('tegn'); setTimeout(() => t.classList.add('ferdig'), 3600); } else if (t === snor) snorSlipp(26, .35); else t.classList.add('sett'); }), { threshold: .3 });
$$('.ark, .plan li').forEach(e => io.observe(e)); io.observe(snor);
new IntersectionObserver(e => { if (e[0].isIntersecting) byggSkjot(); }, { rootMargin: '900px' }).observe($('#skjot'));
new IntersectionObserver(e => { miniSynlig = e[0].isIntersecting; if (miniSynlig) mini(); }, { rootMargin: '300px' }).observe($('.medskissen'));
const paaScroll = () => { topp.classList.toggle('fast', scrollY > topY + (A + 1) * H - 40); skScroll(); };
addEventListener('scroll', paaScroll, { passive: true });
let brW = innerWidth; addEventListener('resize', () => { maal(); if (innerWidth !== brW) { brW = innerWidth; if (sistW) byggSkjot(); } paaScroll(); start(); });

/* ================= forespørsel ================= */
const meny = $('.meny');
$$('a', meny).forEach(a => a.addEventListener('click', () => { meny.open = false; }));
addEventListener('keydown', e => { if (e.key === 'Escape' && meny.open) { meny.open = false; $('summary', meny).focus(); } });
document.addEventListener('click', e => { if (!meny.contains(e.target)) meny.open = false; });
const skjema = $('#skjema'), takk = $('#takk'), med = $('#medskisse');
$$('[data-type]').forEach(a => a.addEventListener('click', () => { $(`[name=type][value="${a.dataset.type}"]`).checked = true; }));
$('#tamed').addEventListener('click', () => { med.checked = true; med.dispatchEvent(new Event('change')); });
med.addEventListener('change', () => $('.medskissen').classList.toggle('av', !med.checked));
const gyldig = i => i.type === 'email' ? /^\S+@\S+\.\S{2,}$/.test(i.value.trim()) : i.value.trim().length > 1;
const merk = i => { const ok = gyldig(i); i.setAttribute('aria-invalid', !ok); $(`#${i.id}-f`).hidden = ok; return ok; };
$$('[required]', skjema).forEach(i => i.addEventListener('input', () => { if (i.getAttribute('aria-invalid') === 'true') merk(i); }));
skjema.addEventListener('submit', e => {
  e.preventDefault(); const daarlig = $$('[required]', skjema).filter(i => !merk(i)); if (daarlig.length) return daarlig[0].focus();
  const d = new FormData(skjema), rad = [['Bygg', d.get('type')], ['Skisse', med.checked ? tekstValg() : 'Uten skisse'], ['Sted', d.get('sted').trim()], ['Oppstart', d.get('naar')]];
  takk.replaceChildren(); const el = (n, t, f = takk) => { const x = document.createElement(n); if (t) x.textContent = t; f.append(x); return x; };
  el('h3', `Takk, ${d.get('navn').trim().split(/\s+/)[0]}. Slik ser forespørselen ut.`);
  const dl = el('dl'); rad.forEach(([a, b]) => { const r = el('div', '', dl); el('dt', a, r); el('dd', b, r); });
  el('p', 'Dette er et konsept, så ingenting er sendt eller lagret. På en ekte side ville Eirin fått denne på mobilen nå.');
  const b = el('button', 'Tilbake til skjemaet'); b.type = 'button'; b.addEventListener('click', () => { takk.hidden = true; skjema.hidden = false; $('#navn').focus(); });
  skjema.hidden = true; takk.hidden = false; takk.focus({ preventScroll: true }); takk.scrollIntoView({ block: 'center' });
});

/* ================= oppstart ================= */
maal(); paaScroll();
function kanWebgl() { try { return !location.search.includes('uten-webgl') && !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } }
async function oppstart() {
  if (!kanWebgl()) throw 0;
  const { lagScene } = await import('./scene.js');
  scene = lagScene($('#modell'), cfg); hus = scene.hus; maal(); root.classList.add('klar');
  $('#modell').addEventListener('webglcontextlost', () => { scene = null; root.classList.remove('klar'); root.classList.add('uten-webgl'); reserve(); });
  if (demo) {
    root.classList.add('demo'); maal();
    window.__demo = async t => {
      t = ((t % 6) + 6) % 6; scrollTo(0, topY); const lukk = myk(mellom(.35, 2.1, t)), opp = myk(mellom(4.75, 6, t)), kv = myk(mellom(2.3, 3.4, t)) * (1 - myk(mellom(4.1, 4.9, t)));
      const e = 1 - lukk + opp, z = myk(1 - e); kveldlag.style.opacity = kv;
      scene.tegn({ T: 1, exp: e, kveld: kv, az: .66 + .26 * Math.sin(t / 6 * Math.PI * 2), el: miks(.3, .2, z), ppm: miks(Math.min(W / 11.5, H / 10), Math.min(W / 9.6, H / 6.2), z), cx: W / 2, cy: H * miks(.55, .56, z), my: miks(3.75, 2.05, z) });
    };
    await window.__demo(0);
  }
}
oppstart().catch(e => { if (e) console.warn(e); root.classList.add('uten-webgl'); reserve(); maal(); }).finally(() => { if (sistW) { sistW = 0; byggSkjot(); } start(); });
document.fonts?.ready.then(maal);
oversikt(hus);
