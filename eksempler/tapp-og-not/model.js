/* Huset som ren geometri: hver bit er et prisme (polygon i et plan, trukket ut langs normalen).
   Ingen avhengigheter, så samme modell brukes av three.js, av SVG-reserven og av tellingen i skissen. */

export const STEG = [
  ['paeler', 0, .075], ['golv', .075, .2], ['reisverk', .2, .36], ['sperrer', .36, .47],
  ['taktro', .47, .56], ['tekking', .56, .65], ['vindtett', .65, .73], ['vinduer', .73, .81], ['kledning', .81, .93]
];
export const VARIGHET = .07;
export const STORRELSER = { 10: [4, 2.5], 15: [5, 3], 25: [6.25, 4] };

const FURU = [.86, .66, .42], FURU_LYS = [.93, .77, .55], FURU_MORK = [.76, .54, .31];
const M = { // grain, maling (1 kledning, 2 lister), ruhet, metall
  tre: [1, 0, .72, 0], kled: [1, 1, .74, 0], list: [.8, 2, .62, 0], kort: [0, 0, .96, 0],
  stal: [0, 0, .42, .75], tak: [0, 0, .46, .55], plate: [0, 0, .95, 0], lys: [0, 3, .5, 0], glass: [0, 0, .06, 0]
};

const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = a => mul(a, 1 / (Math.hypot(...a) || 1));

function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const areal = p => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;

/* klipp polygon mot halvplan v <= a*u + b */
function klipp(poly, a, b) {
  const ut = [], f = p => a * p[0] + b - p[1];
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length], fp = f(p), fq = f(q);
    if (fp >= 0) ut.push(p);
    if (fp * fq < 0) { const t = fp / (fp - fq); ut.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
  });
  return ut.length > 2 && Math.abs(areal(ut)) > 1e-4 ? ut : null;
}
/* rektangel minus åpninger */
function hull(r, aps) {
  let ut = [r];
  for (const o of aps) ut = ut.flatMap(([a, b, c, d]) => {
    if (o.u0 >= b || o.u1 <= a || o.v0 >= d || o.v1 <= c) return [[a, b, c, d]];
    const s = [], x0 = Math.max(a, o.u0), x1 = Math.min(b, o.u1);
    if (o.u0 > a + .004) s.push([a, o.u0, c, d]);
    if (o.u1 < b - .004) s.push([o.u1, b, c, d]);
    if (o.v0 > c + .004) s.push([x0, x1, c, o.v0]);
    if (o.v1 < d - .004) s.push([x0, x1, o.v1, d]);
    return s;
  });
  return ut;
}
/* øreklipping for konkave polygoner (mot klokka) */
export function triang(p) {
  const ix = p.map((_, i) => i), ut = [];
  const c = (a, b, d) => (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]);
  let vakt = 500;
  while (ix.length > 3 && vakt--) {
    let ok = false;
    for (let i = 0; i < ix.length; i++) {
      const a = ix[(i + ix.length - 1) % ix.length], b = ix[i], d = ix[(i + 1) % ix.length];
      if (c(p[a], p[b], p[d]) <= 1e-10) continue;
      if (ix.some(k => k !== a && k !== b && k !== d && c(p[a], p[b], p[k]) >= 0 && c(p[b], p[d], p[k]) >= 0 && c(p[d], p[a], p[k]) >= 0)) continue;
      ut.push([a, b, d]); ix.splice(i, 1); ok = true; break;
    }
    if (!ok) break;
  }
  if (ix.length === 3) ut.push([...ix]);
  return ut;
}

