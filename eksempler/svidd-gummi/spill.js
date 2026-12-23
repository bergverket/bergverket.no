// Hallen, kartene, kameraet og spillet.
import * as T from '/eksempler/lib/three.module.min.js';
import { N, X, Z, TX, TZ, K, Y, HALV, VEGG, LENGDE, START, UNDER, OVER, hoyde, pkt } from './bane.js';
import { nyKart, steg, finn, robot, huslap, HZ, DT } from './fysikk.js';

const F = { oker: '#EFAE2B', oker2: '#F6C04D', blå: '#78B6DE', blå2: '#5FA3C2', plomme: '#3B1830', mørk: '#210B1B', rød: '#C4213F', rosa: '#F39A8B', krem: '#FFF0D6' };
const C = Object.fromEntries(Object.entries(F).map(([k, v]) => [k, new T.Color(v)]));
const M = LENGDE / N, klem = (v, a, b) => v < a ? a : v > b ? b : v, mod = i => ((i % N) + N) % N;
const bland = (a, b, t) => a + (b - a) * t, vinkel = a => Math.atan2(Math.sin(a), Math.cos(a));

/* ---------- små geometrihjelpere ---------- */
class Bygg { // samler flate, fargede trekanter i én geometri
  constructor() { this.p = []; this.c = []; }
  tri(a, b, c, f) { this.p.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) this.c.push(f.r, f.g, f.b); }
  firk(a, b, c, d, f) { this.tri(a, b, c, f); this.tri(a, c, d, f); }
  geo(g, farge, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    g = g.index ? g.toNonIndexed() : g; g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1)));
    this.p.push(...g.attributes.position.array); for (let i = 0; i < g.attributes.position.count; i++) this.c.push(farge.r, farge.g, farge.b); return this;
  }
  boks(w, h, d, f, x, y, z, rx, ry, rz) { return this.geo(new T.BoxGeometry(w, h, d), f, x, y, z, rx, ry, rz); }
  ferdig() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.computeVertexNormals(); return g; }
}
const pt = (i, s, y = 0) => { const j = mod(i); return [X[j] - TZ[j] * s, Y[j] + y, Z[j] + TX[j] * s]; };
function bånd(b, s0, s1, y, farge, fra = 0, til = N, st = 1) { for (let i = fra; i < til; i += st) { const f = typeof farge === 'function' ? farge(mod(i)) : farge; if (f) b.firk(pt(i, s0, y), pt(i, s1, y), pt(i + st, s1, y), pt(i + st, s0, y), f); } }
function lerret(w, h, tegn) { const c = document.createElement('canvas'); c.width = w; c.height = h; tegn(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
const SKRIFT = (px) => `italic 900 ${px}px "Anybody", "Arial Black", sans-serif`;
function skriv(g, txt, x, y, maks, px) { g.font = SKRIFT(px); try { g.fontStretch = 'ultra-expanded'; } catch {} g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(txt).width; if (w > maks) { g.font = SKRIFT(px * maks / w); } g.fillText(txt, x, y); }

/* ---------- hallen ---------- */
function hall(sc, liten) {
  const lam = o => new T.MeshLambertMaterial({ vertexColors: true, ...o });
  // gulv med malte bånd
  const gulv = new T.Mesh(new T.PlaneGeometry(150, 100), new T.MeshLambertMaterial({ map: lerret(liten ? 1536 : 3072, liten ? 1024 : 2048, (g, w, h) => {
    const s = w / 150; g.fillStyle = F.oker; g.fillRect(0, 0, w, h); g.translate(w / 2, h / 2); g.scale(s, s);
    const farger = [F.plomme, F.rød, F.rosa, F.krem, F.blå]; g.lineWidth = 1.5;
    // bånd som kommer inn fra venstre, svinger rundt toppen og ut til høyre
    farger.forEach((f, k) => { const o = k * 1.5; g.strokeStyle = f; g.beginPath(); g.moveTo(-9 + o, -60); g.lineTo(-9 + o, -34 + 0); g.arc(4, -34, 13 - o, Math.PI, Math.PI / 2, true); g.arc(4, -34, 13 - o, Math.PI / 2, 0, true); g.lineTo(17 - o, -60); g.stroke(); });
    farger.forEach((f, k) => { const o = k * 1.5; g.strokeStyle = f; g.beginPath(); g.moveTo(-80, 36 + o); g.lineTo(-24, 36 + o); g.arc(-24, 50 + o - 14 + 14, 14, -Math.PI / 2, -Math.PI / 2); g.lineTo(80, 36 + o); g.stroke(); });
    // skiver i midten av løkkene
    [[-30, -13, 5.4], [10, 12.5, 5]].forEach(([x, y, r]) => { [F.plomme, F.krem, F.rød].forEach((f, k) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, r - k * 1.7, 0, 7); g.fill(); }); });
    
  }) }));
  gulv.rotation.x = -Math.PI / 2; gulv.receiveShadow = true; sc.add(gulv);
  const ute = new T.Mesh(new T.PlaneGeometry(400, 400), new T.MeshLambertMaterial({ color: C.oker })); ute.rotation.x = -Math.PI / 2; ute.position.y = -.06; sc.add(ute);

  // banen
  const b = new Bygg();
  bånd(b, -VEGG - .3, VEGG + .3, .02, C.plomme);
  const flate = new T.Mesh(b.ferdig(), lam({ side: T.DoubleSide })); flate.receiveShadow = true; sc.add(flate);
  const a = new Bygg(), lys = C.blå.clone().lerp(C.krem, .07);
  bånd(a, -HALV, HALV, .035, i => (i % 24) < 12 ? C.blå : lys);
  bånd(a, -HALV, -HALV + .16, .045, C.krem); bånd(a, HALV - .16, HALV, .045, C.krem);
  const kurv = i => { let m = 0; for (let d = -14; d <= 14; d += 2) m = Math.abs(K[mod(i + d)]) > Math.abs(m) ? K[mod(i + d)] : m; return m; };
  const KU = Array.from({ length: N }, (_, i) => kurv(i));
  for (const s of [-1, 1]) bånd(a, s * (HALV - .05), s * (HALV + .62), .075, i => KU[i] * s > .06 ? ((i >> 1) % 2 ? C.rød : C.krem) : null);
  for (let r = 0; r < 3; r++) for (let q = 0; q < 14; q++) { const w = HALV * 2 / 14; bånd(a, -HALV + q * w, -HALV + (q + 1) * w, .05, (r + q) % 2 ? C.mørk : C.krem, START + r, START + r + 1); }
  for (let q = 0; q < 6; q++) { const s = q % 2 ? 1.5 : -1.5, f = START - 7 - q * 7; bånd(a, s - .75, s + .75, .05, C.krem, f, f + 1); }
  const asf = new T.Mesh(a.ferdig(), lam({ side: T.DoubleSide })); asf.receiveShadow = true; sc.add(asf);

  // barrierer
  const v = new Bygg(), blokk = i => (i % 16) < 8 ? C.krem : C.rød;
  for (const s of [-1, 1]) for (let i = 0; i < N; i++) {
    const f = blokk(i), i0 = s * VEGG, i1 = s * (VEGG + .34), h = .52;
    v.firk(pt(i, i0, 0), pt(i, i0, h), pt(i + 1, i0, h), pt(i + 1, i0, 0), f); v.firk(pt(i, i0, h), pt(i, i1, h), pt(i + 1, i1, h), pt(i + 1, i0, h), f); v.firk(pt(i, i1, h), pt(i, i1, 0), pt(i + 1, i1, 0), pt(i + 1, i1, h), f);
  }
  // brua: skjørt ned til gulvet, åpning der den andre delen av banen går under
  const å = Math.round(6.4 / M), W = VEGG + .34, R = Math.round(21 / M);
  const ned = (i, s) => { const p = pt(i, s); return [p[0], 0, p[2]]; };
  for (let i = OVER - R; i < OVER + R; i++) {
    const åpen = i >= OVER - å && i < OVER + å;
    for (const s of [-W, W]) {
      if (!åpen) { const m = k => { const p = pt(k, s); return [p[0], p[1] * .5, p[2]]; }; v.firk(ned(i, s), m(i), m(i + 1), ned(i + 1, s), C.plomme); v.firk(m(i), pt(i, s), pt(i + 1, s), m(i + 1), C.rød); }
      else v.firk(pt(i, s, -.42), pt(i, s), pt(i + 1, s), pt(i + 1, s, -.42), C.rød);
    }
    if (åpen) v.firk(pt(i, -W, -.42), pt(i, W, -.42), pt(i + 1, W, -.42), pt(i + 1, -W, -.42), C.plomme);
  }
  for (const i of [OVER - å, OVER + å]) v.firk(ned(i, -W), ned(i, W), pt(i, W), pt(i, -W), C.rosa);
  const vegg = new T.Mesh(v.ferdig(), lam({ side: T.DoubleSide })); vegg.castShadow = vegg.receiveShadow = true; sc.add(vegg);

  // skilt på brua
  const st = lerret(1024, 128, (g, w, h) => { g.fillStyle = F.mørk; g.fillRect(0, 0, w, h); g.fillStyle = F.krem; skriv(g, 'SVIDD GUMMI', w / 2, h / 2 + 6, w * .92, 110); });
  for (const s of [-1, 1]) { const p = pt(OVER, s * (W + .06)), m = new T.Mesh(new T.PlaneGeometry(10.4, 1.3), new T.MeshLambertMaterial({ map: st })); m.position.set(p[0], p[1] + .35, p[2]); m.rotation.y = -Math.atan2(TZ[OVER], TX[OVER]) + (s < 0 ? Math.PI : 0); m.castShadow = true; sc.add(m); }

  // startportal
  const p0 = pkt(START + 1), port = new T.Group(); port.position.set(p0[0], 0, p0[2]); port.rotation.y = -Math.atan2(p0[4], p0[3]);
  const pb = new Bygg(); for (const s of [-1, 1]) { pb.boks(.36, 5, .36, C.plomme, 0, 2.5, s * 5.4); for (let q = 0; q < 3; q++) pb.boks(.4, .5, .4, C.krem, 0, .7 + q * 1.1, s * 5.4); }
  pb.boks(.34, 1.5, 11.2, C.plomme, 0, 4.5, 0);
  const pm = new T.Mesh(pb.ferdig(), lam()); pm.castShadow = true; port.add(pm);
  const tavle = lerret(1024, 128, () => {}); const tegnTavle = txt => { const c = tavle.image, g = c.getContext('2d'); g.fillStyle = F.rød; g.fillRect(0, 0, 1024, 128); g.fillStyle = F.krem; skriv(g, txt, 512, 70, 960, 104); tavle.needsUpdate = true; }; tegnTavle('SVIDD GUMMI');
  for (const s of [-1, 1]) { const m = new T.Mesh(new T.PlaneGeometry(10.4, 1.3), new T.MeshBasicMaterial({ map: tavle })); m.rotation.y = s * Math.PI / 2; m.position.set(s * .19, 4.5, 0); port.add(m); }
  const lamper = [-1.3, 0, 1.3].map(z => { const m = new T.Mesh(new T.SphereGeometry(.42, 14, 10), new T.MeshBasicMaterial({ color: C.mørk })); m.position.set(-.35, 3.35, z); port.add(m); return m; });
  sc.add(port);

  // vegger: brede bånd rundt hele hallen og halvsoler på langsidene
  const w = new Bygg(), form = [], A = 70, B = 46, r = 20;
  for (let c = 0; c < 4; c++) { const cx = (c === 0 || c === 3 ? 1 : -1) * (A - r), cz = (c < 2 ? 1 : -1) * (B - r); for (let q = 0; q <= 12; q++) { const u = (c + q / 12) * Math.PI / 2; form.push([cx + Math.cos(u) * r, cz + Math.sin(u) * r]); } }
  const lag = [[0, 1.6, C.plomme], [1.6, 3.8, C.rød], [3.8, 6, C.rosa], [6, 8.2, C.krem], [8.2, 10.4, C.blå], [10.4, 34, C.oker2]];
  form.forEach((q, i) => { const n = form[(i + 1) % form.length]; for (const [y0, y1, f] of lag) w.firk([q[0], y0, q[1]], [q[0], y1, q[1]], [n[0], y1, n[1]], [n[0], y0, n[1]], f); });
  sc.add(new T.Mesh(w.ferdig(), new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })));
  const sol = new Bygg(), sf = [C.rød, C.rosa, C.krem, C.blå, C.plomme];
  const halv = (x, z, rot, R0) => sf.forEach((f, k) => { const m = new T.CircleGeometry(R0 - k * R0 * .19, 64, 0, Math.PI); sol.geo(m, f, x + Math.sin(rot) * (.1 + k * .05), 0, z + Math.cos(rot) * (.1 + k * .05), 0, rot, 0); });
  halv(4, -B, 0, 25); halv(-A, 0, Math.PI / 2, 21); halv(A, 0, -Math.PI / 2, 21); halv(-6, B, Math.PI, 24);
  sc.add(new T.Mesh(sol.ferdig(), new T.MeshBasicMaterial({ vertexColors: true })));

  // dekkstabler bak barrierene i yttersving
  const dekk = new T.LatheGeometry([[.16, -.13], [.34, -.15], [.42, -.08], [.42, .08], [.34, .15], [.16, .13]].map(p => new T.Vector2(...p)), 10), steder = [];
  for (let i = 0; i < N; i += 2) if (Math.abs(KU[i]) > .075 && Y[i] < .1) { const s = -Math.sign(KU[i]) * (VEGG + .85), q = pt(i, s); let fri = true; for (let j = 0; j < N; j += 3) if (Math.hypot(X[j] - q[0], Z[j] - q[2]) < VEGG + .7) fri = false; if (fri) steder.push(q); }
  const im = new T.InstancedMesh(dekk, new T.MeshLambertMaterial({ flatShading: true }), steder.length * 3), mt = new T.Matrix4();
  steder.forEach((q, i) => { for (let k = 0; k < 3; k++) { mt.makeTranslation(q[0], .16 + k * .31, q[2]); im.setMatrixAt(i * 3 + k, mt); im.setColorAt(i * 3 + k, k === 1 ? (i % 2 ? C.krem : C.rød) : C.mørk); } });
  im.castShadow = im.receiveShadow = true; sc.add(im);

  // folk langs gjerdet
  const fb = new Bygg(); fb.geo(new T.CylinderGeometry(.24, .34, 1.05, 7), C.krem, 0, .55, 0); const kropp = new T.InstancedMesh(fb.ferdig(), new T.MeshLambertMaterial(), 60), hode = new T.InstancedMesh(new T.IcosahedronGeometry(.23, 1), new T.MeshLambertMaterial({ flatShading: true }), 60);
  const kl = [C.rød, C.blå2, C.plomme, C.krem, C.rosa], hud = ['#F1C4A0', '#B9794F', '#7C4A30', '#E8AE88'].map(c => new T.Color(c)), folk = [];
  const plass = [[700, 1], [20, -1], [690, -1], [160, -1], [480, -1], [290, 1], [640, 1]];
  for (let n = 0; n < 60; n++) { const [i, s] = plass[n % 7], j = mod(i + (n / 7 | 0) * 4 + (n * 7 % 3)), q = pt(j, s * (VEGG + 2 + (n * 13 % 5) * .32)); let fri = true; for (let m = 0; m < N; m += 3) if (Math.hypot(X[m] - q[0], Z[m] - q[2]) < VEGG + 1.3) fri = false; folk.push([q, fri, n * 1.7]); kropp.setColorAt(n, kl[(n * 3) % 5]); hode.setColorAt(n, hud[n % 4]); }
  kropp.castShadow = hode.castShadow = true; sc.add(kropp, hode);
  const folkeliv = t => { folk.forEach(([q, fri, f], n) => { const y = fri ? Math.abs(Math.sin(t * Math.PI * (n % 3 ? 1 : 2) / 1 + f)) * (n % 4 ? .07 : .3) : -9; mt.makeTranslation(q[0], y, q[2]); kropp.setMatrixAt(n, mt); mt.makeTranslation(q[0], y + 1.28, q[2]); hode.setMatrixAt(n, mt); }); kropp.instanceMatrix.needsUpdate = hode.instanceMatrix.needsUpdate = true; };
  folkeliv(0);
  return { lamper, tegnTavle, dekk, folkeliv };
}

