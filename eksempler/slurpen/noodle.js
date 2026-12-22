// Nudelen: én lang verlet-kjede i dokumentkoordinater.
export const NUDEL = { edge: '#C96A00', shade: '#F39A00', base: '#FFC21C', light: '#FFF1A6' };

// Jevn kurve gjennom punkter (sentripetal Catmull-Rom).
export function spline(p, step = 6) {
  const out = [];
  const d = (a, b) => Math.max(1e-3, Math.sqrt(Math.hypot(a[0] - b[0], a[1] - b[1])));
  for (let i = 0; i < p.length - 1; i++) {
    const b = p[i], c = p[i + 1];
    const a = p[i - 1] || [2 * b[0] - c[0], 2 * b[1] - c[1]];
    const e = p[i + 2] || [2 * c[0] - b[0], 2 * c[1] - b[1]];
    const t1 = d(a, b), t2 = t1 + d(b, c), t3 = t2 + d(c, e);
    const n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let k = 0; k < n; k++) {
      const t = t1 + (t2 - t1) * k / n;
      const L = (u, v, s0, s1) => [0, 1].map(j => (u[j] * (s1 - t) + v[j] * (t - s0)) / (s1 - s0));
      const A1 = L(a, b, 0, t1), A2 = L(b, c, t1, t2), A3 = L(c, e, t2, t3);
      const B1 = L(A1, A2, 0, t2), B2 = L(A2, A3, t1, t3);
      const q = L(B1, B2, t1, t2);
      if (b.length > 2) q.push(b[2] + (c[2] - b[2]) * k / n, b[3] && c[3] ? 1 : 0);
      out.push(q);
    }
  }
  out.push(p[p.length - 1].slice());
  return out;
}

// Jevn avstand mellom punktene. Ekstra verdier per punkt (bredde, løshet) følger med.
export function resample(p, ds) {
  const out = [p[0]];
  let need = ds, cur = p[0], i = 1;
  while (i < p.length) {
    const q = p[i], l = Math.hypot(q[0] - cur[0], q[1] - cur[1]);
    if (l >= need) {
      const f = need / l;
      cur = cur.map((v, j) => j === 3 ? q[3] : v + (q[j] - v) * f);
      out.push(cur); need = ds;
    } else { need -= l; cur = q; i++; }
  }
  return out;
}

const run = (c, X, Y, a, b) => {
  c.beginPath(); c.moveTo(X[a], Y[a]);
  for (let i = a + 1; i < b; i++) c.quadraticCurveTo(X[i], Y[i], (X[i] + X[i + 1]) / 2, (Y[i] + Y[i + 1]) / 2);
  c.lineTo(X[b], Y[b]);
};

// Tegner punkt a..b i korte biter, slik at nyere biter alltid ligger oppå eldre der nudelen krysser seg selv.
export function drawNoodle(c, X, Y, W, a, b, o = {}) {
  const k = { ...NUDEL, ...o }, chunk = o.chunk || 5, vis = o.vis || (() => true);
  if (b - a < 1) return;
  c.lineJoin = 'round';
  if (k.shadow) {
    // hele den synlige biten i ett strøk, så skyggen aldri dobles i skjøtene
    c.strokeStyle = k.shadow; c.lineCap = 'round';
    let i = a;
    while (i < b) {
      while (i < b && !vis(i)) i += chunk;
      if (i >= b) break;
      let e = i; const w = W[i];
      while (e < b && vis(e) && Math.abs(W[Math.min(b, e)] - w) < w * .2) e += chunk;
      e = Math.min(b, e);
      if (e - i > 1) { c.save(); c.translate(w * .16, w * .36); c.lineWidth = w; run(c, X, Y, i, e); c.stroke(); c.restore(); }
      i = Math.max(e, i + 1);
    }
  }
  let hl = a; const ds = Math.hypot(X[a + 1] - X[a], Y[a + 1] - Y[a]) || 6, lagN = Math.ceil(4 + W[a] * .34 / ds);
  for (let i = a, e; i < b; i = e) {
    e = Math.min(b, (Math.floor(i / chunk) + 1) * chunk); const w = W[i], back = q => Math.max(a, i - q);
    if (!vis(i) && !vis(e)) { hl = e; continue; }
    c.lineCap = i === a || e === b ? 'round' : 'butt';
    c.strokeStyle = k.edge; c.lineWidth = w; run(c, X, Y, back(1), e); c.stroke();
    c.strokeStyle = k.shade; c.lineWidth = w * .85; run(c, X, Y, back(2), e); c.stroke();
    c.lineCap = 'round';
    c.save(); c.translate(-w * .035, -w * .07);
    c.strokeStyle = k.base; c.lineWidth = w * .62; run(c, X, Y, back(3), e); c.stroke(); c.restore();
    // blanke høylys ligger noen punkter bak, så neste bit ikke dekker dem
    if (i === a) hl = a;
    const lag = e === b ? 1 : lagN, top = e - lag;
    c.save(); c.translate(-w * .08, -w * .18); c.strokeStyle = k.light; c.lineWidth = w * .12;
    while (hl < top) {
      const g = ((hl - (o.flow || 0) | 0) % 46 + 46) % 46, on = g < 30 || (g > 35 && g < 38), lim = g < 30 ? 30 : g < 36 ? 36 : g < 38 ? 38 : 46;
      const to = Math.min(top, hl + lim - g);
      if (to - hl > 0) { if (on && hl > a + 1) { run(c, X, Y, hl, to); c.stroke(); } hl = to; } else hl++;
    }
    c.restore();
  }
}