export function byggHus(cfg) {
  const [L, D] = STORRELSER[cfg.storrelse], pult = cfg.tak === 'pulttak';
  const R = rng(cfg.storrelse * 7 + (pult ? 3 : 0)), biter = [], F = .7, S = .048, SD = .148, X = L / 2, Z = D / 2;
  const H = 2.3, vinkel = (pult ? 9 : 36) * Math.PI / 180, tg = Math.tan(vinkel), cs = Math.cos(vinkel);
  const Hf = pult ? 2.72 : H; // vegghøyde foran
  const hoyde = z => pult ? Hf - (Z - z) * tg : H + (Z - Math.abs(z)) * tg;
  const tell = {};

  const ramme = (o, u, v) => ({ o, u, v, n: cross(u, v) });
  const golv = (x, y, z) => ramme([x, y, z], [1, 0, 0], [0, 0, -1]);          // n opp, v bakover
  const tverr = (x) => ramme([x, 0, 0], [0, 0, -1], [0, 1, 0]);              // n mot +x, u bakover
  const front = { ...ramme([-X, F, Z], [1, 0, 0], [0, 1, 0]), navn: 'front', len: L };
  const hoyre = { ...ramme([X, F, Z], [0, 0, -1], [0, 1, 0]), navn: 'hoyre', len: D };
  const bak = { ...ramme([X, F, -Z], [-1, 0, 0], [0, 1, 0]), navn: 'bak', len: L };
  const venstre = { ...ramme([-X, F, -Z], [0, 0, 1], [0, 1, 0]), navn: 'venstre', len: D };
  const vegger = [front, hoyre, bak, venstre];
  const pkt = (f, u, v, n) => add(add(f.o, mul(f.u, u)), add(mul(f.v, v), mul(f.n, n)));

  /* legg til en bit. t: plass i rekkefølgen inne i steget (0..1) */
  function bit(steg, t, f, poly, n0, n1, o) {
    if (!poly) return;
    if (areal(poly) < 0) poly = [...poly].reverse();
    if (o.navn) tell[o.navn] = (tell[o.navn] || 0) + 1;
    biter.push({ steg, t, f, poly, n0, n1, langs: 'u', mat: M.tre, col: FURU, fly: [0, 2, 0], exp: [0, 0, 0], spinn: [0, 0, 0], skra: 0, ...o });
  }
  const rekt = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]];
  const farge = (c, s = .06) => { const k = 1 + (R() - .5) * 2 * s; return [c[0] * k, c[1] * k, c[2] * (k * .99)]; };
  const spinn = s => [(R() - .5) * s, (R() - .5) * s, (R() - .5) * s];

  /* høydegrense for vegg som linjer v <= a*u+b (rom over toppsvill trekkes fra med d) */
  const grenser = (w, d) => {
    if (w === front) return [[0, Hf - d]];
    if (w === bak) return [[0, hoyde(-Z) - d]];
    if (pult) return w === hoyre ? [[-tg, Hf - d]] : [[tg, Hf - D * tg - d]];
    return [[tg, H - d], [-tg, H + D * tg - d]];
  };
  const kutt = (w, poly, d) => grenser(w, d).reduce((p, g) => p && klipp(p, ...g), poly);

  /* ---- åpninger ---- */
  const ap = { front: [], hoyre: [], bak: [], venstre: [] };
  const dorU = { 10: 2.66, 15: 3.5, 25: 4.62 }[cfg.storrelse];
  ap.front.push({ type: 'dor', u0: dorU, u1: dorU + .96, v0: 0, v1: 2.08 });
  const gb = Math.min(1.5, D * .46);
  const slots = [
    ['hoyre', D / 2, gb, .12, 2.02],
    ['front', { 10: .92, 15: .95, 25: 1.15 }[cfg.storrelse], { 10: .8, 15: .9, 25: 1.2 }[cfg.storrelse], .82, 2.02],
    ['front', { 10: 1.98, 15: 2.35, 25: 3.1 }[cfg.storrelse], { 10: .8, 15: .9, 25: 1.2 }[cfg.storrelse], .82, 2.02],
    ['bak', L / 2, 1.5, 1.05, 1.9],
    ['venstre', D / 2, .9, .82, 2.0]
  ];
  slots.slice(0, cfg.vinduer).forEach(([w, c, b, v0, v1]) => ap[w].push({ type: 'vindu', u0: c - b / 2, u1: c + b / 2, v0, v1 }));

  /* ---- 0 pæler ---- */
  const px = Math.round((L - .7) / 1.45), pz = Z - .32;
  const runding = (r, n = 14) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * 6.2832) * r, Math.sin(i / n * 6.2832) * r]);
  for (const z of [pz, -pz]) for (let i = 0; i <= px; i++) {
    const x = -X + .35 + (L - .7) * i / px, t = (i / px + (z < 0 ? .12 : 0)) / 1.12;
    bit(0, t, golv(x, 0, z), runding(.085), -.1, .3, { navn: 'paeler', mat: M.kort, col: [.6, .62, .63], fly: [0, 2.6, 0] });
    bit(0, t, golv(x, 0, z), rekt(-.09, .09, -.075, .075), .3, .335, { mat: M.stal, col: [.55, .57, .6], fly: [0, 2.8, 0] });
  }
  /* ---- 1 bjelkelag og golv ---- */
  for (const z of [pz, -pz]) bit(1, 0, golv(0, .335, z), rekt(-X, X, -.049, .049), 0, .195, { mat: M.tre, col: farge(FURU_MORK), fly: [-1.6, 1.6, z > 0 ? .8 : -.8], exp: [0, .45, 0] });
  bit(1, .5, golv(0, .518, 0), rekt(-X + .01, X - .01, -Z + .01, Z - .01), 0, .012, { mat: M.plate, col: [.36, .33, .29], fly: [1.9, -.05, 0], exp: [0, .45, 0] }); // stubbegolv
  const nb = Math.round(L / .6);
  for (let i = 0; i <= nb; i++) {
    const x = Math.min(X - S, -X + i * .6);
    bit(1, .08 + .4 * i / nb, tverr(x), rekt(-Z + S, Z - S, .53, .678), 0, S, { navn: 'golvbjelker', col: farge(FURU), fly: [0, 1.5, 1.2], spinn: spinn(.5), exp: [0, .45, 0] });
  }
  for (const z of [Z - S, -Z]) bit(1, .5, ramme([0, 0, z], [1, 0, 0], [0, 1, 0]), rekt(-X, X, .53, .678), 0, S, { col: farge(FURU), fly: [0, .9, z > 0 ? 1.4 : -1.4], exp: [0, .45, 0] });
  const ng = Math.round(D / .145), gw = D / ng;
  for (let i = 0; i < ng; i++) bit(1, .55 + .45 * i / ng, golv(0, .678, 0), rekt(-X, X, -Z + i * gw + .002, -Z + (i + 1) * gw - .002), 0, .022, { navn: 'golvbord', col: farge(FURU_LYS, .08), fly: [2.2, .8, 0], spinn: [0, .1, 0], exp: [0, .9, 0] });

  /* ---- 2 reisverk ---- */
  const eR = [0, 1.5, 0];
  vegger.forEach((w, wi) => {
    const lang = w === front || w === bak, a = lang ? 0 : SD, b = lang ? w.len : w.len - SD, tb = wi / 4;
    const t = u => .04 + tb + .19 * u / w.len;
    bit(2, tb, w, rekt(a, b, 0, S), -SD, 0, { col: farge(FURU), fly: add([0, 1.2, 0], mul(w.n, .8)), exp: eR });
    const lav = lang ? (w === front ? Hf : hoyde(-Z)) : null;
    if (lang) for (let k = 1; k <= 2; k++) bit(2, tb + .2, w, rekt(0, w.len, lav - S * k, lav - S * (k - 1)), -SD, 0, { col: farge(FURU), fly: [0, 1.1, 0], exp: eR });
    const us = []; for (let u = a; u < b - S - .02; u += .6) us.push(u); us.push(b - S);
    const stender = (u, v0, v1, navn = 'stendere') => bit(2, t(u), w, kutt(w, rekt(u, u + S, v0, v1), lang ? S * 2 : .0), -SD, 0, { navn, langs: 'v', col: farge(FURU, .08), fly: [w.n[0] * .3, 1.9, w.n[2] * .3], spinn: spinn(.35), exp: eR });
    for (const u of us) {
      const o = ap[w.navn].find(o => u + S > o.u0 - S && u < o.u1 + S);
      if (!o) stender(u, S, 9);
      else if (u > o.u0 - .01 && u + S < o.u1 + .01) { stender(u, o.v1 + .15, 9, 'x'); if (o.v0 > .2) stender(u, S, o.v0 - S, 'x'); }
    }
    for (const o of ap[w.navn]) {
      stender(o.u0 - S, S, 9); stender(o.u1, S, 9);
      bit(2, t(o.u1), w, rekt(o.u0, o.u1, o.v1, o.v1 + .148), -SD, -.02, { col: farge(FURU_MORK), fly: [0, 1.2, 0], exp: eR });
      if (o.v0 > .06) bit(2, t(o.u1), w, rekt(o.u0, o.u1, o.v0 - S, o.v0), -SD, 0, { col: farge(FURU), fly: mul(w.n, 1.3), exp: eR });
    }
  });

  /* ---- 3 sperrer ---- */
  const ov = .42, og = .34, rd = .19 / cs, dyp = .045, eS = [0, 2.35, 0];
  const yb = z => F + hoyde(z) - dyp; // underkant sperre
  const ns = Math.round(L / .6);
  if (!pult) bit(3, 0, ramme([0, F + hoyde(0) - .06, -.024], [1, 0, 0], [0, 1, 0]), rekt(-X - og + .03, X + og - .03, 0, .2), 0, S, { col: farge(FURU_MORK), fly: [0, 1.6, 0], exp: eS });
  for (let i = 0; i <= ns; i++) {
    const x = Math.min(X - S, -X + i * .6), t = .1 + .9 * i / ns;
    const f = tverr(x), par = (za, zb, sp) => bit(3, t, f, [[-za, yb(za)], [-zb, yb(zb)], [-zb, yb(zb) + rd], [-za, yb(za) + rd]], 0, S, { navn: 'sperrer', langs: [-(zb - za), yb(zb) - yb(za)], col: farge(FURU, .07), fly: [0, 1.7, (za + zb) * .25], spinn: [sp, 0, 0], exp: eS });
    if (pult) par(Z + ov, -Z - ov, .3);
    else {
      par(Z + ov, .024, .5); par(-.024 - 1e-6, -Z - ov, -.5);
      const hz = Z * .52; bit(3, t, f, rekt(-hz, hz, yb(hz) + .02, yb(hz) + .118), S, S + .036, { col: farge(FURU), fly: [.5, 1.2, 0], exp: eS });
    }
  }

  /* ---- 4 taktro, 5 tekking. Hver takflate har eget plan: u langs mønet, v oppover ---- */
  const flater = pult ? [[1, Z + ov, -Z - ov]] : [[1, Z + ov, 0], [-1, Z + ov, 0]];
  const top = z => pult ? yb(z) + rd : yb(z) + rd;
  flater.forEach(([s, z0, z1], fi) => {
    let f, len;
    if (pult) { // fra lav bakside opp mot front
      const zl = -Z - ov; len = (D + 2 * ov) / cs; f = ramme([0, top(zl), zl], [-1, 0, 0], [0, Math.sin(vinkel), cs]);
    } else { len = (Z + ov) / cs; f = ramme([0, top(z0), s * z0], [s, 0, 0], [0, Math.sin(vinkel), -s * cs]); }
    const b = X + og, nt = Math.round(len / .145), tw = len / nt, eT = [0, 3.05, 0], eM = [0, 3.85, 0];
    const vekk = mul(f.n, 1.3);
    for (let i = 0; i < nt; i++) bit(4, (i / nt) * .9 + fi * .08, f, rekt(-b, b, i * tw, (i + 1) * tw + .001), 0, .02, { navn: 'taktro', col: farge(FURU_LYS, .09), fly: add(vekk, [i % 2 ? .9 : -.9, .4, 0]), exp: eT });
    const np = Math.round(2 * b / .5), pw = 2 * b / np, TC = [.2, .215, .23], u0 = .022;
    for (let i = 0; i < np; i++) {
      const t = .75 * i / np + fi * .1, a = -b - .02 + i * (pw + .04 / np), c = a + pw + .04 / np, o = { mat: M.tak, col: farge(TC, .035), langs: 'v', fly: add(mul(f.n, 1.5), mul(f.v, -.9)), exp: eM };
      bit(5, t, f, rekt(a, c, -.05, len), u0, u0 + .012, { ...o, navn: 'takplater' });
      if (i) bit(5, t, f, rekt(a - .012, a + .012, -.05, len - .02), u0 + .012, u0 + .045, o);
    }
    for (const e of [-1, 1]) { // vindskier
      const eu = e * b;
      bit(5, .8, f, rekt(e > 0 ? eu : eu - .025, e > 0 ? eu + .025 : eu, -.03, len + (pult ? .03 : 0)), -.17, .03, { mat: M.list, langs: 'v', col: FURU, fly: add([e * 1.2, .5, 0], [0, 0, 0]), exp: eT });
      bit(5, .86, f, rekt(e > 0 ? eu - .06 : eu - .035, e > 0 ? eu + .035 : eu + .06, -.05, len + (pult ? .04 : 0)), u0 + .012, u0 + .05, { mat: M.tak, langs: 'v', col: TC, fly: [e, 1, 0], exp: eM });
    }
    // forkantbord og renne ved raftet
    const lav = ramme([0, top(pult ? -Z - ov : z0), s * (pult ? -1 : 1) * (Z + ov)], [s * (pult ? -1 : 1), 0, 0], [0, 1, 0]);
    bit(5, .78, lav, rekt(-b, b, -rd + .02, -.0), 0, .022, { mat: M.list, col: FURU, fly: add(mul(lav.n, 1.2), [0, .3, 0]), exp: eT });
    const rn = ramme([0, top(pult ? -Z - ov : z0) - .035, lav.o[2] + lav.n[2] * .085], lav.n, [0, 1, 0]), r = .058, bue = [];
    for (let i = 0; i <= 9; i++) bue.push([Math.cos(Math.PI + i / 9 * Math.PI) * r, Math.sin(Math.PI + i / 9 * Math.PI) * r]);
    for (let i = 9; i >= 0; i--) bue.push([Math.cos(Math.PI + i / 9 * Math.PI) * r * .86, Math.sin(Math.PI + i / 9 * Math.PI) * r * .86]);
    bit(5, .95, rn, bue, -b, b, { mat: M.tak, col: TC, langs: 'n', fly: add(mul(lav.n, 1), [0, .3, 0]), exp: eM });
    if (pult) { const hf = ramme([0, top(Z + ov), Z + ov], [1, 0, 0], [0, 1, 0]); bit(5, .8, hf, rekt(-b, b, -rd, .012), 0, .022, { mat: M.list, col: FURU, fly: [0, .3, 1.2], exp: eT }); }
  });
  if (!pult) bit(5, .96, tverr(-X - og - .02), [[-.17, top(.17) + .035], [0, top(0) + .035], [.17, top(.17) + .035], [.17, top(.17) + .06], [0, top(0) + .068], [-.17, top(.17) + .06]], 0, L + 2 * og + .04, { mat: M.tak, col: [.19, .205, .22], langs: 'n', fly: [0, 1.4, 0], exp: [0, 3.85, 0] });
  { // ovnsrør
    const x = -X + .85, z = -Z * .42, y = top(z) - .1, rr = pult ? .75 : .95;
    bit(5, 1, golv(x, y, z), runding(.085, 20), 0, rr, { mat: M.stal, col: [.3, .31, .33], fly: [0, 1.5, 0], exp: [0, 3.85, 0] });
    bit(5, 1, golv(x, y, z), runding(.13, 20), rr + .05, rr + .08, { mat: M.stal, col: [.3, .31, .33], fly: [0, 1.9, 0], exp: [0, 3.85, 0] });
    bit(5, 1, golv(x, y, z), runding(.05, 12), rr, rr + .05, { mat: M.stal, col: [.2, .2, .22], fly: [0, 1.9, 0], exp: [0, 3.85, 0] });
  }

  /* ---- 6 vindtett og lekter, 7 innvendig panel, vinduer og dør, 8 kledning ---- */
  const VT = .012, LK = .035;
  let m2 = 0;
  vegger.forEach((w, wi) => {
    const lang = w === front || w === bak, O = ap[w.navn], len = w.len, tb = wi / 4;
    const eV = add([0, 1.5, 0], mul(w.n, .55)), eK = add([0, 1.5, 0], mul(w.n, 1.5)), eG = add([0, 1.5, 0], mul(w.n, 2.15)), ut = s => add(mul(w.n, s), [0, .04, 0]);
    const ytter = 9, e = lang ? VT : 0;
    // vindsperre i plater på 1,2 m
    for (let u = -e; u < len + e - .01; u += 1.2) for (const r of hull([u + .002, Math.min(len + e, u + 1.2) - .002, -.17, ytter], O))
      bit(6, tb * .8 + .12 * u / len, w, kutt(w, rekt(...r), lang ? -.06 : -.05), 0, VT, { navn: 'vindtett', mat: M.plate, col: farge([.36, .33, .29], .05), langs: 'v', fly: ut(1.7), exp: eV });
    // lekter
    const vannrett = cfg.kledning !== 'liggende';
    if (vannrett) for (let v = -.12; v < 4.6; v += .6) for (const r of hull([-e, len + e, v, v + .048], O)) bit(6, .5 + tb * .4 + v * .02, w, kutt(w, rekt(...r), .02), VT, LK, { col: farge(FURU), fly: ut(1.4), exp: eV });
    else for (let u = 0; u <= len + .01; u += .6) for (const r of hull([Math.min(u, len - S), Math.min(u, len - S) + S, -.17, ytter], O)) bit(6, .5 + tb * .4 + .08 * u / len, w, kutt(w, rekt(...r), .02), VT, LK, { langs: 'v', col: farge(FURU), fly: ut(1.4), exp: eV });
    // innvendig panel
    const ia = lang ? SD : SD + .015, ib = len - ia;
    for (let v = 0; v < 4.4; v += .4) for (const r of hull([ia, ib, v, v + .398], O)) bit(7, .05 + v * .1, w, kutt(w, rekt(...r), lang ? .02 : .06), -SD - .014, -SD, { col: farge(FURU_LYS, .04), fly: [0, 0, 0], exp: eR });

    // kledning
    const k0 = LK, bunn = -.2, topp = lang ? 0 : -.04, h0 = lang ? LK + .02 : LK - .002;
    const ka = -h0, kb = len + h0, tk = u => .02 + tb * .72 + .2 * (u - ka) / (kb - ka);
    const kle = (t, r, n0, n1, langs, skra = 0) => { const p = kutt(w, rekt(...r), topp); if (p) { m2 += langs === 'n' ? 0 : Math.abs(areal(p)); bit(8, t, w, p, n0, n1, { navn: 'kledningsbord', mat: M.kled, col: farge([1, 1, 1], .09), langs, skra, fly: add(mul(w.n, 1.9), [0, -.12, 0]), spinn: mul(cross(w.n, [0, 1, 0]), -.13), exp: eK }); } };
    if (cfg.kledning === 'staende') {
      const n = Math.round((kb - ka) / .172), m = (kb - ka) / n;
      for (let i = 0; i < n; i++) for (const r of hull([ka + i * m + .012, ka + (i + 1) * m - .012, bunn, ytter], O)) kle(tk(ka + i * m), r, k0, k0 + .02, 'v');
      for (let i = 0; i <= n; i++) for (const r of hull([Math.max(ka, ka + i * m - .034), Math.min(kb, ka + i * m + .034), bunn - .004, ytter], O)) kle(tk(ka + i * m) + .06, r, k0 + .02, k0 + .042, 'v');
    } else if (cfg.kledning === 'liggende') {
      for (let v = bunn, i = 0; v < 4.6; v += .142, i++) for (const r of hull([ka, kb, v, v + .168], O)) kle(.02 + tb * .72 + .2 * v / 4, r, k0, k0 + .02, 'u', .17);
    } else {
      const n = Math.round((kb - ka) / .082), m = (kb - ka - .046) / n;
      for (let i = 0; i <= n; i++) for (const r of hull([ka + i * m, ka + i * m + .046, bunn, ytter], O)) kle(tk(ka + i * m), r, k0, k0 + .042, 'v');
    }
    if (cfg.kledning !== 'spile') for (const [u, sgn] of [[0, -1], [len, 1]]) { // hjørnebord
      const n0 = k0 + .043, p = sgn < 0 ? [u - h0 - (lang ? .045 : .02), u + .075] : [u - .075, u + h0 + (lang ? .045 : .02)];
      bit(8, tb * .72 + .3, w, kutt(w, rekt(p[0], p[1], bunn - .006, ytter), topp), n0, n0 + .022, { mat: M.kled, col: [1, 1, 1], langs: 'v', fly: ut(1.6), exp: eK });
    }

    // vinduer og dør
    O.forEach((o, oi) => {
      const t = .15 + tb * .75 + oi * .06, g = .01, k = .055, a = o.u0 + g, b = o.u1 - g, c = o.v0 + g, d = o.v1 - g, n0 = -.07, n1 = LK + .015;
      const kar = { mat: M.list, col: FURU, fly: ut(2.2), exp: eG };
      bit(7, t, w, rekt(a, a + k, c, d), n0, n1, { ...kar, langs: 'v', navn: o.type === 'dor' ? 'dor' : 'vinduer' });
      bit(7, t, w, rekt(b - k, b, c, d), n0, n1, { ...kar, langs: 'v' });
      bit(7, t, w, rekt(a + k, b - k, c, c + k), n0, n1, kar); bit(7, t, w, rekt(a + k, b - k, d - k, d), n0, n1, kar);
      const gl = (p, q, r, s) => bit(7, t, w, rekt(p, q, r, s), -.01, .012, { mat: M.glass, col: [.62, .7, .74], fly: ut(2.2), exp: eG, glass: 1 });
      if (o.type === 'vindu') {
        gl(a + k, b - k, c + k, d - k);
        const post = b - a > 1.05;
        if (post) bit(7, t, w, rekt((a + b) / 2 - .03, (a + b) / 2 + .03, c + k, d - k), -.05, n1 - .012, { ...kar, langs: 'v' });
        bit(8, .2 + tb * .75, w, rekt(o.u0 - .1, o.u1 + .1, o.v0 - .035, o.v0), LK, LK + .12, { mat: M.list, col: FURU, fly: ut(1.3), exp: eK }); // vannbord
      } else {
        const nb2 = 6, bw = (b - a - 2 * k) / nb2;
        for (let i = 0; i < nb2; i++) for (const r of hull([a + k + i * bw + .003, a + k + (i + 1) * bw - .003, c + .012, d - k], [{ u0: a + k + 2 * bw, u1: a + k + 4 * bw, v0: 1.25, v1: 1.8 }])) bit(7, t + .03, w, rekt(...r), -.03, .02, { langs: 'v', mat: M.tre, col: farge(FURU_MORK, .06), fly: ut(2.2), exp: eG });
        gl(a + k + 2 * bw, a + k + 4 * bw, 1.25, 1.8);
        bit(7, t + .05, w, rekt(b - k - .13, b - k - .105, .92, 1.16), .045, .07, { mat: M.stal, col: [.16, .16, .17], langs: 'v', fly: ut(2.4), exp: eG });
      }
      // utvendige lister
      const l = .095, lo = { mat: M.list, col: FURU, fly: ut(1.5), exp: eK }, m0 = k0 + .042, m1 = m0 + .021, tt = .24 + tb * .75;
      bit(8, tt, w, rekt(o.u0 - l, o.u0 + .012, o.v0 - (o.type === 'dor' ? .1 : 0), o.v1), m0 - .042, m1, { ...lo, langs: 'v' });
      bit(8, tt, w, rekt(o.u1 - .012, o.u1 + l, o.v0 - (o.type === 'dor' ? .1 : 0), o.v1), m0 - .042, m1, { ...lo, langs: 'v' });
      bit(8, tt, w, rekt(o.u0 - l - .02, o.u1 + l + .02, o.v1 - .012, o.v1 + l), m0 - .042, m1 + .008, lo);
    });
  });
  /* trapp */
  const dx = -X + dorU + .48;
  for (let i = 0; i < 3; i++) {
    const zf = Z + .1 + i * .3, y = F - .175 * (i + 1);
    for (let j = 0; j < 2; j++) bit(8, .9 + (2 - i) * .04, golv(dx, y - .045, -0), rekt(-.68, .68, -(zf + .148 * (j + 1)), -(zf + .148 * j + .008)), 0, .045, { col: farge(FURU, .05), fly: [0, .6, 1.4], exp: [0, 0, 1.1], g: 'foran' });
  }
  for (const sx of [-.6, .555]) bit(8, .88, ramme([dx + sx, 0, 0], [0, 0, -1], [0, 1, 0]), [[-Z - .06, F - .22], [-Z - .06, F - .42], [-Z - .92, 0], [-Z - 1, 0], [-Z - 1, F - .57], [-Z - .7, F - .57], [-Z - .7, F - .395], [-Z - .4, F - .395], [-Z - .4, F - .22]], 0, .045, { col: farge(FURU_MORK), fly: [0, .6, 1.4], exp: [0, 0, 1.1], g: 'foran' });

  /* møbler: bord, benk og lampe */
  const inne = (f, p, a, b, o) => bit(7, .02, f, p, a, b, { fly: [0, 1.2, 0], exp: eR, col: farge(FURU), ...o });
  const bx = X - 1.25, by = F;
  inne(golv(bx, by, 0), rekt(-.55, .55, -.36, .36), .7, .735, {});
  for (const [a, b] of [[-.5, -.31], [.45, -.31], [-.5, .26], [.45, .26]]) inne(golv(bx, by, 0), rekt(a, a + .05, b, b + .05), 0, .7, { langs: 'n' });
  inne(golv(bx, by, 0), rekt(-.5, .5, .5, .78), .4, .44, {}); for (const a of [-.42, .37]) inne(golv(bx, by, 0), rekt(a, a + .05, .5, .78), 0, .4, { langs: 'n' });
  const ly = F + 1.62; inne(golv(bx, ly, 0), runding(.15, 20), 0, .1, { mat: M.lys, col: [1, .86, .62] }); inne(golv(bx, ly, 0), runding(.006, 6), .1, 1.0 + (pult ? -.2 : 0), { mat: M.stal, col: [.1, .1, .1] });

  const mone = (pult ? F + Hf : F + hoyde(0)) + .25;
  /* punkter notatene peker på */
  const v1 = ap.hoyre[0] || ap.front[0];
  const anker = [[X - .35, .2, pz], [X * .2, .7, Z * .2], [-X + .62, F + 1.25, Z], [-X * .3, yb(Z * .55) + rd, Z * .55], [-X * .25, top(Z * .5), Z * .5],
    [-X * .1, top(Z * .4) + .05, Z * .4], [X, F + 1.9, -Z * .55], pkt(hoyre, D / 2, 1.2, .05), [-X + .4, F + .55, Z + .08]];
  return { biter, tell, m2: m2 / { staende: 1.256, liggende: 1.183, spile: .561 }[cfg.kledning], L, D, F, H: mone, anker, lampe: [bx, ly - .06, 0], lampe2: [-X + 1.2, F + 1.7, 0], ap, dorU };
}

