// Plagget: ekte stoffsimulering (XPBD) på et grovt nett, glattet opp til et fint nett for tegning.
export const DT = 1 / 180;
const { sin, cos, sqrt, abs, max, min, floor, PI, hypot, atan2 } = Math;
const klem = (v, a, b) => v < a ? a : v > b ? b : v;
const myk = t => { t = klem(t, 0, 1); return t * t * (3 - 2 * t); };
const ANG0 = 38 * PI / 180, SH = [.185, 1.385, -.005], ANG1 = 12 * PI / 180, ARML = .615, ARMR = .049;

function arm(a, sd, fw = 0) { const d = [sd * sin(a), -cos(a), .06 + fw], l = hypot(...d); return d.map(v => v / l); }
// ramme rundt armen: [d, f, d×f]
function ramme(d) {
  const f = [-d[0] * d[2], -d[1] * d[2], 1 - d[2] * d[2]], l = hypot(...f); f[0] /= l; f[1] /= l; f[2] /= l;
  return [d, f, [d[1] * f[2] - d[2] * f[1], d[2] * f[0] - d[0] * f[2], d[0] * f[1] - d[1] * f[0]]];
}
const D0 = arm(ANG0, 1);

export async function hentPlagg(navn) {
  const r = await fetch(new URL(navn + '.bin', import.meta.url)); if (!r.ok) throw new Error(navn);
  const buf = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const h = new DataView(buf), n = h.getUint32(0, true), nq = h.getUint32(4, true), hem = h.getFloat32(8, true), sl = h.getFloat32(12, true);
  const b = new Uint8Array(buf, 16); let p = 0;
  const plan = (rad, kol) => { const ut = new Int32Array(rad * kol); for (let k = 0; k < kol; k++) { let s = 0; for (let i = 0; i < rad; i++) { const z = b[p + i] | b[p + rad + i] << 8; s = (s + ((z >>> 1) ^ -(z & 1))) << 16 >> 16; ut[i * kol + k] = s & 0xffff; } p += 2 * rad; } return ut; };
  const pos = a => { const f = new Float32Array(a.length); for (let i = 0; i < a.length; i++) f[i] = a[i] * .0005 - (i % 3 === 1 ? 0 : 1); return f; };
  const rest = pos(plan(n, 3)), ro = pos(plan(n, 3)), ex = plan(n, 2), quad = plan(nq, 4);
  return new Plagg(navn, { n, hem, sl, rest, ro, quad, ao: Float32Array.from({ length: n }, (_, i) => ex[i * 2] / 255), arm: Int8Array.from({ length: n }, (_, i) => ex[i * 2 + 1] - 1) });
}

// Den usynlige som har på seg jakka: avstandsfelt for overkropp og hode
function kropp(hode) {
  const L = [-.45, .2, -.35], H = .025, N = [37, 73, 29], g = new Float32Array(N[0] * N[1] * N[2]);
  const ys = [.2, .8, 1, 1.22, 1.32, 1.38, 1.42, 1.455, 1.49, 1.6], A = [.17, .18, .175, .205, .215, .195, .15, .085, .07, .07], B = [.12, .125, .115, .135, .13, .115, .10, .075, .07, .07];
  const lin = (y, v) => { if (y <= ys[0]) return v[0]; for (let i = 1; i < ys.length; i++) if (y < ys[i]) return v[i - 1] + (v[i] - v[i - 1]) * (y - ys[i - 1]) / (ys[i] - ys[i - 1]); return v[v.length - 1]; };
  let q = 0;
  for (let i = 0; i < N[0]; i++) for (let j = 0; j < N[1]; j++) for (let k = 0; k < N[2]; k++) {
    const x = abs(L[0] + i * H), y = L[1] + j * H, z = L[2] + k * H, a = lin(y, A), b = lin(y, B);
    let t = ((abs(x / a) ** 2.35 + abs(z / b) ** 2.35) ** (1 / 2.35) - 1) * min(a, b) * .95; t = max(t, y - 1.6, .25 - y);
    const r = [.108 * hode, .15 * hode, .135 * hode], e = (hypot(x / r[0], (y - 1.69) / r[1], (z + .015) / r[2]) - 1) * r[0];
    const h = klem(.5 + .5 * (e - t) / .03, 0, 1); g[q++] = e * (1 - h) + t * h - .03 * h * (1 - h);
  }
  return { g, L, H, N };
}
const HODE = { skur: .95, yr: .94, styrt: .99 };
const CINCH = { skur: [.88, .95], yr: [1, 0], styrt: [.82, 1] };

export class Plagg {
  constructor(navn, d) {
    Object.assign(this, d); this.navn = navn; const { n, rest, quad, sl, hem } = this;
    this.x = Float64Array.from(d.ro); this.xp = Float64Array.from(d.ro); this.tid = 0; this.rest0 = 0;
    this.s = new Float32Array(n); for (let i = 0; i < n; i++) this.s[i] = (abs(rest[i * 3]) - SH[0]) * D0[0] + (rest[i * 3 + 1] - SH[1]) * D0[1] + (rest[i * 3 + 2] - SH[2]) * D0[2];
    this.kr = kropp(HODE[navn]);
    this.bygg(); this.hettejevn(); this.glatt(); this.pynt(); this.ferdigNett();
  }
  len(a, b, p = this.rest) { return hypot(p[a * 3] - p[b * 3], p[a * 3 + 1] - p[b * 3 + 1], p[a * 3 + 2] - p[b * 3 + 2]); }

