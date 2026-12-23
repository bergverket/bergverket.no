// Pannelugg: bestilling i fem steg. Ingenting sendes eller lagres.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const FILM = new URLSearchParams(location.search).has('demo');
const ROLIG = matchMedia('(prefers-reduced-motion: reduce)').matches;

const BEH = {
  kort: ['Kort hår', 'kort hår klippet', 490, 30], langt: ['Langt hår', 'langt hår klippet', 690, 45],
  kroll: ['Krøller, klippet tørt', 'krøllene klippet tørt', 790, 60], barn: ['Barn under 12 år', 'en barneklipp', 350, 30],
  lugg: ['Bare luggen', 'bare luggen klippet', 150, 15], fon: ['Vask og føn', 'vask og føn', 390, 30],
  bunn: ['Etterfarging av bunnen', 'bunnen etterfarget', 1190, 90], striper: ['Striper, halvt hode', 'striper i halve hodet', 1690, 120],
  hel: ['Hel farge med klipp', 'hel farge med klipp', 2190, 150], skjegg: ['Stuss av skjegg', 'skjegget stusset', 290, 30],
  begge: ['Kort hår og skjegg', 'kort hår og skjegg klippet', 690, 45],
};
const FRI = {
  ingvild: { navn: 'Ingvild', god: 'Bob og lugg', dager: [2, 3, 4, 5], kan: 'kort langt barn lugg fon bunn' },
  samir: { navn: 'Samir', god: 'Krøller og skjegg', dager: [2, 4, 5, 6], kan: 'kort langt kroll barn lugg skjegg begge' },
  tuva: { navn: 'Tuva', god: 'Farge', dager: [3, 4, 5, 6], kan: 'langt lugg fon bunn striper hel' },
  odd: { navn: 'Odd', god: 'Kort hår og skjegg', dager: [2, 3, 4], kan: 'kort barn lugg skjegg begge' },
};
for (const f of Object.values(FRI)) f.kan = f.kan.split(' ');
const APENT = { 2: [10, 18], 3: [10, 18], 4: [10, 20], 5: [10, 18], 6: [10, 15] };
const UKE = ['søndag', 'mandag', 'tirsdag', 'onsdag', 'torsdag', 'fredag', 'lørdag'];
const MND = ['januar', 'februar', 'mars', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'desember'];
const kr = n => String(n).replace(/(\d)(\d{3})$/, '$1\u00a0$2') + '\u00a0kr';
const kl = m => `${Math.floor(m / 60)}.${String(m % 60).padStart(2, '0')}`;

// Dato i norsk tid, regnet som UTC-midnatt så sommertid ikke lager krøll
const DOGN = 864e5;
function oslo() {
  const d = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Oslo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(p => [p.type, +p.value]));
  return FILM ? { dag: Date.UTC(2027, 0, 11), min: 600 } : { dag: Date.UTC(d.year, d.month - 1, d.day), min: d.hour * 60 + d.minute };
}
function paske(y) {
  const a = y % 19, b = y / 100 | 0, c = y % 100, h = (19 * a + b - (b >> 2) - ((b - ((b + 8) / 25 | 0) + 1) / 3 | 0) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * (c >> 2) - h - c % 4) % 7, m = (a + 11 * h + 22 * l) / 451 | 0, n = h + l - 7 * m + 114;
  return Date.UTC(y, (n / 31 | 0) - 1, n % 31 + 1);
}
function apent(dag) {
  const d = new Date(dag), m = d.getUTCMonth() + 1, n = d.getUTCDate();
  if (['1.1', '1.5', '17.5', '24.12', '25.12', '26.12', '31.12'].includes(`${n}.${m}`)) return null;
  if ([-3, -2, 1, 39, 50].includes(Math.round((dag - paske(d.getUTCFullYear())) / DOGN))) return null;
  return APENT[d.getUTCDay()] || null;
}
const datoTekst = dag => { const d = new Date(dag); return `${UKE[d.getUTCDay()]} ${d.getUTCDate()}. ${MND[d.getUTCMonth()]}`; };

