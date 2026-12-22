import { Flora, Plant, harGL, clamp, mix, smooth, rng, norm, lin } from './flora.js';
import { ARTER } from './arter.js';
import { Bukett, INNPAKNING, bukettKamera } from './bukett.js';
import { FERDIGE, START, stilk, utvid } from './buketter.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, DEMO = new URLSearchParams(location.search).has('demo');
const rolig = matchMedia('(prefers-reduced-motion: reduce)'); let ro = rolig.matches; rolig.addEventListener('change', e => { ro = e.matches; scener.forEach(s => s.skitten = true); vekk(); });
const smal = () => innerWidth <= 900, kr = n => n.toLocaleString('nb-NO').replace(/\u00a0/g, ' ') + ' kr';
const ok = harGL(); if (!ok) root.classList.add('ingen-gl'); if (DEMO) root.classList.add('demo');

/* ---------- én felles klokke som bare går når noe er synlig ---------- */
const scener = new Set(); let raf = 0, sist = 0;
function vekk() { if (!raf && !document.hidden && !DEMO) { sist = performance.now(); raf = requestAnimationFrame(tikk); } }
function tikk(nu) {
  raf = 0; const dt = Math.min(.05, (nu - sist) / 1000), ekte = Math.min(.25, (nu - sist) / 1000); sist = nu; let mer = false;
  for (const s of scener) if (s.synlig && s.klar) { if (s.skitten || s.levende()) { s.skitten = false; s.kjor(nu / 1000, dt, ekte); s.maal && s.maal(ekte); mer = true; } }
  if (mer) raf = requestAnimationFrame(tikk);
}
document.addEventListener('visibilitychange', vekk);
function scene(el, o) {
  const s = Object.assign({ el, synlig: false, klar: false, skitten: true, q: 1, levende: () => !ro && !s.stopp }, o); scener.add(s);
  new IntersectionObserver(e => { s.synlig = e[e.length - 1].isIntersecting; if (s.synlig) { if (!s.klar) { s.klar = true; try { s.start(); } catch (err) { s.klar = false; scener.delete(s); root.classList.add('ingen-gl'); return; } } s.skitten = true; vekk(); } }, { rootMargin: o.marg || '15%' }).observe(el);
  // styrer oppløsningen etter hva maskinen faktisk orker
  let ema = 16, tid = 0, treg = 0; s.maal = d => { if (s.auto === false) return; const ms = d * 1000; ema += (ms - ema) * clamp(d * 5, .06, .6); tid += d;
    if (tid > .7 && ema > 25 && s.q > .42) { s.q *= ema > 90 ? .55 : .8; tid = 0; } else if (ema > 70 && s.q <= .42) { treg += d; if (treg > 1.5 && (!s.ferdig || s.ferdig())) { s.stopp = true; s.q = 1; s.skitten = true; treg = 0; } } else treg = 0; };
  s.vaakn = () => { if (s.stopp) { s.stopp = false; s.q = .42; ema = 80; } s.skitten = true; };
  addEventListener('resize', () => { s.skitten = true; vekk(); }); return s;
}
const dpr = q => clamp(Math.min(devicePixelRatio || 1, smal() ? 1.75 : 2) * q, .55, 2);
const LOD = () => smal() ? 0 : 1;

