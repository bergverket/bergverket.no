// Banekurven. Både 3D-banen, banekartet og lappen tegnes fra disse punktene (meter, sett ovenfra).
const P = [
  [16, 27], [2, 25], [-8, 14], [-14, 0], [-22, -14], [-32, -24], [-45, -21], [-47, -9], [-37, -2], [-36, 8], [-46, 15], [-42, 26], [-29, 25],
  [-18, 15], [-3, 2], [10, -13], [22, -25], [37, -26], [45, -17], [38, -8], [26, -7], [21, 2], [28, 9], [41, 9], [47, 18], [40, 27],
];
export const HALV = 3.5;      // halv banebredde
export const VEGG = 4.7;      // hvor barrieren står
export const BRUHØYDE = 3.3;

function cr(a, b, c, d, t) {
  const t2 = t * t, t3 = t2 * t;
  return .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (3 * b - a - 3 * c + d) * t3);
}
const rå = [];
for (let i = 0; i < P.length; i++) {
  const n = P.length, a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n], d = P[(i + 2) % n];
  for (let k = 0; k < 40; k++) rå.push([cr(a[0], b[0], c[0], d[0], k / 40), cr(a[1], b[1], c[1], d[1], k / 40)]);
}
let tot = 0; const L = [0];
for (let i = 1; i <= rå.length; i++) { const a = rå[i - 1], b = rå[i % rå.length]; tot += Math.hypot(b[0] - a[0], b[1] - a[1]); L.push(tot); }
export const N = 720;
let X = new Float64Array(N), Z = new Float64Array(N);
for (let i = 0, j = 0; i < N; i++) {
  const s = i / N * tot; while (L[j + 1] < s) j++;
  const f = (s - L[j]) / (L[j + 1] - L[j]), a = rå[j], b = rå[(j + 1) % rå.length];
  X[i] = a[0] + (b[0] - a[0]) * f; Z[i] = a[1] + (b[1] - a[1]) * f;
}
for (let r = 0; r < 26; r++) { // glatt ut, så svingene flyter
  const x = X.slice(), z = Z.slice();
  for (let i = 0; i < N; i++) { const p = (i + N - 1) % N, q = (i + 1) % N; X[i] = (x[p] + 2 * x[i] + x[q]) / 4; Z[i] = (z[p] + 2 * z[i] + z[q]) / 4; }
}
let lengde = 0; const S = new Float64Array(N + 1);
for (let i = 0; i < N; i++) { const q = (i + 1) % N; lengde += Math.hypot(X[q] - X[i], Z[q] - Z[i]); S[i + 1] = lengde; }
export { X, Z, S };
export const LENGDE = lengde;
export const TX = new Float64Array(N), TZ = new Float64Array(N), K = new Float64Array(N), Y = new Float64Array(N);
for (let i = 0; i < N; i++) {
  const p = (i + N - 1) % N, q = (i + 1) % N, dx = X[q] - X[p], dz = Z[q] - Z[p], l = Math.hypot(dx, dz);
  TX[i] = dx / l; TZ[i] = dz / l;
}
for (let i = 0; i < N; i++) { const p = (i + N - 3) % N, q = (i + 3) % N; K[i] = (TX[p] * TZ[q] - TZ[p] * TX[q]) / (6 * LENGDE / N); }
// Finn krysset, og legg den siste passeringen opp på en bru
let kryss = [0, 0], best = 1e9;
for (let i = 0; i < N; i++) for (let j = i + 60; j < Math.min(N, i + N - 60); j++) { const d = Math.hypot(X[i] - X[j], Z[i] - Z[j]); if (d < best) { best = d; kryss = [i, j]; } }
export const UNDER = kryss[0], OVER = kryss[1];
const mt = i => (i / N) * LENGDE;
export const RAMPE = [21, 6]; // meter fra bruas midte: bunn av rampe, topp av rampe
for (let i = 0; i < N; i++) {
  const d = Math.abs(mt(i) - mt(OVER));
  let u = Math.min(1, Math.max(0, (RAMPE[0] - d) / (RAMPE[0] - RAMPE[1])));
  Y[i] = BRUHØYDE * u * u * (3 - 2 * u);
}
export const START = 14;
export const hoyde = f => { f = ((f % N) + N) % N; const i = Math.floor(f), q = (i + 1) % N, t = f - i; return Y[i] + (Y[q] - Y[i]) * t; };
export const pkt = (f, side = 0) => { f = ((f % N) + N) % N; const i = Math.floor(f), q = (i + 1) % N, t = f - i; const tx = TX[i] + (TX[q] - TX[i]) * t, tz = TZ[i] + (TZ[q] - TZ[i]) * t; return [X[i] + (X[q] - X[i]) * t - tz * side, Y[i] + (Y[q] - Y[i]) * t, Z[i] + (Z[q] - Z[i]) * t + tx * side, tx, tz]; };
export const bane2d = (skritt = 6) => { let d = ''; for (let i = 0; i < N; i += skritt) d += (i ? 'L' : 'M') + X[i].toFixed(1) + ' ' + Z[i].toFixed(1); return d + 'Z'; };
