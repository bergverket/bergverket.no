// Arkadefysikk for kartene. Ren matematikk uten 3D, så den kan kjøres hvor som helst.
import { N, X, Z, TX, TZ, Y, HALV, VEGG, LENGDE, START, hoyde, pkt } from './bane.js';

const klem = (v, a, b) => v < a ? a : v > b ? b : v;
export const DT = 1 / 120;
const M = LENGDE / N;

export function nyKart(f = START - 9, side = 0) {
  const p = pkt(f, side);
  return { x: p[0], y: p[1], z: p[2], h: Math.atan2(p[4], p[3]), vx: 0, vz: 0, vy: 0, i: f, prog: f, side, styr: 0, sladd: false, slip: 0, fart: 0, luft: false, ute: false, smell: 0, dunk: 0, hjul: 0, st: 0 };
}

export function finn(k) { // nærmeste punkt på banen, bare i nærheten av der kartet var
  const i0 = Math.round(k.i); let b = 1e9, bi = i0;
  for (let d = -9; d <= 9; d++) { const j = ((i0 + d) % N + N) % N, e = (k.x - X[j]) ** 2 + (k.z - Z[j]) ** 2; if (e < b) { b = e; bi = i0 + d; } }
  const j = ((bi % N) + N) % N, dx = k.x - X[j], dz = k.z - Z[j];
  const ny = bi + klem((dx * TX[j] + dz * TZ[j]) / M, -.8, .8);
  k.prog += ny - k.i; k.i = ((ny % N) + N) % N;
  k.side = -dx * TZ[j] + dz * TX[j];
  return j;
}

export function steg(k, inn, dt = DT) {
  k.styr += klem(inn.styr - k.styr, -dt * 7, dt * 7);
  let cx = Math.cos(k.h), cz = Math.sin(k.h);
  let vf = k.vx * cx + k.vz * cz, vl = -k.vx * cz + k.vz * cx;
  const j = ((Math.round(k.i) % N) + N) % N, tang = Math.atan2(TZ[j], TX[j]);
  let av = tang - k.h; av = Math.atan2(Math.sin(av), Math.cos(av));
  const kontakt = !k.luft;
  if (kontakt) {
    if (inn.gass) vf += 10.5 * (1 - Math.max(0, vf) / 21.5) * dt * (k.sladd ? .92 : 1);
    if (inn.brems) vf -= (vf > .4 ? 17 : 5 * (1 + Math.max(-1, vf / 4))) * dt;
    vf -= vf * (inn.gass || inn.brems ? .06 : .55) * dt;
    if (k.ute) vf -= vf * .55 * dt;
    if (inn.sladd && vf > 6.5 && Math.abs(k.styr) > .15) k.sladd = true;
    else if (!inn.sladd && Math.abs(vl) < 1.6) k.sladd = false;
    if (vf < 4) k.sladd = false;
  }
  const f = klem(vf / 5, -1, 1), topp = 2.35 - .035 * Math.max(0, vf);
  let gir = k.styr * f * topp * (k.sladd ? 1.38 : 1) * (kontakt ? 1 : .25);
  if (Math.abs(inn.styr) < .05 && kontakt && vf > 3 && Math.abs(av) < 1) gir += av * (inn.hjelp || .7) - k.side * .035 * (inn.hjelp ? 1.6 : 1); // litt hjelp når du slipper
  // skrens: når bilen dreies, blir farten igjen i gammel retning
  k.h += gir * dt; k.st = gir;
  const c2 = Math.cos(gir * dt), s2 = Math.sin(gir * dt), f0 = vf, l0 = vl;
  vf = f0 * c2 + l0 * s2; vl = -f0 * s2 + l0 * c2;
  if (kontakt) {
    const g = k.sladd ? 2.7 : (Math.abs(vl) > 3 ? 5 : 9.5), for_ = Math.abs(vl);
    vl *= Math.exp(-g * dt);
    vf += (for_ - Math.abs(vl)) * (k.sladd ? .5 : .28) * Math.sign(vf || 1);
  }
  k.slip = vl; k.fart = vf;
  cx = Math.cos(k.h); cz = Math.sin(k.h);
  k.vx = vf * cx - vl * cz; k.vz = vf * cz + vl * cx;
  k.x += k.vx * dt; k.z += k.vz * dt; k.hjul += vf * dt / .17;
  const n = finn(k);
  k.ute = Math.abs(k.side) > HALV + .1;
  const maks = VEGG - .82; k.smell = 0;
  if (Math.abs(k.side) > maks) {
    const s = Math.sign(k.side), nx = -TZ[n] * s, nz = TX[n] * s, inn_ = Math.abs(k.side) - maks;
    k.x -= nx * inn_; k.z -= nz * inn_; k.side = maks * s;
    const vn = k.vx * nx + k.vz * nz;
    if (vn > 0) {
      k.smell = vn; k.vx -= nx * vn * 1.3; k.vz -= nz * vn * 1.3;
      const tap = 1 - Math.min(.35, vn * .03); k.vx *= tap; k.vz *= tap;
      let d = Math.atan2(TZ[n], TX[n]) - k.h; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(d) < 1.8) k.h += d * Math.min(.35, .04 + vn * .03);
    }
  }
  const bakke = hoyde(k.i); k.dunk = 0;
  if (k.luft) {
    k.vy -= 13 * dt; k.y += k.vy * dt;
    if (k.y <= bakke) { k.dunk = -k.vy; k.y = bakke; k.luft = false; k.vy = 0; }
  } else {
    const vyB = (bakke - k.y) / dt;
    if (k.vy > .5 && k.vy - 13 * dt > vyB + .35) { k.luft = true; k.vy -= 13 * dt; k.y += k.vy * dt; }
    else { k.y = bakke; k.vy = klem(vyB, -8, 8); }
  }
}