/* ---------- hero: enga ---------- */
const hero = $('.hero'); let enga = null;
if (ok) {
  const tekst = $('.hero-tekst'), bak = $('.bak'), foran = $('.foran'), ctx = bak.getContext('2d');
  let F, B = [], A = [], alder = 0, asp = 0, px = 0, pf = 0, w = 0, h = 0;
  const FOV = 28, D = 100, kamY = 17;
  const bygg = () => {
    const mob = w / h < .8, half = Math.tan(FOV / 2 * Math.PI / 180) * D * w / h; A = []; B = []; const r = rng(11);
    const legg = (arr, sp, x, z, ty, farge, face, sc) => { const def = ARTER[sp], dy = -10; const p = new Plant(sp, def, { seed: (r() * .97 + .015), farge, base: [x + (r() - .5) * 7, dy - (z > 0 ? 6 : 0), z], tip: [x, ty, z], face: def.type === 'hode' ? norm(face || [(r() - .5) * .8 - x / half * .15, .5 + r() * .35, .85]) : [(r() - .5) * .25, 1, .12 + r() * .1], sc: sc || 1 });
      p.start = Math.abs(x / half) * .34 + r() * .42 + (z > 0 ? .16 : 0); p.fart = 1.05 + r() * .3; p.hvile = ty; arr.push(p); return p; };
    // bak navnet
    const bakArter = ['vikke', 'lovemunn', 'bregne', 'valmue', 'vikke', 'gress', 'kornblomst', 'lovemunn', 'prestekrage', 'vikke', 'dahlia', 'bregne', 'tulipan'];
    const nb = mob ? 17 : 30; for (let i = 0; i < nb; i++) { const f = (i + .5 + (r() - .5) * .7) / nb * 2 - 1, z = -14 - r() * 26, x = f * half * (1 + -z / 100) * 1.05; const kant = Math.pow(Math.abs(f), 1.6); legg(B, bakArter[(i * 5) % bakArter.length], x, z, (mob ? 12 : 15) + kant * (mob ? 7 : 7) + r() * 7 + -z * .09, undefined, null, 1.05); }
    // foran navnet, tett nederst, noen få som strekker seg over bokstavene
    const f1 = mob ? [['valmue', -.62, 9.5, 0], ['prestekrage', -.16, 5.5], ['vikke', -.93, 20.5, 2], ['peon', .5, 4.5, 0], ['vikke', .86, 22.5, 2], ['kornblomst', .14, 11.5], ['valmue', .92, 11.5, 1], ['prestekrage', .34, 13.5], ['kornblomst', -.4, 13.5], ['dahlia', -.95, 4.5, 0], ['prestekrage', .72, 2], ['ranunkel', .1, 2, 1], ['valmue', -.36, 1, 0], ['ranunkel', -.72, 0, 2], ['tulipan', .97, 2, 0], ['kornblomst', .36, -3], ['gress', -.05, 19.5], ['lovemunn', .62, 15.5, 0]]
      : [['valmue', -.79, 13.5, 0], ['valmue', -.62, 5.5, 0], ['prestekrage', -.7, 1.5], ['vikke', -.93, 22.5, 2], ['vikke', -.54, 19.5, 2], ['kornblomst', -.47, 9.5], ['prestekrage', -.37, 6.5], ['peon', -.24, 3.5, 0], ['vikke', -.12, 16.5, 2], ['prestekrage', -.02, 7.5], ['kornblomst', .08, 10.5], ['valmue', .2, 8.5, 1], ['vikke', .31, 20.5, 2], ['ranunkel', .33, 1.5, 2], ['prestekrage', .43, 10.5], ['valmue', .56, 13.5, 0], ['kornblomst', .66, 6.5], ['peon', .74, 4.5, 2], ['vikke', .8, 23.5, 2], ['prestekrage', .9, 11.5], ['valmue', .985, 15.5, 2], ['dahlia', -.98, 9.5, 0], ['tulipan', -.86, 2.5, 0], ['tulipan', .52, 2.5, 1], ['ranunkel', -.5, 2, 0], ['ranunkel', .06, 3, 1], ['gress', -.3, 18.5], ['gress', .14, 20.5], ['gress', .62, 21.5], ['lovemunn', -.72, 18.5, 0], ['lovemunn', .92, 22.5, 1], ['kornblomst', -.12, 2], ['prestekrage', .18, 0], ['valmue', -.36, -1, 0], ['dahlia', .62, 0, 0], ['prestekrage', -.6, -3], ['kornblomst', .84, 0], ['peon', .4, -3, 1], ['ranunkel', .97, 4, 0], ['ranunkel', -.18, -4, 2]];
    f1.forEach(([sp, f, ty, farge], i) => { const lav = ty < 5, z = lav ? 13 + (i * 5 % 4) * 3.4 : ty > 15 ? 0 + (i * 3 % 4) * 1.6 : 4 + (i * 3 % 4) * 2.7; legg(A, sp, f * half * (1 - z / 100), z, ty + (r() - .5) * 1.5, farge, null, lav ? 1.1 : 1.04); });
    const ns = mob ? 16 : 34; for (let i = 0; i < ns; i++) { const f = (i + r()) / ns * 2 - 1, foranp = i % 3 !== 0, z = foranp ? r() * 7 - 1 : -8 - r() * 18; legg(foranp ? A : B, 'straa', f * half * 1.08, z, foranp ? 4 + r() * 6 : 14 + r() * 8, i % 2, null, foranp ? .66 : .95); }
    for (const l of [A, B]) for (const p of l) if (p.sp === 'straa') p.start *= .4;
  };
  const kamera = p => { const inn = smooth(0, 1, p); F.cam = { eye: [0, kamY + 3 - inn * 2, D - inn * 24], at: [0, kamY - inn * 1, 0], fov: FOV }; F.bounds = { c: [0, 8, -4], r: Math.min(60, Math.max(34, 25 * w / h + 4)) }; };
  const tegn = (t, p, kast = true) => {
    kamera(p); F.view(); if (kast) F.shadows([...B, ...A], [], t);
    F.draw(B, [], t); if (bak.width !== foran.width || bak.height !== foran.height) { bak.width = foran.width; bak.height = foran.height; } ctx.clearRect(0, 0, bak.width, bak.height); ctx.drawImage(foran, 0, 0); F.draw(A, [], t);
  };
  const maal = s => { const r = foran.getBoundingClientRect(); const nw = foran.clientWidth, nh = foran.clientHeight; const ny = Math.abs(nw - w) > 1 || Math.abs(nh / h - 1) > .16; w = nw; if (ny) h = nh; F.size(nw, nh, dpr(s.q)); if (ny) { const gml = A.length > 0; bygg(); if (gml) alder = 99; } };
  const vekst = (p, a, sk) => { const g = clamp((a - p.start) / p.fart); p.g = 1 - Math.pow(1 - g, 3); const b = clamp((a - p.start - .32) / (p.fart * 1.05)), k = b - 1; p.o = p.maxO * clamp(1 + 2.2 * k * k * k + 1.2 * k * k, 0, 1.1); if (sk !== undefined) p.tip[1] = p.hvile + sk; };
  let ramme = 0;
  const s = enga = scene(hero, {
    marg: '0%', start() { F = new Flora(foran, ARTER, { lod: LOD(), shadow: smal() ? 1024 : 2048 }); F.fog = lin('#ffd63d'); F.fogStart = 112; F.ground = -13; F.groundSoft = 16; maal(s); },
    ferdig: () => alder > 3,
    kjor(t, dt, ekte) {
      maal(s); alder += ro ? 99 : ekte; const p = ro ? 0 : clamp(scrollY / (hero.offsetHeight - innerHeight + 44)); const stig = smooth(.02, 1, p); const vis = 1 - smooth(.12, .4, p); tekst.style.opacity = vis; tekst.style.visibility = vis < .02 ? 'hidden' : '';
      pf += (px - pf) * .15; for (const l of [A, B]) for (const q of l) { vekst(q, alder, stig * (l === A ? (q.hvile < 3 ? 6 : 12) : 13) * (.7 + q.seed * .6)); if (!ro) q.wind(t, dt, .8); q.pose(); }
      tegn(t, p, smal() ? ramme++ % 2 === 0 : true);
    },
  });
  // vind fra pekeren
  let lx = 0, ly = 0, lt = 0; hero.addEventListener('pointermove', e => {
    if (ro || !F || !F.VP) return; const r = foran.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height, nu = performance.now(), d = Math.max(8, nu - lt); const vx = clamp((x - lx) * 1000 / d, -4, 4); lx = x; ly = y; if (d < 120) for (const l of [A, B]) for (const p of l) { const s = F.project(p.head), dx = (s[0] - x) * r.width / r.height, dy = s[1] - y, m = Math.exp(-(dx * dx + dy * dy * .5) * 26); if (m > .02) p.kick(vx * 11 * m, 3 * m); } lt = nu; vekk();
  }, { passive: true });
  addEventListener('scroll', () => { if (s.synlig) vekk(); }, { passive: true });

  if (DEMO) window.__demo = async t => {
    await document.fonts.ready; if (!F) { s.klar = true; s.start(); } maal(s); t = ((t % 6) + 6) % 6; const O = Math.PI * 2 / 6;
    // enga står i full blomst, legger seg i en bølge og vokser fram igjen før løkka lukkes
    const ned = p => smooth(0, 1, (t - 2.7 - p.start * .7) / .75);
    for (const l of [A, B]) for (const p of l) { if (t < 3.75) { vekst(p, 99); const n = ned(p); p.g *= 1 - n; p.o *= 1 - n; } else vekst(p, (t - 3.75) * 1.12); p.vx = p.vz = 0; const x = p.tip[0] / 16; p.x = Math.sin(O * t * 2 - x + p.seed) * 1.5 + Math.sin(O * t - x * .6) * 1.7; p.z = Math.cos(O * t * 2 + p.seed * 6) * .8; p.pose(); }
    tegn(t * 0, .1 - .1 * Math.cos(O * t)); F.gl.finish();
  };
}

