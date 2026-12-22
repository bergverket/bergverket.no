import * as THREE from '../lib/three.module.min.js';
import { byggHus, byggTomt, flater, triang, STEG, VARIGHET } from './model.js';

const lin = c => c.map(v => Math.pow(v, 2.2));
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const FARGER = { malmfuru: [.80, .53, .29], tjaere: [.125, .118, .112], rod: [.49, .115, .08], hvit: [.93, .93, .905] };
const LISTER = { malmfuru: [.88, .69, .46], tjaere: [.88, .69, .46], rod: [.95, .95, .93], hvit: [.95, .95, .93] };

/* ---------- biter til én buffer. All flyging skjer i vertex-shaderen ---------- */
function bak(biter) {
  const A = { position: [], normal: [], aPivot: [], aFly: [], aExp: [], aTid: [], aSpinn: [], aLogg: [], aCol: [], aMat: [], aKant: [] }, idx = [];
  let n = 0, fro = 7;
  const r = () => { fro = (fro * 16807) % 2147483647; return fro / 2147483647; };
  const landing = [];
  for (const b of biter) {
    const [, s0, s1] = STEG[b.steg], t0 = s0 + Math.min(1, b.t) * (s1 - s0 - .004), { u, v, n: nn } = b.f;
    landing.push(t0 + VARIGHET * .8);
    let ak, p1, p2;
    if (b.langs === 'v') [ak, p1, p2] = [v, u, nn]; else if (b.langs === 'n') [ak, p1, p2] = [nn, u, v]; else if (b.langs === 'u') [ak, p1, p2] = [u, v, nn];
    else { const l = Math.hypot(...b.langs), a = b.langs[0] / l, c = b.langs[1] / l; ak = u.map((x, i) => x * a + v[i] * c); p1 = u.map((x, i) => -x * c + v[i] * a); p2 = nn; }
    const fl = flater(b), c = [0, 0, 0]; let m = 0;
    for (const p of [...fl[0].p, ...fl[1].p]) { c[0] += p[0]; c[1] += p[1]; c[2] += p[2]; m++; }
    c.forEach((_, i) => c[i] /= m);
    const la = r() * 40, l1 = (r() - .5) * (b.langs === 'n' ? .02 : .12), l2 = b.langs === 'n' ? (r() - .5) * .02 : .03 + r() * .09, col = lin(b.col);
    for (const f of fl) {
      const xs = f.uv.map(p => p[0]), ys = f.uv.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
      const rund = b.poly.length > 9;
      f.p.forEach((p, i) => {
        const d = [p[0] - c[0], p[1] - c[1], p[2] - c[2]];
        A.position.push(...p); A.normal.push(...f.n); A.aPivot.push(...c); A.aFly.push(...b.fly); A.aExp.push(...b.exp); A.aTid.push(t0, 0);
        A.aSpinn.push(...b.spinn); A.aLogg.push(dot(d, ak) + la, dot(d, p1) + l1, dot(d, p2) + l2); A.aCol.push(...col); A.aMat.push(...b.mat);
        A.aKant.push(...(rund ? [1, 1, 2, 2] : [xs[i] - x0, ys[i] - y0, w, h]));
      });
      const tr = f.p.length === 4 && !f.topp ? [[0, 1, 2], [0, 2, 3]] : (f.uv === b.poly ? triang(f.uv) : triang([...f.uv].reverse()).map(t => t.map(i => f.uv.length - 1 - i).reverse()));
      for (const t of tr) idx.push(n + t[0], n + t[1], n + t[2]);
      n += f.p.length;
    }
  }
  const g = new THREE.BufferGeometry(), str = { aTid: 2, aMat: 4, aKant: 4 };
  for (const k in A) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(A[k]), str[k] || 3));
  g.setIndex(idx);
  g.landing = landing.sort((a, b) => a - b);
  return g;
}

