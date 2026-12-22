// Bolla: 2,5D-fysikk. Tingene ligger i et plan (x, y i -1..1) og har høyde h over krafta.
import { mat, RADIUS } from './mat.js';
import { drawNoodle, spline, resample } from './noodle.js';

const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const rgb = a => `rgb(${a.map(v => v | 0).join()})`;
const TAU = Math.PI * 2;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

export const NEST = {
  tynne: { n: 11, w: 9, gap: 11, wave: 0 },
  tykke: { n: 6, w: 19, gap: 20, wave: 0 },
  krollete: { n: 8, w: 11, gap: 16, wave: 1 },
  ris: { n: 9, w: 14, gap: 14, wave: 0, col: { edge: '#C9A98C', shade: '#EBD3BB', base: '#FFF7EA', light: '#FFFFFF' } },
};

export class Bolle {
  constructor(canvas, o = {}) {
    this.cv = canvas; this.c = canvas.getContext('2d');
    this.o = { k: .43, body: '#F23A20', bodyShade: '#B5190F', bodyHi: '#FF6B4F', band: '#FFFFFF', bandShade: '#FFC3DC', rim: '#FFFFFF', rimShade: '#FFB9D8', inner: '#C92A17', steam: '#FFB0D3', floor: 'rgba(90,0,50,.22)', ...o };
    this.items = []; this.rip = []; this.drops = []; this.t = 0; this.heat = 0;
    this.broth = hex('#D9782A'); this.brothTo = this.broth; this.sprites = new Map(); this.nest = 'krollete'; this.nestPop = 1; this.sx = 0; this.sv = 0;
  }
  // cx, cy: midten av åpningen, R: halv bredde
  layout(w, h, cx, cy, R, dpr) {
    this.W = w; this.H = h; this.cx = cx; this.cy = cy; this.R = R; this.U = R / 430; this.dpr = dpr;
    this.cv.width = Math.round(w * dpr); this.cv.height = Math.round(h * dpr); this.sprites.clear();
    this.bodyCv = this.off((c) => this.drawBody(c)); this.makeNest();
  }
  off(fn) { const v = document.createElement('canvas'); v.width = this.cv.width; v.height = this.cv.height; const c = v.getContext('2d'); c.scale(this.dpr, this.dpr); fn(c); return v; }
  setBroth(col) { this.brothTo = hex(col); }
  setNest(k) { if (k === this.nest && this.nestCv) return; this.nest = k; if (this.W) { this.makeNest(); this.nestPop = 0; this.splash(0, .1, 8); this.sv += .02; } }
  makeNest() {
    const { cx, cy, R, U } = this, k = this.o.k, N = NEST[this.nest];
    this.nestCv = this.off(c => {
      c.beginPath(); c.ellipse(cx, cy + R * .085, R * .865, R * k * .85, 0, 0, TAU); c.clip();
      const guides = [
        [[-1.0, -.1], [-.6, -.5], [-.1, -.62], [.4, -.5], [.62, -.1], [.35, .25], [-.1, .2], [-.3, -.05], [0, -.24], [.3, -.12], [.65, .06], [1.1, .3]],
        [[1.0, .1], [.66, .5], [.2, .68], [-.3, .62], [-.68, .35], [-.72, -.05], [-.45, -.3], [-.05, -.38], [.45, -.4], [1.1, -.75]],
        [[-.9, .55], [-.5, .35], [0, .42], [.42, .3], [.72, -.1], [.95, -.45]],
      ];
      guides.forEach((g, gi) => {
        const G = resample(spline(g.map(p => [cx + p[0] * R * .86, cy + R * .07 + p[1] * R * k * .86]), 4), 5);
        const m = (gi === 2 ? Math.ceil(N.n * .5) : N.n);
        for (let s = 0; s < m; s++) {
          const off = (s - (m - 1) / 2) * N.gap * U, X = [], Y = [], ph = s * 1.7 + gi;
          for (let i = 0; i < G.length; i++) {
            const a = G[Math.max(0, i - 2)], b = G[Math.min(G.length - 1, i + 2)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
            const o = off + Math.sin(i * .045 + ph) * 5 * U + (N.wave ? Math.sin(i * 5 / (15 * U) + ph * 2) * 6.5 * U : 0);
            X.push(G[i][0] - dy / l * o); Y.push(G[i][1] + dx / l * o * .72);
          }
          drawNoodle(c, X, Y, X.map(() => Math.max(3.2, N.w * U)), 0, X.length - 1, { ...(N.col || {}), chunk: 40 });
        }
      });
    });
  }
  drawBody(c) {
    const { cx, cy, R } = this, o = this.o, k = o.k;
    c.fillStyle = o.floor; c.beginPath(); c.ellipse(cx + R * .1, cy + R * .99, R * .78, R * .13, 0, 0, TAU); c.fill();
    // fot
    c.fillStyle = o.bodyShade; c.beginPath(); c.moveTo(cx - R * .4, cy + R * .84); c.lineTo(cx - R * .36, cy + R * .98); c.bezierCurveTo(cx - R * .2, cy + R * 1.05, cx + R * .2, cy + R * 1.05, cx + R * .36, cy + R * .98); c.lineTo(cx + R * .4, cy + R * .84); c.fill();
    const body = () => { c.beginPath(); c.moveTo(cx - R, cy); c.bezierCurveTo(cx - R * .985, cy + R * .46, cx - R * .7, cy + R * .78, cx - R * .42, cy + R * .89); c.bezierCurveTo(cx - R * .2, cy + R * .95, cx + R * .2, cy + R * .95, cx + R * .42, cy + R * .89); c.bezierCurveTo(cx + R * .7, cy + R * .78, cx + R * .985, cy + R * .46, cx + R, cy); c.closePath(); };
    c.fillStyle = o.body; body(); c.fill(); c.save(); body(); c.clip();
    // bølgebånd rundt bolla
    const wave = (dy, th, col, ox) => { c.strokeStyle = col; c.lineWidth = th; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i <= 160; i++) { const a = Math.PI - i / 160 * Math.PI, x = Math.cos(a), sh = 1 - dy * .33; const y = cy + R * dy + Math.sin(a) * R * k * (1 - dy * .35) + Math.sin(a * 13 + ox) * R * .048 * (.35 + .65 * Math.sin(a)); c[i ? 'lineTo' : 'moveTo'](cx + x * R * sh * 1.02, y); } c.stroke(); };
    wave(.235, R * .062, o.bodyShade, 0); wave(.215, R * .062, o.band, 0);
    // skygge på høyre side, lys på venstre
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = 'rgba(90,0,20,.26)'; c.beginPath(); c.moveTo(cx + R * 1.1, cy - R * .2); c.lineTo(cx + R * .9, cy + R * .2); c.bezierCurveTo(cx + R * .72, cy + R * .62, cx + R * .3, cy + R * .86, cx - R * .3, cy + R * .93); c.lineTo(cx, cy + R * 1.2); c.lineTo(cx + R * 1.2, cy + R); c.fill();
    c.strokeStyle = o.bodyHi; c.lineWidth = R * .05; c.beginPath(); c.moveTo(cx - R * .885, cy + R * .33); c.bezierCurveTo(cx - R * .8, cy + R * .54, cx - R * .7, cy + R * .65, cx - R * .58, cy + R * .73); c.stroke();
    c.beginPath(); c.moveTo(cx - R * .49, cy + R * .785); c.lineTo(cx - R * .46, cy + R * .8); c.stroke();
    // skygge under kanten
    c.strokeStyle = o.bodyShade; c.lineWidth = R * .06; c.beginPath(); c.ellipse(cx, cy + R * .035, R * .99, R * k, 0, 0, Math.PI); c.stroke();
    c.restore();
    // kant og innside
    c.fillStyle = o.rimShade; c.beginPath(); c.ellipse(cx, cy + R * .018, R * 1.012, R * k * 1.02, 0, 0, TAU); c.fill();
    c.fillStyle = o.rim; c.beginPath(); c.ellipse(cx, cy, R * 1.012, R * k * 1.02, 0, 0, TAU); c.fill();
    c.fillStyle = o.inner; c.beginPath(); c.ellipse(cx, cy + R * .008, R * .945, R * k * .93, 0, 0, TAU); c.fill();
    c.save(); c.clip(); c.fillStyle = o.bodyHi; c.beginPath(); c.ellipse(cx + R * .06, cy + R * .16, R * .96, R * k * 1.02, 0, 0, TAU); c.rect(cx + R * 2, cy - R, -R * 4, R * 3); c.fill('evenodd'); c.restore();
  }
  add(k, x, y, o = {}) {
    const it = { k, hx: x, hy: y, x, y, h: o.h ?? 0, vh: 0, vx: 0, vy: 0, s: o.s || 1, rot: o.rot || 0, v: o.v || 0, sq: 0, sqv: 0, wait: o.wait || 0, ph: rnd() * 6.28, z: o.z || 0, r: RADIUS[k] * (o.s || 1) / 430, spin: o.h ? (rnd() - .5) * 1.4 : 0, tag: o.tag, landed: !o.h };
    this.items.push(it); return it;
  }
  out(tag) { for (const i of this.items) if (i.tag === tag && !i.leaving) { i.leaving = true; i.wait = 0; i.vh = .035 + rnd() * .01; i.h = Math.max(i.h, .01); i.vx = (i.x < 0 ? -1 : 1) * (.014 + rnd() * .012); i.landed = false; } }
  splash(x, y, n = 6) {
    this.rip.push({ x, y, r: .04, a: 1 });
    if (this.drops.length < 60) for (let i = 0; i < n; i++) { const a = rnd() * TAU, s = .003 + rnd() * .007; this.drops.push({ x, y, h: .03, vx: Math.cos(a) * s, vy: Math.sin(a) * s, vh: .012 + rnd() * .014, r: .009 + rnd() * .011 }); }
  }
  step(ptr) {
    this.t += 1 / 60; const T = this.items;
    this.broth = mix(this.broth, this.brothTo, .06);
    this.nestPop += (1 - this.nestPop) * .12;
    this.sv += -this.sx * .06; this.sv *= .9; this.sx += this.sv;
    const k = this.o.k; let mx, my;
    if (ptr) { mx = (ptr.x - this.cx) / this.R; my = (ptr.y - this.cy - this.R * .035) / (this.R * k); }
    for (const i of T) {
      if (i.wait > 0) { i.wait -= 1 / 60; continue; }
      if (i.leaving) { i.vh -= .0016; i.h += i.vh; i.x += i.vx; i.rot += i.vx * 4; continue; }
      if (!i.landed || i.h > 0) {
        i.vh -= .0021; i.h += i.vh;
        if (i.h <= 0) { i.h = 0; const v = -i.vh; if (!i.landed) this.splash(i.x, i.y, i.r > .1 ? 7 : 2); i.landed = true; i.sqv -= v * 5; i.vh = v > .014 ? v * .32 : 0; if (i.r > .1) this.sv += v * .12; }
      }
      i.sqv += -i.sq * .16; i.sqv *= .84; i.sq += i.sqv;
      i.vx += (i.hx - i.x) * .012; i.vy += (i.hy - i.y) * .012;
      if (ptr && i.landed) { const dx = i.x - mx, dy = i.y - my, d = Math.hypot(dx, dy) || .01, r = .24 + i.r; if (d < r) { const f = (1 - d / r); i.vx += dx / d * f * .011 + ptr.vx / this.R * f * .16; i.vy += dy / d * f * .011 + ptr.vy / this.R * f * .22; if (f > .3 && i.h === 0 && Math.hypot(ptr.vx, ptr.vy) > 9) { i.vh = .011; i.h = .001; } } }
      i.vx *= .87; i.vy *= .87; i.x += i.vx; i.y += i.vy;
      const e = Math.hypot(i.x, i.y), L = .84 - i.r * .35; if (e > L && i.h < .15) { i.x *= L / e; i.y *= L / e; }
    }
    for (let a = 0; a < T.length; a++) for (let b = a + 1; b < T.length; b++) {
      const p = T[a], q = T[b]; if (p.leaving || q.leaving || !p.landed || !q.landed) continue;
      const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || .01, m = (p.r + q.r) * .62;
      if (d < m) { const f = (m - d) / d * .035, A = q.r / (p.r + q.r); p.vx -= dx * f * A; p.vy -= dy * f * A; q.vx += dx * f * (1 - A); q.vy += dy * f * (1 - A); }
    }
    this.items = T.filter(i => !(i.leaving && i.h < -1.6));
    for (const r of this.rip) { r.r += .009; r.a -= .024; } this.rip = this.rip.filter(r => r.a > 0);
    for (const d of this.drops) { d.vh -= .0013; d.h += d.vh; d.x += d.vx; d.y += d.vy; } this.drops = this.drops.filter(d => d.h > 0);
    if (this.heat > 2 && Math.random() < this.heat * .02) this.rip.push({ x: rnd() * 1.2 - .6, y: rnd() * 1.2 - .6, r: .01, a: .8 });
  }
  sprite(k, v) {
    const id = k + v; let s = this.sprites.get(id); if (s) return s;
    const sz = 300, q = this.U * this.dpr * 1.15; s = document.createElement('canvas'); s.width = s.height = Math.ceil(sz * q); const c = s.getContext('2d'); c.scale(q, q); c.translate(sz / 2, sz / 2); mat[k](c, 0, v); this.sprites.set(id, s); s.u = sz; return s;
  }
  item(c, i, t) {
    const R = this.R, U = this.U, k = this.o.k, bob = i.landed ? Math.sin(t * 1.0472 * 2 + i.ph) * .006 : 0;
    const x = this.cx + i.x * R, y0 = this.cy + R * .035 + i.y * R * k, y = y0 - (i.h + bob) * R;
    if (!i.leaving) { const f = Math.max(.25, 1 - i.h * .7); c.fillStyle = 'rgba(80,20,0,.3)'; c.beginPath(); c.ellipse(x + 5 * U, y0 + (i.k === 'nori' ? 42 : 20) * U * i.s, i.r * R * 1.06 * f, i.r * R * .62 * f, 0, 0, TAU); c.fill(); }
    c.save(); c.translate(x, y); c.rotate(i.rot + i.h * i.spin + (i.landed ? Math.sin(t * 1.0472 + i.ph) * .02 : 0)); c.scale(U * i.s * (1 - i.sq * .8), U * i.s * (1 + i.sq * .8));
    if (i.k === 'egg' || i.k === 'nori') mat[i.k](c, t + i.ph); else { const s = this.sprite(i.k, i.v); c.drawImage(s, -s.u / 2, -s.u / 2, s.u, s.u); }
    c.restore();
  }
  steam(c, t) {
    const { cx, cy, R } = this, hot = 1 + this.heat * .12; c.fillStyle = this.o.steam;
    for (let j = 0; j < 5; j++) {
      const p = ((t / 6) * (j % 2 ? 1 : 2) + j * .37) % 1, x = cx + (j - 2) * R * .34 + (j % 2 ? 18 : -10) * this.U, len = R * .62, y = cy + R * .1 - p * R * .95 * hot;
      const w = Math.sin(p * Math.PI) * R * .1 * hot; if (w < .6) continue;
      const L = [], Rr = []; for (let i = 0; i <= 22; i++) { const f = i / 22, yy = y - f * len, xx = x + Math.sin(f * 5.4 + t * 1.0472 * 2 + j * 2) * R * .075 * (.3 + f), b = w * .5 * Math.pow(Math.sin(Math.PI * f), .7) + .4; L.push([xx - b, yy]); Rr.unshift([xx + b, yy]); }
      c.beginPath(); L.concat(Rr).forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](q[0], q[1])); c.closePath(); c.fill();
    }
  }
  draw(t = this.t, hooks = {}) {
    const c = this.c, { cx, cy, R, U } = this, k = this.o.k; c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); c.clearRect(0, 0, this.W, this.H);
    c.save(); c.translate(cx, cy + R); c.rotate(this.sx); c.translate(-cx, -cy - R);
    if (this.o.steam) this.steam(c, t);
    const full = v => c.drawImage(v, 0, 0, this.W, this.H);
    full(this.bodyCv);
    const by = cy + R * .085; c.save(); c.beginPath(); c.ellipse(cx, by, R * .865, R * k * .85, 0, 0, TAU);
    c.fillStyle = rgb(mix(this.broth, [90, 20, 0], .3)); c.fill(); c.clip();
    c.fillStyle = rgb(this.broth); c.beginPath(); c.ellipse(cx, by + R * .016, R * .855, R * k * .845, 0, 0, TAU); c.fill();
    c.fillStyle = rgb(mix(this.broth, [255, 225, 150], .32)); c.beginPath(); c.ellipse(cx - R * .12, by + R * .03, R * .66, R * k * .62, 0, 0, TAU); c.fill();
    const np = this.nestPop; c.save(); c.translate(cx, by); c.scale(.8 + np * .2, .8 + np * .2); c.translate(-cx, -by); c.globalAlpha = np; full(this.nestCv); c.restore();
    // krafta ligger som en hinne over kanten av nudlene
    c.strokeStyle = rgb(mix(this.broth, [255, 230, 160], .2)); c.globalAlpha = .82; c.lineWidth = R * .13; c.beginPath(); c.ellipse(cx, by, R * .84, R * k * .82, 0, 0, TAU); c.stroke(); c.globalAlpha = 1;
    // fettøyer
    const oil = rgb(mix(this.broth, [255, 245, 200], .62)); c.lineWidth = 2.6 * U;
    for (let j = 0; j < 15; j++) { const a = j * 2.4 + Math.sin(t * 1.0472 + j) * .03, q = .8 + (j % 3) * .035; c.strokeStyle = oil; c.beginPath(); c.ellipse(cx + Math.cos(a) * R * q * .97, by + Math.sin(a) * R * k * q * .95, (6 + j % 4 * 4) * U, (3.4 + j % 4 * 2.2) * U, 0, 0, TAU); c.stroke(); }
    c.lineWidth = 4 * U; for (const r of this.rip) { c.globalAlpha = r.a * .8; c.strokeStyle = '#FFF1C9'; c.beginPath(); c.ellipse(cx + r.x * R, cy + R * .09 + r.y * R * k, r.r * R, r.r * R * k, 0, 0, TAU); c.stroke(); } c.globalAlpha = 1;
    c.restore();
    hooks.back?.(c);
    const L = this.items.filter(i => i.wait <= 0).sort((a, b) => (a.leaving ? 9 : a.y + a.z) - (b.leaving ? 9 : b.y + b.z));
    const front = on => { if (!on) return c.restore(); c.save(); c.beginPath(); c.rect(cx - R * 3, cy - R * 5, R * 6, R * 5.02); c.ellipse(cx, cy + R * .008, R * .945, R * k * .93, 0, 0, Math.PI); c.clip(); };
    const F = L.filter(i => i.leaving || i.h > .12), G = L.filter(i => !F.includes(i)); front(true);
    let mid = false; for (const i of G) { if (!mid && i.y + i.z > (hooks.midY ?? 9)) { hooks.mid?.(c); mid = true; } this.item(c, i, t); } if (!mid) hooks.mid?.(c); front(false); for (const i of F) this.item(c, i, t);
    c.fillStyle = rgb(mix(this.broth, [255, 240, 190], .35)); for (const d of this.drops) { c.beginPath(); c.arc(cx + d.x * R, cy + R * .07 + d.y * R * k - d.h * R, d.r * R, 0, TAU); c.fill(); }
    c.restore();
  }
}