/* ---------- toppmeny ---------- */
const topp = $('.topp'), menyknapp = $('.menyknapp');
const aapne = v => { topp.classList.toggle('aapen', v); menyknapp.setAttribute('aria-expanded', v); menyknapp.textContent = v ? 'Lukk' : 'Meny'; document.body.style.overflow = v ? 'hidden' : ''; };
menyknapp.addEventListener('click', () => aapne(!topp.classList.contains('aapen')));
topp.addEventListener('click', e => { if (e.target.closest('nav a')) aapne(false); }); addEventListener('keydown', e => { if (e.key === 'Escape' && topp.classList.contains('aapen')) { aapne(false); menyknapp.focus(); } });
const morke = new Set(['#0c3f2a', '#2b0d73']); const felt = $$('.hero,.bind,.sesong,.butikk,.hoytid,.levering,.stell,.bunn');
let sisteFelt = ''; const fargelegg = () => {
  let el = felt[0]; for (const f of felt) if (f.getBoundingClientRect().top <= 66) el = f; const id = el.id || 'bunn'; const c = el === felt[2] ? MND[mnd].b : el.dataset.felt, t = el === felt[2] ? MND[mnd].t : morke.has(c) ? '#ffffff' : '#250a66';
  if (sisteFelt === id + c) return; sisteFelt = id + c; topp.style.setProperty('--felt', c); topp.style.setProperty('--felt-tekst', t); topp.classList.toggle('paa-hero', id === 'hjem'); $('meta[name=theme-color]').content = c;
};
const HVER = ['januar', 'februar', 'mars', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'desember'];
const MND = [
  { b: '#2c46c9', t: '#ffffff', s: 'Mørkt ute. Vi drar inn tulipaner og grener med bær.', f: [['kristtorn', 2], ['julerose', 4], ['tulipan', 3], ['eukalyptus', 2]] },
  { b: '#8f6bff', t: '#1a0550', s: 'Ranunklene kommer. Butikken lukter jord igjen.', f: [['tulipan', 4], ['ranunkel', 4], ['paskelilje', 2], ['julerose', 2], ['eukalyptus', 1]] },
  { b: '#62bdfb', t: '#250a66', s: 'De første norske løkene, rett fra drivhuset.', f: [['paskelilje', 5], ['perleblomst', 4], ['tulipan', 4], ['ranunkel', 2]] },
  { b: '#a5e05a', t: '#250a66', s: 'Påskeliljer til alle, og perleblomst i bittesmå glass.', f: [['paskelilje', 4], ['perleblomst', 5], ['tulipan', 5], ['ranunkel', 3]] },
  { b: '#ff8cc2', t: '#250a66', s: 'Tulipanene står på sitt beste. Bregnene ruller seg ut.', f: [['tulipan', 7], ['ranunkel', 3], ['perleblomst', 3], ['bregne', 3]] },
  { b: '#ffd63d', t: '#250a66', s: 'Peonene varer i tre uker. Kom innom mens de er her.', f: [['peon', 4], ['valmue', 3], ['vikke', 4], ['prestekrage', 4], ['kornblomst', 3], ['gress', 2]] },
  { b: '#4fb8ff', t: '#250a66', s: 'Hele grøftekanten blomstrer. Vi plukker før sola er oppe.', f: [['valmue', 4], ['vikke', 5], ['prestekrage', 5], ['kornblomst', 4], ['lovemunn', 2], ['bregne', 2]] },
  { b: '#ffb21f', t: '#250a66', s: 'Dahliaene i kassene bak butikken våkner.', f: [['dahlia', 4], ['lovemunn', 4], ['kornblomst', 3], ['vikke', 2], ['prestekrage', 3], ['gress', 2]] },
  { b: '#ff8a4a', t: '#250a66', s: 'Dahliatid. Vi binder så mange vi rekker før frosten.', f: [['dahlia', 7], ['lovemunn', 4], ['prestekrage', 2], ['gress', 3], ['bregne', 2]] },
  { b: '#c2271d', t: '#ffffff', s: 'De siste dahliaene, sammen med tørt gress og bregner.', f: [['dahlia', 5], ['gress', 6], ['lovemunn', 3], ['bregne', 3], ['eukalyptus', 2]] },
  { b: '#5b1f6e', t: '#ffffff', s: 'Stille måned. Eukalyptus, gress og de første julerosene.', f: [['eukalyptus', 4], ['gress', 5], ['julerose', 4], ['kristtorn', 2]] },
  { b: '#0c3f2a', t: '#ffffff', s: 'Kristtorn, julerose og kranser fra første søndag i advent.', f: [['kristtorn', 5], ['julerose', 6], ['eukalyptus', 3]] },
];
let mnd = new Date().getMonth();

