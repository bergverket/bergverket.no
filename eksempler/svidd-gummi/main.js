import { bane2d, X, Z, OVER, HALV, pkt } from './bane.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], rot = document.documentElement;
const demo = rot.classList.contains('demo'), rolig = matchMedia('(prefers-reduced-motion: reduce)').matches && !demo;
const touch = matchMedia('(pointer: coarse)').matches || new URLSearchParams(location.search).has('touch');
const tid = t => t.toFixed(2).replace('.', ','), kr = n => n.toLocaleString('nb-NO').replace(/\s/g, ' ') + ' kr';
const el = (t, k, tx) => { const e = document.createElement(t); if (k) e.className = k; if (tx != null) e.textContent = tx; return e; };
if (touch) rot.classList.add('touch');

/* meny */
const mk = $('.menyknapp'), nav = $('#nav');
const meny = v => { nav.classList.toggle('åpen', v); mk.setAttribute('aria-expanded', v); mk.textContent = v ? 'Lukk' : 'Meny'; };
mk.onclick = () => meny(!nav.classList.contains('åpen')); nav.onclick = () => meny(false);
addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('åpen')) { meny(false); mk.focus(); } });

/* banekart */
const NS = 'http://www.w3.org/2000/svg', sv = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
{ // brua tegnes over den andre passeringen
  const seg = side => { let d = ''; for (let i = OVER - 14; i <= OVER + 14; i += 2) { const p = pkt(i, side); d += (d ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[2].toFixed(1); } return d; };
  $('#kbru').append(sv('path', { d: seg(0), stroke: '#FFF0D6', 'stroke-width': 8, 'stroke-linecap': 'butt' }), ...[-1, 1].map(s => sv('path', { d: seg(s * (HALV + .7)), stroke: '#B91C3A', 'stroke-width': 1.4, 'stroke-linecap': 'butt' })));
}
function velgSving(n, fokus) { $$('.svinger button').forEach((b, i) => { const på = i === n; b.setAttribute('aria-expanded', på); b.nextElementSibling.classList.toggle('lukket', !på); if (på && fokus) b.focus({ preventScroll: true }); }); $$('.pin').forEach((p, i) => p.classList.toggle('på', i === n)); }
$$('.svinger button, .pin').forEach(b => b.addEventListener('click', () => velgSving(+b.dataset.n))); velgSving(0);

/* rundetida følger med nedover */
const LISTE = [['Huset', 24.78], ['Gørild', 25.61], ['Bremse-Bjarne', 26.34], ['Lag Nattskift', 27.18], ['Sjefen', 28.4], ['Tante Reidun', 29.95], ['Arvid uten briller', 34.12]];
let min = null;
function tegnListe() {
  const l = LISTE.map(([n, t]) => ({ n, t })); if (min) l.push({ n: 'Du', t: min.tid, du: 1 }); l.sort((a, b) => a.t - b.t); const o = $('#liste'); o.replaceChildren();
  l.forEach((r, i) => { const li = el('li', r.du ? 'du' : ''); li.append(el('b', '', i + 1), el('span', '', r.n), el('span', '', tid(r.t))); o.append(li); });
  return l.findIndex(r => r.du) + 1;
}
tegnListe();
function linje(mål, res) {
  const p = res.linje; let d = '', b = '', på = false; p.forEach((a, i) => { if (i % 3 === 0 || i === p.length - 1) d += (d ? 'L' : 'M') + a[0].toFixed(1) + ' ' + a[1].toFixed(1); if (Math.abs(a[2]) > 2) { b += (på ? 'L' : 'M') + a[0].toFixed(1) + ' ' + a[1].toFixed(1); på = true; } else på = false; });
  mål.replaceChildren(sv('path', { d, class: 'linje' }), sv('path', { d: b, class: 'brent' }));
}
function visTid(res) {
  min = res; const plass = tegnListe(), s = Math.round(res.sladd);
  $('#d-tid').textContent = tid(res.tid);
  $('#d-tekst').textContent = (plass === 1 ? 'Du slo huset. Vi må ta en prat med verkstedet.' : `Det holder til ${plass}. plass på dagens liste.`) + (s > 12 ? ` Du kjørte ${s} meter på tvers.` : ' Nesten uten en eneste sladd, da.');
  $('#kjor2').textContent = 'Prøv igjen'; $('#tilbestill').textContent = 'Ta med tida til bestilling';
  $('#linjetekst').textContent = `Den røde streken er runden din på ${tid(res.tid)}. Der den er tykk og svart, svidde du gummi.`;
  linje($('#dinlinje'), res); $('#medtid').hidden = false; $('#medtid span').textContent = `Skriv ${tid(res.tid)} på lappen som tid å slå`;
}

/* 3D og kjøring */
const hero = $('.hero'), cv = $('#bane3d'), hud = $('#hud'), nede = $('#ned'), hint = $('#hint'); let spill = null, kjører = false, lappT = 0, forrigeNed = -1;
const taster = { ArrowLeft: 'venstre', a: 'venstre', ArrowRight: 'høyre', d: 'høyre', ArrowUp: 'gass', w: 'gass', ArrowDown: 'brems', s: 'brems', ' ': 'sladd', Shift: 'sladd' };
function start(fra) {
  if (!spill) return; kjører = true; start.fra = fra || $('#kjor'); rot.classList.add('kjorer'); hud.hidden = false; $('.slab').inert = true; $('#rundelapp').hidden = true;
  $('#h-tid').textContent = '0,00'; hint.textContent = touch ? 'Styr med venstre tommel. Gassen går av seg selv.' : 'Piler eller WASD styrer. Hold mellomrom gjennom svingen for å sladde.';
  scrollTo({ top: hero.offsetTop, behavior: 'instant' }); cv.focus({ preventScroll: true }); spill.inn.auto = touch; spill.str(); spill.synlig(true); spill.start();
}
function avslutt(til) {
  if (!kjører) return; kjører = false; spill.stopp(); const y = scrollY; rot.classList.remove('kjorer'); hud.hidden = true; $('.slab').inert = false; nede.textContent = ''; spill.str();
  if (til) { requestAnimationFrame(() => { $(til).scrollIntoView({ behavior: rolig ? 'auto' : 'smooth' }); }); } else { if (y > hero.offsetTop + 80) return; scrollTo({ top: 0, behavior: 'instant' }); start.fra.focus({ preventScroll: true }); }
}
const cb = {
  ned(n) { if (n === forrigeNed) return; forrigeNed = n; nede.textContent = n || 'Kjør!'; if (!n) { setTimeout(() => { if (kjører) nede.textContent = ''; }, 800); setTimeout(() => { hint.textContent = ''; }, 6000); } },
  bilde(s) {
    $('#h-tid').textContent = tid(s.tid); $('#h-kmt').textContent = Math.round(s.kmt); $('#m-du').setAttribute('cx', s.x.toFixed(1)); $('#m-du').setAttribute('cy', s.z.toFixed(1)); $('#m-sp').setAttribute('cx', s.sx == null ? 999 : s.sx.toFixed(1)); $('#m-sp').setAttribute('cy', s.sz.toFixed(1));
    const m = s.spøk.navn === 'huset' ? 'Slå huset: ' : 'Slå deg selv: '; $('#h-mal').textContent = m + tid(s.spøk.tid);
    if (s.feilvei) { hint.textContent = 'Andre veien. Sving rundt, eller trykk Ny start.'; bilde.f = 1; } else if (bilde.f) { hint.textContent = ''; bilde.f = 0; }
  },
  runde(r) {
    if (!min || r.tid < min.tid) visTid(r); $('#r-tid').textContent = tid(r.tid); const d = tid(Math.abs(r.diff)), hvem = r.spøk === 'huset' ? 'huset' : 'deg selv';
    $('#r-tekst').textContent = r.slo ? `${d} foran ${hvem}!` : `${d} bak ${hvem}`; $('#hudstatus').textContent = `Runde på ${tid(r.tid)} sekunder`; $('#rundelapp').hidden = false; clearTimeout(lappT); lappT = setTimeout(() => { $('#rundelapp').hidden = true; }, 9000);
  },
};
const bilde = {};
async function last3d() {
  const pr = document.createElement('canvas').getContext('webgl2'); if (!pr) return; pr.getExtension('WEBGL_lose_context')?.loseContext();
  const { lagSpill } = await import('./spill.js'); await Promise.race([document.fonts.load('italic 900 80px "Anybody"', 'SVIDD'), new Promise(r => setTimeout(r, 2500))]);
  spill = lagSpill(cv, cb, { demo, rolig, liten: innerWidth < 760 || touch, hev: innerWidth < 860 ? .2 : .19, fase: 1.2 });
  window.__svidd = spill; $('#h-mal').textContent = 'Slå huset: ' + tid(spill.huset);
  if (demo) { window.__demo = t => spill.film(t); spill.film(0); rot.classList.add('klar'); $('#kjor').hidden = $('#taster').hidden = false; return; }
  spill.gå(); rot.classList.add('klar'); $('#kjor').hidden = $('#kjor2').hidden = false; $('#taster').hidden = touch;
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); avslutt(); spill.synlig(false); rot.classList.remove('klar'); $('#kjor').hidden = $('#kjor2').hidden = true; });
  new IntersectionObserver(([e]) => { spill.synlig(e.isIntersecting); if (kjører && e.intersectionRatio < .55) avslutt(); }, { threshold: [0, .55] }).observe(hero);
  let rt = 0; new ResizeObserver(() => { cancelAnimationFrame(rt); rt = requestAnimationFrame(() => spill.str()); }).observe(hero);
}
last3d().catch(e => { console.warn('3D er av:', e); spill = null; });
$('#kjor').onclick = e => start(e.currentTarget); $('#kjor2').onclick = e => start(e.currentTarget); $('#ut').onclick = () => avslutt(); $('#igjen').onclick = () => { $('#rundelapp').hidden = true; spill.start(); cv.focus({ preventScroll: true }); }; $('#taned').onclick = () => avslutt('#dagens');
$('#lyd').onclick = e => { const v = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', v); e.currentTarget.textContent = v ? 'Lyd på' : 'Lyd av'; spill.lyd.sett(v); cv.focus({ preventScroll: true }); };
addEventListener('keydown', e => {
  if (!kjører) return; if (e.key === 'Escape') { e.preventDefault(); return avslutt(); } if (e.ctrlKey || e.metaKey || e.altKey) return;
  const knapp = e.target.closest?.('button'); if (knapp && (e.key === ' ' || e.key === 'Enter')) return; if (e.key.toLowerCase() === 'r') return $('#igjen').click();
  const t = taster[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (t) { e.preventDefault(); spill.inn[t] = 1; }
});
addEventListener('keyup', e => { const t = taster[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (t && spill) spill.inn[t] = 0; });
addEventListener('blur', () => { if (spill) Object.assign(spill.inn, { venstre: 0, høyre: 0, gass: 0, brems: 0, sladd: 0, analog: null }); });
{ // tommelstyring: ta tak hvor som helst på venstre side
  let id = null, x0 = 0; const st = $('#styr');
  const flytt = v => { spill.inn.analog = v; st.style.setProperty('--s', (v || 0) * 42 + 'px'); };
  cv.addEventListener('pointerdown', e => { if (!kjører || !touch || id != null || e.clientX > innerWidth * .62) return; id = e.pointerId; x0 = e.clientX; cv.setPointerCapture(id); st.classList.add('brukt'); flytt(0); });
  cv.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const d = (e.clientX - x0) / 54, v = Math.max(-1, Math.min(1, d)); if (Math.abs(d) > 1.25) x0 = e.clientX - Math.sign(d) * 1.25 * 54; flytt(Math.sign(v) * Math.abs(v) ** 1.25); });
  for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => { if (e.pointerId === id) { id = null; if (spill) flytt(null); } });
  for (const [k, n] of [['#p-brems', 'brems'], ['#p-sladd', 'sladd']]) { const b = $(k), s = v => e => { e.preventDefault(); if (v) b.setPointerCapture?.(e.pointerId); spill.inn[n] = v; b.classList.toggle('nede', !!v); }; b.addEventListener('pointerdown', s(1)); b.addEventListener('pointerup', s(0)); b.addEventListener('pointercancel', s(0)); b.addEventListener('contextmenu', e => e.preventDefault()); }
}