// Samme oppdiktede timebok hver gang, uten å lagre noe
function ledig(fid, dag, varer) {
  const o = apent(dag); if (!o || !FRI[fid].dager.includes(new Date(dag).getUTCDay())) return [];
  const ut = [];
  for (let m = o[0] * 60; m + varer <= o[1] * 60; m += 30) {
    let h = dag / DOGN * 31 + m * 7 + fid.length * 113 + fid.charCodeAt(0) * 17; h = Math.imul(h ^ h >>> 7, 2654435761) >>> 0;
    if (h % 100 < 46) ut.push(m);
  }
  return ut;
}

const S = { beh: null, fri: null, dag: null, tid: null, navn: '', hvem: null };
let steg = 0, alt = false, ferdig = false, visFeil = '';
const REKKE = ['beh', 'fri', 'dag', 'tid', 'navn'];
const flyt = $('#flyt');
if (!FILM) addEventListener('scroll', () => $('.har').classList.toggle('nede', scrollY > 320), { passive: true });

const mulige = () => S.fri && S.fri !== 'alle' ? [S.fri] : Object.keys(FRI).filter(f => FRI[f].kan.includes(S.beh));
function tider(dag) {
  const t = new Map();
  for (const f of mulige()) for (const m of ledig(f, dag, BEH[S.beh][3])) if (!t.has(m)) t.set(m, f);
  return [...t].sort((a, b) => a[0] - b[0]);
}
function dager() {
  const ut = [], start = oslo().dag;
  for (let i = 1; ut.length < 10 && i < 60; i++) if (tider(start + i * DOGN).length) ut.push(start + i * DOGN);
  return ut;
}
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const hode = f => `<svg viewBox="38 28 224 224" aria-hidden="true"><use href="#h-${f}"/></svg>`;