/* ---------- bukettbinderen ---------- */
const BRETT = [['vikke', '#ffd63d', '#250a66'], ['valmue', '#bfe6ff', '#250a66'], ['prestekrage', '#1457d9', '#ffffff'], ['ranunkel', '#5a22cf', '#ffffff'], ['kornblomst', '#ff8cc2', '#250a66'], ['peon', '#0f7a3d', '#ffffff'], ['tulipan', '#9ce06a', '#250a66'], ['lovemunn', '#ffb21f', '#250a66'], ['dahlia', '#ffc3de', '#250a66'], ['eukalyptus', '#f0452e', '#1b0440'], ['bregne', '#ffe98a', '#250a66'], ['gress', '#3b1494', '#ffffff']];
const brett = $('.brett'); BRETT.forEach(([sp, b, t], i) => { const a = ARTER[sp], k = document.createElement('button'); k.type = 'button'; k.className = 'stilk'; k.dataset.sp = sp; k.style.cssText = `--b:${b};--t:${t};--x:${(i % 4) / 3 * 100}%;--y:${Math.floor(i / 4) / 2 * 100}%`; k.innerHTML = `<i></i><b aria-hidden="true">0</b><span>${a.navn} <small>${a.pris} kr</small></span>`; k.setAttribute('aria-label', `Legg til ${a.navn.toLowerCase()}, ${a.pris} kroner`); brett.append(k); });
const pakk = $('.pakk'); { const d = document.createElement('div'); d.className = 'papirer'; const tegning = (id, w) => {
  if (w.papir) { const m = w.mat === 3 ? [[30, 20], [44, 17], [56, 24], [37, 33], [49, 37], [42, 48]].map(([x, y]) => `<g fill="${w.b}" transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(r => `<ellipse cy="-2.200" rx="1.300" ry="2" transform="rotate(${r})"/>`).join('')}</g>`).join('') : w.mat === 4 ? [22, 30, 38, 46, 54, 62].map(x => `<path d="M${x} 6h3.500L${42 + (x - 42) * .3 + 1} 50h-1.500z" fill="${w.b}"/>`).join('') : '<path d="M30 9l9 40M54 9l-9 40M42 14v36" stroke="#1d2fb8" stroke-width="1.400" fill="none"/>'; return `<path d="M14 11l12-5 9 6 8-7 9 7 9-5 9 5-20 38 5 9H29l5-9z" fill="${w.a}"/>${m}<path d="M31 49h22" stroke="${w.baand}" stroke-width="3.500" stroke-linecap="round"/>`; }
  return id === 'glass' ? '<path d="M27 8h30l-2 48H29z" fill="#fff" opacity=".65"/><path d="M28 27h28l-1 29H29z" fill="#8fd0ff"/><path d="M32 12v40" stroke="#fff" stroke-width="3" stroke-linecap="round"/>' : `<path d="M33 7h18l-3 9c12 6 15 14 13 24-1 8-5 13-9 17H32c-4-4-8-9-9-17-2-10 1-18 13-24z" fill="${w.a}"/><path d="M33 7h18l-3 9c5 2 8 5 10 8-5 5-8-2-12 3s-7-2-10 1-6-1-10-2c2-4 5-7 10-10z" fill="${w.b}"/>`; };
  for (const [id, w] of Object.entries(INNPAKNING)) if (id[0] !== '_') d.insertAdjacentHTML('beforeend', `<label><input type="radio" name="pakk" value="${id}"${id === 'rosa' ? ' checked' : ''}><svg viewBox="0 0 84 64" aria-hidden="true">${tegning(id, w)}</svg>${w.kort}${w.pris ? ` <span>+${w.pris} kr</span>` : ''}</label>`); pakk.append(d); }