export const HEROBOLLE = [
  ['nori', .5, -.52, { rot: .14, z: -.3 }], ['nori', .72, -.3, { rot: .3, s: .92, z: -.3 }],
  ['pakchoi', .02, -.5, { rot: -.2, s: .95 }], ['shiitake', .33, -.12, { s: .82, rot: -.1 }],
  ['svin', .1, .5, { rot: -.12 }], ['svin', -.2, .22, { rot: .1, s: .96 }], ['egg', .56, .32, { rot: -.08, s: 1.12 }], ['egg', -.5, .42, { rot: .1, s: 1.02 }],
  ['sopp', -.08, -.12, { rot: -.35, s: .74 }], ['sopp', .76, -.02, { rot: .5, s: .7 }], ['tofu', -.72, .02, { s: .82 }], ['heilchili', .3, .8, { rot: .06, s: .6 }],
  ...[[.24, .22], [.34, .3], [.2, .34], [.05, .08], [-.22, .62], [-.06, .72], [.44, .02], [-.3, -.02], [.6, .68], [-.62, .7], [.28, .06], [.7, .6], [-.42, -.04]].map(([x, y], v) => ['lok', x, y, { v, s: .82 + (v % 3) * .12 }]),
  ...[[-.34, .72], [-.28, .78], [-.4, .8], [-.18, .84], [.82, .26], [.86, .14], [-.76, .34]].map(([x, y], v) => ['mais', x, y, { v, s: 1.05 }]),
  ...[[.42, .56], [-.12, .4], [-.56, .16]].map(([x, y], v) => ['chili', x, y, { v, rot: v }]),
];
