/* Kaffebønnene i heroen. Geometrien formes i kode: flat side med S-formet midtfure,
   hvelvet rygg, og to former (rå og brent) som glir over i hverandre. */
import * as T from '../lib/three.module.min.js';

const PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

function form(nu, nv, brent) {
  const pos = new Float32Array((nu + 1) * (nv + 1) * 3);
  const fure = new Float32Array((nu + 1) * (nv + 1));
  const B = brent
    ? { L: 1.08, W: .80, F: .20, R: .50, dyp: .30, bred: .052, lep: .055 }
    : { L: 1.00, W: .66, F: .15, R: .36, dyp: .17, bred: .026, lep: .03 };
  let i = 0;
  for (let u = 0; u <= nu; u++) {
    const th = u / nu * PI, x = -Math.cos(th);
    const w = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x), 2.25)), .5) * (1 - .055 * x);
    const S = (.085 * Math.sin(x * 2.75) + .02 * Math.sin(x * 7 + 1)) * w;
    for (let v = 0; v <= nv; v++, i++) {
      const t = v / nv * 2 - 1, a = Math.sign(t) * Math.pow(Math.abs(t), 1.85) * PI;
      const s = Math.sin(a), c = Math.cos(a);
      let y = B.W * w * s, z;
      if (c >= 0) {
        const q = Math.abs(s);
        z = B.F * Math.pow(Math.max(0, 1 - Math.pow(q, 2.7)), 1 / 2.1) * Math.pow(w, .8);
        const d = Math.abs(y);
        z += B.lep * Math.exp(-Math.pow((d - .19) / .17, 2)) * w * c;            // leppene på hver side av furen
        const ende = ss(1.0, .86, Math.abs(x));
        const g = Math.exp(-Math.pow(d / B.bred, 1.25));
        z -= B.dyp * g * (.35 + .65 * ende) * Math.pow(w, .7);
        fure[i] = Math.exp(-Math.pow(d / (B.bred * 1.5), 2)) * ende;
        y += S * (1 - q * q);
        // furen ruller innover, så kanten overlapper litt
        y += (y > S ? -1 : 1) * 0;
      } else {
        z = B.R * c * Math.pow(w, .92);
        fure[i] = 0;
      }
      // skjevheter, så ingen bønne ser dreid ut
      const n = .018 * Math.sin(x * 4.1 + a * 2) + .012 * Math.sin(a * 3 - x * 6.3);
      const k = 1 + n * (brent ? 1 : 1.3);
      pos[i * 3] = x * B.L; pos[i * 3 + 1] = y * k; pos[i * 3 + 2] = (z + .05 * (1 - x * x) - .03) * (c < 0 ? k : 1);
    }
  }
  return { pos, fure };
}

function normaler(pos, nu, nv) {
  const N = new Float32Array(pos.length), W = nv + 1;
  const at = (u, v) => { const i = (u * W + ((v % nv) + nv) % nv) * 3; return [pos[i], pos[i + 1], pos[i + 2]]; };
  for (let u = 0; u <= nu; u++) for (let v = 0; v <= nv; v++) {
    const i = (u * W + v) * 3;
    if (u === 0 || u === nu) { N[i] = u ? 1 : -1; continue; }
    const a = at(u + 1, v), b = at(u - 1, v), c = at(u, v + 1), d = at(u, v - 1);
    const e = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], f = [c[0] - d[0], c[1] - d[1], c[2] - d[2]];
    let x = f[1] * e[2] - f[2] * e[1], y = f[2] * e[0] - f[0] * e[2], z = f[0] * e[1] - f[1] * e[0];
    const l = Math.hypot(x, y, z) || 1; N[i] = x / l; N[i + 1] = y / l; N[i + 2] = z / l;
  }
  // sjekk retning mot utsiden på ryggen
  const m = ((nu >> 1) * W) * 3; if (N[m + 2] * pos[m + 2] < 0) for (let i = 0; i < N.length; i++) if (i % (W * 3 * (nu + 1)) >= 0) N[i] = (i < W * 3 || i >= nu * W * 3) ? N[i] : -N[i];
  return N;
}