const MAKS = 28, BINDING = 95; let stilker = utvid(START), logg = [], ordre = 'egen', forrigeSum = 0; const bukett = ok ? new Bukett('rosa') : null; let wrap = 'rosa';
const sett = (ny, si) => { logg.push(stilker); if (logg.length > 60) logg.shift(); stilker = ny; vis(si); };
const sumEgen = () => stilker.length ? stilker.reduce((s, x) => s + ARTER[x.sp].pris, 0) + BINDING + INNPAKNING[wrap].pris : 0;
const FLERTALL = { vikke: 'fuglevikker', valmue: 'valmuer', prestekrage: 'prestekrager', ranunkel: 'ranunkler', kornblomst: 'kornblomster', peon: 'peoner', tulipan: 'tulipaner', lovemunn: 'løvemunn', dahlia: 'dahliaer', eukalyptus: 'eukalyptus', bregne: 'bregner', gress: 'harehaler' };
const navnPaa = (sp, n) => `${n} ${n === 1 ? ARTER[sp].navn.toLowerCase() : FLERTALL[sp] || ARTER[sp].navn.toLowerCase()}`;
const antall = () => { const m = new Map(); for (const s of stilker) m.set(s.sp, (m.get(s.sp) || 0) + 1); return m; };
const ramse = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' og ' + l[l.length - 1];
let prisRaf = 0; const tell = (el, fra, til) => { cancelAnimationFrame(prisRaf); if (ro || fra === til) { el.textContent = kr(til); return; } const t0 = performance.now(); const f = t => { const k = clamp((t - t0) / 420), v = Math.round(mix(fra, til, 1 - Math.pow(1 - k, 3))); el.textContent = kr(v); if (k < 1) prisRaf = requestAnimationFrame(f); }; prisRaf = requestAnimationFrame(f); };
function vis(sisteArt) {
  const m = antall(), n = stilker.length; $$('.stilk').forEach(k => { const c = m.get(k.dataset.sp) || 0; k.classList.toggle('har', c > 0); if (c) $('b', k).textContent = c; });
  $('.liste').innerHTML = [...m].map(([sp, c]) => `<li><button type="button" data-ut="${sp}" aria-label="Ta ut én ${ARTER[sp].navn.toLowerCase()}, du har ${c}">${navnPaa(sp, c)}</button></li>`).join('');
  const mnder = n ? HVER.filter((_, i) => [...m.keys()].every(sp => ARTER[sp].mnd.includes(i + 1))) : []; const art = sisteArt && ARTER[sisteArt] ? sisteArt : [...m.keys()].pop();
  $('.om').textContent = !n ? 'Tom hånd. Velg den første blomsten, så begynner vi der.' : n >= MAKS && sisteArt === 'full' ? 'Nå er buketten så stor at én hånd ikke rekker rundt. Ta ut en stilk for å bytte.' : `${ARTER[art].navn}: ${ARTER[art].tekst} ${m.size > 1 ? (mnder.length ? `Alt i buketten blomstrer samtidig i ${ramse(mnder.length > 4 ? [mnder[0] + ' til ' + mnder[mnder.length - 1]] : mnder)}.` : 'Disse blomstrer til ulik tid, så noen kommer fra drivhus.') : ''}`;
  const S = sumEgen(); tell($('.bind .pris'), forrigeSum, S); forrigeSum = S; $('.prisdel').textContent = n ? `${n} ${n === 1 ? 'stilk' : 'stilker'}, binding ${BINDING} kr${INNPAKNING[wrap].pris ? ` og vase ${INNPAKNING[wrap].pris} kr` : ''}` : 'Ingen stilker ennå';
  $('[data-v=angre]').disabled = !logg.length; $('[data-v=tom]').disabled = !n; $('#bukett').setAttribute('aria-label', n ? `Buketten din med ${ramse([...m].map(([sp, c]) => navnPaa(sp, c)))}, i ${INNPAKNING[wrap].navn.toLowerCase()}` : 'Tom vase, ingen blomster valgt');
  if (bukett && bundet) { bukett.wrap = wrap; bukett.set(stilker, ro); bs.vaakn(); vekk(); } kvitter();
}
let bundet = false, bs = null; let fargeteller = 0;
brett.addEventListener('click', e => { const k = e.target.closest('.stilk'); if (!k) return; if (stilker.length >= MAKS) return vis('full'); const sp = k.dataset.sp; ordre = 'egen'; sett([...stilker, stilk(sp, fargeteller++ % ARTER[sp].farger.length)], sp); });
$('.liste').addEventListener('click', e => { const k = e.target.closest('[data-ut]'); if (!k) return; const sp = k.dataset.ut, i = stilker.map(s => s.sp).lastIndexOf(sp); sett(stilker.filter((_, j) => j !== i)); const igjen = $(`[data-ut="${sp}"]`) || $('.liste button'); (igjen || $('[data-v=overrask]')).focus({ preventScroll: true }); });
const OPPSKRIFT = [[['valmue', 3], ['vikke', 4], ['prestekrage', 4], ['kornblomst', 3], ['gress', 2]], [['peon', 3], ['ranunkel', 3], ['lovemunn', 3], ['eukalyptus', 3]], [['dahlia', 4], ['lovemunn', 3], ['gress', 3], ['bregne', 2], ['ranunkel', 2]], [['tulipan', 7], ['ranunkel', 3], ['eukalyptus', 2]], [['kornblomst', 5], ['prestekrage', 6], ['vikke', 3], ['bregne', 2]], [['peon', 2], ['vikke', 4], ['valmue', 2], ['prestekrage', 3], ['eukalyptus', 2]], [['ranunkel', 7], ['gress', 3], ['bregne', 1]]]; let forrige = -1;
$('.verktoy').addEventListener('click', e => { const v = e.target.closest('button')?.dataset.v; if (!v) return;
  if (v === 'angre' && logg.length) { stilker = logg.pop(); vis(); } if (v === 'tom') sett([]);
  if (v === 'overrask') { let i; do i = Math.floor(Math.random() * OPPSKRIFT.length); while (i === forrige); forrige = i; ordre = 'egen'; sett(OPPSKRIFT[i].flatMap(([sp, n]) => { const f = Math.floor(Math.random() * 4), N = ARTER[sp].farger.length; return Array.from({ length: Math.max(1, n + Math.floor(Math.random() * 2)) }, (_, k) => stilk(sp, (f + (k % 3 === 2 ? 1 : 0)) % N)); })); } });
pakk.addEventListener('change', e => { wrap = e.target.value; vis(); });
const kort = $('#kort'), hilsen = $('.hilsen'); kort.addEventListener('input', () => { hilsen.textContent = kort.value.trim(); hilsen.hidden = !kort.value.trim(); kvitter(); });
if (ok) {
  const cv = $('#bukett'), lapp = $('.lapp'); let F, yaw = 0, ym = 0, mx = -1, my = -1, treff = null, lx = 0, lt = 0;
  bs = scene(cv, { marg: '-25%', start() { F = new Flora(cv, ARTER, { lod: smal() ? 1 : 2, shadow: smal() ? 1024 : 2048 }); F.bounds = { c: [0, 6, 0], r: 33 }; bundet = true; vis(); }, ferdig: () => ![...bukett.plants.values()].some(p => p.ut || p.age < p.delay + 1.9),
    kjor(t, dt, ekte) { const w = cv.clientWidth, h = cv.clientHeight; F.size(w, h, dpr(bs.q)); yaw += (ym - yaw) * .06; const a = w / h, sm = smal(); F.cam = bukettKamera(ro ? 0 : yaw, sm ? { d: Math.max(100, 86 / a), y: 6.5 } : { d: Math.max(101, 104 / a), y: 9.2 });
      bukett.step(t, dt, .5, ro, ekte); F.frame(bukett.list(), bukett.solids, t); finn(); } });
  const finn = () => { let b = null, bd = 1e9; if (mx >= 0) for (const p of bukett.plants.values()) { if (p.ut) continue; const q = F.project(p.head), rad = p.def.r * 1.15 / F.cam.eye[2] / (2 * Math.tan(15 * Math.PI / 180)) * cv.clientHeight * 1.05; const d = Math.hypot(q[0] * cv.clientWidth - mx, q[1] * cv.clientHeight - my); const m = d / rad + q[2] * .012; if (d < rad && m < bd) { bd = m; b = { p, q }; } }
    treff = b; cv.classList.toggle('treff', !!b); lapp.hidden = !b; if (b) { lapp.textContent = `Ta ut ${b.p.def.navn.toLowerCase()}`; const x = clamp(mx + cv.offsetLeft + 16, 0, cv.offsetLeft + cv.clientWidth - 190); lapp.style.transform = `translate(${x}px,${my + cv.offsetTop - 40}px)`; } };
  cv.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, nu = performance.now(), d = Math.max(8, nu - lt), vx = clamp((x - lx) / d, -2.5, 2.5); lx = x; ym = (x / r.width - .5) * -.7; if (!ro && F && F.VP && d < 120) for (const p of bukett.plants.values()) { const q = F.project(p.head), dx = q[0] * r.width - x, dy = q[1] * r.height - y; const m = Math.exp(-(dx * dx + dy * dy) / 5200); if (m > .03) p.kick(vx * 22 * m, 5 * m); } lt = nu; if (e.pointerType === 'mouse') { mx = x; my = y; } bs.skitten = true; vekk(); }, { passive: true });
  cv.addEventListener('pointerleave', () => { mx = -1; ym = 0; lapp.hidden = true; bs.skitten = true; vekk(); });
  cv.addEventListener('click', e => { const r = cv.getBoundingClientRect(), k = [mx, my]; mx = e.clientX - r.left; my = e.clientY - r.top; finn(); if (treff) { const id = treff.p.id; ordre = 'egen'; sett(stilker.filter(s => s.id !== id)); } if (e.pointerType !== 'mouse') { mx = -1; lapp.hidden = true; } else [mx, my] = k; });
}