const VERT = `
attribute vec3 aPivot, aFly, aExp, aSpinn, aLogg, aCol; attribute vec2 aTid; attribute vec4 aMat, aKant;
uniform float uT, uExp, uGrense;
varying vec3 vLogg, vCol, vVerd; varying vec4 vMat, vKant;
float stage_l, stage_k; 
void bitTid(){
  float l = clamp((uT - aTid.x) / ${VARIGHET.toFixed(3)}, 0., 1.);
  if (aTid.x >= uGrense) l = 0.;
  float a = clamp(l / .6, 0., 1.), b = clamp((l - .6) / .24, 0., 1.), c = clamp((l - .84) / .16, 0., 1.);
  stage_k = mix(1., .085, 1. - pow(1. - a, 3.)) * (1. - b * b) + .014 * sin(3.1416 * c) * step(.84, l);
  stage_l = l;
}
mat3 rotAv(vec3 s, float k){ float an = length(s) * k; if (an < .0001) return mat3(1.); vec3 u = normalize(s); float c = cos(an), d = sin(an), t = 1. - c;
  return mat3(t*u.x*u.x+c, t*u.x*u.y+d*u.z, t*u.x*u.z-d*u.y, t*u.x*u.y-d*u.z, t*u.y*u.y+c, t*u.y*u.z+d*u.x, t*u.x*u.z+d*u.y, t*u.y*u.z-d*u.x, t*u.z*u.z+c); }
vec3 flytt(vec3 p){
  float s = smoothstep(0., .1, stage_l), r = pow(1. - clamp(stage_l / .6, 0., 1.), 2.) * 3.;
  vec3 q = rotAv(aSpinn, r) * (p - aPivot) * s + aPivot;
  return q + aFly * stage_k + aExp * uExp;
}`;

const TRE = `
varying vec3 vLogg, vCol, vVerd; varying vec4 vMat, vKant;
uniform float uSkala, uFront, uKveld; uniform vec3 uKledA, uKledB, uListA, uListB;
float h3(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float st(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
/* massivt virke: hver planke er skåret ut av en tenkt stokk, så årringene går igjen i endeveden */
vec2 virke(vec3 p){
  p *= uSkala;
  vec2 q = p.yz + (vec2(st(vec3(p.x*.55, 1.7, 3.)), st(vec3(p.x*.55, 9.1, 5.))) - .5) * .075;
  q += (vec2(st(vec3(p.x*1.4, p.yz*9.)), st(vec3(p.x*1.4+7., p.yz*9.))) - .5) * .012;
  float kx = floor(p.x / 1.15), kv = h3(vec3(kx, 3.3, 7.7)) * 6.283; vec2 kd = vec2(cos(kv), sin(kv));
  float kc = (kx + .2 + .6 * h3(vec3(kx, 1.1, 2.2))) * 1.15, r0 = length(q);
  float kdist = length(vec2((p.x - kc) * .8, dot(q, vec2(-kd.y, kd.x)))) / .017 + step(dot(q, kd), 0.) * 9.;
  float kvist = exp(-kdist * kdist * .35);
  float ring = r0 * 58. + kvist * 1.6, w = fwidth(ring), f = fract(ring);
  float sen = smoothstep(.35, .88, f) * (1. - smoothstep(.93, 1., f));
  sen = mix(sen, .3, smoothstep(.25, .8, w));
  float fw = fwidth(p.y) + fwidth(p.z), fib = st(vec3(p.x * 9., p.yz * 420.)) - .5;
  sen += fib * .35 * (1. - smoothstep(.0008, .004, fw));
  sen += (st(vec3(p.x * .35, p.yz * 22.)) - .5) * .34;
  return vec2(sen, smoothstep(.45, .95, kvist));
}`;

