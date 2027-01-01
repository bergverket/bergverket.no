// Tegner rettene ovenfra på lerret. Alt er kode, ingen bilder. Tallerkenen har radius 1.
function rng(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }
const TAU = Math.PI * 2;

export function tegnRett(cv, slag, px) {
  cv.width = cv.height = px;
  const c = cv.getContext('2d'), r = rng(slag.length * 977 + slag.charCodeAt(0) * 131 + slag.charCodeAt(slag.length - 1));
  c.translate(px / 2, px / 2); c.scale(px / 2.3, px / 2.3);
  c.lineCap = c.lineJoin = 'round';
  const mellom = (a, b) => a + (b - a) * r();
  const ved = (x, y, rot, f, s = 1) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); f(); c.restore(); };
  const sirkel = (x, y, rad, fyll) => { c.beginPath(); c.arc(x, y, rad, 0, TAU); c.fillStyle = fyll; c.fill(); };
  const skygge = (b = .03, a = .35) => { c.shadowColor = `rgba(40,0,20,${a})`; c.shadowBlur = b * px; c.shadowOffsetY = b * px * .4; };
  const uten = () => { c.shadowColor = 'transparent'; };
  // Jevnt spredte punkter i en skive, med litt slark
  const strø = (n, rad, f) => { for (let i = 0; i < n; i++) { const a = i * 2.39996 + mellom(-.25, .25), d = rad * Math.sqrt((i + .5) / n); f(Math.cos(a) * d, Math.sin(a) * d, i); } };
  const klatt = (rad, hakk, uro) => { c.beginPath(); for (let i = 0; i <= 72; i++) { const a = i / 72 * TAU, d = rad * (1 + uro * Math.sin(a * hakk + 1) + uro * .6 * Math.sin(a * (hakk + 4) + 2)); c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * d, Math.sin(a) * d); } c.closePath(); };

  const tallerken = () => {
    c.save(); skygge(.05, .4); sirkel(0, 0, 1, '#fffdf6'); c.restore();
    c.strokeStyle = '#2450b8'; c.lineWidth = .022; c.beginPath(); c.arc(0, 0, .965, 0, TAU); c.stroke();
    c.lineWidth = .009; c.beginPath(); c.arc(0, 0, .925, 0, TAU); c.stroke();
    for (let i = 0; i < 10; i++) { c.save(); c.rotate(i / 10 * TAU); c.translate(0, -.83); c.fillStyle = '#2450b8';
      for (let k = 0; k < 5; k++) { c.save(); c.rotate(k / 5 * TAU); c.beginPath(); c.ellipse(0, -.034, .017, .03, 0, 0, TAU); c.fill(); c.restore(); }
      c.lineWidth = .01; c.beginPath(); c.moveTo(-.11, .01); c.quadraticCurveTo(-.08, -.05, -.05, 0); c.moveTo(.11, .01); c.quadraticCurveTo(.08, -.05, .05, 0); c.stroke(); c.restore(); }
    c.strokeStyle = 'rgba(70,50,90,.16)'; c.lineWidth = .016; c.beginPath(); c.arc(0, 0, .71, 0, TAU); c.stroke();
  };
  const bolle = suppe => {
    c.save(); skygge(.05, .4); sirkel(0, 0, .9, '#fffdf6'); c.restore();
    c.strokeStyle = '#2450b8'; c.lineWidth = .035; c.beginPath(); c.arc(0, 0, .84, 0, TAU); c.stroke();
    sirkel(0, 0, .77, '#ded6cf');
    const g = c.createRadialGradient(-.15, -.2, .1, 0, 0, .74); g.addColorStop(0, suppe[0]); g.addColorStop(1, suppe[1]); sirkel(0, .015, .735, g);
  };
  const saus = (lys, mørk, rad = .66) => { klatt(rad, 5, .035); const g = c.createRadialGradient(-.15, -.2, .05, 0, 0, rad); g.addColorStop(0, lys); g.addColorStop(1, mørk); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = .014; c.beginPath(); c.arc(0, 0, rad * .93, 3.5, 4.5); c.stroke(); };
  const glans = (x, y, l, a = .55) => { c.strokeStyle = `rgba(255,255,255,${a})`; c.lineWidth = .016; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y - .025, x + l, y); c.stroke(); };

  const brokkoli = (x, y, s = 1) => ved(x, y, r() * TAU, () => {
    skygge(.012); c.strokeStyle = '#a9cf62'; c.lineWidth = .085; c.beginPath(); c.moveTo(0, .17); c.lineTo(0, .02); c.stroke();
    for (const [a, b, d] of [[-.1, -.01, .085], [.1, -.01, .085], [0, -.08, .1], [-.055, -.1, .07], [.065, -.1, .07], [0, .01, .075]]) sirkel(a, b, d, '#2f7d32'); uten();
    for (let i = 0; i < 30; i++) { const a = r() * TAU, d = Math.sqrt(r()) * .13; sirkel(Math.cos(a) * d, -.05 + Math.sin(a) * d * .8, mellom(.012, .022), r() > .5 ? '#55a63f' : '#1f6229'); } }, s);
  const gulrot = (x, y, s = 1) => ved(x, y, r() * TAU, () => { skygge(.01); c.fillStyle = '#ff7a1a'; c.beginPath(); c.moveTo(-.13, 0); c.quadraticCurveTo(0, -.1, .13, 0); c.quadraticCurveTo(0, .09, -.13, 0); c.fill(); uten(); c.strokeStyle = '#ffb061'; c.lineWidth = .016; c.beginPath(); c.moveTo(-.075, 0); c.lineTo(.075, 0); c.stroke(); }, s);
  const kjøtt = (x, y, farge, s = 1) => ved(x, y, r() * TAU, () => { const w = mellom(.11, .15), h = mellom(.055, .075); skygge(.012); c.fillStyle = farge; c.beginPath(); c.moveTo(-w, -h * .6); c.bezierCurveTo(-w * .4, -h * 1.5, w * .5, -h * .6, w, -h * .8); c.bezierCurveTo(w * 1.2, h * .4, w * .4, h * 1.2, 0, h); c.bezierCurveTo(-w * .6, h * .9, -w * 1.2, h * .7, -w, -h * .6); c.fill(); uten(); c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = .01; c.beginPath(); c.moveTo(-w * .6, h * .35); c.lineTo(w * .55, h * .15); c.stroke(); glans(-w * .5, -h * .35, w * .8, .5); }, s);
  const reke = (x, y, s = 1) => ved(x, y, r() * TAU, () => { skygge(.014); c.strokeStyle = '#ff9a76'; c.lineWidth = .115; c.beginPath(); c.arc(0, 0, .105, .5, 4.6); c.stroke(); uten();
    c.strokeStyle = '#ffd9c7'; c.lineWidth = .055; c.beginPath(); c.arc(0, 0, .098, .6, 4.5); c.stroke();
    c.strokeStyle = '#ee6a47'; c.lineWidth = .014; for (let a = .9; a < 4.5; a += .55) { c.beginPath(); c.moveTo(Math.cos(a) * .06, Math.sin(a) * .06); c.lineTo(Math.cos(a) * .16, Math.sin(a) * .16); c.stroke(); }
    c.fillStyle = '#e0452c'; for (const q of [-.35, .35]) ved(Math.cos(4.75) * .11, Math.sin(4.75) * .11, 4.75 + 1.57 + q, () => { c.beginPath(); c.ellipse(.075, 0, .07, .03, 0, 0, TAU); c.fill(); }); }, s);
  const mais = (x, y, s = 1) => ved(x, y, r() * TAU, () => { skygge(.01); c.strokeStyle = '#f7cf4a'; c.lineWidth = .075; c.beginPath(); c.moveTo(-.11, 0); c.lineTo(.1, 0); c.stroke(); uten(); for (let i = -4; i < 5; i++) for (const q of [-.018, .018]) sirkel(i * .025, q, .0095, '#dfa51e'); }, s);
  const bambus = (x, y, s = 1) => ved(x, y, r() * TAU, () => { skygge(.008); c.fillStyle = '#f2dd9c'; c.beginPath(); c.roundRect(-.13, -.035, .26, .07, .015); c.fill(); uten(); c.strokeStyle = '#d3b566'; c.lineWidth = .009; for (const q of [-.012, .012]) { c.beginPath(); c.moveTo(-.11, q); c.lineTo(.11, q); c.stroke(); } }, s);
  const paprika = (x, y, f, s = 1) => ved(x, y, r() * TAU, () => { skygge(.01); c.strokeStyle = f; c.lineWidth = .05; c.beginPath(); c.arc(0, .06, .11, 3.6, 5.8); c.stroke(); uten(); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = .012; c.beginPath(); c.arc(0, .06, .12, 4, 5); c.stroke(); }, s);
  const sopp = (x, y, s = 1) => ved(x, y, r() * TAU, () => { skygge(.01); c.fillStyle = '#c9996b'; c.beginPath(); c.arc(0, 0, .1, Math.PI, 0); c.quadraticCurveTo(.1, .035, .035, .03); c.lineTo(.03, .11); c.lineTo(-.03, .11); c.lineTo(-.035, .03); c.quadraticCurveTo(-.1, .035, -.1, 0); c.fill(); uten(); c.fillStyle = '#f0d9ba'; c.beginPath(); c.arc(0, -.005, .07, Math.PI, 0); c.lineTo(.018, .09); c.lineTo(-.018, .09); c.fill(); }, s);
  const ananas = (x, y, s = 1) => ved(x, y, r() * TAU, () => { skygge(.01); c.fillStyle = '#ffd23d'; c.beginPath(); c.moveTo(-.045, -.08); c.lineTo(.045, -.08); c.lineTo(.11, .07); c.quadraticCurveTo(0, .12, -.11, .07); c.fill(); uten(); c.strokeStyle = '#e6a512'; c.lineWidth = .01; for (const q of [-.5, 0, .5]) { c.beginPath(); c.moveTo(q * .06, -.06); c.lineTo(q * .15, .075); c.stroke(); } }, s);
  const urt = (x, y, s = 1) => ved(x, y, r() * TAU, () => { c.strokeStyle = '#4f9a3a'; c.lineWidth = .02; c.beginPath(); c.arc(0, 0, .03, 0, TAU); c.stroke(); }, s);
  const salat = (x, y, s = 1) => ved(x, y, 0, () => { skygge(.012); for (let i = 0; i < 34; i++) { c.strokeStyle = ['#b9dc7a', '#8fc255', '#dcefb0'][i % 3]; c.lineWidth = .025; const a = r() * TAU, d = r() * .15; c.beginPath(); c.arc(Math.cos(a) * d, Math.sin(a) * d, mellom(.05, .11), a, a + 1.6); c.stroke(); } uten(); }, s);
  const blomst = (x, y, s = 1) => ved(x, y, .3, () => { skygge(.014); for (const [n, d, f] of [[8, .12, '#f4680f'], [6, .07, '#ff8a2b'], [4, .03, '#ffad5c']]) for (let i = 0; i < n; i++) { c.save(); c.rotate(i / n * TAU + d * 9); c.fillStyle = f; c.beginPath(); c.ellipse(d, 0, .07, .048, 0, 0, TAU); c.fill(); c.restore(); } uten(); }, s);

  const S = {
    varrull() { tallerken(); salat(.3, -.3, 1.25); blomst(.5, -.08, .8);
      for (const [x, y, a] of [[-.24, -.02, -.95], [.02, .28, -.8]]) ved(x, y, a, () => { skygge(.03); const g = c.createLinearGradient(0, -.15, 0, .15); g.addColorStop(0, '#f0b552'); g.addColorStop(.45, '#e29a35'); g.addColorStop(1, '#b56a1b'); c.fillStyle = g; c.beginPath(); c.roundRect(-.38, -.14, .76, .28, .07); c.fill(); uten(); c.strokeStyle = 'rgba(122,62,10,.55)'; c.lineWidth = .012; c.beginPath(); c.moveTo(-.37, .03); c.quadraticCurveTo(0, .1, .37, -.03); c.stroke(); for (let i = 0; i < 26; i++) sirkel(mellom(-.33, .33), mellom(-.1, .1), mellom(.006, .016), r() > .5 ? 'rgba(255,225,150,.55)' : 'rgba(140,70,15,.35)'); glans(-.3, -.085, .42, .6); }); },
    suppe() { bolle(['#e8722a', '#b03a10']); for (let i = 0; i < 70; i++) { const a = r() * TAU, d = Math.sqrt(r()) * .6; c.strokeStyle = ['#ffe08a', '#fff0b8', '#ffc95c'][i % 3]; c.lineWidth = mellom(.014, .035); c.beginPath(); c.arc(Math.cos(a) * d, Math.sin(a) * d, mellom(.04, .11), a, a + mellom(.8, 2)); c.stroke(); } strø(7, .5, (x, y) => bambus(x, y, .7)); strø(4, .42, (x, y) => gulrot(x + .1, y, .6)); strø(12, .6, (x, y) => urt(x, y, .9)); },
    nudler() { tallerken(); skygge(.02); klatt(.6, 5, .04); c.fillStyle = '#d9962c'; c.fill(); uten();
      for (let i = 0; i < 95; i++) { const a = r() * TAU, d = Math.sqrt(r()) * .38, q = mellom(.12, .26), s = r() * TAU, l = mellom(1.4, 3.2), x = Math.cos(a) * d, y = Math.sin(a) * d; c.lineWidth = .042; c.strokeStyle = '#a8661a'; c.beginPath(); c.arc(x, y, q, s, s + l); c.stroke(); c.lineWidth = .03; c.strokeStyle = ['#f6c55a', '#ffd778', '#eab043'][i % 3]; c.beginPath(); c.arc(x, y, q, s, s + l); c.stroke(); }
      strø(11, .46, (x, y) => kjøtt(x, y, '#6b2a16', .9)); strø(5, .4, (x, y) => gulrot(y, x, .75)); strø(14, .5, (x, y) => urt(y, x, 1)); },
    biff() { tallerken(); saus('#7a3415', '#4a1a0a'); strø(24, .54, (x, y, i) => i % 3 ? kjøtt(x, y, i % 2 ? '#5b2412' : '#73301a', 1.15) : brokkoli(x, y, 1.05)); strø(5, .44, (x, y) => gulrot(-x, y, 1)); strø(2, .35, (x, y) => mais(y, x, 1)); },
    sursot() { tallerken(); saus('#f2562a', '#b81f12'); strø(22, .53, (x, y, i) => [() => kjøtt(x, y, '#e08a35', 1.25), () => ananas(x, y, 1.15), () => kjøtt(x, y, '#d47a28', 1.2), () => paprika(x, y, i % 8 ? '#3d9a3a' : '#d8202a', 1.15)][i % 4]()); strø(3, .4, (x, y) => gulrot(y, x, 1)); },
    and() { tallerken(); saus('#8d4416', '#5a230b', .62); strø(6, .5, (x, y) => bambus(x, y, 1.15)); strø(5, .5, (x, y) => sopp(-x, -y, 1.15));
      for (let i = 0; i < 8; i++) ved(-.38 + i * .108, .02 + Math.sin(i * .9) * .025, .16, () => { skygge(.016); c.fillStyle = '#e9b98a'; c.beginPath(); c.roundRect(-.05, -.3, .115, .6, .045); c.fill(); uten(); const g = c.createLinearGradient(-.05, 0, .03, 0); g.addColorStop(0, '#7c230c'); g.addColorStop(1, '#c2561d'); c.fillStyle = g; c.beginPath(); c.roundRect(-.05, -.3, .062, .6, .03); c.fill(); c.strokeStyle = 'rgba(255,225,180,.6)'; c.lineWidth = .011; c.beginPath(); c.moveTo(-.027, -.24); c.lineTo(-.027, .1); c.stroke(); });
      blomst(.47, -.34, .85); strø(5, .5, (x, y) => urt(x, y, 1.1)); },
    reker() { tallerken(); saus('#f3e3a0', '#d2b661'); strø(17, .52, (x, y, i) => i % 2 ? brokkoli(x, y, 1.1) : reke(x, y, 1.25)); strø(5, .45, (x, y) => gulrot(-x, y, .9)); },
    chopsuey() { tallerken(); saus('#a14a17', '#642508'); strø(27, .55, (x, y, i) => [() => kjøtt(x, y, '#6b2a16', 1.1), () => mais(x, y, 1.1), () => reke(x, y, 1.05), () => paprika(x, y, '#d8202a', 1.1), () => kjøtt(x, y, '#dfa873', 1.05), () => brokkoli(x, y, .95), () => bambus(x, y, 1.05), () => sopp(x, y, 1.05), () => paprika(x, y, '#3d9a3a', 1.1)][i % 9]()); strø(4, .4, (x, y) => gulrot(y, -x, 1)); },
  };
  S[slag]();
}