function setning() {
  const hull = (i, tekst, tom, navn) => {
    const fylt = tekst != null && tekst !== '';
    const naabar = fylt || i === steg;
    return `<button type="button" data-steg="${i}"${i === steg ? ' aria-current="step"' : ''}${naabar ? '' : ' disabled'} aria-label="${navn}: ${fylt ? esc(tekst) + ', endre' : 'ikke valgt'}">${fylt ? esc(tekst) : tom}</button>`;
  };
  const f = S.hvem || S.fri;
  return `<p class="setning">Hei, jeg vil ha ${hull(0, S.beh && BEH[S.beh][1], 'en behandling', 'Behandling')} hos ${hull(1, f && (f === 'alle' ? 'den som er ledig' : FRI[f].navn), 'en frisør', 'Frisør')} ${hull(2, S.dag && datoTekst(S.dag), 'en dag', 'Dag')} klokka ${hull(3, S.tid != null ? kl(S.tid) : '', 'når?', 'Tid')}. Hilsen ${hull(4, S.navn, 'meg', 'Navn')}</p>`;
}
function valg() {
  const knapp = (v, inni, paa) => `<button type="button" data-v="${v}" aria-pressed="${!!paa}">${inni}</button>`;
  if (steg === 0) {
    const laast = S.fri && S.fri !== 'alle' && !alt, ids = Object.keys(BEH).filter(b => !laast || FRI[S.fri].kan.includes(b));
    return ['Hva skal vi gjøre?', `<div class="valg behandling">${ids.map(b => knapp(b, `<span>${BEH[b][0]}</span><b>${kr(BEH[b][2])}</b>`, S.beh === b)).join('')}</div>${laast ? `<p class="hint">Dette gjør ${FRI[S.fri].navn}. <button type="button" id="visalt">Vis hele lista</button></p>` : ''}`];
  }
  if (steg === 1) {
    const ids = Object.keys(FRI).filter(f => FRI[f].kan.includes(S.beh));
    return ['Hvem skal klippe?'.replace('klippe', ['bunn', 'striper', 'hel'].includes(S.beh) ? 'farge' : S.beh === 'fon' ? 'føne' : 'klippe'), `<div class="valg frisor">${ids.map(f => knapp(f, `${hode(f)}<span>${FRI[f].navn}<small>${FRI[f].god}</small></span>`, S.fri === f)).join('')}</div>${ids.length > 1 ? `<div class="valg">${knapp('alle', 'Det er det samme, ta den som er ledig først', S.fri === 'alle')}</div>` : ''}`];
  }
  if (steg === 2) return ['Hvilken dag passer?', `<div class="valg dag">${dager().map(d => { const x = new Date(d), n = UKE[x.getUTCDay()]; return knapp(d, `${n[0].toUpperCase() + n.slice(1)}<small>${x.getUTCDate()}. ${MND[x.getUTCMonth()].slice(0, 3)}</small>`, S.dag === d); }).join('')}</div><p class="hint">Skal det skje på dagen? Ring 00 00 00 00.</p>`];
  if (steg === 3) return ['Når på dagen?', `<div class="valg tid">${tider(S.dag).map(([m]) => knapp(m, kl(m), S.tid === m)).join('')}</div><p class="hint">Det tar ${BEH[S.beh][3]} minutter.</p>`];
  return ['Hva heter du?', `<form class="navn" novalidate><label>Navn<input name="navn" autocomplete="given-name" maxlength="40" value="${esc(S.navn)}" aria-describedby="feil"${visFeil ? ' aria-invalid="true"' : ''}></label><button class="hoved">Bestill timen</button><p class="feil" id="feil" role="alert">${visFeil}</p></form><p class="hint">${kr(BEH[S.beh][2])}, betales i salongen. Gratis å avbestille fram til ${datoTekst(S.dag - DOGN)} klokka ${kl(S.tid)}.</p>`];
}
function tegn(fokus) {
  if (ferdig) {
    flyt.innerHTML = `<div class="kvitt"><svg class="lokk" viewBox="0 0 220 64" aria-hidden="true"><use href="#lokk"/></svg><h3 tabindex="-1">Takk, ${esc(S.navn)}. Stolen er din.</h3>
      <dl><div><dt>Hva</dt><dd>${BEH[S.beh][0]}, ${BEH[S.beh][3]} min</dd></div><div><dt>Hos</dt><dd>${FRI[S.hvem].navn}</dd></div><div><dt>Når</dt><dd>${datoTekst(S.dag)} klokka ${kl(S.tid)}</dd></div><div><dt>Hvor</dt><dd>Speilgata 4, ved broa</dd></div><div><dt>Pris</dt><dd>${kr(BEH[S.beh][2])}, betales i salongen</dd></div></dl>
      <p>Avbestill gratis fram til ${datoTekst(S.dag - DOGN)} klokka ${kl(S.tid)}.</p>
      <p class="konsept">Dette er et konsept, så ingenting er sendt, lagret eller betalt.</p>
      <button class="hoved" type="button" id="igjen">Bestill en time til</button></div>`;
  } else {
    const [sp, inni] = valg();
    flyt.innerHTML = `${setning()}<div class="steg"><header><h3 tabindex="-1">${sp}</h3><p>Steg ${steg + 1} av 5</p></header>${inni}</div>`;
  }
  if (fokus) {
    const m = steg === 4 && !ferdig ? $('input', flyt) : $('h3', flyt);
    m.focus({ preventScroll: true });
    // hold setningen i syne under luggen på små skjermer
    const y = flyt.getBoundingClientRect().top;
    if (y < 90 || y > innerHeight * .5) flyt.scrollIntoView({ block: 'start' });
  }
}
const neste = () => { const i = REKKE.findIndex(k => S[k] == null || S[k] === ''); return i < 0 ? 4 : i; };
function sett(k, v) {
  let borte = false;
  if (S[k] !== v) {
    S[k] = v;
    if (k !== 'tid' && k !== 'navn') {
      if (k === 'beh' && S.fri && S.fri !== 'alle' && !FRI[S.fri].kan.includes(v)) { S.fri = null; borte = true; }
      if (S.dag && !(S.fri && tider(S.dag).length)) S.dag = null;
      S.tid = null; S.hvem = null;
    }
    if (k === 'tid') S.hvem = new Map(tider(S.dag)).get(v);
  }
  if (k === 'beh') alt = false;
  steg = neste(); visFeil = '';
  if (S.tid != null) klipp(); else gro();
  if (borte) $('#melding').textContent = 'Velg frisør på nytt, for ikke alle gjør denne behandlingen.';
}