// Idealsporet: en strikk som strammes innenfor banekanten
export const SPOR = new Float64Array(N);
{
  const A = HALV - .95;
  for (let r = 0; r < 900; r++) for (let i = 0; i < N; i += 1) {
    const w = 9, p = (i + N - w) % N, q = (i + w) % N;
    const px = X[p] - TZ[p] * SPOR[p], pz = Z[p] + TX[p] * SPOR[p], qx = X[q] - TZ[q] * SPOR[q], qz = Z[q] + TX[q] * SPOR[q];
    const m = -((px + qx) / 2 - X[i]) * TZ[i] + ((pz + qz) / 2 - Z[i]) * TX[i];
    SPOR[i] += (klem(m, -A, A) - SPOR[i]) * .5;
  }
}
const FARTG = new Float64Array(N);
{
  const pk = i => { i = (i + N) % N; return [X[i] - TZ[i] * SPOR[i], Z[i] + TX[i] * SPOR[i]]; };
  for (let i = 0; i < N; i++) {
    const a = pk(i - 6), b = pk(i), c = pk(i + 6), u = Math.atan2(b[1] - a[1], b[0] - a[0]), v = Math.atan2(c[1] - b[1], c[0] - b[0]);
    const kr = Math.abs(Math.atan2(Math.sin(v - u), Math.cos(v - u))) / Math.hypot(c[0] - b[0], c[1] - b[1]);
    FARTG[i] = Math.min(21, 1.72 / Math.max(kr, .06));
  }
  for (let r = 0; r < 2; r++) for (let i = N * 2; i--;) { const j = i % N, q = (j + 1) % N; FARTG[j] = Math.min(FARTG[j], Math.sqrt(FARTG[q] ** 2 + 2 * 12 * M)); }
}
export function robot(k, flink = 1) { // sjåføren som setter husrekorden og kjører når ingen andre gjør det
  const fr = Math.max(2, 2.6 + k.fart * .27), t = k.i + fr / M, j = ((Math.round(t) % N) + N) % N;
  const mx = X[j] - TZ[j] * SPOR[j], mz = Z[j] + TX[j] * SPOR[j];
  let d = Math.atan2(mz - k.z, mx - k.x) - k.h; d = Math.atan2(Math.sin(d), Math.cos(d));
  const j2 = ((Math.round(k.i + 4) % N) + N) % N, vmål = FARTG[j2] * flink;
  return { styr: klem(d * 3.1, -1, 1) || .06, gass: k.fart < vmål, brems: k.fart > vmål + 1.5, sladd: Math.abs(d) > .3 && k.fart > 8 };
}

export const HZ = 30; // opptaksfrekvens for spøkelse og reprise
export function huslap(flink = .93) { // spill inn en flygende runde
  const k = nyKart(START - 9); let r = 0; const o = []; let tid = 0, n = 0;
  for (let i = 0; i < 120 * 120; i++) {
    const før = Math.floor((k.prog - START) / N); steg(k, robot(k, flink)); const etter = Math.floor((k.prog - START) / N);
    if (etter > før && etter >= 0) { if (r++ === 1) return { tid, o }; }
    if (r === 1) { if (n++ % (120 / HZ) === 0) o.push([k.x, k.y, k.z, k.h, k.slip, k.styr, k.i]); tid += DT; }
  }
  return { tid, o };
}
