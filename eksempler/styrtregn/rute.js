// Vannet på ruta: dråper som treffer, vokser, slår seg sammen og renner.
export class Rute {
  constructor(froe = 5) { this.s = froe; this.d = []; this.smaa = new Float32Array(3000 * 6); this.slett = new Float32Array(3000 * 6); this.store = new Float32Array(3000 * 6); this.rest = 0; this.restS = 0; this.toerk = 0; this.ns = this.nl = this.n = 0; }
  r() { this.s = (this.s + 0x6D2B79F5) | 0; let t = Math.imul(this.s ^ this.s >>> 15, 1 | this.s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  tom() { this.d.length = 0; }
  ny(x, y, r, fart = 0) { if (this.d.length < 620) this.d.push({ x, y, r, v: fart, vil: fart, gr: 6.5 + this.r() * 5, sist: y, f: .85 + this.r() * .3, a: 0, neste: 0 }); }
  put(a, k, x, y, w, h, s, al) { if (k >= 2990) return k; const o = k * 6; a[o] = x; a[o + 1] = y; a[o + 2] = w; a[o + 3] = h; a[o + 4] = s; a[o + 5] = al; return k + 1; }
  // én oppdatering. tett(y): hvor mye regn som treffer i denne høyden
  steg(dt, regn, vind, W, H, tett = null) {
    const ar = W * H / 1e6, D = this.d, sk = Math.min(1, W / 700) * .25 + .75; this.ns = this.nl = 0;
    this.rest += dt * ar * (5 + 95 * regn * regn) * Math.min(1, regn * 8);
    while (this.rest > 1) { this.rest--; const x = this.r() * W, y = this.r() * H, k = this.r(); if (tett && this.r() > tett(y)) continue; const r = (2.2 + 8.5 * k * k * k * (.55 + .8 * regn)) * sk; this.ny(x, y, r); if (r > 4) this.nl = this.put(this.slett, this.nl, x, y, r * 1.6, r * 1.6, 0, .9); }
    this.restS += dt * ar * 900 * regn;
    while (this.restS > 1) { this.restS--; const y = this.r() * H, r = (.7 + 1.9 * this.r() ** 2) * sk, x = this.r() * W; if (tett && this.r() > tett(y)) continue; this.ns = this.put(this.smaa, this.ns, x, y, r * 1.25, r * 1.25, 0, 1); }
    D.sort((a, b) => a.y - b.y);
    for (let i = 0; i < D.length; i++) {
      const p = D[i]; if (p.dod) continue; p.a = Math.min(1, p.a + dt * 14); p.r += dt * regn * .22; 
      p.neste -= dt; if (p.neste < 0) { p.neste = .12 + this.r() * .5; const over = p.r - p.gr * sk; p.vil = over > 0 ? (this.r() < .22 ? 6 : 1) * 0 + (40 + over * 62) * (.35 + this.r()) * (1 + vind * .9) : (vind > .75 && p.r > 5 ? this.r() * 40 * vind : 0); }
      p.v += (p.vil - p.v) * Math.min(1, dt * (p.vil > p.v ? 4 : 9)); if (p.v < .4) p.v = 0;
      if (p.v) {
        const ox = p.x, oy = p.y; p.y += p.v * dt; p.x += p.v * dt * (vind * .62 + .12 * Math.sin(p.y * .045 + p.gr * 9)); const L = Math.hypot(p.x - ox, p.y - oy), m = Math.max(1, Math.ceil(L / (p.r * .7)));
        for (let k = 0; k < m; k++) { const t = k / m; this.nl = this.put(this.slett, this.nl, ox + (p.x - ox) * t, oy + (p.y - oy) * t - p.r * .4, p.r * 1.12, p.r * 1.12, 0, .8); }
        p.sist -= p.y - oy; if (p.sist < -p.r * (2.4 + 3 * p.f) && p.r > 4) { p.sist = 0; const q = p.r * (.16 + .26 * this.r()); this.ny(p.x + (this.r() - .5) * p.r * .5 - vind * p.r, p.y - p.r * 2.1, q); p.r = Math.sqrt(p.r * p.r - q * q * .9); }
        for (let j = i + 1; j < D.length; j++) { const q = D[j]; if (q.y - p.y > 40) break; if (q.dod) continue; const dx = q.x - p.x, dy = q.y - p.y, R = (p.r + q.r) * .78; if (dx * dx + dy * dy < R * R) { p.r = Math.min(17, Math.sqrt(p.r * p.r + q.r * q.r * .75)); p.x += dx * q.r / (p.r + q.r) * .5; q.dod = 1; p.neste = 0; } }
      }
      if (this.torr && p.y > this.kant) for (const q of this.torr) if (p.x > q[0] - p.r && p.x < q[2] + p.r && p.y > q[1] - p.r && p.y < q[3] + p.r) { p.a -= dt * 24; if (p.a <= 0) p.dod = 1; break; }
      if (p.y - p.r > H + 20 || p.x < -30 || p.x > W + 30) p.dod = 1;
    }
    this.d = D.filter(p => !p.dod); this.toerk += dt * (.03 + .05 * (1 - regn));
    this.bygg(vind); const t = this.toerk > .02 ? this.toerk : 0; if (t) this.toerk = 0; return t;
  }
  bygg(vind) { this.n = 0; for (const p of this.d) { const l = Math.min(1.1, p.v * .0042); this.n = this.put(this.store, this.n, p.x, p.y - p.r * l * .5, p.r * 1.42 * (1 - l * .12), p.r * 1.42 * (1.06 + l * .55), -vind * .55 * Math.min(1, l * 2), p.a); if (l > .12) this.n = this.put(this.store, this.n, p.x - p.r * vind * .7 * l, p.y - p.r * (1.1 + l * 1.5), p.r * .8, p.r * (1 + l), -vind * .5, p.a * .95); } }
  // vindusvisker: tørk en stripe
  visk(x0, y0, x1, y1, R) {
    const L = Math.hypot(x1 - x0, y1 - y0), m = Math.min(80, Math.ceil(L / (R * .35)) + 1), ut = []; for (let k = 0; k < m; k++) { const t = m > 1 ? k / (m - 1) : 1; ut.push(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t); }
    this.visket = this.visket || []; for (let k = 0; k < ut.length; k += 2) { const x = ut[k], y = ut[k + 1]; this.visket.push(x, y, R); let sum = 0; this.d = this.d.filter(p => { if ((p.x - x) ** 2 + (p.y - y) ** 2 < R * R) { sum += p.r * p.r; return false; } return true; }); if (sum > 30 || this.r() < .06) this.ny(x + (this.r() - .5) * 8, y + R * (.92 + .1 * this.r()), Math.min(9, 3 + Math.sqrt(sum) * .55)); }
  }
  tomVisk() { if (!this.visket) return; for (let k = 0; k < this.visket.length; k += 3) this.nl = this.put(this.slett, this.nl, this.visket[k], this.visket[k + 1], this.visket[k + 2] * 1.15, this.visket[k + 2] * 1.15, 0, 1); this.visket = null; }
}