flyt.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.steg) { steg = +b.dataset.steg; visFeil = ''; tegn(true); }
  else if (b.id === 'visalt') { alt = true; tegn(true); }
  else if (b.id === 'igjen') { Object.assign(S, { beh: null, fri: null, dag: null, tid: null, navn: '', hvem: null }); steg = 0; ferdig = false; gro(); tegn(true); }
  else if (b.dataset.v) { const k = REKKE[steg]; sett(k, k === 'dag' || k === 'tid' ? +b.dataset.v : b.dataset.v); tegn(true); }
});
flyt.addEventListener('submit', e => {
  e.preventDefault(); const n = new FormData(e.target).get('navn').trim();
  S.navn = n;
  if (!n) { visFeil = 'Vi må ha et navn å rope opp.'; tegn(true); return; }
  steg = 4; ferdig = true; tegn(true);
});
flyt.addEventListener('input', e => { if (e.target.name === 'navn') { S.navn = e.target.value.trim(); const b = $('[data-steg="4"]', flyt); b.textContent = S.navn || 'meg'; } });
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-b],a[data-f]'); if (!a) return;
  e.preventDefault();
  if (ferdig) { ferdig = false; Object.assign(S, { dag: null, tid: null, hvem: null, fri: null, beh: null }); }
  if (a.dataset.b) sett('beh', a.dataset.b);
  else { if (S.beh && !FRI[a.dataset.f].kan.includes(S.beh)) S.beh = null; S.dag = null; sett('fri', a.dataset.f); }
  tegn(false); $('#bestill').scrollIntoView(); $('h3', flyt).focus({ preventScroll: true });
});

// ---------- luggen klippes ----------
const enderSvg = $('#ender'), lokker = $$('g', enderSvg), saks = $('#saks'), [bladA, bladB] = $$('.blad', saks);
const midt = lokker.map(g => { const b = g.getBBox(); return b.x + b.width / 2; });
const mjuk = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
let klippet = 0, ramme = 0;
// p 0–1: saksa går fra venstre til høyre, og tuppene faller bak den
function tegnKlipp(p) {
  const w = enderSvg.getBoundingClientRect().width, s = w / 1600, vw = innerWidth, fra = (w - vw) / 2;
  const front = -60 + (vw + 200) * Math.min(1, p / .74);
  lokker.forEach((g, i) => {
    const x = midt[i] * s - fra, q = Math.max(0, Math.min(1, (front - x - (i * 37 % 11) * (4 + vw * .008)) / (vw * .24 + 90)));
    if (q <= 0) { g.removeAttribute('transform'); g.removeAttribute('opacity'); return; }
    g.setAttribute('transform', `translate(${(i * 5 % 7 - 3) * 9 * q} ${(80 + i * 29 % 50) * q * q + 8 * q}) rotate(${(i * 11 % 9 - 4) * 17 * q} ${midt[i]} 14)`);
    g.setAttribute('opacity', p >= 1 ? 0 : Math.min(1, (1 - q) * 2.2).toFixed(2));
  });
  const v = p <= 0 || p >= 1 ? 0 : 1, a = 4 + 15 * Math.abs(Math.sin(p * 22));
  saks.style.opacity = v; saks.style.transform = `translateX(${front - 74}px)`;
  bladA.setAttribute('transform', `rotate(${-a})`); bladB.setAttribute('transform', `rotate(${a})`);
}
function tegnGro(p) { // tuppene vokser ut igjen
  lokker.forEach(g => { g.removeAttribute('opacity'); g.setAttribute('transform', `scale(1 ${Math.max(.001, p)})`); });
  saks.style.opacity = 0;
}
function kjor(tid, f) {
  cancelAnimationFrame(ramme);
  if (ROLIG) return f(1);
  const t0 = performance.now(), tikk = n => { const p = Math.min(1, (n - t0) / tid); f(p); if (p < 1) ramme = requestAnimationFrame(tikk); };
  ramme = requestAnimationFrame(tikk);
}
function klipp() { if (!klippet) { klippet = 1; if (!FILM) kjor(1100, tegnKlipp); } }
function gro() { if (klippet) { klippet = 0; if (!FILM) kjor(700, p => tegnGro(mjuk(p))); } }