/* ---------- kartet ---------- */
function lagKart(farge, hjelm, nr, spøkelse) {
  const g = new T.Group(), kropp = new T.Group(); g.add(kropp);
  const b = new Bygg(), m = C.mørk, k = C.krem;
  b.boks(1.7, .07, .66, m, 0, .17, 0);
  b.geo(new T.CylinderGeometry(.13, .2, .82, 6), farge, .0, .24, .56, 0, 0, Math.PI / 2).geo(new T.CylinderGeometry(.13, .2, .82, 6), farge, .0, .24, -.56, 0, 0, Math.PI / 2);
  b.boks(.95, .05, .1, k, 0, .4, .56).boks(.95, .05, .1, k, 0, .4, -.56);
  b.geo(new T.CylinderGeometry(.16, .62, .62, 4, 1), farge, 1.0, .27, 0, 0, 0, -Math.PI / 2 + .12); // nese
  b.boks(.12, .16, 1.32, farge, 1.24, .2, 0); b.boks(.13, .05, 1.34, k, 1.245, .27, 0);
  b.boks(.1, .2, 1.3, farge, -1.08, .27, 0); b.boks(.11, .06, 1.32, k, -1.085, .27, 0);
  b.boks(.46, .34, .3, C.plomme, -.62, .42, .42).boks(.3, .1, .22, k, -.62, .63, .42).geo(new T.CylinderGeometry(.05, .05, .5, 6), k, -.95, .4, .36, 0, 0, Math.PI / 2);
  b.boks(.5, .1, .52, m, -.32, .27, 0).boks(.1, .56, .54, m, -.62, .52, 0, 0, 0, .22);
  // sjåfør
  b.boks(.32, .5, .46, hjelm, -.4, .66, 0, 0, 0, .16); b.boks(.34, .08, .47, k, -.4, .7, 0, 0, 0, .16);
  for (const s of [-1, 1]) { b.boks(.52, .12, .12, hjelm, -.08, .74, s * .22, 0, s * .16, -.12); b.boks(.13, .13, .13, m, .2, .7, s * .17); b.boks(.62, .15, .16, C.plomme, .12, .33, s * .15, 0, 0, .06); }
  b.geo(new T.TorusGeometry(.17, .03, 5, 12), m, .24, .62, 0, 0, Math.PI / 2, 0);
  const mk = o => spøkelse ? new T.MeshBasicMaterial({ color: C.krem, transparent: true, opacity: .42, depthWrite: false }) : new T.MeshLambertMaterial({ vertexColors: true, ...o });
  kropp.add(new T.Mesh(b.ferdig(), mk()));
  const h = new Bygg(); h.geo(new T.IcosahedronGeometry(.25, 2), hjelm).geo(new T.CylinderGeometry(.254, .254, .07, 16), k, 0, .07, 0).boks(.12, .13, .36, m, .18, -.01, 0);
  const hode = new T.Mesh(h.ferdig(), mk()); hode.position.set(-.38, 1.08, 0); kropp.add(hode);
  if (!spøkelse) {
    const nt = lerret(64, 64, (c) => { c.fillStyle = F.krem; c.fillRect(0, 0, 64, 64); c.fillStyle = F.mørk; skriv(c, String(nr), 31, 35, 56, 50); }), mm = new T.MeshLambertMaterial({ map: nt });
    const p1 = new T.Mesh(new T.PlaneGeometry(.44, .34), mm); p1.position.set(-1.14, .3, 0); p1.rotation.y = -Math.PI / 2;
    const p2 = new T.Mesh(new T.PlaneGeometry(.34, .34), mm); p2.position.set(.96, .465, 0); p2.rotation.set(-Math.PI / 2, 0, -Math.PI / 2); p2.rotation.order = 'YXZ'; p2.rotation.set(-1.25, Math.PI / 2, 0); kropp.add(p1, p2);
  }
  const hg = new Bygg(), r = .19; hg.geo(new T.CylinderGeometry(r, r, .22, 12), spøkelse ? C.krem : m, 0, 0, 0, Math.PI / 2).geo(new T.CylinderGeometry(.1, .1, .24, 6), k, 0, 0, 0, Math.PI / 2).boks(.05, .1, .245, farge, .05, 0, 0); const hgg = hg.ferdig(), hm = mk();
  const hjul = [[.78, .6], [.78, -.6], [-.78, .62], [-.78, -.62]].map(([x, z], i) => { const s = new T.Group(), w = new T.Mesh(hgg, hm); w.scale.setScalar(i > 1 ? 1.12 : 1); s.position.set(x, r * (i > 1 ? 1.12 : 1), z); s.add(w); g.add(s); return [s, w]; });
  if (!spøkelse) g.traverse(o => { if (o.isMesh) { o.castShadow = true; } });
  g.scale.setScalar(1.18); g.rotation.order = 'YZX'; kropp.rotation.order = 'YZX';
  return { g, kropp, hode, sett(o) { // x y z h slip styr i rull luft
    g.position.set(o[0], o[1] + .05, o[2]); const st = 3, sl = (hoyde(o[6] + st) - hoyde(o[6] - st)) / (2 * st * M); g.rotation.set(0, -o[3], o[7] != null ? o[7] : Math.atan(sl));
    kropp.rotation.x = klem(o[4] * .012 + o[5] * .035, -.12, .12); hode.rotation.x = -kropp.rotation.x * 1.5; hode.rotation.y = -o[5] * .4;
    for (let i = 0; i < 4; i++) { hjul[i][0].rotation.y = i < 2 ? -(o[5] * .42 - klem(o[4] * .06, -.5, .5)) : 0; hjul[i][1].rotation.z = -o[8]; }
  } };
}

