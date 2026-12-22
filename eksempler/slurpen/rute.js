// Veien nudelen tar gjennom hele siden, i dokumentkoordinater. Bygges på nytt når siden endrer størrelse.
import { spline, resample } from './noodle.js';
import { skriftPunkter, SKRIFT } from './skrift.js';
const $ = s => document.querySelector(s), TAU = Math.PI * 2;
export const boks = el => { const r = el.getBoundingClientRect(), y = scrollY; return { x: r.left, y: r.top + y, w: r.width, h: r.height, b: r.bottom + y, r: r.right }; };

export function heroMal(W, vh) {
  const mob = W < 901, s = mob ? (W - 40) / 985 : Math.min((W - 190) / 985, vh * .00126), y0 = (mob ? 80 : 76) + 278 * s, k = .43;
  const R = mob ? Math.min(W * .6, 330) : Math.min(W * .295, vh * .5), cx = W / 2 + (mob ? W * .03 : W * .018);
  const T = { x: mob ? cx - R * .52 : cx - R * .44, y: y0 + Math.max(78 * s, 46) }, cy = mob ? T.y + R * k * .75 + 26 : Math.max(y0 + R * k + 34 * s, vh - R * k - 52);
  return { mob, s, y0, R, cx, cy, T, k, x0: (W - 968 * s) / 2 + 62 * s + (mob ? 8 : 14 * s) };
}