/* bestilling */
const DAG = ['søndag', 'mandag', 'tirsdag', 'onsdag', 'torsdag', 'fredag', 'lørdag'], MND = ['januar', 'februar', 'mars', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'desember'];
const ÅPENT = [[10, 20], [15, 22], [15, 22], [15, 22], [15, 22], [14, 24], [10, 24]], STENGT = ['24.12', '25.12', '31.12', '1.1'], stengt = d => STENGT.includes(`${d.getDate()}.${d.getMonth() + 1}`);
const nå = new Date(), dager = Array.from({ length: 9 }, (_, i) => new Date(nå.getFullYear(), nå.getMonth(), nå.getDate() + i)); let antall = 2, dag = null, kl = null;
const heat = () => $('#skjema input[name=heat]:checked');
const tider = d => { if (stengt(d)) return []; let [a, b] = ÅPENT[d.getDay()]; const u = []; if (heat().value === 'knott') { if (![0, 6].includes(d.getDay())) return []; b = 13.5; } for (let t = a; t < b - .4; t += .5) u.push(t); return d.toDateString() === nå.toDateString() ? u.filter(t => t > nå.getHours() + nå.getMinutes() / 60 + .3) : u; };
const klokke = t => `${Math.floor(t)}.${t % 1 ? '30' : '00'}`, ledig = (d, t) => ((d.getDate() * 7 + t * 2 * 5 + d.getDay() * 3) % 11) > 2;
const valg = (navn, i, innhold, av, på) => { const l = el('label'), n = el('input'), s = el('span'); n.type = 'radio'; n.name = navn; n.value = i; n.disabled = av; n.checked = på; s.append(...innhold); l.append(n, s); return l; };
function tegnDager() { if (!dag || !tider(dag).length) dag = dager.find(d => tider(d).length); $('#v-dag').replaceChildren(...dager.map((d, i) => { const av = !tider(d).length; return valg('dag', i, [el('b', '', i ? DAG[d.getDay()].slice(0, 3) + '.' : 'I dag'), stengt(d) ? 'stengt' : `${d.getDate()}. ${MND[d.getMonth()].slice(0, 3)}`], av, d === dag); })); tegnTider(); }
function tegnTider() { const t = tider(dag); if (kl == null || !t.includes(kl) || !ledig(dag, kl)) kl = t.find(x => ledig(dag, x) && x >= 17) ?? t.find(x => ledig(dag, x)); $('#v-tid').replaceChildren(...t.map(x => valg('tid', x, [klokke(x)], !ledig(dag, x), x === kl))); sum(); }
function sum() {
  const h = heat(), gp = h.value === 'gp'; $$('#grid button').forEach((b, i) => { b.setAttribute('aria-pressed', i < antall); }); $('#antall').textContent = antall + ' kart'; $('#sum').textContent = kr(antall * h.dataset.pris);
  $('#sumtekst').textContent = `${h.dataset.navn}, ${DAG[dag.getDay()]} ${dag.getDate()}. ${MND[dag.getMonth()]} klokka ${klokke(kl)}`; $('#feil').textContent = gp && antall < 6 ? 'Grand Prix trenger minst 6 kart på startstreken.' : '';
}
$('#skjema').addEventListener('change', e => { if (e.target.name === 'heat') { if (heat().value === 'gp' && antall < 6) antall = 6; tegnDager(); } if (e.target.name === 'dag') { dag = dager[e.target.value]; tegnTider(); } if (e.target.name === 'tid') { kl = +e.target.value; sum(); } });
$('#grid').onclick = e => { const b = e.target.closest('button'); if (b) { antall = +b.dataset.k; sum(); } };
$$('[data-heat]').forEach(a => a.addEventListener('click', () => { $(`#skjema input[value=${a.dataset.heat}]`).checked = true; if (a.dataset.heat === 'gp' && antall < 6) antall = 6; nytt(); tegnDager(); }));
const nytt = () => { $('#skjema').hidden = false; $('#lapp').hidden = true; };
$('#skjema').addEventListener('submit', e => {
  e.preventDefault(); const navn = $('#navn').value.trim(), f = $('#feil'), h = heat(); if (h.value === 'gp' && antall < 6) return sum(); if (!navn) { f.textContent = 'Vi trenger et navn å rope opp.'; $('#navn').focus(); return; }
  const l = $('#lapp'), dl = el('dl'), rad = (a, b) => { const d = el('div'); d.append(el('dt', '', a), el('dd', '', b)); dl.append(d); }, medTid = min && $('#brukt').checked;
  const s = sv('svg', { viewBox: '-56 -34 112 68', 'aria-hidden': 'true' }), g = sv('g', {}); s.append(sv('path', { d: bane2d(6), stroke: '#79BAD4', 'stroke-width': 7 }), g); if (medTid) linje(g, min);
  rad('Sjåfør', navn); rad('Heat', `${h.dataset.navn}, ${h.dataset.min} min`); rad('Når', `${DAG[dag.getDay()]} ${dag.getDate()}. ${MND[dag.getMonth()]}, ${klokke(kl)}`); rad('Kart', antall); if (medTid) rad('Tid å slå', tid(min.tid)); rad('Betales i kassa', kr(antall * h.dataset.pris));
  const igjen = el('button', 'knapp', 'Bestill et heat til'); igjen.type = 'button'; igjen.onclick = () => { nytt(); $('#navn').focus(); };
  l.replaceChildren(el('h3', '', 'Du står på start'), s, dl, el('p', '', 'Møt opp 20 minutter før, i lukkede sko.'), el('p', '', 'Dette er et konsept, så ingenting er sendt, lagret eller betalt.'), igjen); $('#skjema').hidden = true; l.hidden = false; l.focus({ preventScroll: true }); $('#bestill').scrollIntoView({ behavior: rolig ? 'auto' : 'smooth' });
});
tegnDager();

