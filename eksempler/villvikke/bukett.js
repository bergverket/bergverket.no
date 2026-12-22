// Buketten: finner plass til hver stilk, og tegner papir og vaser rundt bindepunktet.
import { Plant, surface, clamp, mix, smooth, rng, norm } from './flora.js';
import { ARTER } from './arter.js';

const TAU = Math.PI * 2;
export const INNPAKNING = {
  rosa: { navn: 'Rosa papir med blomster', kort: 'Blomstret papir', pris: 0, papir: true, mat: 3, a: '#ff6fb1', b: '#ffe14d', baand: '#4b16b8' },
  bla: { navn: 'Blått silkepapir', kort: 'Blått papir', pris: 0, papir: true, mat: 0, a: '#3d55f5', b: '#3d55f5', baand: '#ffd63d' },
  stripe: { navn: 'Stripet papir', kort: 'Stripet papir', pris: 0, papir: true, mat: 4, a: '#ffffff', b: '#f0311c', baand: '#f0311c' },
  krukke: { navn: 'Rød keramikkvase', kort: 'Rød vase', pris: 290, mat: 1, a: '#ff4a2e', b: '#ffc9dd' },
  _fiolett: { navn: 'Fiolett vase', kort: 'Vase', pris: 0, mat: 1, a: '#5a22cf', b: '#ffd63d' },
  glass: { navn: 'Glassvase', kort: 'Glassvase', pris: 190, mat: 2, a: '#d9f2ff', b: '#9fd8ff', water: -5.5 },
};
const prof = pts => v => { const n = pts.length - 1, x = clamp(v) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i, p = k => pts[clamp(k, 0, n)]; const h = q => { const a = p(i - 1)[q], b = p(i)[q], c = p(i + 1)[q], d = p(i + 2)[q]; return b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a))); }; return [h(0), h(1)]; };
const lathe = (pts, nu = 56, nv = 40) => () => { const P = prof(pts); return surface((u, v) => { const [r, y] = P(v), a = -u * TAU; return [Math.cos(a) * r, y, Math.sin(a) * r]; }, nu, nv); };
const tri = x => Math.abs(((x % 1) + 1) % 1 - .5) * 2;

function papir(R) { // et ark som er rullet rundt stilkene, med brettekanter og et høyere bakstykke
  const lag = (start, span, topp, off, rot) => () => surface((u, v) => {
    const a = start + u * span, bak = .5 - .5 * Math.sin(a), vv = v;
    const hj = Math.pow(1 - tri(u * 2 + rot), 1.4);
    const y1 = topp + bak * 6.5 + hj * 4.2, y = mix(-9.5, y1, vv);
    let r = y < 0 ? mix(2.7, 4.1, Math.pow(-y / 9.5, 1.2)) : 2.7 + (R - 2.7) * Math.pow(clamp(y / 19), .82);
    r += off + (tri(u * 7 + rot) - .5) * .11 * (r - 1.4) * smooth(-2, 5, Math.abs(y) + 1) + u * .35;
    return [Math.cos(a) * r, y, Math.sin(a) * r * .92];
  }, 108, 26);
  return [lag(Math.PI * .82, Math.PI * 1.36, 14, .35, .1), lag(-.35, Math.PI * .92, 9.5, .05, .37), lag(Math.PI * .28, Math.PI * .86, 8, .75, .2)];
}
export function tingRundt(id, R) {
  const w = INNPAKNING[id];
  if (w.papir) { const q = Math.round(clamp(R, 8, 15)); const L = papir(q); return L.map((make, i) => ({ key: 'papir' + q + i, make, mat: w.mat, a: w.a, b: w.b })); }
  if (id !== 'glass') return [{ key: 'krukke', make: lathe([[0, -18.6], [3.7, -18.6], [4.6, -17.2], [6.1, -13], [6.3, -9.4], [4.9, -5], [3.4, -2.2], [3.1, -.4], [3.9, 1.6], [3.6, 1.7], [2.8, -.6]]), mat: 1, a: w.a, b: w.b }];
  return [{ key: 'glass', make: lathe([[0, -18.4], [3.9, -18.4], [4.3, -17.6], [4.35, -12], [4.3, -6], [4.5, -1], [5.1, 2.4]]), mat: 2, a: w.a, b: w.b, water: w.water }];
}