// ---------- åpent nå ----------
function status() {
  const { dag, min } = oslo(), i = apent(dag), el = $('#status');
  $(`tr[data-d="${new Date(dag).getUTCDay()}"]`)?.classList.add('naa');
  if (i && min >= i[0] * 60 && min < i[1] * 60) { el.textContent = `nå, og til klokka ${i[1]}`; return; }
  if (i && min < i[0] * 60) { el.textContent = `fra klokka ${i[0]} i dag`; return; }
  let n = 1; while (!apent(dag + n * DOGN)) n++;
  el.textContent = `igjen ${n === 1 ? 'i morgen' : n < 7 ? 'på ' + UKE[new Date(dag + n * DOGN).getUTCDay()] : datoTekst(dag + n * DOGN)} klokka ${apent(dag + n * DOGN)[0]}`;
}
status();
tegn(false);

// ---------- film ----------
if (FILM) {
  document.documentElement.classList.add('film');
  document.body.insertAdjacentHTML('beforeend', '<svg id="peker" viewBox="0 0 34 40"><path d="M3 2L29 24L17 25L24 37L18 39L12 27L3 35Z" fill="#fff" stroke="#16352E" stroke-width="2.5" stroke-linejoin="round"/></svg>');
  const peker = $('#peker'), D = Date.UTC(2027, 0, 14), TIDER = [.85, 1.65, 2.45, 3.25], VALG = [['beh', 'lugg'], ['fri', 'ingvild'], ['dag', D], ['tid', 0]], NAVN = 'Nora';
  const nullstill = () => { Object.assign(S, { beh: null, fri: null, dag: null, tid: null, navn: '', hvem: null }); steg = 0; };
  let punkt = null, sist = '';
  const mal = () => {
    nullstill(); punkt = [];
    for (const v of VALG) {
      tegn(false); const k = $$('.valg button', flyt); let b = k.find(x => x.dataset.v === String(v[1]));
      if (v[0] === 'tid') { b = k[Math.min(4, k.length - 1)]; v[1] = +b.dataset.v; }
      const r = b.getBoundingClientRect(); punkt.push([r.left + Math.min(r.width * .5, 130), r.top + r.height * .55]); sett(...v);
    }
    punkt.push([punkt[3][0] + 130, punkt[3][1] + 130]);
  };
  window.__demo = t => {
    t = ((t % 6) + 6) % 6;
    if (!punkt) mal();
    const n = t > 5.3 ? 0 : TIDER.filter(x => t >= x).length, bok = t > 5.3 || t < 4.15 ? 0 : Math.min(4, 1 + Math.floor((t - 4.15) / .14));
    const over = n < 4 && t < 4 && TIDER[n] - t < .16, key = n + '|' + bok + '|' + over;
    if (key !== sist) {
      sist = key; nullstill(); for (let i = 0; i < n; i++) sett(...VALG[i]);
      S.navn = NAVN.slice(0, bok); if (n === 4) steg = 4; tegn(false);
      if (over) $(`.valg [data-v="${VALG[n][1]}"]`, flyt).classList.add('over');
    }
    if (t > 5.3) tegnGro(mjuk((t - 5.3) / .65)); else tegnKlipp(Math.max(0, Math.min(1, (t - 3.3) / 1.25)));
    const hvile = punkt[4], ruter = [[0, hvile], [TIDER[0] - .1, punkt[0]], [TIDER[1] - .1, punkt[1]], [TIDER[2] - .1, punkt[2]], [TIDER[3] - .1, punkt[3]], [4.1, hvile], [6, hvile]];
    let i = 0; while (i < ruter.length - 2 && t >= ruter[i + 1][0]) i++;
    const [t0, a] = ruter[i], [t1, b] = ruter[i + 1], fr = i ? t0 + .22 : t0 + .1, q = mjuk((t - fr) / (t1 - fr));
    const trykk = TIDER.some(x => Math.abs(t - x) < .07) ? .86 : 1;
    peker.style.transform = `translate(${a[0] + (b[0] - a[0]) * q}px,${a[1] + (b[1] - a[1]) * q}px) scale(${trykk})`;
  };
  document.fonts.ready.then(() => { punkt = null; window.__demo(0); });
}