export class Noodle {
  // pts: [x, y, bredde, løs(0/1)]
  constructor(pts) {
    const n = this.n = pts.length, F = Float32Array;
    Object.assign(this, { x: new F(n), y: new F(n), px: new F(n), py: new F(n), hx: new F(n), hy: new F(n), w: new F(n), loose: new Uint8Array(n), rest: new F(n) });
    pts.forEach((p, i) => {
      this.x[i] = this.px[i] = this.hx[i] = p[0]; this.y[i] = this.py[i] = this.hy[i] = p[1];
      this.w[i] = p[2]; this.loose[i] = p[3] ? 1 : 0;
      if (i) this.rest[i] = Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]);
    });
  }
  // Ett fast steg (1/60 s) for punkt a..b. ptr: {x,y,vx,vy,r}
  step(a, b, ptr, t, buzz = 0) {
    const { x, y, px, py, hx, hy, loose, rest, w } = this;
    a = Math.max(1, a); b = Math.min(this.n - 2, b);
    // gammel utslag for naboen bak: koblingen må være symmetrisk, ellers blåser den seg opp
    let ox = x[a - 1] - hx[a - 1], oy = y[a - 1] - hy[a - 1];
    for (let i = a; i <= b; i++) {
      const ux = x[i] - hx[i], uy = y[i] - hy[i];
      let vx = (x[i] - px[i]), vy = (y[i] - py[i]), ax = 0, ay = 0;
      if (loose[i]) { ax = -ux * .006; ay = .1 - uy * .006; vx *= .985; vy *= .985; }
      else {
        ax = (hx[i] - x[i]) * .032; ay = (hy[i] - y[i]) * .032;
        ax += (ox + (x[i + 1] - hx[i + 1]) - 2 * ux) * .22;
        ay += (oy + (y[i + 1] - hy[i + 1]) - 2 * uy) * .22;
        vx *= .93; vy *= .93;
        const s = Math.sin(i * .11 - t * 1.6) * w[i] * .0011;
        ax += s; ay += Math.cos(i * .09 - t * 1.3) * w[i] * .0014;
      }
      if (buzz) { ax += (Math.random() - .5) * buzz; ay += (Math.random() - .5) * buzz; }
      if (ptr) {
        const dx = x[i] - ptr.x, dy = y[i] - ptr.y, r = ptr.r + w[i] * .5, d2 = dx * dx + dy * dy;
        if (d2 < r * r) { const d = Math.sqrt(d2) || 1, f = (1 - d / r); ax += dx / d * f * 2.6 + ptr.vx * f * .09; ay += dy / d * f * 2.6 + ptr.vy * f * .09; }
      }
      px[i] = x[i]; py[i] = y[i]; ox = ux; oy = uy;
      x[i] += Math.max(-26, Math.min(26, vx + ax)); y[i] += Math.max(-26, Math.min(26, vy + ay));
    }
    const m1 = Math.min(b + 1, this.n - 1);
    for (let it = 0; it < 16; it++) for (let q = a; q <= m1; q++) {
      const i = it & 1 ? m1 - (q - a) : q; // annenhver vei, så lange spenn holder lengden
      if (!loose[i] && !loose[i - 1]) continue;
      const dx = x[i] - x[i - 1], dy = y[i] - y[i - 1], d = Math.hypot(dx, dy) || 1, f = (d - rest[i]) / d;
      const A = loose[i - 1], B = loose[i], m = f / ((A + B) || 1);
      if (A) { x[i - 1] += dx * m; y[i - 1] += dy * m; }
      if (B) { x[i] -= dx * m; y[i] -= dy * m; }
    }
  }
  kick(i, vx, vy, r = 14) {
    for (let j = Math.max(1, i - r); j <= Math.min(this.n - 2, i + r); j++) {
      const f = .5 + .5 * Math.cos((j - i) / r * Math.PI); this.px[j] -= vx * f; this.py[j] -= vy * f;
    }
  }
}