/* ---- Tomta: lagdelt kartong med koter, trær av skiver og ei figur i målestokk ---- */
export function byggTomt() {
  const R = rng(42), biter = [], hx = 5.1, hz = 4.1;
  const G = (x, y, z) => ({ o: [x, y, z], u: [1, 0, 0], v: [0, 0, -1], n: [0, 1, 0] });
  const legg = (f, poly, n0, n1, o) => { if (areal(poly) < 0) poly = [...poly].reverse(); biter.push({ steg: 0, t: 0, f, poly, n0, n1, langs: 'u', mat: M.kort, col: [.9, .905, .9], fly: [0, 0, 0], exp: [0, 0, 0], spinn: [0, 0, 0], skra: 0, g: 'tomt', ...o }); };
  legg(G(0, 0, 0), [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]], -.26, -.1, { mat: M.tre, col: FURU_LYS, g: 'bunn' });
  legg(G(0, 0, 0), [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]], -.1, 0, { g: 'bunn' });
  const linje = (k, x) => -1.1 + k * 1.02 + Math.sin(x * .55 + k * .5) * .52 + Math.sin(x * 1.25 + k * 1.3) * .16 - x * .24 + (x < -2 ? (x + 2) * -.0 : 0);
  const hoydeVed = (x, v) => { let h = 0; for (let k = 0; k < 5; k++) if (v > linje(k, x)) h += .058; return h; };
  for (let k = 0; k < 5; k++) {
    const p = []; for (let i = 0; i <= 44; i++) { const x = -hx + 2 * hx * i / 44; p.push([x, Math.max(-hz, Math.min(hz - .02, linje(k, x)))]); }
    legg(G(0, k * .058, 0), [...p, [hx, hz], [-hx, hz]], 0, .058, { col: [.9 - k * .006, .905 - k * .006, .9 - k * .006] });
  }
  const tre = (x, z, h, r) => {
    const y0 = hoydeVed(x, -z), n = Math.round(h / .17), v = i => Array.from({ length: 18 }, (_, a) => [Math.cos(a / 18 * 6.2832) * i, Math.sin(a / 18 * 6.2832) * i]);
    legg(G(x, y0, z), v(.028).filter((_, i) => i % 2 === 0), 0, h, { langs: 'n', mat: M.tre, col: FURU_MORK, g: z < 0 ? 'bak' : 'foran' });
    for (let i = 0; i < n; i++) { const q = i / n, rad = r * Math.pow(1 - q, .85) * (.9 + R() * .2) + .035; legg(G(x + (R() - .5) * .02, y0 + .42 + q * (h - .5), z + (R() - .5) * .02), v(rad), 0, .032, { langs: 'n', mat: M.tre, col: mul(FURU_LYS, .9 + R() * .12), g: z < 0 ? 'bak' : 'foran' }); }
  };
  tre(-4.25, -2.6, 4.3, .72); tre(-3.35, -3.35, 3.3, .58); tre(-1.7, -3.35, 3.8, .62); tre(4.3, -3.25, 3.1, .56); tre(-4.4, .9, 2.3, .46); tre(3.1, -3.5, 2.2, .42);
  /* figur, klippet i blå kartong */
  const k0 = [[-.13, 0], [-.02, 0], [-.015, .05], [-.03, .45], [.015, .8], [.05, .45], [.07, .06], [.06, 0], [.2, 0], [.19, .05], [.16, .47], [.175, .84], [.165, .95], [.2, 1.0], [.255, .97], [.275, 1.06], [.255, 1.24], [.21, 1.38], [.13, 1.44], [.06, 1.475], [.058, 1.52], [.095, 1.57], [.11, 1.65], [.09, 1.73], [.03, 1.765], [-.035, 1.74], [-.06, 1.66], [-.045, 1.57], [-.015, 1.52], [-.02, 1.475], [-.09, 1.44], [-.17, 1.39], [-.215, 1.24], [-.245, 1.02], [-.23, .85], [-.185, .8], [-.17, .87], [-.165, 1.05], [-.15, .9], [-.15, .84], [-.15, .47], [-.14, .05]], K = [];
  k0.forEach((p1, i) => { const n = k0.length, p0 = k0[(i + n - 1) % n], p2 = k0[(i + 1) % n], p3 = k0[(i + 2) % n]; for (const t of [0, .5]) K.push([0, 1].map(j => .5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t ** 3))); });
  biter.push({ steg: 0, t: 0, f: { o: [-1.55, 0, 2.95], u: [.94, 0, -.342], v: [0, 1, 0], n: [.342, 0, .94] }, poly: K, n0: 0, n1: .035, langs: 'v', mat: M.kort, col: [.06, .24, .95], fly: [0, 0, 0], exp: [0, 0, 0], spinn: [0, 0, 0], skra: 0, g: 'foran' });
  return { biter };
}