/* ---------- svidd gummi ---------- */
class Spor {
  constructor(sc, maks) {
    this.maks = maks; this.n = 0; this.fast = 0; const g = this.g = new T.BufferGeometry();
    this.p = new T.BufferAttribute(new Float32Array(maks * 12), 3).setUsage(T.DynamicDrawUsage); this.c = new T.BufferAttribute(new Float32Array(maks * 16), 4).setUsage(T.DynamicDrawUsage);
    const ix = new Uint32Array(maks * 6); for (let i = 0; i < maks; i++) ix.set([0, 1, 2, 1, 3, 2].map(v => v + i * 4), i * 6);
    g.setIndex(new T.BufferAttribute(ix, 1)); g.setAttribute('position', this.p); g.setAttribute('color', this.c); g.setDrawRange(0, 0);
    const m = this.m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); m.frustumCulled = false; m.renderOrder = 1; sc.add(m);
  }
  legg(q, k, i, styrke) { // q: minne per hjulpar, k: [x,z,h]
    if (styrke <= 0) { q.på = false; return; }
    const cx = Math.cos(k[2]), cz = Math.sin(k[2]), nå = [];
    for (const s of [-.73, .73]) { const x = k[0] - cx * .92 - cz * s, z = k[1] - cz * .92 + cx * s; nå.push([x, z]); }
    if (!q.på) { q.på = true; q.f = nå; q.k = null; q.a = 0; return; }
    const dx = nå[0][0] - q.f[0][0], dz = nå[0][1] - q.f[0][1], l = Math.hypot(dx, dz); if (l < .22) return; if (l > 4) { q.f = nå; q.k = null; return; }
    const nx = -dz / l * .115, nz = dx / l * .115, kant = [], y0 = hoyde(i) + .058;
    nå.forEach((p, w) => {
      const a = q.k ? q.k[w] : [q.f[w][0] + nx, q.y ?? y0, q.f[w][1] + nz, q.f[w][0] - nx, q.y ?? y0, q.f[w][1] - nz], b = [p[0] + nx, y0, p[1] + nz, p[0] - nx, y0, p[1] - nz]; kant.push(b);
      const j = this.n++; if (this.n >= this.maks) this.n = this.fast;
      this.p.array.set([...a, ...b], j * 12); for (let v = 0; v < 4; v++) this.c.array.set([.012, .002, .009, v < 2 ? q.a : styrke], j * 16 + v * 4);
      this.p.addUpdateRange(j * 12, 12); this.c.addUpdateRange(j * 16, 16); this.topp = Math.max(this.topp || 0, j + 1);
    });
    this.p.needsUpdate = this.c.needsUpdate = true; this.g.setDrawRange(0, this.topp * 6); q.f = nå; q.k = kant; q.a = styrke; q.y = y0;
  }
}
const svi = s => klem((Math.abs(s) - 1.1) / 4.5, 0, .84);