const LEN = { hode: 21, topp: 29, gront: 26 };
export function ordne(stems, kort = 2) { // myk frastøting på en halvkule: store blomster foran i midten, høye bak, grønt ytterst
  const n = stems.length, q = stems.map((s, i) => { const a = ARTER[s.sp], r = rng(Math.floor(s.seed * 1e5) + 3); const an = i * 2.39996 + s.seed, k = .16 * Math.sqrt(i + .3); const big = a.r > 4.2 && a.type === 'hode';
    const rad = a.type === 'gront' ? .1 : a.type === 'topp' ? .085 : a.r * .74 / (LEN.hode - kort);
    const mal = a.type === 'gront' ? [Math.sign(Math.cos(an)) * (.4 + r() * .24), -.2 + r() * .15] : a.type === 'topp' ? [(r() - .5) * .9, -.36] : big ? [(r() - .5) * .3, .3] : [(r() - .5) * .7, .16];
    return { x: Math.cos(an) * k + mal[0] * .3, z: Math.sin(an) * k + mal[1] * .5, rad, mal, w: big ? .05 : .022, a, r1: r(), r2: r() }; });
  for (let it = 0; it < 90; it++) {
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const A = q[i], B = q[j]; let dx = B.x - A.x, dz = (B.z - A.z) * 1.05; const d = Math.hypot(dx, dz) + 1e-4, m = A.rad + B.rad; if (d < m) { const f = (m - d) / d * .46; const wa = B.rad / m, wb = A.rad / m; A.x -= dx * f * wa; A.z -= dz * f * wa; B.x += dx * f * wb; B.z += dz * f * wb; } }
    for (const p of q) { p.x += (p.mal[0] - p.x) * p.w; p.z += (p.mal[1] - p.z) * p.w; const m = Math.hypot(p.x / 1.12, p.z > 0 ? p.z / 1.05 : p.z / .6); if (m > 1) { p.x /= m; p.z /= m; } }
  }
  const grow = Math.min(3, n * .11); let R = 7;
  const res = q.map((p, i) => { const th = Math.hypot(p.x, p.z) + 1e-5, st = Math.sin(th); const d = [st * p.x / th, Math.cos(th), st * p.z / th]; const t = p.a.type; const L = LEN[t] - kort + grow + (p.r1 - .5) * (t === 'hode' ? 2.4 : 4);
    const tip = [d[0] * L, d[1] * L, d[2] * L]; const face = t === 'hode' ? norm([d[0] * 1.1, d[1] * .62, d[2] + .55]) : norm([d[0] * 1.15 + (p.r2 - .5) * .15, d[1], d[2] + .08]);
    const bx = d[0] * Math.min(2, .5 * Math.sqrt(n)), bz = d[2] * Math.min(2, .5 * Math.sqrt(n)); if (t === 'hode') R = Math.max(R, Math.abs(tip[0]) + 1.5);
    return { tip, face, base: [bx, 0, bz], dir: norm([d[0] * .55, 1, d[2] * .55]), tail: [-d[0] * 6 + (p.r2 - .5), -14 - p.r1 * 2.6, -d[2] * 6 + (p.r1 - .5)] }; });
  return { res, R };
}
const inni = (t, max) => { const l = Math.hypot(t[0], t[2]); return l > max ? [t[0] / l * max, -17.4, t[2] / l * max] : [t[0], -17.4, t[2]]; };

export class Bukett {
  constructor(wrap = 'rosa') { this.wrap = wrap; this.plants = new Map(); this.stems = []; this.R = 8; }
  set(stems, instant) {
    this.stems = stems; const { res, R } = ordne(stems, INNPAKNING[this.wrap].papir ? 2.5 : 6); this.R = R; const keep = new Set(); let nye = 0;
    stems.forEach((s, i) => { const r = res[i]; keep.add(s.id); let p = this.plants.get(s.id); const tail = INNPAKNING[this.wrap].papir ? r.tail : inni(r.tail, 3.2);
      if (!p || p.ut) { p = new Plant(s.sp, ARTER[s.sp], { seed: s.seed, farge: s.farge, base: r.base, tip: r.tip, face: r.face, bind: r.dir, tail, strip: true, delay: nye++ * .09 }); this.plants.set(s.id, p); p.age = 0; if (!instant) { p.vx = (s.seed - .5) * 26; p.vz = 10; } }
      p.goal = r.tip; p.faceGoal = r.face; p.base = r.base; p.bind = r.dir; p.tailGoal = tail; p.id = s.id;
      if (instant) { p.tip = r.tip.slice(); p.face = r.face.slice(); p.g = 1; p.o = p.maxO; p.age = 9; p.pose(); } });
    for (const [id, p] of this.plants) if (!keep.has(id)) { if (instant) this.plants.delete(id); else p.ut = true; }
    if (R !== this._r || this.wrap !== this._w) { this.solids = tingRundt(this.wrap, R + 1); this._r = R; this._w = this.wrap; const w = INNPAKNING[this.wrap]; this.bow = null; if (w.papir) { const b = new Plant('baand', { ...ARTER.baand, farger: [{ pal: Array(8).fill(w.baand) }] }, { seed: .5, base: [0, -4, 3.6], tip: [0, -.6, 3.9], face: [0, .8, .6], spin: 0, g: 1, o: 1, sc: .92 }); b.maxO = 1; b.stiff = 3; b.sc = .85; b.pose(); this.bow = b; } }
  }
  step(t, dt, amp = .55, still, ekte = dt) {
    let busy = false;
    for (const [id, p] of this.plants) {
      if (p.ut) { p.g = Math.max(0, p.g - ekte * 2.6); p.o = Math.min(p.o, p.g); if (p.g <= 0) { this.plants.delete(id); continue; } }
      else { p.age += ekte; const a = clamp((p.age - p.delay) / 1.15); p.g = 1 - Math.pow(1 - a, 2.6); const b = clamp((p.age - p.delay - .42) / 1.35), k = b - 1; p.o = p.maxO * clamp(1 + 2.4 * k * k * k + 1.4 * k * k, 0, 1.12); if (a < 1 || b < 1) busy = true; }
      if (!still) p.wind(t, dt, amp); p.follow(dt); p.pose();
    }
    return busy;
  }
  list() { const l = [...this.plants.values()]; if (this.bow) l.push(this.bow); return l; }
}
export const bukettKamera = (yaw = 0, o = {}) => { const d = o.d || 118, h = o.h ?? 34, y = o.y ?? 9; return { eye: [Math.sin(yaw) * d, h, Math.cos(yaw) * d], at: [o.x || 0, y, 0], fov: o.fov || 30 }; };