// Dreieskiva med tallene på kanten og navnet i midten
export function tegnSkive(cv, tall, px) {
  cv.width = cv.height = px; const c = cv.getContext('2d'); c.translate(px / 2, px / 2); c.scale(px / 2, px / 2);
  const ring = (r, f) => { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = f; c.fill(); };
  const strek = (r, b, f) => { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.lineWidth = b; c.strokeStyle = f; c.stroke(); };
  ring(1, '#e0a800'); ring(.985, '#ffcf1f'); strek(.875, .008, '#9a0062'); strek(.858, .003, '#9a0062');
  c.fillStyle = '#9a0062'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '.082px Dela';
  const skriv = (t, r, str) => { c.save(); c.translate(0, -r); c.scale(.001, .001); c.font = `${str * 1000}px Dela`; c.fillText(t, 0, 0); c.restore(); };
  tall.forEach((t, i) => { c.save(); c.rotate(i / tall.length * TAU); skriv(t, .927, .078);
    for (let k = 1; k < 8; k++) { c.save(); c.rotate((k / 8) * TAU / tall.length); c.fillRect(-.002, -.95, .004, k === 4 ? .045 : .025); c.restore(); } c.restore(); });
  ring(.315, '#9a0062'); strek(.295, .005, '#ffcf1f'); c.fillStyle = '#ffcf1f';
  [...'金冠酒樓'].forEach((t, i) => { c.save(); c.rotate(i / 4 * TAU); skriv(t, .215, .1); c.restore(); });
  c.beginPath(); [[-.085, .06], [-.11, -.05], [-.05, 0], [0, -.09], [.05, 0], [.11, -.05], [.085, .06]].forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.closePath(); c.fill();
}