export function bonneGeo(nu, nv) {
  const A = form(nu, nv, false), R = form(nu, nv, true), g = new T.BufferGeometry();
  const nA = normaler(A.pos, nu, nv), nR = normaler(R.pos, nu, nv);
  g.setAttribute('position', new T.BufferAttribute(A.pos, 3));
  g.setAttribute('normal', new T.BufferAttribute(nA, 3));
  g.setAttribute('pos2', new T.BufferAttribute(R.pos, 3));
  g.setAttribute('nor2', new T.BufferAttribute(nR, 3));
  g.setAttribute('fure', new T.BufferAttribute(A.fure.map((v, i) => Math.max(v, R.fure[i])), 1));
  const idx = [], W = nv + 1;
  for (let u = 0; u < nu; u++) for (let v = 0; v < nv; v++) { const a = u * W + v, b = a + W; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  g.setIndex(idx);
  g.boundingSphere = new T.Sphere(new T.Vector3(), 1.3);
  return g;
}

const STOY = `
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return vn(p)*.55+vn(p*2.1+7.)*.28+vn(p*4.3+3.)*.17;}
`;

// bønnefarger gjennom brenningen: overflate og fure (sølvhinna lyser i lyse brenninger)
const FLATE = [[0, '#7f9a69'], [.18, '#a3a765'], [.34, '#c9a552'], [.48, '#a96c30'], [.58, '#86471f'], [.72, '#642f13'], [.86, '#371a0e'], [1, '#1c0e09']];
const FURE = [[0, '#5c6b45'], [.3, '#8a7438'], [.5, '#c08a4c'], [.62, '#d6a56a'], [.76, '#a8713f'], [.9, '#4a2616'], [1, '#160a06']];
const cA = new T.Color(), cB = new T.Color();
function rampe(R, r, ut) { let i = 0; while (i < R.length - 2 && r > R[i + 1][0]) i++; cA.set(R[i][1]); cB.set(R[i + 1][1]); return ut.copy(cA).lerp(cB, clamp((r - R[i][0]) / (R[i + 1][0] - R[i][0]))); }

export function lagBonner(canvas, { mobil = false } = {}) {
  const rd = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  rd.toneMapping = T.ACESFilmicToneMapping; rd.toneMappingExposure = 1.12;
  rd.shadowMap.enabled = true; rd.shadowMap.type = T.VSMShadowMap;
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 1, 60); cam.position.z = 20;

  // studiolys: egne lysflater blir til omgivelsesrefleks
  const es = new T.Scene(); es.background = new T.Color(.05, .042, .038);
  const flate = (w, h, x, y, z, i, col = '#ffffff') => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(col).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); };
  flate(7, 4, -5, 7, 5, 9, '#fff2de'); flate(1.4, 9, 9, 1, 3, 7, '#ffd9ac'); flate(9, 1.2, 0, -8, 4, 1.6, '#ffb27a'); flate(3, 3, -8, -3, 6, 1.1, '#cfdcff');
  const pm = new T.PMREMGenerator(rd), env = pm.fromScene(es, .025).texture; sc.environment = env; sc.environmentIntensity = .62; pm.dispose();

  const sol = new T.DirectionalLight('#fff0da', 3.1); sol.position.set(-6, 9, 12); sol.castShadow = true;
  sol.shadow.mapSize.setScalar(mobil ? 1024 : 2048); sol.shadow.radius = mobil ? 7 : 11; sol.shadow.blurSamples = 14; sol.shadow.bias = -.0006; sol.shadow.normalBias = .03;
  sc.add(sol, sol.target);
  const kant = new T.DirectionalLight('#ffb070', .9); kant.position.set(9, -3, 5); sc.add(kant);
  const plan = new T.Mesh(new T.PlaneGeometry(60, 40), new T.ShadowMaterial({ opacity: .42, color: '#1a0903' })); plan.position.z = -1.5; plan.receiveShadow = true; sc.add(plan);

  const U = { uR: { value: 0 }, uFlate: { value: new T.Color() }, uFure: { value: new T.Color() } };
  const dypKode = s => { Object.assign(s.uniforms, U, { uF: { value: 1 } }); s.vertexShader = 'uniform float uR;attribute vec3 pos2;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=mix(position,pos2,smoothstep(.36,.74,uR));'); };
  function materiale(fro) {
    const m = new T.MeshPhysicalMaterial({ color: '#fff', roughness: .6, clearcoat: 1, clearcoatRoughness: .3, envMapIntensity: 1 });
    const f = { value: fro };
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U, { uFro: f });
      s.vertexShader = 'uniform float uR;attribute vec3 pos2;attribute vec3 nor2;attribute float fure;varying vec3 vO;varying float vF;\n' + s.vertexShader
        .replace('#include <beginnormal_vertex>', 'float sv=smoothstep(.36,.74,uR);vec3 objectNormal=normalize(mix(normal,nor2,sv));')
        .replace('#include <begin_vertex>', 'vec3 transformed=mix(position,pos2,sv);vO=position;vF=fure;');
      s.fragmentShader = 'uniform mat3 normalMatrix;uniform float uR,uFro;uniform vec3 uFlate,uFure;varying vec3 vO;varying float vF;\n' + STOY + s.fragmentShader
        .replace('#include <color_fragment>', `
          vec3 P=vO*vec3(1.,1.,1.4)+uFro*13.7;
          float grov=fb(P*3.2),fin=fb(P*vec3(9.,17.,17.));
          float brent=smoothstep(.5,.62,uR),mork=smoothstep(.84,1.,uR);
          vec3 kf=uFlate*mix(.72,1.3,grov)*mix(.88,1.12,fin);
          // lys fure med sølvhinne, mørk bunn
          float hinne=smoothstep(.12,.55,vF+(fin-.5)*.35),bunn=smoothstep(mix(.84,.5,mork),1.,vF);
          kf=mix(kf,uFure*mix(.75,1.25,fin),hinne*mix(.75,.9,brent)*(1.-mork*.7));
          kf*=1.-bunn*.8;
          // fine sprekker etter første sprekk: smale rygger i støyen
          float rg=abs(vn(P*vec3(2.1,3.3,3.3)+4.)-.5)*2.;
          float maske=smoothstep(.60,.78,vn(P*2.6+19.))*(1.-smoothstep(.0,.5,mork)*.4);
          float spr=(1.-smoothstep(.0,.032,rg))*maske*brent;
          kf*=1.-spr*.75;
          // rå bønne: matt, litt spettete hinne
          kf=mix(kf,kf*mix(vec3(.86,.9,.8),vec3(1.1,1.08,1.),fb(P*6.)),1.-brent);
          diffuseColor.rgb=kf;`)
        .replace('#include <roughnessmap_fragment>', `
          float olje=smoothstep(.42,.62,fb(P*2.3+30.)+mork*.42-.12)*smoothstep(.78,1.,uR);
          float roughnessFactor=mix(mix(.74,.5,brent),.24,olje)+fin*.12;roughnessFactor=mix(roughnessFactor,.9,hinne*.8);`)
        .replace('#include <normal_fragment_maps>', `
          {float fot=length(fwidth(P)),kF=clamp(1.6-fot*30.,0.,1.);vec2 e=vec2(1.,-1.)*.012;
           #define HB(q) (vn((q)*vec3(4.,8.,8.))*.062+vn((q)*vec3(10.,17.,17.)+5.)*.024+vn((q)*vec3(26.,38.,38.))*.0062*kF*(1.-olje*.8))
           vec3 gr=(e.xyy*HB(P+e.xyy)+e.yyx*HB(P+e.yyx)+e.yxy*HB(P+e.yxy)+e.xxx*HB(P+e.xxx))/(4.*.012*.012);
           vec3 gv=normalMatrix*gr*mix(.55,1.05,brent)*(1.-bunn);
           normal=normalize(normal-(gv-dot(gv,normal)*normal));}`)
        .replace('#include <aomap_fragment>', `
          float sk=1.-smoothstep(.45,1.,vF)*mix(.55,.93,brent);
          reflectedLight.directSpecular*=sk;reflectedLight.indirectSpecular*=sk;reflectedLight.indirectDiffuse*=mix(sk,1.,.35);clearcoatSpecularDirect*=sk;clearcoatSpecularIndirect*=sk;`)
        .replace('#include <clearcoat_normal_fragment_begin>', 'vec3 clearcoatNormal=normalize(mix(nonPerturbedNormal,normal,.55));')
        ;
      // clearcoat settes i lys-delen
      s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n material.clearcoat*=(olje*.95+brent*.12)*(1.-hinne);');
    };
    return m;
  }
  const geo = mobil ? bonneGeo(84, 150) : bonneGeo(120, 210);

  // Plassering: x, y i andel av synlig halvflate, z dybde, s størrelse i andel av kortside, rotasjon
  const BRED = [
    { x: .06, y: -.12, z: .6, s: .40, rx: -.30, ry: .34, rz: .62 },
    { x: -.47, y: .40, z: -.1, s: .19, rx: .42, ry: -.42, rz: -.72 },
    { x: .73, y: .40, z: -.2, s: .20, rx: -.2, ry: -.5, rz: 1.9 },
    { x: -.21, y: -.52, z: 0, s: .14, rx: 2.75, ry: .3, rz: .2 },
    { x: -1.0, y: .66, z: .4, s: .25, rx: .3, ry: .6, rz: 1.1 },
    { x: .40, y: .80, z: -.4, s: .125, rx: .5, ry: .3, rz: -.4 },
    { x: 1.03, y: -.22, z: .5, s: .25, rx: 2.6, ry: -.5, rz: .8 }
  ];
  const SMAL = [
    { x: .0, y: .17, z: .6, s: .50, rx: -.30, ry: .34, rz: .62 },
    { x: -.93, y: .06, z: -.1, s: .25, rx: .42, ry: -.42, rz: -.72 },
    { x: .95, y: .30, z: -.2, s: .27, rx: -.2, ry: -.5, rz: 1.9 },
    { x: .30, y: .78, z: 0, s: .17, rx: .5, ry: .3, rz: -.4 },
    { x: -.98, y: .60, z: .3, s: .28, rx: .3, ry: .6, rz: 1.1 }
  ];
  const bon = [], grp = new T.Group(); sc.add(grp);
  for (let i = 0; i < 7; i++) {
    const m = new T.Mesh(geo, materiale(i * 1.37)); m.castShadow = m.receiveShadow = true;
    const d = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }); d.onBeforeCompile = dypKode; m.customDepthMaterial = d;
    grp.add(m); bon.push({ m, px: 0, py: 0, vx: 0, vy: 0, sx: 0, sy: 0, wx: 0, wy: 0, fall: 0 });
  }

  // sølvhinne-flak som slipper ved første sprekk
  const NF = mobil ? 40 : 90, fg = new T.PlaneGeometry(.16, .1, 3, 2); { const p = fg.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 22) * .025); fg.computeVertexNormals(); }
  const flak = new T.InstancedMesh(fg, new T.MeshStandardMaterial({ color: '#e2b679', roughness: .7, side: T.DoubleSide }), NF); flak.frustumCulled = false; flak.visible = false; sc.add(flak);
  const F = Array.from({ length: NF }, (_, i) => { const h = k => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); }; const a = h(1) * PI * 2, s = 2 + h(2) * 6; return { a, s, vx: Math.cos(a) * s, vy: Math.sin(a) * s + 1.5, vz: 1 + h(3) * 5, r: h(4) * 6, w: 2 + h(5) * 7, k: .5 + h(6) }; });
  const o = new T.Object3D();

  let W = 1, H = 1, hx = 1, hy = 1, L = BRED, smekk = -9;
  function storrelse(w, h, dpr) {
    W = w; H = h; rd.setPixelRatio(dpr); rd.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    hy = Math.tan(cam.fov * PI / 360) * cam.position.z; hx = hy * cam.aspect; L = w / h < .95 ? SMAL : BRED;
    const kort = Math.min(hx, hy * 1.25);
    bon.forEach((b, i) => { const p = L[i]; b.m.visible = !!p; if (!p) return; b.X = p.x * hx; b.Y = p.y * hy; b.S = p.s * kort * (L === SMAL ? .95 : 1); });
    const c = sol.shadow.camera; c.left = -hx * 1.35; c.right = hx * 1.35; c.top = hy * 1.5; c.bottom = -hy * 1.5; c.near = 1; c.far = 40; c.updateProjectionMatrix();
  }
  const pek = { x: 99, y: 99, dx: 0, dy: 0 };
  function tegn(t, dt, r, { demo = false, rolig = false, inn = 1, rull = 0 } = {}) {
    U.uR.value = r; rampe(FLATE, r, U.uFlate.value); rampe(FURE, r, U.uFure.value);
    const svulm = 1 + .10 * ss(.4, .75, r), S = t - smekk;
    const rist = S >= 0 && S < .7 ? Math.exp(-S * 7) : 0;
    bon.forEach((b, i) => {
      const p = L[i]; if (!p) return;
      const fas = i * 1.9, T0 = demo ? t * PI / 3 : t * .55;
      if (!demo && !rolig) {
        const dx = b.X + b.px - pek.x * hx, dy = b.Y + b.py - pek.y * hy, d = Math.hypot(dx, dy), rad = b.S * 1.5 + .6;
        if (d < rad) { const f = (1 - d / rad); b.vx += dx / (d + .2) * f * 9 * dt; b.vy += dy / (d + .2) * f * 9 * dt; b.wx += -pek.dy * f * 7; b.wy += pek.dx * f * 9; }
        b.vx += (-b.px * 16 - b.vx * 4.2) * dt; b.vy += (-b.py * 16 - b.vy * 4.2) * dt; b.px += b.vx * dt; b.py += b.vy * dt;
        b.wx += (-b.sx * 6 - b.wx * 2.2) * dt; b.wy += (-b.sy * 6 - b.wy * 2.2) * dt; b.sx += b.wx * dt; b.sy += b.wy * dt;
      }
      const f = 1 - Math.pow(1 - clamp((inn - i * .05) / .7), 3), fall = rolig ? 0 : (1 - f);
      const liv = rolig ? 0 : 1, sp = rist * Math.sin(S * 60 + fas);
      b.m.position.set(b.X + b.px + sp * .12, b.Y + b.py + Math.sin(T0 + fas) * .07 * liv + fall * hy * 2.2 + rull * (i % 2 ? .9 : .4) * hy * .35, p.z + rist * .5);
      const tr = (r - .5) * (i % 2 ? -.55 : .5);
      b.m.rotation.set(p.rx + Math.sin(T0 * 1 + fas) * .07 * liv + b.sx + fall * 3 + sp * .1 + tr * .3, p.ry + Math.cos(T0 + fas * 2) * .09 * liv + b.sy + tr * .7, p.rz + tr + fall * 2 + rull * (i % 2 ? -.5 : .4));
      b.m.scale.setScalar(b.S * svulm * (1 + rist * .07));
    });
    pek.dx *= .5; pek.dy *= .5;
    flak.visible = S >= 0 && S < 2.2 && !rolig;
    if (flak.visible) { F.forEach((p, i) => { const e = (1 - Math.exp(-S * 2.4)) / 2.4; o.position.set(p.vx * e + bon[0].X, p.vy * e - S * S * 1.3 + bon[0].Y, 1 + p.vz * e); o.rotation.set(p.r + S * p.w, p.r * 2 + S * p.w * .7, p.a); o.scale.setScalar(p.k * clamp((2.2 - S) / .8) * Math.min(1, S * 14)); o.updateMatrix(); flak.setMatrixAt(i, o.matrix); }); flak.instanceMatrix.needsUpdate = true; }
    rd.render(sc, cam);
  }
  return { storrelse, tegn, pek, sprekk: t => { smekk = t; }, rd };
}