/* ---------- året ---------- */
const mndEl = $('.mnd'), skyv = $('#mnd'), sesong = $('.sesong'); $('.mnd-navn').innerHTML = HVER.map(m => `<span>${m.slice(0, 3)}</span>`).join('');
let ss = null, plasser = [];
function settMnd(i, forst) {
  mnd = i; const M = MND[i]; skyv.value = i; skyv.setAttribute('aria-valuetext', HVER[i]); sesong.style.setProperty('--mb', M.b); sesong.style.setProperty('--mt', M.t); mndEl.style.setProperty('--n', HVER[i].length); mndEl.textContent = HVER[i][0].toUpperCase() + HVER[i].slice(1);
  if (!forst && !ro) { mndEl.classList.remove('bytt'); void mndEl.offsetWidth; mndEl.classList.add('bytt'); } $$('.mnd-navn span').forEach((e, k) => e.classList.toggle('paa', k === i));
  $('.mnd-tekst').textContent = M.s; $('.mnd-liste').innerHTML = M.f.map(([sp]) => { const paa = BRETT.some(b => b[0] === sp); return paa ? `<li><button type="button" data-legg="${sp}" aria-label="Legg ${ARTER[sp].navn.toLowerCase()} i buketten">${ARTER[sp].navn}</button></li>` : `<li><button type="button" data-om="${sp}">${ARTER[sp].navn}</button></li>`; }).join('');
  if (ss) { ss.vaakn(); vekk(); } sisteFelt = ''; fargelegg();
}
skyv.addEventListener('input', () => +skyv.value !== mnd && settMnd(+skyv.value));
$('.mnd-liste').addEventListener('click', e => { const k = e.target.closest('button'); if (!k) return; const sp = k.dataset.legg; if (sp) { if (stilker.length < MAKS) { ordre = 'egen'; sett([...stilker, stilk(sp, fargeteller++ % ARTER[sp].farger.length)], sp); $('.mnd-tekst').textContent = `${ARTER[sp].navn} er lagt i buketten din. Nå koster den ${kr(sumEgen())}.`; } } else $('.mnd-tekst').textContent = ARTER[k.dataset.om].tekst; });
{ let x0 = null, m0 = 0; const c = $('#aaret'); c.addEventListener('pointerdown', e => { x0 = e.clientX; m0 = mnd; c.setPointerCapture(e.pointerId); }); c.addEventListener('pointermove', e => { if (x0 === null) return; const i = clamp(Math.round(m0 - (e.clientX - x0) / (innerWidth / (smal() ? 6 : 9))), 0, 11); if (i !== mnd) settMnd(i); }); for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, () => x0 = null); }
if (ok) {
  const cv = $('#aaret'); let F, w = 0, h = 0; const D = 100, FOV = 26;
  const bygg = () => { const half = Math.tan(FOV / 2 * Math.PI / 180) * D * w / h, r = rng(5), n = Math.round(clamp(half * .82, 13, 38)); plasser = [];
    for (let i = 0; i < n; i++) { const f = (i + .5 + (r() - .5) * .8) / n * 2 - 1, z = [-13, 6, -3, 13][i % 4] + r() * 4; plasser.push({ x: f * half * (1.02 - z / 100), z, hy: r(), k: r(), i, p: null }); }
    for (let i = 0; i < Math.round(n * .8); i++) { const f = (i + r()) / (n * .8) * 2 - 1; plasser.push({ x: f * half * 1.05, z: r() * 14 - 12, hy: r(), k: r(), straa: true, p: null }); } };
  const velg = q => { if (q.straa) return 'straa'; const l = MND[mnd].f.flatMap(([sp, n]) => Array(n).fill(sp)); return l[Math.floor(((q.i * .618034 + .07) % 1) * l.length)]; };
  const plant = (q, sp) => { const d = ARTER[sp], lav = q.z > 5, hy = q.straa ? (mnd < 2 || mnd > 9 ? -6 : -2) + q.hy * 6 : (lav ? -1 : 5) + q.hy * 9 + (d.type === 'topp' ? 4 : 0) - (sp === 'perleblomst' ? 7 : 0); const p = new Plant(sp, d, { seed: ((q.k + mnd * .13) % 1) * .97 + .01, base: [q.x + (q.k - .5) * 5, -17, q.z], tip: [q.x, hy, q.z], face: d.type === 'hode' ? norm([(q.k - .5) * .9, .5 + q.hy * .3, .85]) : [(q.k - .5) * .3, 1, .12], farge: q.straa ? q.k > .5 ? 0 : 1 : undefined, sc: q.straa ? (mnd < 2 || mnd > 9 ? .5 : .72) : sp === 'bregne' ? .8 : 1.12 }); p.art = sp; p.tid = 0; p.vent = q.straa ? 0 : .05 + q.k * .35; return p; };
  ss = scene(sesong, { marg: '-8%', start() { F = new Flora(cv, ARTER, { lod: LOD(), shadow: smal() ? 1024 : 2048 }); F.ground = -13; F.groundSoft = 13; }, ferdig: () => plasser.every(q => q.p && q.p.art === velg(q) && q.p.tid > 1.9),
    kjor(t, dt, ekte) { const nw = cv.clientWidth, nh = cv.clientHeight; if (Math.abs(nw - w) > 1 || Math.abs(nh - h) > 90) { w = nw; h = nh; bygg(); } F.size(nw, nh, dpr(ss.q)); F.cam = { eye: [0, 10, D], at: [0, smal() ? 5 : 8, 0], fov: FOV }; F.bounds = { c: [0, 2, 0], r: Math.max(30, 25 * w / h) }; F.fog = lin(MND[mnd].b); F.fogStart = 112;
      const l = []; for (const q of plasser) { const vil = velg(q); if (q.p && q.p.art !== vil) { q.p.g -= ro ? 1 : ekte * 3.4; q.p.o = Math.min(q.p.o, q.p.g); if (q.p.g <= 0) q.p = null; } if (!q.p) q.p = plant(q, vil); const p = q.p; if (p.art === vil) { p.tid += ro ? 9 : ekte; const a = clamp((p.tid - p.vent) / .95); p.g = 1 - Math.pow(1 - a, 3); const k = clamp((p.tid - p.vent - .28) / 1.05) - 1; p.o = p.maxO * clamp(1 + 2.2 * k * k * k + 1.2 * k * k, 0, 1.1); } if (!ro) p.wind(t, dt, .7); p.pose(); l.push(p); }
      F.frame(l, [], t); } });
  sesong.addEventListener('pointermove', e => { if (ro || !F || !F.VP) return; const r = cv.getBoundingClientRect(); for (const q of plasser) if (q.p) { const s = F.project(q.p.head), dx = s[0] * r.width - (e.clientX - r.left), dy = s[1] * r.height - (e.clientY - r.top), m = Math.exp(-(dx * dx + dy * dy) / 9000); if (m > .04) q.p.kick(clamp(e.movementX, -30, 30) * .8 * m, 3 * m); } vekk(); }, { passive: true });
}