export function rute(W, vh) {
  const h = heroMal(W, vh), { mob, s, y0, T, x0 } = h, P = [], hero = boks($('#hjem')), oy = hero.y, w = mob ? 16 : 30, wS = (mob ? 37 : 34) * s;
  const p = (x, y, l = 0, ww = w) => P.push([x, y, ww, l]);
  // opp av krafta, over pinnene, ned i en slakk bue og inn i S-en
  p(T.x + 26 * s, oy + h.cy + 6, 0, wS); p(T.x + 12 * s, oy + (h.cy + T.y) / 2, 0, wS); p(T.x + 4 * s, oy + T.y - 6 * s, 0, wS); p(T.x - 14 * s, oy + T.y - 26 * s, 0, wS); const tipp = P.length;
  p(T.x - 40 * s, oy + T.y - 2 * s, 0, wS);
  const S = skriftPunkter(s, x0, oy + y0), a = [T.x - 46 * s, oy + T.y + 34 * s], b = [S[0][0] - 66 * s, S[0][1] + 66 * s], sag = mob ? 30 : 62 * s;
  for (const f of [0, .16, .34, .5, .66, .84, 1]) p(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f + sag * 4 * f * (1 - f), 1, wS);
  p(S[0][0] - 58 * s, S[0][1] + 34 * s, 0, wS); p(S[0][0] - 34 * s, S[0][1] + 12 * s, 0, wS); S.forEach(q => p(q[0], q[1], 0, wS));
  const e = S[S.length - 1], g = (W - Math.min(1240, W - 2 * (mob ? 24 : 64))) / 2, m = mob ? 9 : g >= 84 ? g - 30 : 30, r = !mob && g >= 84 ? Math.min(32, (m - w / 2 - 3) / 2) : 0;
  const xs = { L: m, R: W - m }, ut = { L: -50, R: W + 50 };
  const curl = (cx, cy, a0, a1) => { for (let i = 0; i <= 10; i++) { const q = a0 + (a1 - a0) * i / 10; p(cx + Math.cos(q) * r, cy + Math.sin(q) * r); } };
  const ned = (sd, y1, y2) => { const n = Math.max(1, Math.round((y2 - y1) / 170)); for (let i = 1; i < n; i++) p(xs[sd] + Math.sin(i * 2.1) * (mob ? 1.5 : 3), y1 + (y2 - y1) * i / n); };
  // tvers over: girlander som henger løst mellom festepunktene
  const tvers = (y, fra, deling) => {
    const til = fra === 'L' ? 'R' : 'L', d = fra === 'L' ? 1 : -1, A = xs[fra], B = xs[til], q = r || (mob ? 11 : 26);
    if (r) curl(A - d * r, y + r, fra === 'L' ? 0 : Math.PI, fra === 'L' ? TAU * .75 : -Math.PI / 2); else { p(A, y - q); p(A + d * q * .3, y - q * .3); p(A + d * q, y); }
    const x1 = A + d * (r ? 12 : q + 4), x2 = B - d * (r ? 12 : q + 4), L = x2 - x1; let f0 = 0;
    // hver deling: andel av bredden, heng i px, og om nudelen slår en krøll i festepunktet
    for (const [del, sg, kr] of deling || [[1, 0]]) {
      const X = f => x1 + L * (f0 + del * f), H = sg * (mob ? .55 : 1);
      if (!sg) for (const f of [0, .2, .4, .6, .8]) { if (f0 || f) p(X(f), y + (f ? Math.sin(f * 9) * 2.5 : 0)); }
      else for (const f of [0, .06, .26, .5, .74, .94]) if (f0 || f) p(X(f), y + H * 4 * f * (1 - f), f ? 1 : 0);
      f0 += del;
      if (kr) { const R0 = mob ? 13 : 27; for (let i = 0; i < 9; i++) { const v = Math.PI / 2 - d * i / 9 * TAU; p(x1 + L * f0 + Math.cos(v) * R0 + d * i * 2.2 - d * 9, y - R0 + Math.sin(v) * R0); } }
    }
    p(x2, y);
    if (r) curl(B + d * r, y - r, Math.PI / 2, d > 0 ? -Math.PI : TAU); else { p(B - d * q, y); p(B - d * q * .3, y + q * .3); p(B, y + q); }
    return til;
  };
  // ut av n-en og ned langs høyre side
  if (mob) { p(W + 34, e[1] - 26, 0, wS); p(W + 44, e[1] + 120); p(W + 40, hero.b - 210); p(xs.R + 8, hero.b - 110); }
  else {
    const f = Math.min(1.25, Math.max(.62, (W - e[0]) / 178)), q = (x, y, ww) => p(e[0] + x * f, e[1] + y, 0, ww);
    q(40, -40, wS); q(84, -42, wS); q(118, 6, wS); q(112, 110); q(28, 196); q(-50, 150); q(-28, 82); q(52, 96); q(116, 190); p(xs.R + 4, Math.min(e[1] + 330, hero.b - 130)); p(xs.R, hero.b - 80);
  }
  let sd = tvers(hero.b, 'R', [[.62, 34, 1], [.38, 22]]);
  const meny = boks($('#meny')), scene = boks($('.scene').parentElement);
  if (mob) ned(sd, hero.b, meny.y);
  else { // store slynger bak bolla mens den følger med nedover
    const t0 = hero.b + 330, L = meny.y - 190 - t0, n = Math.max(2, Math.round(L / 520)), X = W * .27, A = W * .15; p(xs.L, hero.b + 120); p(xs.L + 6, t0 - 60);
    for (let i = 0; i < n; i++) { const y = t0 + L * i / n, H = L / n, z = i % 2 ? -1 : 1; p(X - A * .5 * z, y + H * .1); p(X + A * .9 * z, y + H * .34); p(X + A * 1.02 * z, y + H * .62); p(X + A * .3 * z, y + H * .72); p(X + A * .1 * z, y + H * .5); p(X + A * .52 * z, y + H * .42); p(X + A * .56 * z, y + H * .78); p(X - A * .5 * z, y + H * .98); }
    p(xs.L, meny.y - 110);
  }
  sd = tvers(meny.y, sd, [[.3, 20], [.7, 38]]);
  let y = meny.y; for (const b of document.querySelectorAll('.bolk')) { const q = boks(b); ned(sd, y, q.y); sd = tvers(q.y, sd); y = q.y; }
  const kr = boks($('#krakker')); ned(sd, y, kr.y); sd = tvers(kr.y, sd, [[.42, 26, 1], [.24, 14, 1], [.34, 22]]);
  // nudelen er disken på hver rad
  y = kr.y; const rader = [...document.querySelectorAll('.rad')].map(boks);
  rader.forEach((q, i) => {
    const Y = q.y + q.h * .46, til = sd === 'L' ? 'R' : 'L', d = sd === 'L' ? 1 : -1; if (!i) { ned(sd, y, Y - 150); p(xs[sd], Y - 130); } p(ut[sd], Y - 40); p(ut[sd] - d * 8, Y - 8); p(ut[sd] + d * 44, Y);
    const n = Math.round(W / 130); for (let j = 1; j < n; j++) p(W * (d > 0 ? j / n : 1 - j / n), Y + Math.sin(j * 1.9) * 2); p(ut[til] - d * 44, Y); p(ut[til], Y + 24); sd = til; y = Y;
  });
  const be = boks($('#bestill')), fi = boks($('#finn')), sl = boks($('#slutt'));
  p(ut[sd], (y + be.y) / 2); p(ut[sd], be.y - 60); p(xs[sd] + (sd === 'L' ? -8 : 8), be.y - 40);
  sd = tvers(be.y, sd, [[.72, 40, 1], [.28, 18]]); ned(sd, be.y, fi.y); sd = tvers(fi.y, sd, [[.5, 32], [.5, 26]]); ned(sd, fi.y, fi.b - 70);
  // langs fortauet og ned i munnen
  const d = sd === 'L' ? 1 : -1, F = fi.b - 40, mu = boks($('#munn')), c = mu.x + mu.w / 2, my = mu.y + mu.h / 2, u = mu.w / 640, bort = sd === 'L' ? W - m : m;
  p(xs[sd], F - 34); p(xs[sd] + d * 30, F); for (let i = 1; i < 8; i++) p(xs[sd] + (bort - xs[sd]) * i / 8, F + (i % 2 ? 7 : -7)); p(bort, F + 24); p(bort + d * 4, F + 90);
  const Q = my - F, k = .22;
  if (mob) { // teksten står til venstre, så krøllen holder seg til høyre
    if (bort < c) p(m + 6, F + Q * .16);
    p(W * .9, F + Q * .24); p(W * .93, F + Q * .42); p(W * .76, F + Q * .52); p(W * .64, F + Q * .42); p(W * .72, F + Q * .32); p(W * .8, F + Q * .44); p(W * .68, F + Q * .62);
  } else { p(bort - d * W * .1, F + Q * .4); p(c + d * W * k * .6, F + Q * .36); p(c + d * W * .02, F + Q * .5); p(c - d * W * k * .4, F + Q * .44); p(c - d * W * k * .5, F + Q * .27); p(c - d * W * k * .1, F + Q * .24); p(c + d * 14, F + Q * .5); }
  p(c + 4, my - 90 * u); p(c, my - 10 * u); p(c, my + 86 * u);
  const ds = mob ? 4.5 : 7, fin = spline(P, 4), pts = resample(fin, ds);
  // hvor i kjeden de viktige punktene havnet
  const naer = (x, y, a = 0, b = pts.length) => { let j = a, D = 1e9; for (let i = a; i < b; i++) { const q = Math.hypot(pts[i][0] - x, pts[i][1] - y); if (q < D) { D = q; j = i; } } return j; };
  const e1 = naer(e[0], e[1], 0, Math.min(pts.length, 1400));
  return { pts, h, ds, tipp: naer(P[tipp - 1][0], P[tipp - 1][1], 0, 120), ordSlutt: e1 };
}
