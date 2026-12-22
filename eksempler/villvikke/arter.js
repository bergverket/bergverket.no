// Artene. Alle mål er i centimeter, vinkler i grader.
// el = vinkel fra blomsterakse (0 = rett opp, 90 = flatt ut), ec = samme i knopp.
// Fargeliste: 0 kronblad innerst, 1 kronblad ytterst, 2 aksent, 3 og 4 midten, 5 mørk grønn, 6 lys grønn, 7 ekstra.
const GOLD = 137.508;

const smalt = (p, t, n, l, o = {}) => { for (let i = 0; i < n; i++) p.big({ t: t + i * .16 + p.j(0, .03), az: i * 150 + p.j(0, 25), el: o.el ?? p.j(48, 8), ec: 6, l: p.j(l, l * .15), w: o.w ?? l * .055, cu: p.j(o.cu ?? 38, 12), cc: 0, cup: .7, a: .25, b: .7, p0: 5, p1: 6, pat: 5, d: -1, ruf: .012 }); };

export const ARTER = {
  _hale: { build: p => p.big({ k: 2, w: .2, r: .9, p0: 5, p1: 6 }) },

  vikke: { navn: 'Fuglevikke', latin: 'Vicia cracca', pris: 29, mnd: [6, 7, 8], nakke: .3, stiv: .7, h: 40, r: 3.4, type: 'topp',
    tekst: 'Klatrer langs grøftekanten og gir buketten den ville kanten.',
    farger: [
      { navn: 'fiolett', pal: ['#c9a2ff', '#6a2bd9', '#3b0fa3', '#efe2ff', '#7d3bd0', '#2c6b2f', '#63a83c', '#8a3df0'] },
      { navn: 'blåfiolett', pal: ['#bcb4ff', '#4a35d6', '#28169a', '#e8e4ff', '#5a3cc8', '#2a6a35', '#5fa53f', '#6b4dff'] },
      { navn: 'lys fiolett', pal: ['#f0e2ff', '#a56bff', '#5a22cf', '#ffffff', '#9a5ce0', '#2c6b2f', '#63a83c', '#b98aff'] }],
    build(p) {
      p.stilk(.15, .35); const N = 60;
      for (let i = 0; i < N; i++) {
        const f = i / (N - 1), t = .56 + f * .425, s = 1.42 - f * .95, side = (i % 4 - 1.5) * 52 + p.j(0, 16);
        const F = { t, sa: side, se: 104 - f * 62 + p.j(0, 7), d: -1 }; const w = .54 * s, L = 1.8 * s;
        p.big({ ...F, l: L * .34, w: w * .36, k: 1, el: 0, p0: 4, p1: 7, sh: .8 });
        // fanen: brettes opp og bakover, som på ordentlige erteblomster
        p.big({ ...F, az: 180, h: L * .2, l: L, w: w * 1.05, el: 8, cu: 74 * (1 - f * .8), cc: 10, cup: 1.05, a: .42, b: .12, rd: .28, p0: 0, p1: 1, pat: 0, sd2: p.r() });
        for (const q of [-1, 1]) p.small({ ...F, az: q * 52, h: L * .22, l: L * .82, w: w * .5, el: 12, cu: -16, cup: .9, a: .5, b: .22, p0: 3, p1: 7, pat: 0 });
        p.small({ ...F, az: 0, h: L * .2, l: L * .62, w: w * .42, el: 14, cu: -30, cup: 1.5, a: .5, b: .3, p0: 3, p1: 0, pat: 0 });
      }
      for (const [t, sa] of [[.2, 80], [.38, -95], [.54, 75]]) { // finnete blad med klatretråd
        const se = 52, L = 9.5; p.small({ t, sa, se, l: L, w: .06, el: 0, cu: 0, a: 0, b: 0, p0: 5, p1: 6, pat: 5, d: -1 });
        for (let k = 0; k < 9; k++) for (const q of [-1, 1]) p.small({ t, sa, se, sd: 1 + k * .92, rl: 1, az: 90 * q, l: 2.2 - k * .1, w: .36, el: 58, cu: 14, cup: .4, a: .4, b: .4, p0: 5, p1: 6, pat: 2, d: -1 });
        for (const q of [-1, 0, 1]) p.big({ t, sa, se, sd: 9.3, az: 90 * q + 20, l: 4.5, w: .035, el: 22 * Math.abs(q), cu: 420 * (q || .7), cc: 900, a: 0, b: .1, p0: 6, p1: 6, pat: 5, d: -1 });
      }
    } },

  valmue: { navn: 'Valmue', latin: 'Papaver rhoeas', pris: 39, mnd: [6, 7, 8], nakke: .3, stiv: .75, h: 38, r: 5, type: 'hode',
    tekst: 'Fire silkeblad som holder pusten. Varer kort, og er verdt det.',
    farger: [
      { navn: 'rød', pal: ['#c4120f', '#ff3b1f', '#1a0716', '#6f8f3a', '#1d0f22', '#2f6b30', '#6aa63e', '#ff7a4d'] },
      { navn: 'korall', pal: ['#ee3a4a', '#ff7f5c', '#36101f', '#7c9a45', '#2a1426', '#2f6b30', '#6aa63e', '#ffb08a'] },
      { navn: 'rosa', pal: ['#f0368a', '#ff86b8', '#4a0f3c', '#7c9a45', '#33142c', '#2f6b30', '#6aa63e', '#ffc3dc'] }],
    build(p) {
      p.stilk(.14, .8); const kn = p.r() * 60;
      for (let i = 0; i < 4; i++) { const inn = i % 2; p.big({ az: kn + i * 90 + p.j(0, 7), l: p.j(inn ? 4.5 : 5.1, .25), w: p.j(inn ? 3.6 : 4.3, .2), r: .2, h: inn ? .16 : 0, el: p.j(inn ? 54 : 70, 7), ec: 6, cu: p.j(inn ? 14 : 22, 9), cc: -62, cup: inn ? .85 : .7, ruf: .05, f: p.j(9, 1.5), a: .62, b: .03, rd: .42, pat: 1, d: inn ? .12 : 0, sh: inn ? 1 : .72, tw: p.j(0, 7) }); }
      p.big({ k: 1, l: 1.25, w: .56, el: 0, a: -1, p0: 3, p1: 3, pat: 0, h: .05 });
      p.small({ k: 1, l: .24, w: .62, el: 0, h: 1.12, a: -1, p0: 6, p1: 7 });
      for (let i = 0; i < 9; i++) p.small({ az: i * 40, l: .56, w: .07, el: 88, h: 1.37, a: 0, b: .1, p0: 4, p1: 4, pat: 5, cu: 12 });
      for (let i = 0; i < 74; i++) { const az = i * GOLD, l = p.j(1.35, .3), el = p.j(38 + (i % 3) * 15, 7); p.small({ az, l, w: .025, el, cu: 12, ec: 5, r: .35, a: 0, b: 0, p0: 4, p1: 4, pat: 5, d: .3 });
        const e = el * Math.PI / 180 + .1; p.small({ az, k: 1, l: .27, w: .1, el: el + 60, ec: 40, r: .35 + Math.sin(e) * l * .98, h: Math.cos(e) * l * .98 - .05, p0: 4, p1: 2, d: .3, sh: 1.2 }); }
      for (let b = 0; b < 3; b++) { const t = .06 + b * .13, sa = b * 140 + p.j(0, 30), L = 10 - b * 2; p.small({ t, sa, se: 55, l: L, w: .16, cu: 0, a: 0, b: .3, p0: 5, p1: 6, pat: 5, d: -1 });
        for (let k = 0; k < 7; k++) for (const q of [-1, 1]) p.small({ t, sa, se: 55, sd: L * (.18 + k * .12), rl: 1, az: 90 * q + p.j(0, 8), l: (2.9 - Math.abs(k - 2.5) * .45), w: .42, el: 48, cu: -12, cup: .5, a: .3, b: .55, p0: 5, p1: 6, pat: 2, d: -1 }); }
    } },

  prestekrage: { navn: 'Prestekrage', latin: 'Leucanthemum vulgare', pris: 25, mnd: [6, 7, 8, 9], nakke: .2, stiv: 1, h: 36, r: 3.6, type: 'hode',
    tekst: 'Elsker, elsker ikke. Står i opptil ti dager i rent vann.',
    farger: [{ navn: 'hvit', pal: ['#e6ecd8', '#ffffff', '#c77a08', '#ffb400', '#ffd83a', '#2d6a33', '#66a542', '#ffffff'] }],
    build(p) {
      p.stilk(.13, 1);
      for (const [n, off, dl, h] of [[13, 0, 0, 0], [12, 14, .1, .07]]) for (let i = 0; i < n; i++)
        p.big({ az: i * 360 / n + off + p.j(0, 5), l: p.j(3.05, .22), w: p.j(.56, .05), r: .72, h: h + p.j(0, .03), el: p.j(80, 6), ec: 4, cu: p.j(16, 13), cc: -14, cup: p.j(.55, .2), a: .22, b: .05, rd: .16, tt: .07, f: 6, pat: 3, d: dl, sh: h ? 1 : .86, tw: p.j(0, 12), ruf: .02 });
      p.small({ k: 1, l: .7, w: .98, el: 0, h: -.18, a: -1, p0: 2, p1: 3 });
      const N = 150; for (let i = 0; i < N; i++) { const f = Math.sqrt((i + .5) / N), az = i * GOLD, R = f * .98; p.small({ az, k: 1, l: .21, w: .072, el: f * 46, r: R, h: .2 + .36 * Math.sqrt(1 - f * f * .8), p0: f > .5 ? 2 : 3, p1: f > .34 && f < .85 ? 4 : 3, sh: f < .25 ? .82 : 1.05, d: .15 }); }
      for (let i = 0; i < 16; i++) p.small({ az: i * 22.5, l: 1.02, w: .24, el: 112, cu: -46, h: -.42, r: .08, cup: .6, a: .2, b: .35, p0: 5, p1: 6, pat: 2 });
      for (let i = 0; i < 5; i++) p.big({ t: .1 + i * .13, az: i * GOLD, l: 5.4 - i * .7, w: .72 - i * .07, el: 42, ec: 5, cu: 34, cup: .55, a: .62, b: .22, tt: -.42, f: 4, p0: 5, p1: 6, pat: 2, d: -1, ruf: .02 });
    } },

  tulipan: { navn: 'Tulipan', latin: 'Tulipa gesneriana', pris: 32, mnd: [1, 2, 3, 4, 5], nakke: .26, stiv: 1.1, h: 34, r: 3.4, type: 'hode',
    tekst: 'Fortsetter å vokse i vasen og strekker seg mot vinduet.',
    farger: [
      { navn: 'rosa', pal: ['#ff9cc8', '#ff3f92', '#f7f3a8', '#e8e06a', '#3b2030', '#27683a', '#6fae52', '#fff'] },
      { navn: 'gul og rød', pal: ['#ff4a1c', '#ffc31a', '#f6f08e', '#d8d860', '#3b2030', '#27683a', '#6fae52', '#fff'] },
      { navn: 'plomme', pal: ['#b03a9c', '#6b1470', '#f4eec2', '#e8e06a', '#1c0f20', '#27683a', '#6fae52', '#fff'] },
      { navn: 'hvit', pal: ['#f3ffe0', '#ffffff', '#c8e08a', '#e8e06a', '#3b2030', '#27683a', '#6fae52', '#fff'] }],
    build(p) {
      p.stilk(.27, .9);
      for (let i = 0; i < 6; i++) { const y = i < 3; p.big({ az: i * 120 + (y ? 0 : 60) + p.j(0, 5), l: p.j(y ? 6.1 : 6, .2), w: y ? 2.15 : 2, r: .22, h: y ? 0 : .1, el: p.j(y ? 66 : 60, 4), ec: 48, cu: p.j(y ? -76 : -72, 5), cc: -66, cup: y ? 1.12 : 1, a: .5, b: .3, pat: 6, d: 0, sh: y ? 1 : .84, ruf: .014, f: 4 }); }
      p.small({ k: 1, l: 1.9, w: .32, el: 0, p0: 6, p1: 3 }); for (let i = 0; i < 6; i++) p.small({ az: i * 60, k: 1, l: 1.2, w: .15, el: 8, r: .62, h: .9, p0: 4, p1: 4 });
      p.big({ t: .03, az: 20, l: 19, w: 2.1, el: 26, ec: 2, cu: 42, cc: 0, cup: .95, a: .3, b: .55, p0: 5, p1: 6, pat: 5, d: -1, tw: 24, ruf: .012, f: 3 });
      p.big({ t: .1, az: 205, l: 15, w: 1.7, el: 30, ec: 2, cu: 52, cc: 0, cup: 1, a: .3, b: .55, p0: 5, p1: 6, pat: 5, d: -1, tw: -20, ruf: .012, f: 3 });
    } },

  ranunkel: { navn: 'Ranunkel', latin: 'Ranunculus asiaticus', pris: 45, mnd: [2, 3, 4, 5], nakke: .24, stiv: 1, h: 32, r: 3.4, type: 'hode',
    tekst: 'Over sytti tynne blad i samme blomst. Åpner seg litt for hver dag.',
    farger: [
      { navn: 'aprikos', pal: ['#ff7a1f', '#ffa95c', '#ff6a2e', '#b6c94a', '#ffe2b8', '#2f7038', '#73b04a', '#fff'] },
      { navn: 'klar rosa', pal: ['#ff2f86', '#ff8cc0', '#e01f72', '#b6c94a', '#ffd6e8', '#2f7038', '#73b04a', '#fff'] },
      { navn: 'smørgul', pal: ['#ffae00', '#ffd93b', '#f09a00', '#a9c23e', '#fff0ad', '#2f7038', '#73b04a', '#fff'] },
      { navn: 'hvit', pal: ['#eef2cf', '#ffffff', '#d8e2a0', '#9fbf4a', '#fff', '#2f7038', '#73b04a', '#fff'] }],
    build(p) {
      p.stilk(.2, .9); const N = 74;
      for (let i = 0; i < N; i++) { const f = i / (N - 1), g = Math.pow(f, 1.15); p.big({ az: i * GOLD + p.j(0, 8), l: .75 + g * 2.75, w: .5 + g * 1.75, r: .04 + g * .5, h: .55 * (1 - g), el: 26 + g * 52 + p.j(0, 3), ec: 20 + g * 30, cu: -104 + g * 48 + (f > .86 ? 26 : 0), cc: -96, cup: 1.35 - g * .5, a: .5, b: .06, rd: .34, p0: f < .18 ? 3 : 0, p1: f < .1 ? 3 : 1, pat: 0, d: (1 - f) * .45 * .6, sh: .72 + .34 * f, ruf: .012 + .02 * f, f: 5 }); }
      p.small({ k: 1, l: 1, w: .5, el: 0, h: .15, p0: 3, p1: 3 });
      for (let i = 0; i < 5; i++) p.big({ az: i * 72, l: 2, w: .55, el: 108, cu: -30, h: -.05, cup: .6, a: .35, b: .4, p0: 5, p1: 6, pat: 2 });
      for (let b = 0; b < 3; b++) { const t = .15 + b * .22, sa = b * 150; for (let k = -2; k <= 2; k++) p.big({ t, sa, se: 48, rl: 1, az: k < 0 ? -90 : 90, sd: .6, l: 5 - Math.abs(k) * .9 - b * .6, w: .5, el: Math.abs(k) * 26, cu: 14, cup: .5, a: .45, b: .4, tt: -.25, f: 3, p0: 5, p1: 6, pat: 2, d: -1 }); }
    } },

  peon: { navn: 'Peon', latin: 'Paeonia lactiflora', pris: 69, mnd: [6, 7], nakke: .2, stiv: 1.15, h: 34, r: 5.4, type: 'hode',
    tekst: 'Kommer som en hard kule og åpner seg til en hel kjole.',
    farger: [
      { navn: 'rosa', pal: ['#ff4595', '#ffa0cc', '#d81e6e', '#ffd23a', '#ffe9f2', '#1f5c33', '#4f9440', '#fff'] },
      { navn: 'hvit', pal: ['#ffe3ea', '#ffffff', '#ff8fb8', '#ffd23a', '#fff', '#1f5c33', '#4f9440', '#fff'] },
      { navn: 'kirsebær', pal: ['#b80d52', '#ff4a8b', '#7d0638', '#ffcc33', '#ff9cc0', '#1f5c33', '#4f9440', '#fff'] }],
    build(p) {
      p.stilk(.26, 1);
      for (let i = 0; i < 9; i++) p.big({ az: i * GOLD, l: p.j(5.2, .3), w: p.j(3, .25), r: .3, h: -.1 + i * .02, el: p.j(76 - i * 2, 6), ec: 36, cu: p.j(-34, 10), cc: -90, cup: .85, a: .55, b: .05, rd: .36, pat: 0, ruf: .026, f: p.j(7, 2), d: 0, sh: .9 });
      const N = 58; for (let i = 0; i < N; i++) { const f = i / (N - 1), g = Math.sqrt(f); p.big({ az: i * GOLD + p.j(0, 14), l: p.j(2.3 + g * 2.1, .35), w: p.j(.95 + g * .75, .2), r: .1 + g * .9, h: .8 * (1 - g) + .1, el: p.j(6 + g * 52, 8), ec: 8 + g * 24, cu: p.j(-52 + g * 8, 18), cc: -80, cup: p.j(1, .3), a: .6, b: .05, rd: .16, tt: p.j(.17, .08), f: p.r() < .5 ? 4 : 3, pat: 0, ruf: .05, d: .5 * (1 - f) * .8, sh: .74 + .32 * f, tw: p.j(0, 26) }); }
      for (let i = 0; i < 5; i++) p.big({ az: i * 72 + 20, l: 2.2, w: .95, el: 112, cu: -50, h: -.2, cup: .8, a: .4, b: .3, p0: 5, p1: 6, pat: 2 });
      for (let b = 0; b < 3; b++) { const t = .2 + b * .24, sa = b * 140 + 20; for (let k = 0; k < 3; k++) p.big({ t, sa, se: 50, sd: 1.4, rl: 1, az: k ? 90 : -90, l: k === 1 ? 7.4 - b : 6 - b, w: 1.35, el: k === 1 ? 4 : 44, cu: 12, cup: .6, a: .45, b: .5, p0: 5, p1: 6, pat: 2, d: -1, ruf: .012 }); p.small({ t, sa, se: 50, l: 1.7, w: .1, a: 0, b: 0, p0: 5, p1: 6, pat: 5, d: -1 }); }
    } },

  kornblomst: { navn: 'Kornblomst', latin: 'Centaurea cyanus', pris: 25, mnd: [6, 7, 8, 9], nakke: .24, stiv: .8, h: 36, r: 3, strip: 1, type: 'hode',
    tekst: 'Den blåeste blåfargen vi har. Tørker fint hvis du henger den opp ned.',
    farger: [
      { navn: 'blå', pal: ['#2338d6', '#3f7bff', '#2a1250', '#7a2fd0', '#e9e4ff', '#4a7a4c', '#8dbb78', '#5a1fb8'] },
      { navn: 'mørk blå', pal: ['#1a22a8', '#2f55f2', '#241046', '#6a28c0', '#e9e4ff', '#4a7a4c', '#8dbb78', '#4a1a9c'] }],
    build(p) {
      p.stilk(.11, 1.1); p.big({ k: 1, l: 1.75, w: .66, el: 0, h: -.35, a: .55, p0: 6, p1: 5, pat: 10 });
      const N = 10; for (let i = 0; i < N; i++) { const az = i * 36 + p.j(0, 8), sa = az, se = p.j(66 - (i % 2) * 14, 7); // hver randblomst er en liten trakt med spisse fliker
        for (let k = 0; k < 6; k++) { const q = k / 6 * 360; p.big({ t: 1, sa, se, sd: 1.05, az: q, l: p.j(2.25, .2), w: .5, r: .05, h: .2, el: 17, cu: p.j(30, 9), ec: 2, cc: 0, cup: .9, a: .85, b: .42, p0: 0, p1: 1, pat: 0, d: .05 + (i % 2) * .1, sh: 1 }); }
        p.small({ sa, se, l: 1.4, w: .12, az: 0, a: 0, b: 0, cup: 2, p0: 0, p1: 0, pat: 0 }); }
      for (let i = 0; i < 44; i++) { const f = Math.sqrt(i / 44), az = i * GOLD, el = 4 + f * 42, l = p.j(1.7, .2); p.small({ az, l, w: .07, el, cu: 14, r: f * .38, h: 1.1, a: 0, b: .1, p0: 7, p1: 3, pat: 0, d: .25 }); const e = (el + 10) * Math.PI / 180; p.small({ az, k: 1, l: .34, w: .085, el, r: f * .38 + Math.sin(e) * l * .93, h: 1.1 + Math.cos(e) * l * .93, p0: 2, p1: i % 4 ? 3 : 4, d: .25, sh: 1.1 }); }
      smalt(p, .08, 5, 9, { w: .36, el: 30, cu: 40 });
    } },

  lovemunn: { navn: 'Løvemunn', latin: 'Antirrhinum majus', pris: 42, mnd: [6, 7, 8, 9, 10], nakke: .3, stiv: 1, h: 44, r: 3, type: 'topp',
    tekst: 'Klem forsiktig på sidene, så gaper den. Åpner seg nedenfra og opp.',
    farger: [
      { navn: 'rosa og gul', pal: ['#ff9ac4', '#ff3d8b', '#ffd21f', '#ffe35c', '#ff7fb4', '#2b6b34', '#66a844', '#ffc1dc'] },
      { navn: 'gul', pal: ['#fff0a0', '#ffc915', '#ff9d00', '#ffb300', '#ffe25c', '#2b6b34', '#66a844', '#fff3b0'] },
      { navn: 'hvit', pal: ['#fbffe8', '#ffffff', '#ffe04a', '#ffe35c', '#f2ffd0', '#2b6b34', '#66a844', '#fff'] }],
    build(p) {
      p.stilk(.22, .5); const N = 38;
      for (let i = 0; i < N; i++) { const f = i / (N - 1), t = .5 + f * .485, sa = i * GOLD * .92, knopp = f > .76, s = knopp ? .8 - (f - .76) * 1.7 : 1.2 - f * .42; const F = { t, sa, se: 74 - f * 38 + p.j(0, 5), d: -1 };
        if (knopp) { p.small({ ...F, k: 1, l: 1.7 * s, w: .52 * s, el: 0, p0: 6, p1: 1 }); for (let k = 0; k < 3; k++) p.small({ ...F, az: k * 120, l: .9 * s, w: .3 * s, el: 20, cup: .8, a: .4, b: .4, p0: 5, p1: 6, pat: 2 }); continue; }
        p.big({ ...F, k: 1, l: 1.9 * s, w: .5 * s, el: 0, p0: 4, p1: 0 });
        for (const q of [-1, 1]) p.big({ ...F, az: 180 + q * 30, h: 1.35 * s, r: .12 * s, l: 1.65 * s, w: .92 * s, el: 16, cu: 62, cup: .8, a: .45, b: .06, rd: .34, p0: 0, p1: 1, pat: 7, ruf: .05, f: 5 });
        for (const q of [-1, 0, 1]) p.big({ ...F, az: q * 58, h: 1.25 * s, r: .16 * s, l: (q ? 1.55 : 1.35) * s, w: .82 * s, el: 40, cu: 78, cup: .7, a: .45, b: .06, rd: .34, p0: 0, p1: 1, pat: 7, ruf: .05, f: 5 });
        for (const q of [-1, 1]) p.small({ ...F, k: 1, az: q * 40, l: .72 * s, w: .36 * s, el: 48, h: 1.45 * s, r: .1, p0: 2, p1: 3 });
        for (let k = 0; k < 5; k++) p.small({ ...F, az: k * 72, l: .75 * s, w: .25 * s, el: 18, cup: .8, a: .4, b: .4, p0: 5, p1: 6, pat: 2 }); }
      for (let i = 0; i < 11; i++) p.big({ t: .07 + i * .038, az: i * GOLD, l: 6.4 - i * .28, w: .62, el: 50, ec: 6, cu: 30, cup: .6, a: .4, b: .5, p0: 5, p1: 6, pat: 2, d: -1, ruf: .012 });
    } },

  eukalyptus: { navn: 'Eukalyptus', latin: 'Eucalyptus cinerea', pris: 28, mnd: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], nakke: .3, stiv: .8, h: 40, r: 3.4, type: 'gront',
    tekst: 'Sølvblå blad som dufter rent. Holder i flere uker.',
    farger: [{ navn: 'sølvblå', pal: ['#fff', '#fff', '#fff', '#6aa39b', '#b2dccd', '#8a5a48', '#7d9a78', '#fff'] }],
    build(p) {
      p.stilk(.17, .4); const N = 19;
      for (let i = 0; i < N; i++) { const f = i / (N - 1), t = .12 + f * .87, s = 3.1 - f * 2; for (const q of [0, 180]) p.big({ t, az: i * 82 + q + p.j(0, 12), l: p.j(s * 1.12, .25), w: p.j(s * .6, .1), r: .12, el: p.j(60 - f * 34, 12), ec: 10, cu: p.j(22, 14), cup: p.j(.2, .12), a: .5, b: .36, rd: .04, p0: 3, p1: 4, pat: 4, d: -1, tw: p.j(0, 14), ruf: .014 }); }
      for (const [t, sa] of [[.26, 60], [.42, 235], [.6, 120]]) { const L = 11 - t * 9; p.small({ t, sa, se: 40, l: L, w: .1, a: 0, b: 0, p0: 5, p1: 6, pat: 5, d: -1, cu: 0 });
        for (let k = 0; k < 6; k++) for (const q of [0, 180]) { const s = 2.3 - k * .22; p.big({ t, sa, se: 40, sd: L * (.2 + k * .155), az: k * 85 + q, l: s, w: s * .58, r: .05, el: 62 - k * 7, cu: 18, cup: .2, a: .5, b: .3, rd: .1, p0: 3, p1: 4, pat: 4, d: -1 }); } }
    } },

  bregne: { navn: 'Bregne', latin: 'Dryopteris filix-mas', pris: 18, mnd: [5, 6, 7, 8, 9, 10], nakke: .34, stiv: .6, h: 40, r: 5, strip: .2, type: 'gront',
    tekst: 'Plukket fra skyggen. Gir dybde bak de store blomstene.',
    farger: [{ navn: 'grønn', pal: ['#fff', '#fff', '#fff', '#1b5a36', '#4d9450', '#3f5c24', '#6f9a3a', '#fff'] }],
    build(p) {
      p.stilk(.15, .25); const N = 25;
      for (let i = 0; i < N; i++) { const f = i / (N - 1), t = .17 + f * .815, L = 6.6 * Math.pow(Math.sin(Math.PI * (.16 + f * .82)), .75) * (1 - f * .3) + .4; for (const q of [-1, 1]) { const F = { t, sa: q * 90 + p.j(0, 4), se: 68 - f * 26 + p.j(0, 3), d: -1 };
        p.small({ ...F, l: L, w: .07, el: 0, a: 0, b: .1, p0: 3, p1: 4, pat: 5 }); const M = Math.max(3, Math.round(L * 1.9));
        for (let k = 0; k < M; k++) { const g = k / M; for (const s of [-1, 1]) p.small({ ...F, sd: L * (.04 + g * .94), rl: 1, az: s > 0 ? 180 : 0, l: (1.4 * (1 - g * .88)) * (.55 + L / 13), w: .36 * (1 - g * .45), el: 62, cu: -14, cup: .35, a: .25, b: .4, p0: 3, p1: 4, pat: 2, sh: .85 + g * .2 }); } } }
    } },

  gress: { navn: 'Harehale', latin: 'Lagurus ovatus', pris: 15, mnd: [6, 7, 8, 9, 10, 11], nakke: .3, stiv: .55, h: 38, r: 1.6, type: 'topp',
    tekst: 'Mykt gress som fanger lyset og aldri visner.',
    farger: [{ navn: 'lys', pal: ['#fff', '#fff', '#fff', '#c9c26a', '#fff6cf', '#5d8f3c', '#a8c765', '#fff'] }],
    build(p) {
      p.stilk(.075, .8); p.big({ k: 1, l: 3.6, w: .62, el: 0, h: -.3, p0: 3, p1: 4 });
      for (let i = 0; i < 230; i++) { const f = i / 230, az = i * GOLD, w = Math.sin(Math.PI * (.1 + f * .84)); p.small({ az, l: p.j(1.35, .25), w: .045, r: w * .5, h: f * 3.2 - .2, el: p.j(38 - f * 26, 8), cu: -16, a: .1, b: .5, p0: 3, p1: 4, pat: 5, sh: 1.1 }); }
      smalt(p, .05, 3, 13, { w: .3, el: 24, cu: 60 });
    } },

  dahlia: { navn: 'Dahlia', latin: 'Dahlia pinnata', pris: 49, mnd: [8, 9, 10], nakke: .18, stiv: 1.1, h: 36, r: 4.6, type: 'hode',
    tekst: 'Høstens store øyeblikk. Dyrket i kasser bak butikken.',
    farger: [
      { navn: 'oransje', pal: ['#ff4a12', '#ff9a2e', '#d32a00', '#ffb84a', '#ffd489', '#25602f', '#5b9c3d', '#fff'] },
      { navn: 'burgunder', pal: ['#6e0830', '#c71f55', '#3f0319', '#8a1040', '#e4608a', '#25602f', '#5b9c3d', '#fff'] },
      { navn: 'rosa', pal: ['#ff3f86', '#ffb0cf', '#d01a62', '#ff70a6', '#ffe0ec', '#25602f', '#5b9c3d', '#fff'] }],
    build(p) {
      p.stilk(.22, 1); const N = 118;
      for (let i = 0; i < N; i++) { const f = i / (N - 1), g = Math.pow(f, .72); p.big({ az: i * GOLD, l: .7 + g * 3.7, w: .2 + g * .62, r: .1 + g * .85, h: 1.15 * (1 - g * g), el: 4 + g * 88 + p.j(0, 3), ec: 4 + g * 40, cu: -44 + g * 50, cc: -60, cup: 2.1 - g * .75, a: .5, b: .28, p0: 0, p1: 1, pat: 0, d: .55 * (1 - f), sh: .72 + .34 * g, ruf: .004 }); }
      for (let i = 0; i < 6; i++) p.big({ az: i * 60, l: 1.7, w: .5, el: 116, cu: -20, h: -.2, cup: .5, a: .4, b: .4, p0: 5, p1: 6, pat: 2 });
      for (let b = 0; b < 4; b++) { const t = .16 + b * .18, sa = b * 170; for (let k = 0; k < 3; k++) p.big({ t, sa, se: 50, sd: k === 1 ? 1.4 : .9, rl: 1, az: k ? 90 : -90, l: k === 1 ? 6.4 : 4.6, w: 1.3, el: k === 1 ? 3 : 50, cu: 10, cup: .5, a: .45, b: .42, tt: -.14, f: 5, p0: 5, p1: 6, pat: 2, d: -1 }); }
    } },

  paskelilje: { navn: 'Påskelilje', latin: 'Narcissus pseudonarcissus', pris: 22, mnd: [2, 3, 4], nakke: .3, stiv: 1, h: 32, r: 3.8, type: 'hode',
    tekst: 'Sett den alene det første døgnet, saften er litt sterk for de andre.',
    farger: [{ navn: 'gul', pal: ['#ffdf3a', '#ffee6b', '#e07a00', '#ff9d0a', '#ffc21a', '#2f7440', '#77b555', '#fff'] }, { navn: 'hvit og oransje', pal: ['#fbf6c4', '#ffffff', '#d85a00', '#ff7a14', '#ffb02e', '#2f7440', '#77b555', '#fff'] }],
    build(p) {
      p.stilk(.2, .8); p.big({ k: 1, l: 1.5, w: .3, el: 0, h: -1.5, p0: 5, p1: 6 });
      for (let i = 0; i < 6; i++) p.big({ az: i * 60 + p.j(0, 5), l: p.j(3.7, .2), w: 1.25, r: .3, h: i % 2 ? .06 : 0, el: p.j(84, 6), ec: 8, cu: p.j(-6, 12), cup: .5, a: .4, b: .24, pat: 0, sh: i % 2 ? 1 : .85, tw: p.j(0, 16), ruf: .02 });
      for (let i = 0; i < 9; i++) p.big({ az: i * 40, l: 2.9, w: .72, r: .62, el: 4, ec: 0, cu: 34, cc: -6, cup: .62, a: .12, b: 0, rd: .04, tt: .12, f: 2, p0: 3, p1: 4, pat: 0, d: .1 });
      for (let i = 0; i < 6; i++) { p.small({ az: i * 60, l: 1.7, w: .05, r: .15, el: 4, a: 0, b: 0, p0: 1, p1: 1, pat: 5 }); p.small({ az: i * 60, k: 1, l: .7, w: .12, r: .26, h: 1.5, el: 2, p0: 3, p1: 2 }); }
      for (let i = 0; i < 3; i++) p.big({ t: .02 + i * .03, az: i * 130, l: 22 - i * 3, w: .6, el: 12 + i * 4, ec: 0, cu: 34, cup: .8, a: .1, b: .35, p0: 5, p1: 6, pat: 5, d: -1, tw: 30 });
    } },

  julerose: { navn: 'Julerose', latin: 'Helleborus niger', pris: 39, mnd: [11, 12, 1, 2, 3], nakke: .3, stiv: 1, h: 28, r: 3.6, type: 'hode',
    tekst: 'Blomstrer når alt annet har gitt opp.',
    farger: [{ navn: 'hvit', pal: ['#dff0b4', '#fffdf6', '#b5488a', '#ffd34a', '#fff2a6', '#1f5a3a', '#4d8d4e', '#fff'] }, { navn: 'gammelrosa', pal: ['#d9e6a0', '#e87fae', '#7d1650', '#ffd34a', '#fff2a6', '#1f5a3a', '#4d8d4e', '#fff'] }],
    build(p) {
      p.stilk(.22, .8);
      for (let i = 0; i < 5; i++) p.big({ az: i * 144 + p.j(0, 5), l: p.j(3.7, .15), w: p.j(2.1, .12), r: .15, h: i * .05, el: p.j(66, 5), ec: 14, cu: p.j(-6, 9), cc: -60, cup: .75, a: .5, b: .12, rd: .25, pat: 8, sh: .86 + i * .035, ruf: .018, f: 4 });
      for (let i = 0; i < 11; i++) p.small({ az: i * 32.7, l: .75, w: .16, r: .42, el: 34, cu: -20, cup: 2.4, a: .4, b: .1, p0: 6, p1: 0, pat: 0, d: .2 });
      for (let i = 0; i < 66; i++) { const az = i * GOLD, el = 6 + (i % 5) * 10, l = p.j(1.35, .22), e = (el + 5) * Math.PI / 180; p.small({ az, l, w: .025, r: .18, el, cu: 10, a: 0, b: 0, p0: 4, p1: 4, pat: 5, d: .25 }); p.small({ az, k: 1, l: .24, w: .085, r: .18 + Math.sin(e) * l * .97, h: Math.cos(e) * l * .97, el: el + 40, p0: 3, p1: 4, d: .25 }); }
      for (let i = 0; i < 5; i++) p.small({ az: i * 72, l: 1.5, w: .17, r: .06, el: 5, cu: 20, cup: 2, a: .1, b: .6, p0: 6, p1: 0, pat: 0 });
      for (let k = -3; k <= 3; k++) p.big({ t: .3, sa: 60, se: 58, rl: 1, az: k < 0 ? -90 : 90, l: 6.6 - Math.abs(k) * .7, w: 1.15, el: Math.abs(k) * 24, cu: 22, cup: .5, a: .5, b: .4, p0: 5, p1: 6, pat: 2, d: -1 });
      for (let k = -1; k <= 1; k++) p.big({ t: .84, sa: 200, se: 50, rl: 1, az: k < 0 ? -90 : 90, l: 3, w: .8, el: Math.abs(k) * 34, cu: 18, cup: .5, a: .45, b: .4, p0: 6, p1: 6, pat: 2, d: -1 });
    } },

  perleblomst: { navn: 'Perleblomst', latin: 'Muscari armeniacum', pris: 19, mnd: [3, 4, 5], nakke: .3, stiv: 1.2, h: 24, r: 1.7, type: 'topp',
    tekst: 'Små blå perler med hvit kant. Lukter svakt av drue.',
    farger: [{ navn: 'blå', pal: ['#2540d8', '#5b7bff', '#e9f0ff', '#1b2fb0', '#8ea6ff', '#2c7040', '#6cb054', '#fff'] }],
    build(p) {
      p.stilk(.2, .7); const N = 58;
      for (let i = 0; i < N; i++) { const f = i / (N - 1), t = .7 + f * .29, sa = i * GOLD, s = 1 - f * .55, se = 112 - f * 80; p.big({ t, sa, se, k: 1, l: 1.02 * s, w: .42 * s, el: 0, p0: 3, p1: f > .8 ? 4 : 1, d: -1, sd: .25, sh: 1 }); if (f < .8) for (let k = 0; k < 5; k++) p.small({ t, sa, se, sd: 1.13 * s, az: k * 72, r: .13 * s, l: .2 * s, w: .11 * s, el: 48, cu: 40, a: .2, b: .3, p0: 2, p1: 2, pat: 5, d: -1, sh: 1.1 }); }
      smalt(p, .03, 4, 15, { w: .32, el: 22, cu: 50 });
    } },

  kristtorn: { navn: 'Kristtorn', latin: 'Ilex aquifolium', pris: 35, mnd: [11, 12, 1], nakke: .25, stiv: 1.3, h: 34, r: 4, type: 'gront',
    tekst: 'Røde bær og blanke blad. Holder hele adventstiden.',
    farger: [{ navn: 'røde bær', pal: ['#c40018', '#ff2a2a', '#3a0008', '#134a2a', '#2f8045', '#4a3826', '#6a5a38', '#fff'] }],
    build(p) {
      p.stilk(.2, .5); for (let i = 0; i < 27; i++) { const f = i / 26; p.big({ t: .2 + f * .79, az: i * GOLD, l: 4.8 - f * 1.5, w: 1.6 - f * .5, el: 62 - f * 34, ec: 8, cu: 20, cup: .5, a: .45, b: .32, tt: -.4, f: 3, p0: 3, p1: 4, pat: 2, d: -1, ruf: .05 }); }
      for (let k = 0; k < 6; k++) for (let i = 0; i < 6; i++) p.big({ t: .34 + k * .12, sa: k * 130 + i * 28 + p.j(0, 8), se: 60 + (i % 3) * 18, sd: .7 + (i % 2) * .5, k: 1, l: .92, w: .46, el: 0, p0: 0, p1: 1, d: -1 });
    } },

  // enga: tette tuer av strå og blad, brukes til å fylle bunnen
  straa: { navn: 'Strå', h: 30, r: 6, stiv: .5, nakke: .3, type: 'eng',
    farger: [{ navn: 'grønn', pal: ['#fff', '#fff', '#fff', '#13552c', '#3d9440', '#17583a', '#569a4e', '#fff'] }, { navn: 'lys', pal: ['#fff', '#fff', '#fff', '#1d6a33', '#6fb93f', '#1f6a3c', '#7fb45a', '#fff'] }],
    build(p) { for (let i = 0; i < 13; i++) p.big({ t: .01, az: i * GOLD, r: p.r() * 2, l: p.j(25, 8), w: p.j(.52, .2), el: p.j(11, 9), ec: 0, cu: p.j(38, 26), cup: .8, a: .08, b: .5, p0: 5, p1: 6, pat: 5, d: -1, tw: p.j(0, 40) }); } },

  baand: { h: 5, r: 4, farger: [{ pal: ['#ff4f97', '#ff4f97', '#fff', '#fff', '#fff', '#fff', '#fff', '#fff'] }],
    build(p) {
      for (const q of [-1, 1]) { p.big({ az: q < 0 ? 180 : 0, l: 12, w: .95, el: 52, cu: 292, cc: 292, cup: .05, a: 0, b: 0, p0: 0, p1: 1, pat: 5, h: 0 }); p.big({ az: q < 0 ? 200 : -20, l: 10, w: .85, el: 142, cu: 24, cup: .1, a: 0, b: 0, tt: .1, f: 1, p0: 0, p1: 1, pat: 5, tw: q * 20, ruf: .02 }); }
      p.big({ k: 1, l: 1.5, w: .85, el: 0, h: -.75, p0: 0, p1: 1 });
    } },
};