/* ---------- stillbilder i 3D: buketter i butikken, høytid og stell deler én tegneflate ---------- */
let delt = null; const vaner = $$('.vaner input'), dag = $('#dag'); const levetid = () => 4 + vaner.reduce((s, v) => s + (v.checked ? +v.dataset.dager : 0), 0);
const visnet = () => smooth(levetid() - 1.5, levetid() + 3.2, +dag.value);
if (ok) $$('.bilde[data-vare],.vare').forEach(el => {
  const id = el.dataset.vare, def = FERDIGE[id], boks = el.classList.contains('bilde') ? el : $('.bilde', el); const cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.setAttribute('aria-hidden', 'true'); if (id !== 'stell') cv.setAttribute('aria-hidden', 'true');
  let b, visn = 0, mus = 0, musf = 0;
  const s = scene(boks, { marg: '4%', start() { delt ||= new Flora(document.createElement('canvas'), ARTER, { lod: smal() ? 1 : 2, shadow: 1024 }); if (delt.dead) throw 0; b = new Bukett(def.wrap); b.set(utvid(def.inn), true); boks.append(cv); boks.classList.add('levende'); }, ferdig: () => true,
    kjor(t, dt) { const w = boks.clientWidth, h = boks.clientHeight, d = dpr(s.q) * (smal() ? .9 : .85), W = Math.round(w * d), H = Math.round(h * d); if (!W || !H) return; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } const g = delt.cv; if (g.width < W || g.height < H) { g.width = Math.max(g.width, W); g.height = Math.max(g.height, H); }
      const r = boks.getBoundingClientRect(), p = clamp((innerHeight - r.top) / (innerHeight + r.height)); musf += (mus - musf) * .07; const yaw = ro ? 0 : (p - .5) * 1.5 + musf * .5; const a = w / h, k = def.kam;
      if (id === 'stell') { const m = visnet(); visn += (m - visn) * (ro ? 1 : .09); for (const q of b.plants.values()) { const e = clamp(visn * 1.5 - q.seed * .5); q.wilt = q.sp === 'eukalyptus' ? e * .3 : e; } }
      b.step(t, dt, id === 'hvit' ? .28 : .42, ro); delt.port = [W, H]; delt.bounds = { c: [0, 6, 0], r: 33 }; delt.cam = bukettKamera(yaw, { d: Math.max(k.d, k.d * .78 / a), y: k.y, h: 32 }); delt.frame(b.list(), b.solids, t); c.clearRect(0, 0, W, H); c.drawImage(g, 0, g.height - H, W, H, 0, 0, W, H); } });
  el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); mus = ((e.clientX - r.left) / r.width - .5) * -1.6; if (!ro && b && e.movementX) for (const p of b.plants.values()) p.kick(clamp(e.movementX, -20, 20) * .12, 0); }, { passive: true }); el.addEventListener('pointerleave', () => mus = 0);
  if (id === 'stell') s.levende = () => !ro && !s.stopp || Math.abs(visnet() - visn) > .004; el._scene = s;
});