/* flater av en bit, i verdenskoordinater */
export function flater(b) {
  const { f, poly, n0, n1, skra } = b, vmin = Math.min(...poly.map(p => p[1]));
  const P = (p, n) => { const k = n + (skra ? -(p[1] - vmin) * skra + .168 * skra : 0); return add(add(f.o, mul(f.u, p[0])), add(mul(f.v, p[1]), mul(f.n, k))); };
  const topp = poly.map(p => P(p, n1)), bunn = poly.map(p => P(p, n0));
  const ut = [{ p: topp, uv: poly, topp: 1 }, { p: [...bunn].reverse(), uv: [...poly].reverse(), topp: 1 }];
  poly.forEach((a, i) => { const j = (i + 1) % poly.length, l = Math.hypot(poly[j][0] - a[0], poly[j][1] - a[1]); ut.push({ p: [bunn[i], bunn[j], topp[j], topp[i]], uv: [[0, 0], [l, 0], [l, n1 - n0], [0, n1 - n0]] }); });
  for (const s of ut) { let n = [0, 0, 0]; for (let i = 1; i < s.p.length - 1; i++) n = add(n, cross(sub(s.p[i], s.p[0]), sub(s.p[i + 1], s.p[0]))); s.n = norm(n); }
  return ut;
}