  bygg() { // fjærer, masser, fester
    const { n, rest, quad, s, sl, hem } = this, arm_ = this.arm, nq = quad.length / 4, E = new Map(), nb = Array.from({ length: n }, () => []), T = [], C = [], A = [];
    const key = (a, b) => a < b ? a * 65536 + b : b * 65536 + a, legg = (k, c, sk) => { C.push(floor(k / 65536), k % 65536); A.push(c); };
    const kf = [];
    for (let q = 0; q < nq; q++) {
      const v = [quad[q * 4], quad[q * 4 + 1], quad[q * 4 + 2], quad[q * 4 + 3]], tri = v[3] === v[0], L = tri ? 3 : 4;
      for (let i = 0; i < L; i++) { const a = v[i], b = v[(i + 1) % L], k = key(a, b); if (!E.has(k)) { E.set(k, 0); nb[a].push(b); nb[b].push(a); } E.set(k, E.get(k) + 1); }
      if (tri) T.push(v[0], v[1], v[2]); else { kf.push(key(v[0], v[2]), key(v[1], v[3])); if (this.len(v[0], v[2]) <= this.len(v[1], v[3])) T.push(v[0], v[1], v[2], v[0], v[2], v[3]); else T.push(v[1], v[2], v[3], v[1], v[3], v[0]); }
    }
    this.kanter = E; this.nb = nb;
    const rett = (N, i, lim, ut) => { for (let a = 0; a < N.length; a++) for (let b = a + 1; b < N.length; b++) { let d = 0; for (let k = 0; k < 3; k++) d += (rest[N[a] * 3 + k] - rest[i * 3 + k]) * (rest[N[b] * 3 + k] - rest[i * 3 + k]); if (d < -lim * this.len(N[a], i) * this.len(N[b], i)) ut.add(key(N[a], N[b])); } };
    const b1 = new Set(), b2 = new Set(); for (let i = 0; i < n; i++) rett(nb[i], i, .75, b1);
    const nx = Array.from({ length: n }, () => []); for (const k of b1) { const a = floor(k / 65536), b = k % 65536; nx[a].push(b); nx[b].push(a); }
    for (let i = 0; i < n; i++) rett(nx[i], i, .8, b2);
    for (const k of E.keys()) legg(k, 2e-7); for (const k of kf) legg(k, 4e-5); for (const k of b1) legg(k, 2.1e-3); for (const k of b2) legg(k, 4.2e-3);
    // forsterkede kanter
    const kn = this.kn = new Map(); for (const [k, c] of E) if (c === 1) { const a = floor(k / 65536), b = k % 65536; (kn.get(a) || kn.set(a, []).get(a)).push(b); (kn.get(b) || kn.set(b, []).get(b)).push(a); }
    const gaa = (i, fra, m) => { while (m--) { const N = kn.get(i).filter(j => j !== fra); if (!N.length) return i; fra = i; i = N[0]; } return i; };
    const K2 = new Set(), K4 = new Set(); for (const [i, N] of kn) for (const j of N) { let a = gaa(j, i, 1); if (a !== i) K2.add(key(i, a)); a = gaa(j, i, 3); if (a !== i) K4.add(key(i, a)); }
    for (const k of K2) legg(k, 2e-5); for (const k of K4) legg(k, 1e-4);
    const m = A.length, R = new Float64Array(m), [cin, ci] = CINCH[this.navn];
    for (let c = 0; c < m; c++) {
      const a = C[c * 2], b = C[c * 2 + 1]; let l = this.len(a, b); const my = (rest[a * 3 + 1] + rest[b * 3 + 1]) / 2, mx = (rest[a * 3] + rest[b * 3]) / 2;
      if (cin < 1 && abs(my - ci) < .022 && !arm_[a] && abs(mx) < .36) l *= 1 - (1 - cin) * (1 - abs(rest[a * 3 + 1] - rest[b * 3 + 1]) / l);
      if (arm_[a] && s[a] > sl - .034 && s[b] > sl - .034) l *= .74; R[c] = l;
    }
    // bland rekkefølgen, så feilen ikke vandrer
    const o = Uint32Array.from({ length: m }, (_, i) => i); let sd = 7; for (let i = m - 1; i > 0; i--) { sd = (sd * 1103515245 + 12345) & 0x7fffffff; const j = sd % (i + 1), t = o[i]; o[i] = o[j]; o[j] = t; }
    this.C = new Uint16Array(m * 2); this.R = new Float64Array(m); this.A = new Float64Array(m); o.forEach((j, i) => { this.C[i * 2] = C[j * 2]; this.C[i * 2 + 1] = C[j * 2 + 1]; this.R[i] = R[j]; this.A[i] = A[j]; });
    this.T = Uint16Array.from(T); const M = new Float64Array(n);
    for (let t = 0; t < T.length; t += 3) { const [a, b, c] = [T[t], T[t + 1], T[t + 2]], u = [0, 1, 2].map(k => rest[b * 3 + k] - rest[a * 3 + k]), v = [0, 1, 2].map(k => rest[c * 3 + k] - rest[a * 3 + k]), ar = hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) / 2; M[a] += ar / 3; M[b] += ar / 3; M[c] += ar / 3; }
    this.w = new Float64Array(n); this.pw = new Float64Array(n); this.pin = new Float64Array(n * 3); this.rf = new Float64Array(n * 2); this.ax = new Float64Array(n); this.F = new Float64Array(n * 3); this.V = new Float64Array(T.length);
    this.mans = []; this.ring = [];
    const rm = [ramme(arm(ANG0, 1)), ramme(arm(ANG0, -1))];
    for (let i = 0; i < n; i++) {
      const y = rest[i * 3 + 1], tung = y < hem + .03 || (arm_[i] && s[i] > sl - .03); this.w[i] = 1 / (M[i] * .3 * (tung ? 3.4 : 1));
      if (arm_[i]) {
        const q = arm_[i] > 0 ? 0 : 1, sg = arm_[i], v = [rest[i * 3] - sg * SH[0], y - SH[1], rest[i * 3 + 2] - SH[2]], l = rm[q].map(e => e[0] * v[0] + e[1] * v[1] + e[2] * v[2]), h = hypot(l[1], l[2]); this.ax[i] = l[0] * (1 - .06 / ARML); this.rf[i * 2] = l[1] / h; this.rf[i * 2 + 1] = l[2] / h;
        if (s[i] > sl - .032 && rest[i * 3] * sg > 0) { this.mans.push(i, q, l[0] - .06, l[1] * .74, l[2] * .74); this.pw[i] = .25; }
      } else {
        if (y > 1.36) this.pw[i] = .015 * klem((y - 1.36) / .1, 0, 1);
        if (y > 1.45 && kn.has(i)) { this.ring.push(i, klem((y - 1.5) / .3, 0, 1)); this.pw[i] = .06; }
      }
      for (let k = 0; k < 3; k++) this.pin[i * 3 + k] = rest[i * 3 + k];
    }
    this.par = new Uint16Array(24000); this.np = 0; this.hode = new Int32Array(8192); this.neste = new Int32Array(n);
  }

  hettejevn() { // stryker ut små knekker langs hettekanten før start
    const { n, rest, ro, nb } = this, d = new Float32Array(n * 3), u = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) d[i] = ro[i] - rest[i]; const L = []; for (let i = 0; i < n; i++) if (rest[i * 3 + 1] > 1.5) L.push(i);
    for (let it = 0; it < 14; it++) { u.set(d); for (const i of L) for (let k = 0; k < 3; k++) { let s = 0; for (const j of nb[i]) s += u[j * 3 + k]; d[i * 3 + k] = u[i * 3 + k] * .4 + s / nb[i].length * .6; } }
    for (const i of L) for (let k = 0; k < 3; k++) this.x[i * 3 + k] = this.xp[i * 3 + k] = ro[i * 3 + k] = rest[i * 3 + k] + d[i * 3 + k];
  }

  par_() { // finn punkter fra ulike steder på plagget som er i ferd med å møtes
    const { x, rest, n, hode, neste, par } = this, c = 1 / .032; let m = 0; hode.fill(-1);
    for (let i = 0; i < n; i++) {
      const a = floor(x[i * 3] * c), b = floor(x[i * 3 + 1] * c), d = floor(x[i * 3 + 2] * c);
      for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) for (let w = -1; w < 2; w++) {
        let j = hode[((a + u) * 73856093 ^ (b + v) * 19349663 ^ (d + w) * 83492791) & 8191];
        for (; j >= 0; j = neste[j]) {
          const p = x[i * 3] - x[j * 3], q = x[i * 3 + 1] - x[j * 3 + 1], r = x[i * 3 + 2] - x[j * 3 + 2]; if (p * p + q * q + r * r > .00102) continue;
          const P = rest[i * 3] - rest[j * 3], Q = rest[i * 3 + 1] - rest[j * 3 + 1], S = rest[i * 3 + 2] - rest[j * 3 + 2]; if (P * P + Q * Q + S * S > .003 && m < 11990) { par[m * 2] = i; par[m * 2 + 1] = j; m++; }
        }
      }
      const h = (a * 73856093 ^ b * 19349663 ^ d * 83492791) & 8191; neste[i] = hode[h]; hode[h] = i;
    }
    this.np = m;
  }

  // Ett fast steg. vind 0–1.
  steg(vind) {
    const dt = DT, { n, x, xp, w, C, R, A, T, F, pin, pw, rf, rest, par, V } = this, arm_ = this.arm; const tm = this.tid += dt, per = 2 * PI / 6;
    if ((this.nr = (this.nr | 0) + 1) % 6 === 1) this.par_();
    const W0 = vind * 6.4 * (1 + .22 * sin(tm * per) + .12 * sin(tm * per * 2 + 1)), st = klem(vind * 1.15, 0, 1), dra = .12 + .25 * (1 - st), tr = .15 * (1 + st * 2);
    F.fill(0);
    for (let t = 0; t < T.length; t += 3) {
      const a = T[t] * 3, b = T[t + 1] * 3, c = T[t + 2] * 3;
      const ux = x[b] - x[a], uy = x[b + 1] - x[a + 1], uz = x[b + 2] - x[a + 2], vx = x[c] - x[a], vy = x[c + 1] - x[a + 1], vz = x[c + 2] - x[a + 2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = sqrt(nx * nx + ny * ny + nz * nz) + 1e-12; nx /= l; ny /= l; nz /= l;
      const px = (x[a] + x[b] + x[c]) / 3, py = (x[a + 1] + x[b + 1] + x[c + 1]) / 3, pz = (x[a + 2] + x[b + 2] + x[c + 2]) / 3;
      if ((t / 3 + this.nr) % 6 === 0) { // vindkast regnes ut for en sjettedel av trekantene om gangen
        const q = stoy(px * 4 - tm * 3 * PI, py * 5 + tm * PI / 3, pz * 5), q2 = stoy(py * 7 + tm * PI, px * 8 - tm * 4.6667 * PI, pz * 6 + 2), q3 = stoy(pz * 6 - tm * 1.6667 * PI, py * 6, px * 7 - tm * 3.6667 * PI);
        V[t] = 1 + .55 * q; V[t + 1] = .02 + .27 * q2; V[t + 2] = -.1 + .45 * q3;
      }
      const wx = W0 * V[t], wy = W0 * V[t + 1], wz = W0 * V[t + 2];
      const vn = (wx - (px - (xp[a] + xp[b] + xp[c]) / 3) / dt) * nx + (wy - (py - (xp[a + 1] + xp[b + 1] + xp[c + 1]) / 3) / dt) * ny + (wz - (pz - (xp[a + 2] + xp[b + 2] + xp[c + 2]) / 3) / dt) * nz;
      const f = (.75 * vn * abs(vn) + tr + dra * vn) * l / 6; nx *= f; ny *= f; nz *= f;
      F[a] += nx; F[a + 1] += ny; F[a + 2] += nz; F[b] += nx; F[b + 1] += ny; F[b + 2] += nz; F[c] += nx; F[c + 1] += ny; F[c + 2] += nz;
    }
    const dm = 1 - .6 * dt, d2 = dt * dt;
    for (let i = 0, j = 0; i < n; i++, j += 3) {
      let a = (x[j] - xp[j]) * dm, b = (x[j + 1] - xp[j + 1]) * dm, c = (x[j + 2] - xp[j + 2]) * dm; const sp = sqrt(a * a + b * b + c * c); if (sp > .02) { const k = .02 / sp; a *= k; b *= k; c *= k; }
      xp[j] = x[j]; xp[j + 1] = x[j + 1]; xp[j + 2] = x[j + 2]; x[j] += a + d2 * F[j] * w[i]; x[j + 1] += b + d2 * (F[j + 1] * w[i] - 9.8); x[j + 2] += c + d2 * F[j + 2] * w[i];
    }
    for (let c = 0; c < R.length; c++) {
      const i = C[c * 2], k = C[c * 2 + 1], a = i * 3, b = k * 3, p = x[a] - x[b], q = x[a + 1] - x[b + 1], r = x[a + 2] - x[b + 2], l = sqrt(p * p + q * q + r * r) + 1e-12, wa = w[i], wb = w[k], s = (R[c] - l) / ((wa + wb + A[c] / d2) * l), u = s * wa, v = s * wb;
      x[a] += u * p; x[a + 1] += u * q; x[a + 2] += u * r; x[b] -= v * p; x[b + 1] -= v * q; x[b + 2] -= v * r;
    }
    // armene slenger med
    const AX = [], RM = [];
    for (let q = 0; q < 2; q++) { const sg = q ? -1 : 1, an = ANG1 + st * ((q ? -.07 : .32) + .07 * sin(tm * per * 2 + q * 1.7) + .035 * sin(tm * per * 5 + q)), fw = st * (.05 + .07 * sin(tm * per * 3 + q * 2)); AX.push([sg * .172, 1.372, 0]); RM.push(ramme(arm(an, sg, fw))); }
    const { mans, ring } = this;
    for (let m = 0; m < mans.length; m += 5) { const i = mans[m] * 3, q = mans[m + 1], r = RM[q]; for (let k = 0; k < 3; k++) pin[i + k] = AX[q][k] + r[0][k] * mans[m + 2] + r[1][k] * mans[m + 3] + r[2][k] * mans[m + 4]; }
    for (let m = 0; m < ring.length; m += 2) { const i = ring[m] * 3; pin[i] = rest[i] + .022 * st * ring[m + 1]; pin[i + 2] = rest[i + 2] - .004 * st * ring[m + 1]; }
    const { g, L, H, N } = this.kr, sy = N[2], sx = N[1] * N[2], TH = .006, rr = ARMR + TH;
    for (let i = 0, j = 0; i < n; i++, j += 3) {
      const k = pw[i]; if (k > 0) { x[j] += (pin[j] - x[j]) * k; x[j + 1] += (pin[j + 1] - x[j + 1]) * k; x[j + 2] += (pin[j + 2] - x[j + 2]) * k; }
      const fx = (x[j] - L[0]) / H, fy = (x[j + 1] - L[1]) / H, fz = (x[j + 2] - L[2]) / H, a = floor(fx), b = floor(fy), c = floor(fz);
      if (a >= 0 && b >= 0 && c >= 0 && a < N[0] - 1 && b < N[1] - 1 && c < N[2] - 1) {
        const o = a * sx + b * sy + c, u = fx - a, v = fy - b, t = fz - c;
        const g000 = g[o], g001 = g[o + 1], g010 = g[o + sy], g011 = g[o + sy + 1], g100 = g[o + sx], g101 = g[o + sx + 1], g110 = g[o + sx + sy], g111 = g[o + sx + sy + 1];
        const p00 = g000 + (g001 - g000) * t, p01 = g010 + (g011 - g010) * t, p10 = g100 + (g101 - g100) * t, p11 = g110 + (g111 - g110) * t, q0 = p00 + (p01 - p00) * v, q1 = p10 + (p11 - p10) * v, d = q0 + (q1 - q0) * u;
        if (d < TH) {
          const gx = q1 - q0, gy = (p01 - p00) * (1 - u) + (p11 - p10) * u, gz = ((g001 - g000) * (1 - v) + (g011 - g010) * v) * (1 - u) + ((g101 - g100) * (1 - v) + (g111 - g110) * v) * u, l = min(TH - d, .01) / (sqrt(gx * gx + gy * gy + gz * gz) + 1e-9);
          x[j] += gx * l; x[j + 1] += gy * l; x[j + 2] += gz * l; xp[j] += (x[j] - xp[j]) * .35; xp[j + 1] += (x[j + 1] - xp[j + 1]) * .35; xp[j + 2] += (x[j + 2] - xp[j + 2]) * .35;
        }
      }
      const ai = arm_[i];
      if (ai) {
        const q = ai > 0 ? 0 : 1, r = RM[q], D = r[0], P = AX[q], p0 = x[j] - P[0], p1 = x[j + 1] - P[1], p2 = x[j + 2] - P[2], t = klem(p0 * D[0] + p1 * D[1] + p2 * D[2], 0, ARML), c0 = p0 - t * D[0], c1 = p1 - t * D[1], c2 = p2 - t * D[2], l = sqrt(c0 * c0 + c1 * c1 + c2 * c2) + 1e-9;
        // holder ermet på lengden, så det ikke bretter seg gjennom seg selv
        if (this.ax[i] > .1) { const df = this.ax[i] - (p0 * D[0] + p1 * D[1] + p2 * D[2]), m = (df > .025 ? df - .025 : df < -.025 ? df + .025 : 0) * .12, h = l > .125 ? (.125 - l) / l * .12 : 0; x[j] += D[0] * m + c0 * h; x[j + 1] += D[1] * m + c1 * h; x[j + 2] += D[2] * m + c2 * h; }
        if (t > .05) { const e = rf[i * 2], f = rf[i * 2 + 1], e0 = e * r[1][0] + f * r[2][0], e1 = e * r[1][1] + f * r[2][1], e2 = e * r[1][2] + f * r[2][2], d = c0 * e0 + c1 * e1 + c2 * e2; if (d < .012) { const h = (.012 - d) * .5; x[j] += e0 * h; x[j + 1] += e1 * h; x[j + 2] += e2 * h; } }
        if (l < rr) { const h = (rr - l) / l; x[j] += c0 * h; x[j + 1] += c1 * h; x[j + 2] += c2 * h; xp[j] += (x[j] - xp[j]) * .35; xp[j + 1] += (x[j + 1] - xp[j + 1]) * .35; xp[j + 2] += (x[j + 2] - xp[j + 2]) * .35; }
      }
    }
    if (this.nr % 2) for (let m = 0; m < this.np; m++) { const a = par[m * 2] * 3, b = par[m * 2 + 1] * 3, p = x[a] - x[b], q = x[a + 1] - x[b + 1], r = x[a + 2] - x[b + 2], d = p * p + q * q + r * r; if (d < 4.84e-4 && d > 1e-12) { const l = sqrt(d), s = .3 * (.022 - l) / l; x[a] += s * p; x[a + 1] += s * q; x[a + 2] += s * r; x[b] -= s * p; x[b + 1] -= s * q; x[b + 2] -= s * r; } }
    if (this.snor) this.snorsteg(W0, dt);
  }

  glatt() { // Catmull–Clark én gang, som ferdige vekter
    const { n, quad, kanter, kn } = this, nq = quad.length / 4, S = [], eid = new Map(); const key = (a, b) => a < b ? a * 65536 + b : b * 65536 + a;
    let e = n; for (const k of kanter.keys()) eid.set(k, e++); const ne = kanter.size, nf = e, N = n + ne + nq; const M = Array.from({ length: N }, () => new Map()), pl = (i, j, w) => M[i].set(j, (M[i].get(j) || 0) + w);
    const vf = Array.from({ length: n }, () => []), ef = new Map(), Q = [];
    for (let q = 0; q < nq; q++) {
      const v = [0, 1, 2, 3].map(k => quad[q * 4 + k]), L = v[3] === v[0] ? 3 : 4; for (let i = 0; i < L; i++) { pl(nf + q, v[i], 1 / L); vf[v[i]].push(q); const k = key(v[i], v[(i + 1) % L]); (ef.get(k) || ef.set(k, []).get(k)).push(q); }
      for (let i = 0; i < L; i++) Q.push(v[i], eid.get(key(v[i], v[(i + 1) % L])), nf + q, eid.get(key(v[(i + L - 1) % L], v[i])));
    }
    for (const [k, i] of eid) { const a = floor(k / 65536), b = k % 65536, f = ef.get(k); if (f.length === 2) { pl(i, a, .25); pl(i, b, .25); for (const q of f) for (const [j, w] of M[nf + q]) pl(i, j, w * .25); } else { pl(i, a, .5); pl(i, b, .5); } }
    for (let i = 0; i < n; i++) {
      if (kn.has(i)) { pl(i, i, .75); for (const j of kn.get(i)) pl(i, j, .25 / kn.get(i).length); continue; }
      const m = vf[i].length, N_ = this.nb[i]; pl(i, i, (m - 3) / m); for (const q of vf[i]) for (const [j, w] of M[nf + q]) pl(i, j, w / m / m); for (const j of N_) { pl(i, i, 1 / m / m); pl(i, j, 1 / m / m); }
    }
    this.Cs = new Uint32Array(N + 1); const ci = [], cw = []; M.forEach((m, i) => { for (const [j, w] of m) { ci.push(j); cw.push(w); } this.Cs[i + 1] = ci.length; }); this.Ci = Uint16Array.from(ci); this.Cw = Float32Array.from(cw); this.nf = N;
    const T = []; for (let q = 0; q < Q.length; q += 4) T.push(Q[q], Q[q + 1], Q[q + 2], Q[q], Q[q + 2], Q[q + 3]); this.Tf = T;
    this.kf = []; for (const [k, c] of kanter) if (c === 1) { const m = eid.get(k), a = floor(k / 65536), b = k % 65536; this.kf.push([a, m], [m, b]); }
    this.fr = this.fin(this.rest, new Float32Array(N * 3)); this.fao = new Float32Array(N); this.farm = new Float32Array(N); this.fs = new Float32Array(N);
    for (let i = 0; i < N; i++) for (let k = this.Cs[i]; k < this.Cs[i + 1]; k++) { this.fao[i] += this.Cw[k] * this.ao[this.Ci[k]]; this.farm[i] += this.Cw[k] * this.arm[this.Ci[k]]; this.fs[i] += this.Cw[k] * this.s[this.Ci[k]]; }
  }
  fin(x, ut) { const { Cs, Ci, Cw } = this; for (let i = 0, N = Cs.length - 1; i < N; i++) { let a = 0, b = 0, c = 0; for (let k = Cs[i]; k < Cs[i + 1]; k++) { const j = Ci[k] * 3, w = Cw[k]; a += x[j] * w; b += x[j + 1] * w; c += x[j + 2] * w; } ut[i * 3] = a; ut[i * 3 + 1] = b; ut[i * 3 + 2] = c; } return ut; }

  pynt() { // lommer, glidelås og klaff: små høydekart som ligger på stoffet
    const g = this.fr, T = this.Tf, hs = .04, H = new Map(); this.L = []; this.lT = [];
    for (let t = 0; t < T.length; t += 3) {
      const a = T[t] * 3, b = T[t + 1] * 3, c = T[t + 2] * 3; if (this.farm[T[t]] || this.farm[T[t + 1]] || this.farm[T[t + 2]]) continue;
      const ar = (g[b] - g[a]) * (g[c + 1] - g[a + 1]) - (g[c] - g[a]) * (g[b + 1] - g[a + 1]); if (ar <= 1e-9) continue;
      for (let i = floor(min(g[a], g[b], g[c]) / hs); i <= floor(max(g[a], g[b], g[c]) / hs); i++) for (let j = floor(min(g[a + 1], g[b + 1], g[c + 1]) / hs); j <= floor(max(g[a + 1], g[b + 1], g[c + 1]) / hs); j++) { const k = i * 1000 + j; (H.get(k) || H.set(k, []).get(k)).push(t); }
    }
    const finn = (x, y) => { let best = null; for (const t of H.get(floor(x / hs) * 1000 + floor(y / hs)) || []) { const a = T[t] * 3, b = T[t + 1] * 3, c = T[t + 2] * 3, D = (g[b] - g[a]) * (g[c + 1] - g[a + 1]) - (g[c] - g[a]) * (g[b + 1] - g[a + 1]), u = ((x - g[a]) * (g[c + 1] - g[a + 1]) - (g[c] - g[a]) * (y - g[a + 1])) / D, v = ((g[b] - g[a]) * (y - g[a + 1]) - (x - g[a]) * (g[b + 1] - g[a + 1])) / D; if (u < -.01 || v < -.01 || u + v > 1.01) continue; const z = g[a + 2] + u * (g[b + 2] - g[a + 2]) + v * (g[c + 2] - g[a + 2]); if (!best || z > best.z) best = { t, u, v, z }; } return best; };
    // rute: fn(u,v) -> [x,y], bredde/høyde i meter, tykkelse h, avfaset kant
    const lapp = (fn, W, Hh, h, del, celle = .012, fas = .006) => {
      const ax = L => { const m = max(2, Math.round((L - 2 * fas) / celle)), a = [0, fas * .35, fas]; for (let i = 1; i < m; i++) a.push(fas + (L - 2 * fas) * i / m); a.push(L - fas, L - fas * .35, L); return a; }, U = ax(W), V = ax(Hh), id = [];
      for (const v of V) for (const u of U) { const [x, y] = fn(u / W, v / Hh), f = finn(x, y); if (!f) { id.push(-1); continue; } const e = min(u, W - u, v, Hh - v) / fas; id.push(this.L.length); this.L.push({ ...f, h: e <= 0 ? -.0015 : h * sqrt(klem(1 - (1 - min(1, e)) ** 2, 0, 1)), del, pu: u, pv: v, W, H: Hh, x, y }); }
      for (let j = 0; j < V.length - 1; j++) for (let i = 0; i < U.length - 1; i++) { const a = id[j * U.length + i], b = a < 0 ? -1 : id[j * U.length + i + 1], c = id[(j + 1) * U.length + i + 1], d = id[(j + 1) * U.length + i]; if (min(a, b, c, d) >= 0) this.lT.push(a, b, c, a, c, d); }
    };
    const rekt = (cx, cy, w, h, sk = 0) => (u, v) => [cx + (u - .5) * w, cy + (v - .5) * h + sk * (u - .5) * w];
    const { hem } = this;
    if (this.navn === 'skur') {
      lapp(rekt(0, (hem + .012 + 1.545) / 2, .062, 1.545 - hem - .012), .062, 1.545 - hem - .012, .0055, 2, .014, .007);
      for (const s of [-1, 1]) { lapp(rekt(s * .152, .805, .165, .15), .165, .15, .007, 1, .015); lapp(rekt(s * .152, .874, .178, .062, s * .0), .178, .062, .014, 3, .012, .007); }
    } else if (this.navn === 'yr') {
      lapp(rekt(0, 1.40, .05, .29), .05, .29, .0055, 2, .012, .007);
      lapp((u, v) => [(u - .5) * (.36 - .10 * myk((v - .25) / .75)), .845 + v * .17], .34, .17, .010, 1, .015, .008);
    } else {
      lapp(rekt(0, (hem + .02 + 1.535) / 2, .098, 1.515 - hem), .098, 1.515 - hem, .008, 4, .014, .008);
      for (const s of [-1, 1]) { lapp(rekt(s * .175, .80, .175, .19), .175, .19, .008, 1, .015); lapp(rekt(s * .175, .888, .19, .068), .19, .068, .016, 3, .012, .007); }
    }
  }

  ferdigNett() {
    const { nf, kf, L, Tf, lT } = this, g = this.fr; const nab = new Map(); for (const [a, b] of kf) { nab.set(a, 1); nab.set(b, 1); }
    const kant = [...nab.keys()], kid = new Map(kant.map((v, i) => [v, i])); this.kv = kant;
    const RM = 4, nl = nf, nr = nl + L.length; let nt = nr + kant.length * RM; this.nl = nl; this.nr0 = nr;
    const T = [...Tf]; for (const i of lT) T.push(i + nl); const TF = T.length; 
    // retning på kantene fra trekantene
    const dir = new Set(); for (let t = 0; t < Tf.length; t += 3) for (let k = 0; k < 3; k++) dir.add(Tf[t + k] * 70000 + Tf[t + (k + 1) % 3]);
    // forrige og neste punkt langs kanten, i trekantenes omløpsretning, så (kant × normal) alltid peker ut av stoffet
    const nes = new Map(), forr = new Map(); for (let [a, b] of kf) { if (!dir.has(a * 70000 + b)) [a, b] = [b, a]; nes.set(a, b); forr.set(b, a); } const g2 = (m, a) => { const x = m.get(a) ?? a; return m.get(x) ?? x; }; this.kt = kant.map(a => [g2(forr, a), g2(nes, a)]); this.bnabo = kant.map(a => [kid.get(forr.get(a) ?? a), kid.get(nes.get(a) ?? a)]); this.bdir = new Float32Array(kant.length * 6); this.bdi2 = new Float32Array(kant.length * 6);
    for (let [a, b] of kf) { if (!dir.has(a * 70000 + b)) [a, b] = [b, a]; const i = kid.get(a), j = kid.get(b); for (let k = 0; k < RM - 1; k++) { const p = nr + i * RM + k, q = nr + j * RM + k; T.push(q, p, p + 1, q, p + 1, q + 1); } }
    // snorer i hetta
    if (this.navn !== 'yr') { const SN = 10, SI = 6; this.snor = { SN, SI, start: nt, lag: [] };
      for (const s of [-1, 1]) { let best = 0, bd = 9; for (let i = 0; i < nf; i++) if (g[i * 3 + 2] > .05) { const d = hypot(g[i * 3] - s * .062, g[i * 3 + 1] - 1.505); if (d < bd) { bd = d; best = i; } }
        const p = new Float64Array(SN * 3); for (let k = 0; k < SN; k++) { p[k * 3] = s * .066; p[k * 3 + 1] = 1.5 - k * .02; p[k * 3 + 2] = .16; } this.snor.lag.push({ fast: best, p, pp: p.slice(), len: s < 0 ? .0185 : .0225 });
        const o = nt; for (let k = 0; k < SN - 1; k++) for (let m = 0; m < SI; m++) { const a = o + k * SI + m, b = o + k * SI + (m + 1) % SI; T.push(a, b, b + SI, a, b + SI, a + SI); } nt += SN * SI; } }
    this.nv = nt; this.T3 = Uint16Array.from(T); this.TF = TF;
    this.pos = new Float32Array(nt * 3); this.nor = new Float32Array(nt * 3);
    // faste egenskaper: hvilerom xyz + s, del/ao/arm/kantavstand, lapp-uv
    const f = this.fast = new Float32Array(nt * 12);
    const sett = (i, r, s, del, ao, a, k, u = 0, v = 0, W = 0, H = 0) => f.set([r[0], r[1], r[2], s, del, ao, a, k, u, v, W, H], i * 12);
    for (let i = 0; i < nf; i++) { let d = 1; if (!kid.has(i)) for (const k of kant) { const q = (g[i * 3] - g[k * 3]) ** 2 + (g[i * 3 + 1] - g[k * 3 + 1]) ** 2 + (g[i * 3 + 2] - g[k * 3 + 2]) ** 2; if (q < d) d = q; } else d = 0; sett(i, g.subarray(i * 3, i * 3 + 3), this.fs[i], 0, this.fao[i], Math.sign(Math.round(this.farm[i] * 1.2)), sqrt(d)); }
    L.forEach((l, i) => sett(nl + i, [l.x, l.y, l.z], 0, l.del, this.fao[Tf[l.t]], 0, .5, l.pu, l.pv, l.W, l.H));
    kant.forEach((k, i) => { for (let j = 0; j < RM; j++) sett(nr + i * RM + j, g.subarray(k * 3, k * 3 + 3), this.fs[k], 5, this.fao[k] * [1, .85, .6, .35][j], Math.sign(this.farm[k]), j / 3); });
    if (this.snor) for (let i = this.snor.start; i < nt; i++) { const k = floor(((i - this.snor.start) % (this.snor.SN * this.snor.SI)) / this.snor.SI); sett(i, [0, 0, 0], 0, 6, 1, 0, 0, 0, k / (this.snor.SN - 1)); }
    this.oppdater();
  }

  snorsteg(W, dt) {
    const S = this.snor, P = this.pos, Nn = this.nor; for (const l of S.lag) {
      const { p, pp, fast, len } = l; for (let k = 1; k < S.SN; k++) { const j = k * 3, vx = (p[j] - pp[j]) * .994, vy = (p[j + 1] - pp[j + 1]) * .994, vz = (p[j + 2] - pp[j + 2]) * .994; pp[j] = p[j]; pp[j + 1] = p[j + 1]; pp[j + 2] = p[j + 2]; p[j] += vx + W * (.9 + .5 * sin(this.tid * 11 + k * .5 + len * 900)) * dt * dt * (k > S.SN - 3 ? .7 : 1.3); p[j + 1] += vy - 9.8 * dt * dt; p[j + 2] += vz + .4 * W * sin(this.tid * 9 + k) * dt * dt; }
      for (let k = 0; k < 3; k++) p[k] = P[fast * 3 + k] + Nn[fast * 3 + k] * .006;
      for (let it = 0; it < 3; it++) for (let k = 0; k < S.SN - 1; k++) { const a = k * 3, b = a + 3, dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2], d = sqrt(dx * dx + dy * dy + dz * dz) + 1e-9, s = (d - len) / d, wa = k ? .5 : 0, wb = k ? .5 : 1; p[a] += dx * s * wa; p[a + 1] += dy * s * wa; p[a + 2] += dz * s * wa; p[b] -= dx * s * wb; p[b + 1] -= dy * s * wb; p[b + 2] -= dz * s * wb; }
      if (l.nar) for (let k = 1; k < S.SN; k++) { const j = k * 3, q = l.nar[k] * 3; const d = (p[j] - P[q]) * Nn[q] + (p[j + 1] - P[q + 1]) * Nn[q + 1] + (p[j + 2] - P[q + 2]) * Nn[q + 2]; if (d < .013 && d > -.1) { const h = .013 - d; p[j] += Nn[q] * h; p[j + 1] += Nn[q + 1] * h; p[j + 2] += Nn[q + 2] * h; pp[j] += (p[j] - pp[j]) * .3; pp[j + 1] += (p[j + 1] - pp[j + 1]) * .3; } }
    }
  }

  oppdater() { // fint nett + normaler
    const { pos: P, nor: N, T3: T, TF, nf, nl, nr0, L, Tf, kv } = this; this.fin(this.x, P);
    const norm = (fra, til, t0, t1) => { for (let i = fra * 3; i < til * 3; i++) N[i] = 0; for (let t = t0; t < t1; t += 3) { const a = T[t] * 3, b = T[t + 1] * 3, c = T[t + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; N[a] += x; N[a + 1] += y; N[a + 2] += z; N[b] += x; N[b + 1] += y; N[b + 2] += z; N[c] += x; N[c + 1] += y; N[c + 2] += z; } for (let i = fra * 3; i < til * 3; i += 3) { const l = 1 / (sqrt(N[i] * N[i] + N[i + 1] * N[i + 1] + N[i + 2] * N[i + 2]) + 1e-20); N[i] *= l; N[i + 1] *= l; N[i + 2] *= l; } };
    norm(0, nf, 0, Tf.length);
    for (let i = 0, o = nl * 3; i < L.length; i++, o += 3) { const l = L[i], a = Tf[l.t] * 3, b = Tf[l.t + 1] * 3, c = Tf[l.t + 2] * 3, w = 1 - l.u - l.v; for (let k = 0; k < 3; k++) P[o + k] = P[a + k] * w + P[b + k] * l.u + P[c + k] * l.v + (N[a + k] * w + N[b + k] * l.u + N[c + k] * l.v) * l.h; }
    norm(nl, nr0, Tf.length, TF);
    let D = this.bdir, E = this.bdi2; const jevn = d => { for (let i = 0; i < d.length; i += 3) { const l = 1 / (hypot(d[i], d[i + 1], d[i + 2]) + 1e-9); d[i] *= l; d[i + 1] *= l; d[i + 2] *= l; } };
    for (let i = 0; i < kv.length; i++) {
      const a = kv[i] * 3, c = this.kt[i][0] * 3, d = this.kt[i][1] * 3, nx = N[a], ny = N[a + 1], nz = N[a + 2], ex = P[d] - P[c], ey = P[d + 1] - P[c + 1], ez = P[d + 2] - P[c + 2], o = i * 6;
      D[o] = ey * nz - ez * ny; D[o + 1] = ez * nx - ex * nz; D[o + 2] = ex * ny - ey * nx; D[o + 3] = nx; D[o + 4] = ny; D[o + 5] = nz;
    }
    // jevner retningene langs kanten så brettet ikke får hakk
    jevn(D); for (let r = 0; r < 4; r++) { for (let i = 0; i < kv.length; i++) { const p = this.bnabo[i][0] * 6, q = this.bnabo[i][1] * 6, o = i * 6; for (let k = 0; k < 6; k++) E[o + k] = D[o + k] * .5 + (D[p + k] + D[q + k]) * .25; } jevn(E); [D, E] = [E, D]; }
    for (let i = 0; i < kv.length; i++) {
      const a = kv[i] * 3, e = i * 6, tx = D[e], ty = D[e + 1], tz = D[e + 2], nx = D[e + 3], ny = D[e + 4], nz = D[e + 5]; let o = (nr0 + i * 4) * 3;
      // brettekant: rundt og opp på innsiden
      const pr = [[0, 0, .3, 1], [.0035, -.0035, 1, 0], [0, -.0075, .2, -1], [-.014, -.0105, 0, -1]];
      for (const [u, v, s, m] of pr) { P[o] = P[a] + tx * u + nx * v; P[o + 1] = P[a + 1] + ty * u + ny * v; P[o + 2] = P[a + 2] + tz * u + nz * v; const x = tx * s + nx * m, y = ty * s + ny * m, z = tz * s + nz * m, q = 1 / hypot(x, y, z); N[o] = x * q; N[o + 1] = y * q; N[o + 2] = z * q; o += 3; }
    }
    if (this.snor) { const S = this.snor; let o = S.start * 3; for (const l of S.lag) {
      l.nar = l.nar || new Int32Array(S.SN); const p = l.p;
      for (let k = 0; k < S.SN; k++) {
        let bd = 9; if (k) for (let i = 0; i < this.n; i++) { const j = i * 3; if (N[j + 2] < 0) continue; const dx = P[j] - p[k * 3], dy = P[j + 1] - p[k * 3 + 1], dz = P[j + 2] - p[k * 3 + 2], d = dx * dx + dy * dy + dz * dz; if (d < bd) { bd = d; l.nar[k] = i; } }
        const a = max(0, k - 1) * 3, b = min(S.SN - 1, k + 1) * 3; let dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2]; const q = 1 / hypot(dx, dy, dz); dx *= q; dy *= q; dz *= q; let ux = -dy, uy = dx, uz = 0; const m = 1 / (hypot(ux, uy) + 1e-6); ux *= m; uy *= m; const wx = dy * uz - dz * uy, wy = dz * ux - dx * uz, wz = dx * uy - dy * ux, r = k > S.SN - 3 ? .0062 : k === S.SN - 4 ? .0062 : .0036;
        for (let i = 0; i < S.SI; i++, o += 3) { const c = cos(i / S.SI * 2 * PI), s = sin(i / S.SI * 2 * PI); N[o] = ux * c + wx * s; N[o + 1] = uy * c + wy * s; N[o + 2] = uz * c + wz * s; P[o] = p[k * 3] + N[o] * r; P[o + 1] = p[k * 3 + 1] + N[o + 1] * r; P[o + 2] = p[k * 3 + 2] + N[o + 2] * r; }
      } } }
  }
}
function stoy(x, y, z) { return sin(x + 1.7 * sin(z * .7 + y)) * .5 + sin(y * 1.9 + 1.3 * sin(x * 1.3) + z * .6) * .3 + sin(z * 2.3 + x * 2.1 + y * 1.4) * .2; }

// Tilbehør: dreide og bøyde former i samme nettformat
export function form(fn, U, V, del = 7) {
  const n = (U + 1) * (V + 1), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), fast = new Float32Array(n * 12), T = [];
  for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) { const k = j * (U + 1) + i, p = fn(i / U, j / V), e = 1e-3, a = fn(i / U + e, j / V), b = fn(i / U - e, j / V), c = fn(i / U, min(1, j / V + e)), d = fn(i / U, max(0, j / V - e)), u = [0, 1, 2].map(q => a[q] - b[q]), v = [0, 1, 2].map(q => c[q] - d[q]); let N = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = hypot(...N); if (l < 1e-12) { N = [0, del ? -1 : 1, 0]; l = 1; } pos.set(p.slice(0, 3), k * 3); nor.set(N.map(q => -q / l), k * 3); fast.set([p[0], p[1], p[2], 0, del, p[3] ?? 1, 0, .5, i / U, j / V, 1, 1], k * 12); if (i < U && j < V) T.push(k, k + 1, k + U + 2, k, k + U + 2, k + U + 1); }
  return { pos, nor, fast, T3: Uint16Array.from(T), nv: n };
}