function injiser(m, u, dybde) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VERT)
      .replace('#include <begin_vertex>', 'bitTid(); vec3 transformed = flytt(position); vLogg = aLogg; vCol = aCol; vMat = aMat; vKant = aKant; vVerd = position;');
    if (dybde) return;
    s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', 'bitTid(); vec3 objectNormal = rotAv(aSpinn, pow(1. - clamp(stage_l / .6, 0., 1.), 2.) * 3.) * normal;').replace('#include <begin_vertex>', '');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + TRE)
      .replace('#include <color_fragment>', `
        float over = smoothstep(uFront - .12, uFront + .12, vVerd.x - vVerd.z * .35 + (st(vVerd * 5.) - .5) * .5);
        vec3 grunn = vCol; float mk = vMat.y;
        if (mk > .5 && mk < 1.5) grunn = vCol * mix(uKledB, uKledA, over); else if (mk > 1.5 && mk < 2.5) grunn = mix(uListB, uListA, over);
        float vaat = 0.;
        if (vMat.x > .01) { vec2 v = virke(vLogg); float lum = dot(grunn, vec3(.33)); float st1 = vMat.x * mix(.55, 1., smoothstep(.02, .3, lum)) * (1. - .75 * smoothstep(.62, .85, lum));
          grunn *= mix(vec3(1.09, 1.08, 1.06), vec3(.66, .5, .36), clamp(v.x * .62 * st1, 0., 1.)); grunn = mix(grunn, grunn * vec3(.5, .33, .22), v.y * st1 * .75); vaat = v.x; }
        vec2 kd2 = min(vKant.xy, vKant.zw - vKant.xy); float kd1 = min(kd2.x, kd2.y), kw = max(fwidth(vKant.x), fwidth(vKant.y)) + .0001;
        grunn *= 1. - .3 * (1. - smoothstep(0., .004 / uSkala + kw * 1.1, kd1)) * (1. - smoothstep(.02, .07, kw));
        diffuseColor.rgb = grunn;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(vMat.z + (vMat.x > .01 ? (vaat - .3) * -.12 : 0.), .04, 1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vMat.w;')
      .replace('#include <emissivemap_fragment>', 'if (vMat.y > 2.5) totalEmissiveRadiance += vec3(1., .72, .38) * uKveld * 6.;');
  };
  m.customProgramCacheKey = () => dybde ? 'bitdybde' : 'bit';
  return m;
}

export function lagScene(canvas, start) {
  const mobil = matchMedia('(max-width: 820px)').matches;
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, mobil ? 1.5 : 2));
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
  R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1.02;
  const S = new THREE.Scene(), kam = new THREE.PerspectiveCamera(21, 1, 1, 120);

  /* studiolys: stor myk himmel med to lyskasser, bakt til miljøkart */
  {
    const e = new THREE.Scene(), g = new THREE.SphereGeometry(20, 32, 16);
    e.add(new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 v; void main(){ v = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec3 v; void main(){ float h = v.y; vec3 c = mix(vec3(.5,.49,.47), vec3(.8,.86,.93), smoothstep(-.3,.25,h)); c = mix(c, vec3(1.05,1.1,1.18), smoothstep(.2,1.,h)); gl_FragColor = vec4(c, 1.); }' })));
    const boks = (x, y, z, w, h, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(i, i, i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
    boks(-9, 9, 6, 8, 5, 5); boks(11, 5, -3, 3, 9, 3);
    const p = new THREE.PMREMGenerator(R); S.environment = p.fromScene(e, .03).texture; p.dispose();
  }

  const U = { uT: { value: 1 }, uExp: { value: 0 }, uGrense: { value: 9 }, uSkala: { value: 1 }, uFront: { value: 99 }, uKveld: { value: 0 }, uKledA: { value: new THREE.Color() }, uKledB: { value: new THREE.Color() }, uListA: { value: new THREE.Color() }, uListB: { value: new THREE.Color() } };
  const sett = (u, c) => u.value.setRGB(...lin(c));
  const fast = { ...U, uGrense: { value: 9 }, uT: { value: 2 }, uExp: { value: 0 } };
  const mat = u => injiser(new THREE.MeshStandardMaterial({ envMapIntensity: 1 }), u);
  const dyb = u => injiser(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), u, true);
  const glassM = injiser(new THREE.MeshStandardMaterial({ transparent: true, opacity: .34, depthWrite: false, emissive: 0xff9d3a, emissiveIntensity: 0 }), U);
  const husM = new THREE.Mesh(new THREE.BufferGeometry(), mat(U)), glass = new THREE.Mesh(new THREE.BufferGeometry(), glassM);
  husM.customDepthMaterial = dyb(U); husM.castShadow = husM.receiveShadow = true; husM.frustumCulled = glass.frustumCulled = false;
  const tomt = new THREE.Mesh(bak(byggTomt().biter), mat(fast)); tomt.customDepthMaterial = dyb(fast); tomt.castShadow = tomt.receiveShadow = true; tomt.frustumCulled = false;
  S.add(husM, glass, tomt);

  /* skygge fra hele modellen ned på bordet */
  {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d');
    x.filter = 'blur(16px)'; x.fillStyle = 'rgba(28,38,52,.62)'; x.fillRect(48, 48, 160, 160);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(16.3, 13.1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false }));
    m.rotation.x = -Math.PI / 2; m.position.set(.35, -.275, .3); S.add(m);
  }

  const sol = new THREE.DirectionalLight(0xffffff, 3); sol.castShadow = true; sol.shadow.mapSize.set(mobil ? 1536 : 2048, mobil ? 1536 : 2048);
  Object.assign(sol.shadow.camera, { left: -8.4, right: 8.4, top: 9, bottom: -7, near: 2, far: 40 }); sol.shadow.radius = 2.6; sol.shadow.bias = -.0004; sol.shadow.normalBias = .018; sol.shadow.autoUpdate = false;
  const lampe = new THREE.PointLight(0xffa442, 0, 14, 1.7); lampe.castShadow = true; lampe.shadow.mapSize.set(512, 512); lampe.shadow.bias = -.002; lampe.shadow.camera.near = .22; lampe.shadow.radius = 3; lampe.shadow.autoUpdate = false;
  const lampe2 = new THREE.PointLight(0xff9c3c, 0, 6, 1.6); lampe2.castShadow = true; lampe2.shadow.mapSize.set(256, 256); lampe2.shadow.bias = -.003; lampe2.shadow.radius = 3; lampe2.shadow.autoUpdate = false;
  S.add(sol, sol.target, lampe, lampe2); sol.target.position.set(0, 1.4, 0);

  let hus, skitten = true, W = 1, H = 1, geoNr = 0, sistNokkel = '';
  const v3 = new THREE.Vector3();
  const nokkel = { T: 1, exp: 0, kveld: 0, az: .6, el: .3 };

  function nyttHus(cfg) {
    hus = byggHus(cfg);
    husM.geometry.dispose(); glass.geometry.dispose();
    husM.geometry = bak(hus.biter.filter(b => !b.glass)); glass.geometry = bak(hus.biter.filter(b => b.glass));
    lampe.position.set(...hus.lampe); lampe2.position.set(...hus.lampe2); geoNr++; skitten = true;
    return hus;
  }
  function farge(f, straks) {
    if (straks) { sett(U.uKledA, FARGER[f]); sett(U.uKledB, FARGER[f]); sett(U.uListA, LISTER[f]); sett(U.uListB, LISTER[f]); U.uFront.value = 99; }
    else { U.uKledA.value.copy(U.uKledB.value); U.uListA.value.copy(U.uListB.value); sett(U.uKledB, FARGER[f]); sett(U.uListB, LISTER[f]); U.uFront.value = -6; }
    skitten = true;
  }

  const api = {
    R, U, nyttHus, farge, get hus() { return hus; }, get landing() { return husM.geometry.landing; },
    front(v) { U.uFront.value = v; skitten = true; },
    storrelse(w, h) { W = w; H = h; R.setSize(w, h, false); kam.aspect = w / h; skitten = true; },
    /* s: {T, exp, kveld, az, el, ppm, cx, cy, my} ppm = piksler per meter, (cx,cy) = skjermpunktet midten av huset skal ligge på */
    tegn(s) {
      const gr = s.grense || 9; const k = [gr, s.T, s.exp, s.kveld, s.az, s.el, s.ppm, s.cx, s.cy, s.my].map(v => v.toFixed(4)).join() + geoNr;
      if (k === sistNokkel && !skitten) return false;
      const rort = skitten || U.uGrense.value !== gr || nokkel.T !== s.T || nokkel.exp !== s.exp || nokkel.kveld !== s.kveld;
      Object.assign(nokkel, s); sistNokkel = k; skitten = false;
      U.uT.value = s.T; U.uGrense.value = gr; U.uExp.value = s.exp; U.uKveld.value = s.kveld;
      const d = H / (2 * Math.tan(kam.fov * Math.PI / 360) * s.ppm), ce = Math.cos(s.el);
      kam.position.set(Math.sin(s.az) * ce * d, s.my + Math.sin(s.el) * d, Math.cos(s.az) * ce * d); kam.near = Math.max(1, d - 14); kam.far = d + 16;
      kam.setViewOffset(W, H, W / 2 - s.cx, H / 2 - s.cy, W, H); kam.lookAt(0, s.my, 0); kam.updateMatrixWorld();
      const q = s.kveld, dag = 1 - q;
      sol.position.set(-6.5 - q * 5, 11 - q * 7.5, 8.5 - q * 3); sol.intensity = 3.1 * Math.pow(dag, 1.4) + .8 * q;
      sol.color.setRGB(1, .97 - .36 * Math.sin(q * Math.PI) - .42 * q, .92 - .6 * Math.sin(q * Math.PI) - 0 * q); if (q > .7) sol.color.lerp(new THREE.Color(.45, .6, 1), (q - .7) / .3);
      S.environmentIntensity = .74 * dag + .3 * q;
      const paa = Math.max(0, (q - .45) / .55); lampe.intensity = 23 * paa; lampe2.intensity = 9 * paa; glassM.emissiveIntensity = .34 * paa; glassM.opacity = .34 - .12 * paa;
      if (rort) { sol.shadow.needsUpdate = true; if (q > .4) lampe.shadow.needsUpdate = lampe2.shadow.needsUpdate = true; }
      R.render(S, kam);
      return true;
    },
    projiser(p) { v3.set(...p).project(kam); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H]; },

    /* nærbilde av skjøten: hver fjøl tegnes én gang og flyttes siden med CSS */
    fjol(poly, wpx, hpx, mmpx, venstreKant, x0) {
      const u = { ...U, uGrense: { value: 9 }, uT: { value: 2 }, uExp: { value: 0 }, uSkala: { value: 8.5 }, uFront: { value: 99 } }, m = 1 / 1000;
      const b = { steg: 0, t: 0, f: { o: [0, 0, 0], u: [1, 0, 0], v: [0, 1, 0], n: [0, 0, 1] }, poly: poly.map(p => [p[0] * m, p[1] * m]), n0: -.095, n1: 0, langs: 'n', mat: [1, 0, .6, 0], col: venstreKant ? [.9, .72, .49] : [.87, .67, .44], fly: [0, 0, 0], exp: [0, 0, 0], spinn: [0, 0, 0], skra: 0 };
      const g = bak([b]), a = g.attributes.aLogg, px = venstreKant ? -.055 : .07;
      for (let i = 0; i < a.count; i++) { a.setY(i, g.attributes.position.getX(i) - px); a.setZ(i, g.attributes.position.getY(i) + (venstreKant ? .024 : .05)); a.setX(i, a.getX(i) * .4); }
      const s = new THREE.Scene(), me = new THREE.Mesh(g, mat(u)); me.customDepthMaterial = dyb(u); me.castShadow = me.receiveShadow = true; me.frustumCulled = false; s.add(me); s.environment = S.environment; s.environmentIntensity = .62;
      const l = new THREE.DirectionalLight(0xfff6e8, 2.5); l.position.set(-.5, .9, .75); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); Object.assign(l.shadow.camera, { left: -.32, right: .32, top: .3, bottom: -.3, near: .1, far: 3 }); l.shadow.radius = 5; l.shadow.bias = -.0008; s.add(l);
      const w2 = wpx * mmpx * m / 2, h2 = hpx * mmpx * m / 2, c = new THREE.OrthographicCamera(-w2, w2, h2, -h2, .01, 5), v = .3, cx = x0 * m + w2;
      c.position.set(cx, .018 + Math.sin(v) * 2, Math.cos(v) * 2); c.lookAt(cx, .018, 0); c.updateMatrixWorld();
      const pr = R.getPixelRatio(); R.setSize(wpx, hpx, false); R.render(s, c);
      const ut = document.createElement('canvas'); ut.width = Math.round(wpx * pr); ut.height = Math.round(hpx * pr); ut.getContext('2d').drawImage(canvas, 0, 0);
      R.setSize(W, H, false); g.dispose(); skitten = true;
      return ut;
    },
    /* stillbilde av den ferdige skissen, til forespørselen */
    bilde(w, h) {
      const g = { ...nokkel }, gW = W, gH = H;
      W = w; H = h; R.setSize(w, h, false); kam.aspect = w / h; skitten = true;
      api.tegn({ T: 1, grense: 9, exp: 0, kveld: 0, az: .66, el: .24, ppm: Math.min(w / (hus.L + 3.2), h / 6.2), cx: w / 2, cy: h * .53, my: 2.1 });
      const ut = document.createElement('canvas'); ut.width = canvas.width; ut.height = canvas.height; ut.getContext('2d').drawImage(canvas, 0, 0);
      W = gW; H = gH; R.setSize(W, H, false); kam.aspect = W / H; skitten = true; if (g.ppm) api.tegn(g);
      return ut;
    }
  };
  nyttHus(start); farge(start.farge, true);
  return api;
}