/* ---- SVG-reserven: samme hus, tegnet flate for flate ---- */
const HEX = { malmfuru: [.78, .53, .3], tjaere: [.13, .125, .12], rod: [.55, .13, .09], hvit: [.93, .93, .91] };
const LIST = { malmfuru: [.86, .66, .42], tjaere: [.86, .66, .42], rod: [.94, .94, .92], hvit: [.94, .94, .92] };
export function tegnSvg(cfg, { bredde = 1000, hoyde = 860, dreining = .62, helling = .36 } = {}) {
  const hus = byggHus(cfg), tomt = byggTomt(), ca = Math.cos(dreining), sa = Math.sin(dreining), ch = Math.cos(helling), sh = Math.sin(helling);
  const vis = p => { const x = p[0] * ca - p[2] * sa, z = p[0] * sa + p[2] * ca; return [x, p[1] * ch - z * sh, p[1] * sh + z * ch]; };
  const sol = norm([-.35, .8, .55]), kam = [sa * ch, sh, ca * ch];
  const orden = { bunn: 0, tomt: 1, bak: 2 };
  const alle = [...tomt.biter, ...hus.biter.filter(b => !(b.steg === 2 || b.steg === 3 || b.steg === 4) && !(b.steg === 7 && Math.abs(b.fly[1] - 1.2) < .01))];
  const l = alle.map((b, i) => {
    const w = b.f.navn; let k;
    if (b.g) k = b.g === 'foran' ? 90 : orden[b.g];
    else if (b.steg === 0) k = 4; else if (b.steg === 1) k = 5;
    else if (b.steg === 5) k = 60 + dot(b.f.n, kam);
    else if (w === 'bak' || w === 'venstre') return null;
    else k = (w === 'front' ? 20 : 30) + b.steg + (b.steg === 7 ? .5 : 0) + b.n1 * 8;
    return { b, k, d: Math.round(vis([b.f.o[0], 0, b.f.o[2]])[2] * 5), i };
  }).filter(Boolean).sort((a, b) => a.k - b.k || (a.k === 2 || a.k === 90 ? a.d - b.d || a.i - b.i : a.i - b.i));
  const s = bredde / 12.6, X0 = bredde / 2 - 10, Y0 = hoyde * .655;
  let ut = '';
  for (const { b } of l) {
    if (b.steg === 6 && !b.g && cfg.kledning !== 'spile') continue;
    let c = b.mat[1] === 1 ? HEX[cfg.farge].map((v, i) => v * b.col[i]) : b.mat[1] === 2 ? LIST[cfg.farge] : b.col;
    if (b.glass) c = [.42, .5, .55];
    for (const fl of flater(b)) {
      if (dot(fl.n, kam) <= .001) continue;
      const i = .55 + .52 * Math.max(0, dot(fl.n, sol)), hex = '#' + c.map(v => Math.round(Math.min(1, v * i) * 255 / 3) * 3).map(v => Math.min(255, v).toString(16).padStart(2, '0')).join('');
      ut += `<path fill="${hex}" stroke="${hex}" d="M${fl.p.map(p => { const q = vis(p); return (X0 + q[0] * s).toFixed(1) + ' ' + (Y0 - q[1] * s).toFixed(1); }).join('L')}Z"/>`;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${bredde} ${hoyde}" stroke-width=".5" stroke-linejoin="round"><ellipse cx="${bredde / 2 + 30}" cy="${hoyde * .8}" rx="${bredde * .47}" ry="${hoyde * .15}" fill="#c9cfd3" opacity=".6"/>${ut}</svg>`;
}