/* høyde */
{ const c = $('#cm'), y = cm => 420 - (cm - 60) / 160 * 400; for (const h of [100, 120, 140, 160, 180, 200]) { const t = sv('text', { x: 26, y: y(h) + 5 }); t.textContent = h; $('#linjal').append(sv('path', { d: `M0 ${y(h)}h20` }), t); }
  const vis = () => { const v = +c.value, s = (420 - y(v)) / 280; $('#cm-ut').textContent = v + ' cm'; $('#figur').style.transform = `scale(${Math.min(1, .55 + s * .4)},${s})`; $('#strek').setAttribute('d', `M0 ${y(v)}h200`);
    const [a, b] = v < 120 ? ['Kiosken er din.', 'Under 120 cm når du ikke pedalene. Du får heie, og du får vaffel.'] : v < 140 ? ['Knøttekart!', 'Mellom 120 og 139 cm kjører du knøtteheat i halv fart, lørdag og søndag 10–13.'] : v < 196 ? ['Voksenkart. Full fart.', 'Fra 140 cm kjører du vanlig heat, opptil 75 km/t.'] : ['Voksenkart, brettet.', 'Vi skyver setet helt bak. Knærne dine får egen startplass.']; if ($('#svar').textContent !== a) $('#svar').textContent = a; $('#svar2').textContent = b; };
  c.addEventListener('input', vis); vis(); }

/* åpent nå */
{ const d = nå.getDay(), t = nå.getHours() + nå.getMinutes() / 60, [a, b] = ÅPENT[d], r = $(`.tider tr[data-d="${d > 0 && d < 5 ? 1 : d}"]`); r.classList.add('i');
  $('#apent').textContent = stengt(nå) ? 'I dag holder vi stengt.' : t < a ? `Vi åpner klokka ${a} i dag.` : t < b ? `Åpent nå, helt til klokka ${b}.` : 'Stengt for i kveld. Gummien hviler.'; }