/* ---------- alt sammen ---------- */
export function lagSpill(canvas, cb, valg = {}) {
  const liten = valg.liten, demo = valg.demo;
  const ren = new T.WebGLRenderer({ canvas, antialias: !liten || devicePixelRatio < 2, powerPreference: 'high-performance' });
  ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; ren.toneMapping = T.NoToneMapping;
  const sc = new T.Scene(); sc.background = C.oker2; sc.fog = new T.Fog(C.oker2, 70, 210);
  const cam = new T.PerspectiveCamera(45, 1, .3, 320);
  sc.add(new T.HemisphereLight('#fff3df', '#d98d63', 1.75));
  const sol = new T.DirectionalLight('#ffe9c4', 2.3); sol.position.set(-46, 44, 34); sol.castShadow = true;
  sol.shadow.mapSize.setScalar(liten ? 2048 : 4096); Object.assign(sol.shadow.camera, { left: -66, right: 66, top: 46, bottom: -46, near: 5, far: 150 }); sol.shadow.bias = -.0006; sol.shadow.normalBias = .05; sc.add(sol);
  const H = hall(sc, liten), spor = new Spor(sc, liten ? 5000 : 9000);

  /* reprise av innspilte runder, brukt til turen, filmen og de gamle sporene */
  const rep = huslap(1.05), spøk0 = huslap(.86), TR = rep.o.length / HZ;
  const les = (o, t, løkke) => { const n = o.length, f = t * HZ; let i = Math.floor(f), u = f - i; if (løkke) i = ((i % n) + n) % n; else if (i >= n - 1) { i = n - 2; u = 1; } const a = o[i], b = o[(i + 1) % n]; let di = b[6] - a[6]; if (di < -N / 2) di += N; return [bland(a[0], b[0], u), bland(a[1], b[1], u), bland(a[2], b[2], u), a[3] + vinkel(b[3] - a[3]) * u, bland(a[4], b[4], u), bland(a[5], b[5], u), a[6] + di * u]; };
  const rulle = o => { let s = 0; o.forEach((a, i) => { const b = o[(i + 1) % o.length]; a[8] = s; s += Math.hypot(b[0] - a[0], b[2] - a[2]) / .2; }); };
  rulle(rep.o); rulle(spøk0.o);
  for (const [fl, sk] of [[1.05, 0], [.97, .5], [1.2, -.4], [1.12, .9]]) { const q = {}; const L = huslap(fl).o; L.forEach(a => spor.legg(q, [a[0] - Math.sin(a[3]) * sk, a[2] + Math.cos(a[3]) * sk, a[3]], a[6], svi(a[4]) * .8)); }
  { // noen har øvd seg på smultringer foran brua
    const q = {}; for (let u = 0; u < 34; u += .06) spor.legg(q, [36.5 + Math.cos(u) * (1.1 + u * .012) , -16.5 + Math.sin(u) * (1.1 + u * .012), u + 2.1], 0, .0 + .7); }
  spor.fast = spor.n;

  const FN = demo ? 8 : 4, farger = demo ? Array(8).fill([C.rød, C.krem, 7]) : [[C.rød, C.krem, 7], [C.krem, C.rød, 12], [C.rosa, C.plomme, 3], [C.oker, C.blå2, 24]];
  const feltet = farger.map(f => lagKart(...f)); feltet.forEach(k => sc.add(k.g));
  const din = lagKart(C.rød, C.krem, 7), spk = lagKart(C.krem, C.krem, 0, true); sc.add(din.g, spk.g); din.g.visible = spk.g.visible = false;

  // røyk
  const RØ = 260, røyk = new T.InstancedMesh(new T.IcosahedronGeometry(.5, 1), new T.MeshLambertMaterial({ color: '#fff4e2', flatShading: true, emissive: '#6d5a4c' }), RØ), mt = new T.Matrix4(), q0 = new T.Quaternion(), v0 = new T.Vector3(), v1 = new T.Vector3(); røyk.frustumCulled = false; sc.add(røyk);
  let ri = 0; const settRøyk = (x, y, z, s) => { if (ri >= RØ) return; q0.setFromEuler(new T.Euler(x * 3, z * 2, s * 5)); mt.compose(v0.set(x, y, z), q0, v1.setScalar(s)); røyk.setMatrixAt(ri++, mt); };
  const røykFerdig = () => { røyk.count = ri; røyk.instanceMatrix.needsUpdate = true; ri = 0; };
  const pust = (a) => a <= 0 || a >= 1 ? 0 : (a < .25 ? a / .25 : 1 - (a - .25) / .75);

  /* løse dekk */
  const løse = [], ST = [168, 204, 238, 268, 300, 510, 540, 578, 640, 664, 32, 128];
  for (const i of ST) { const s = Math.sign(K[i] || 1) * (HALV + .42); const p = pt(i, s); for (let k = 0; k < 3; k++) løse.push({ x0: p[0], z0: p[2], k, i0: i, f: løse.length }); }
  const nullstillDekk = () => løse.forEach(d => Object.assign(d, { x: d.x0, z: d.z0, y: .2 + d.k * .33, vx: 0, vy: 0, vz: 0, i: d.i0, prog: 0, side: 0, våken: false, rx: 0, rz: 0, wx: 0, wz: 0, ry: 0 }));
  nullstillDekk();
  const lm = new T.InstancedMesh(H.dekk, new T.MeshLambertMaterial({ flatShading: true }), løse.length); lm.castShadow = lm.receiveShadow = true; lm.frustumCulled = false; løse.forEach((d, i) => lm.setColorAt(i, d.k === 1 ? C.krem : d.k ? C.rød : C.mørk)); sc.add(lm);
  const eu = new T.Euler(), tegnDekk = () => { løse.forEach((d, i) => { q0.setFromEuler(eu.set(d.rx, d.ry, d.rz)); mt.compose(v0.set(d.x, d.y, d.z), q0, v1.setScalar(1.05)); lm.setMatrixAt(i, mt); }); lm.instanceMatrix.needsUpdate = true; };
  tegnDekk();
  function dekkSteg(k, dt) {
    let traff = 0;
    for (const d of løse) {
      const dx = d.x - k.x, dz = d.z - k.z, e = dx * dx + dz * dz;
      if (e < 1.5 && Math.abs(d.y - k.y) < 1.3) {
        const l = Math.sqrt(e) || .1, nx = dx / l, nz = dz / l, rel = (k.vx - d.vx) * nx + (k.vz - d.vz) * nz;
        if (rel > 0) { const h = .75 + d.k * .25; d.vx += nx * rel * h + k.vx * .18; d.vz += nz * rel * h + k.vz * .18; d.vy = Math.min(6, 1 + rel * (.12 + d.k * .1)); d.wx = (dz + .3) * rel * .8; d.wz = -(dx + .2) * rel * .8; d.våken = true; k.vx *= .985; k.vz *= .985; traff = Math.max(traff, rel); }
        d.x = k.x + nx * 1.23; d.z = k.z + nz * 1.23;
      }
      if (!d.våken) { if (d.k && løse[d.f - d.k].våken) { d.våken = true; } else continue; }
      d.vy -= 13 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; d.rx += d.wx * dt; d.rz += d.wz * dt; finn(d);
      const mx = VEGG - .45; if (Math.abs(d.side) > mx) { const j = mod(Math.round(d.i)), s = Math.sign(d.side), nx = -TZ[j] * s, nz = TX[j] * s, u = Math.abs(d.side) - mx; d.x -= nx * u; d.z -= nz * u; const vn = d.vx * nx + d.vz * nz; if (vn > 0) { d.vx -= nx * vn * 1.5; d.vz -= nz * vn * 1.5; } }
      const g = hoyde(d.i) + .2; if (d.y < g) { d.y = g; d.vy = d.vy < -1.5 ? -d.vy * .42 : 0; const f = Math.exp(-2.2 * dt); d.vx *= f; d.vz *= f; const r = Math.exp(-7 * dt); d.wx *= r; d.wz *= r; d.rx = vinkel(d.rx) * Math.exp(-6 * dt); d.rz = vinkel(d.rz) * Math.exp(-6 * dt); }
    }
    return traff;
  }

  /* kamera */
  let W = 1, Hø = 1, pr = 1, hev = valg.hev ?? .17, port = false, ønsketPr = 1;
  const mål = new T.Vector3(), se = new T.Vector3();
  function str() { const r = canvas.getBoundingClientRect(); W = Math.max(2, r.width); Hø = Math.max(2, r.height); port = W < Hø * .8; ønsketPr = Math.min(devicePixelRatio || 1, liten ? 1.5 : 2, demo ? 1 : 9); pr = Math.min(pr === 1 && !str.én ? ønsketPr : pr, ønsketPr); str.én = 1; ren.setPixelRatio(pr); ren.setSize(W, Hø, false); cam.aspect = W / Hø; }
  const linse = (fov, løft) => { cam.fov = port ? Math.min(92, fov * 1.45) : fov; if (løft > .001) cam.setViewOffset(W, Hø, 0, Hø * løft, W, Hø); else cam.clearViewOffset(); cam.updateProjectionMatrix(); };
  const jevn = u => u * u * (3 - 2 * u);
  const TUR = [
    (u, k) => { const a = 1.02 + u * .34; mål.set(Math.cos(a) * 52, 24 - u * 5, Math.sin(a) * 46); se.set(3, 0, -1); return port ? 56 : 40; },
    (u, k) => { const p = k[0], a = p[3] + 2.55 - u * .7; mål.set(p[0] + Math.cos(a) * 7.5, p[1] + 1.9 + u * 1.2, p[2] + Math.sin(a) * 7.5); se.set(p[0], p[1] + .7, p[2]); return 48; },
    (u, k) => { mål.set(-22 + u * 7, 5.6, 25 - u * 12); se.set(bland(-6, -3, u), 1.4, bland(2, -2, u)); return 46; },
    (u, k) => { const p = k[1], b = les(rep.o, tt + TR / 4 - .55, true); mål.set(b[0], b[1] + 5.4, b[2]); se.set(p[0], p[1] + .4, p[2]); return 52; },
    (u, k) => { const a = -.5 + u * .4; mål.set(36 + Math.cos(a) * 17, 7.5 + u * 2, 0 + Math.sin(a) * 17 + 6); se.set(30, 0, -2); return 50; },
  ];
  let tt = 0; const DUR = 8;
  function tegnFelt(t, rate) {
    const ks = feltet.map((f, n) => { const o = les(rep.o, t + n * TR / FN, true); o[8] = o[6] * M / .2; f.sett(o); f.g.visible = true; return o; });
    // røyken regnes ut fra tida, så løkka blir helt lik hver gang
    for (let n = 0; n < FN; n++) { const tn = t + n * TR / FN, st = TR / 560, b = Math.floor(tn / st); for (let j = 0; j < 17; j++) { const t0 = (b - j) * st, a = (tn - t0) / .72, o = les(rep.o, t0, true), sl = svi(o[4]); if (sl > .2 && a < 1) { const s = j % 2 ? .7 : -.7, cx = Math.cos(o[3]), cz = Math.sin(o[3]); settRøyk(o[0] - cx * 1.1 - cz * s, o[1] + .25 + a * .7, o[2] - cz * 1.1 + cx * s, pust(a) * (.28 + sl * .62)); } } }
    return ks;
  }
  function tur(t, sv) {
    tt = t; const ks = tegnFelt(t); røykFerdig(); H.folkeliv(t);
    const n = sv != null ? sv : Math.floor(t / DUR) % TUR.length, u = sv != null ? .5 : (t % DUR) / DUR, fov = TUR[n](u, ks); cam.position.copy(mål); cam.up.set(0, 1, 0); linse(fov, hev); cam.lookAt(se);
  }
  function film(t) { // 6 s løkke: åtte like kart flytter seg to plasser hver
    const u = ((t % 6) + 6) % 6 / 6, ks = tegnFelt(u * TR / 4 + valg.fase); røykFerdig(); H.folkeliv(u * 2 * 3 % 6);
    const s = Math.sin(u * Math.PI * 2), c = Math.cos(u * Math.PI * 2); mål.set(38 + s * 4, 10.5 + c * 1.6, 35 - c * 2.5); se.set(23 + s * 1.5, .2, 3); cam.position.copy(mål); linse(44, hev); cam.lookAt(se); void ks; ren.render(sc, cam);
  }

  /* spillet */
  const inn = { venstre: 0, høyre: 0, gass: 0, brems: 0, sladd: 0, analog: null, auto: false };
  let modus = 'tur', k = null, kq = {}, klokke = 0, ned = 0, runde = 0, opp = [], linje = [], beste = null, spøk = { tid: spøk0.tid, o: spøk0.o, navn: 'huset' }, sTid = 0, rest = 0, puster = [], rist = 0, kh = 0, over = 0, pilot = null, gRull = 0, visPitch = 0, vl = null;
  const kp = new T.Vector3(), ks_ = new T.Vector3(); let kf = 60, turPos = new T.Vector3(), turSe = new T.Vector3(), turFov = 45, sladdPoeng = 0;
  function start() {
    turPos.copy(cam.position); turSe.copy(se); turFov = port ? cam.fov / 1.45 : cam.fov;
    modus = 'ned'; k = nyKart(); kq = {}; klokke = 0; ned = 3.2; runde = -1; opp = []; rest = 0; puster = []; kh = k.h; over = 0; sTid = 0; vl = null;
    feltet.forEach(f => f.g.visible = false); din.g.visible = true; spk.g.visible = false; nullstillDekk(); H.tegnTavle('KLAR?'); plasser(0, true); gå();
  }
  function stopp() { if (modus === 'tur') return; modus = 'tur'; din.g.visible = spk.g.visible = false; H.lamper.forEach(l => l.material.color.copy(C.mørk)); H.tegnTavle('SVIDD GUMMI'); lyd.stille(); nullstillDekk(); tegnDekk(); Object.assign(inn, { venstre: 0, høyre: 0, gass: 0, brems: 0, sladd: 0, analog: null }); turT = 0; }
  function plasser(dt, straks) {
    const fart = Math.hypot(k.vx, k.vz), vh = fart > 3 ? Math.atan2(k.vz, k.vx) : k.h, øns = k.h + vinkel(vh - k.h) * .55;
    kh += vinkel(øns - kh) * (straks ? 1 : 1 - Math.exp(-dt * 5.2)); const av = 4.7 + fart * .055, h = 2.5 + (port ? .5 : 0);
    const cy = k.luft ? k.y * .5 + hoyde(k.i) * .5 : k.y; kp.set(k.x - Math.cos(kh) * av, 0, k.z - Math.sin(kh) * av);
    const by = hoyde(k.i - av / M), ny = Math.max(cy + h, by + 1.5); plasser.y = straks ? ny : bland(plasser.y, ny, 1 - Math.exp(-dt * 7)); kp.y = plasser.y;
    const u = Math.abs(vinkel((k.i - UNDER) / N * Math.PI * 2)) * N / Math.PI / 2 * M; if (u < 14 && k.y < 1) kp.y = Math.min(kp.y, bland(2.2, 3.2, klem((u - 9) / 5, 0, 1)));
    ks_.set(k.x + Math.cos(kh) * 4.2, plasser.y - h + .35, k.z + Math.sin(kh) * 4.2); kf = bland(kf, 58 + (valg.rolig ? 0 : fart * .85), straks ? 1 : 1 - Math.exp(-dt * 3));
    if (rist > .01 && !valg.rolig) { kp.x += (Math.random() - .5) * rist * .22; kp.y += (Math.random() - .5) * rist * .22; rist *= Math.exp(-dt * 9); }
  }
  function lesInn() {
    if (pilot) return pilot(k);
    const st = inn.analog != null ? inn.analog : inn.høyre - inn.venstre;
    return { styr: st, gass: inn.gass || (inn.auto && !inn.brems), brems: inn.brems, sladd: inn.sladd, hjelp: inn.auto ? 1.5 : 0 };
  }
  function spill(dt) {
    if (modus === 'ned') { const f = Math.ceil(ned); ned -= dt; const n = Math.ceil(ned); if (n !== f && n < 3) lyd.pip(n <= 0); H.lamper.forEach((l, i) => l.material.color.copy(ned <= 0 ? C.krem : ned < 3 - i * .9 ? C.rød : C.mørk)); cb.ned?.(Math.max(0, n)); if (ned <= 0) { modus = 'kjør'; H.tegnTavle('KJØR!'); } }
    rest += dt; const sv = lesInn();
    while (rest >= DT) {
      rest -= DT; if (modus !== 'kjør') continue;
      const før = Math.floor((k.prog - START) / N), fp = k.prog; steg(k, sv); const traff = dekkSteg(k, DT);
      if (k.smell > 1.5) { rist = Math.min(1.2, k.smell * .12); lyd.dunk(k.smell); } if (k.dunk > 2) { rist = .5; lyd.dunk(3); } if (traff > 2) { rist = Math.max(rist, .35); lyd.dunk(traff * .6); }
      if (runde >= 0) { klokke += DT; sTid += DT; const nn = klokke * HZ | 0; if (nn >= opp.length) { opp.push([k.x, k.y, k.z, k.h, k.slip, k.styr, k.i]); } if (Math.abs(k.slip) > 2 && !k.luft) sladdPoeng += k.fart * DT; }
      const etter = Math.floor((k.prog - START) / N);
      if (etter > før && etter > runde) {
        const u = (k.prog - (etter * N + START)) / Math.max(.001, k.prog - fp), rt = klokke - u * DT;
        if (runde >= 0) { const o = opp; rulle(o); const ny = !beste || rt < beste.tid, res = { tid: rt, linje: o.map(a => [a[0], a[2], a[4]]), sladd: Math.round(sladdPoeng), ny, slo: rt < spøk.tid, spøk: spøk.navn, diff: rt - spøk.tid }; if (ny) { beste = res; if (rt < spøk.tid || spøk.navn !== 'huset') spøk = { tid: rt, o, navn: 'deg selv' }; } H.tegnTavle(rt.toFixed(2).replace('.', ',')); cb.runde?.(res); lyd.pip(true); }
        runde = etter; klokke = u * DT; sTid = klokke; opp = [[k.x, k.y, k.z, k.h, k.slip, k.styr, k.i]]; sladdPoeng = 0; spk.g.visible = true;
      }
      // spor og røyk
      const spinn = sv.gass && k.fart < 5 && k.fart > .2 ? .5 : sv.brems && k.fart > 6 ? .42 : 0, st = k.luft ? 0 : Math.max(svi(k.slip), spinn); spor.legg(kq, [k.x, k.z, k.h], k.i, st);
      k.røyk = (k.røyk || 0) + DT * (st > .3 ? 34 : 0); if (k.røyk > 1) { k.røyk = 0; const s = Math.random() < .5 ? -.7 : .7, cx = Math.cos(k.h), cz = Math.sin(k.h); puster.push([k.x - cx * 1.15 - cz * s, k.y + .22, k.z - cz * 1.15 + cx * s, 0, .16 + st * .5, k.vx * .12, k.vz * .12]); }
    }
    let pit = Math.atan((hoyde(k.i + 3) - hoyde(k.i - 3)) / (6 * M)) * Math.cos(vinkel(k.h - Math.atan2(TZ[mod(Math.round(k.i))], TX[mod(Math.round(k.i))]))); if (k.luft) pit = k.vy * .03; visPitch = bland(visPitch, pit, 1 - Math.exp(-dt * 14));
    din.sett([k.x, k.y, k.z, k.h, k.slip, k.styr, k.i, visPitch, k.hjul]);
    if (runde >= 0 && sTid < spøk.tid) { const o = les(spøk.o, sTid); o[8] = o[6] * 2.5; spk.sett(o); const d = Math.hypot(o[0] - k.x, o[2] - k.z); spk.g.visible = d > 2.4; } else spk.g.visible = false;
    puster = puster.filter(p => (p[3] += dt / .6) < 1); puster.forEach(p => { p[0] += p[5] * dt; p[2] += p[6] * dt; settRøyk(p[0], p[1] + p[3] * .9, p[2], pust(p[3]) * p[4]); }); røykFerdig(); tegnDekk(); H.folkeliv(sekT);
    plasser(dt); over = Math.min(1, over + dt / 1.5); const u = jevn(over);
    cam.position.lerpVectors(turPos, kp, u); if (u < 1) cam.position.y += Math.sin(u * Math.PI) * 5; se.lerpVectors(turSe, ks_, u); linse(bland(turFov, port ? kf / 1.22 : kf, u), hev * (1 - u)); cam.up.set(0, 1, 0); cam.lookAt(se); if (u === 1 && !valg.rolig) cam.rotateZ(klem(-k.st * .012 * Math.min(1, k.fart / 10), -.03, .03));
    lyd.motor(k, sv);
    cb.bilde?.({ tid: runde >= 0 ? klokke : 0, runde, kmt: Math.abs(k.fart) * 3.6, x: k.x, z: k.z, sx: spk.g.visible ? spk.g.position.x : null, sz: spk.g.position.z, sladd: k.sladd, feilvei: Math.abs(vinkel(k.h - Math.atan2(TZ[mod(Math.round(k.i))], TX[mod(Math.round(k.i))]))) > 2 && k.fart > 2, spøk, beste });
  }

  /* lyd, av til noen skrur den på */
  const lyd = (() => {
    let ac, mo, mo2, mg, sg, på = false, ut;
    const lag = () => { ac = new (window.AudioContext || window.webkitAudioContext)(); ut = ac.createGain(); ut.gain.value = .5; ut.connect(ac.destination); mg = ac.createGain(); mg.gain.value = 0; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; mo = ac.createOscillator(); mo.type = 'sawtooth'; mo2 = ac.createOscillator(); mo2.type = 'square'; mo.connect(lp); mo2.connect(lp); lp.connect(mg); mg.connect(ut); mo.start(); mo2.start(); const b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(); s.buffer = b; s.loop = true; const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1500; bp.Q.value = 5; sg = ac.createGain(); sg.gain.value = 0; s.connect(bp); bp.connect(sg); sg.connect(ut); s.start(); };
    return { sett(v) { på = v; if (v && !ac) { try { lag(); } catch { på = false; } } ac?.[v ? 'resume' : 'suspend'](); }, stille() { if (ac) { mg.gain.setTargetAtTime(0, ac.currentTime, .05); sg.gain.setTargetAtTime(0, ac.currentTime, .05); } },
      motor(k, i) { if (!på || !ac) return; const t = ac.currentTime, f = 48 + Math.abs(k.fart) * 7.5 + (i.gass ? 10 : 0); mo.frequency.setTargetAtTime(f, t, .05); mo2.frequency.setTargetAtTime(f * .5, t, .05); mg.gain.setTargetAtTime(i.gass ? .16 : .08, t, .06); sg.gain.setTargetAtTime(k.luft ? 0 : svi(k.slip) * .3, t, .04); },
      pip(h) { if (!på || !ac) return; const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = h ? 880 : 440; g.gain.setValueAtTime(.2, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + (h ? .5 : .18)); o.connect(g); g.connect(ut); o.start(); o.stop(ac.currentTime + .5); },
      dunk(s) { if (!på || !ac) return; const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(120, ac.currentTime); o.frequency.exponentialRampToValueAtTime(35, ac.currentTime + .15); g.gain.setValueAtTime(Math.min(.5, .08 * s), ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + .2); o.connect(g); g.connect(ut); o.start(); o.stop(ac.currentTime + .2); } };
  })();

  /* løkka: står stille når den ikke synes */
  let synlig = true, raf = 0, sist = 0, turT = valg.fase || 0, sekT = 0, treg = 0, antB = 0;
  function bilde(nå) {
    raf = 0; const dt = Math.min(.1, (nå - (sist || nå - 16)) / 1000); const ms = nå - sist; sist = nå; sekT += dt;
    if (modus === 'tur') { turT += dt; tur(turT); } else spill(dt);
    ren.render(sc, cam);
    // for tungt? senk oppløsningen litt etter litt
    if (ms > 0 && ms < 400) { treg += ms; if (++antB >= 45) { const s = treg / antB; if (s > 23 && pr > .7) { pr = Math.max(.7, pr * .82); ren.setPixelRatio(pr); ren.setSize(W, Hø, false); if (s > 40 && ren.shadowMap.enabled && pr < .9 && !sol.userData.lav) { sol.userData.lav = 1; sol.shadow.mapSize.setScalar(1024); sol.shadow.map?.dispose(); sol.shadow.map = null; } } treg = antB = 0; } }
    gå();
  }
  function gå() { if (!raf && synlig && !demo && !document.hidden && !(valg.rolig && modus === 'tur')) raf = requestAnimationFrame(bilde); }
  function still() { tur(5, 0); ren.render(sc, cam); }
  str(); if (valg.rolig) still();
  document.addEventListener('visibilitychange', () => { sist = 0; if (document.hidden) { cancelAnimationFrame(raf); raf = 0; lyd.stille(); } else gå(); });
  return {
    inn, lyd, start, stopp: () => { stopp(); if (valg.rolig) still(); }, film, gå, løse, str() { str(); if (valg.rolig && modus === 'tur') still(); },
    synlig(v) { synlig = v; sist = 0; if (v) gå(); else { cancelAnimationFrame(raf); raf = 0; lyd.stille(); } }, hev(v) { hev = v; },
    tilstand: () => ({ modus, runde, klokke, k, beste, pr, spor: spor.n }), pilot(p) { pilot = p; }, robot, huset: spøk0.tid, info: () => ren.info.render, tur(t, s) { tur(t, s); ren.render(sc, cam); },
  };
}