/* ---------- stell ---------- */
function stell() { const d = Math.round(+dag.value), l = levetid(), v = visnet(); $('.dagnr').textContent = d; dag.setAttribute('aria-valuetext', 'dag ' + d); $('.dagtekst').textContent = v < .02 ? `Frisk og rank. Slik du steller den, holder den i omtrent ${l} dager.` : v < .4 ? `Nå begynner den å henge. Med ${l === 13 ? 'dette stellet' : 'litt mer stell'} hadde du nådd ${l === 13 ? 'tretten' : 'opptil tretten'} dager.` : v < .85 ? 'Ta ut de trøtteste stilkene og kutt resten ned. Da får du et par dager til i et lavt glass.' : 'Takk for følget. Legg den i komposten, og kom innom for en ny.'; const s = $('.stell .bilde')._scene; if (s) { s.vaakn(); vekk(); } }
dag.addEventListener('input', stell); vaner.forEach(v => v.addEventListener('change', stell));

/* ---------- bestilling ---------- */
const FRAKT = 79, skjema = $('.skjema'), ferdig = $('.ferdig'); const erEgen = () => ordre === 'egen';
const sumOrdre = () => erEgen() ? sumEgen() : FERDIGE[ordre].pris;
function kvitter() { const S = sumOrdre(); $('.k-navn').textContent = erEgen() ? (stilker.length ? `Din egen bukett, ${stilker.length} ${stilker.length === 1 ? 'stilk' : 'stilker'}` : 'Ingen blomster valgt ennå') : FERDIGE[ordre].navn; const deler = erEgen() ? [...antall()].map(([sp, c]) => navnPaa(sp, c)) : []; $('.k-del').textContent = erEgen() ? (stilker.length ? ramse(deler) + `. ${INNPAKNING[wrap].kort}.` : 'Gå opp til brettet, eller velg en ferdig bukett.') : `${INNPAKNING[FERDIGE[ordre].wrap].kort}. Binding er med i prisen.`; $('.k-hilsen').textContent = kort.value.trim() ? `Kort: «${kort.value.trim()}»` : ''; $('.k-sum').textContent = S ? `${kr(S)} + ${FRAKT} kr levering` : ''; $('.s-sum').textContent = S ? 'for ' + kr(S + FRAKT) : ''; }
{ const D = ['søndag', 'mandag', 'tirsdag', 'onsdag', 'torsdag', 'fredag', 'lørdag'], rad = $('.dager .rad'), naa = new Date(); let valgt = false; for (let i = 0; i < 8; i++) { const d = new Date(naa); d.setDate(d.getDate() + i); const u = d.getDay(), st = u < 2 || (!i && naa.getHours() >= 12), n = i === 0 ? 'I dag' : i === 1 ? 'I morgen' : D[u][0].toUpperCase() + D[u].slice(1); const paa = !st && !valgt; valgt ||= paa; rad.insertAdjacentHTML('beforeend', `<label class="valgk"><input type="radio" name="dag" value="${i ? (i === 1 ? 'i morgen, ' : '') + D[u] + ' ' : 'i dag, '}${d.getDate()}. ${HVER[d.getMonth()]}"${st ? ' disabled' : ''}${paa ? ' checked' : ''}><span>${n}<small>${st ? (u < 2 ? 'stengt' : 'for sent') : d.getDate() + '. ' + HVER[d.getMonth()].slice(0, 3)}</small></span></label>`); }
  $('.tider .rad').innerHTML = ['13 til 15', '15 til 17', '17 til 19'].map((t, i) => `<label class="valgk"><input type="radio" name="tid" value="${t}"${i === 1 ? ' checked' : ''}><span>${t}</span></label>`).join(''); }
const sjekk = f => { const e = $('#' + f.id + '-f'), feil = !f.value.trim(); e.hidden = !feil; f.setAttribute('aria-invalid', feil); return !feil; };
$$('.felt input').forEach(f => f.addEventListener('input', () => f.getAttribute('aria-invalid') === 'true' && sjekk(f)));
skjema.addEventListener('submit', e => { e.preventDefault(); if (!sumOrdre()) { $('#bind').scrollIntoView(); $('.stilk').focus({ preventScroll: true }); return; } const f = [$('#til'), $('#hvor')].filter(x => !sjekk(x)); if (f.length) return f[0].focus();
  const v = new FormData(skjema); $('.ferdig h3').textContent = `Så fint. ${v.get('til').trim()} får blomster.`; $('.f-tekst').textContent = `${erEgen() ? 'Buketten din' : '«' + FERDIGE[ordre].navn + '»'} ville kommet på døra i ${v.get('hvor').trim()} ${v.get('dag').replace(/^i dag, /, 'i dag, ')}, mellom klokka ${v.get('tid').replace(' til ', ' og ')}. Alt sammen ${kr(sumOrdre() + FRAKT)}.`; skjema.hidden = true; ferdig.hidden = false; ferdig.focus({ preventScroll: true }); ferdig.scrollIntoView({ block: 'center', behavior: ro ? 'auto' : 'smooth' }); });
$('[data-ny]').addEventListener('click', () => { ferdig.hidden = true; skjema.hidden = false; skjema.reset(); kort.value = ''; hilsen.hidden = true; ordre = 'egen'; sett([]); $('#bind').scrollIntoView(); $('.stilk').focus({ preventScroll: true }); });
document.addEventListener('click', e => { const k = e.target.closest('[data-kjop],[data-endre],[data-bestill]'); if (!k) return; if (k.dataset.bestill) { ordre = 'egen'; } else if (k.dataset.kjop) { ordre = k.dataset.kjop; kvitter(); $('#levering').scrollIntoView(); $('#levering input:checked')?.focus({ preventScroll: true }); return; } else { const d = FERDIGE[k.dataset.endre]; ordre = 'egen'; wrap = d.wrap; $(`[name=pakk][value=${wrap}]`).checked = true; sett(utvid(d.inn)); $('#bind').scrollIntoView(); $('.stilk').focus({ preventScroll: true }); } if (ferdig.hidden === false) { ferdig.hidden = true; skjema.hidden = false; } kvitter(); });

settMnd(mnd, true); vis(); stell(); fargelegg(); addEventListener('scroll', fargelegg, { passive: true }); addEventListener('resize', fargelegg);
for (const el of [$('.hoytid'), $('.stell'), $('.butikk')]) addEventListener('scroll', vekk, { passive: true, once: false });
if (DEMO) { scener.clear(); window.__demo && window.__demo(0); }
