const $ = s => document.querySelector(s);
const kr = n => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0');
const rot = document.documentElement, haug = $('#bunke'), rydd = $('#rydd');
const film = new URLSearchParams(location.search).has('demo');

/* Kvitteringene */
rydd.addEventListener('click', () => {
  const r = haug.classList.toggle('ryddig');
  rydd.textContent = r ? 'Rot til igjen' : 'Rydd';
  $('#rydd-status').textContent = r ? 'Kvitteringene ligger i bunke. Summen er ' + haug.querySelector('.n').textContent + ' kroner.' : 'Kvitteringene ligger hulter til bulter.';
  if (r && haug.getBoundingClientRect().bottom > innerHeight) haug.scrollIntoView({ block: 'nearest' });
});

/* Prisen */
const bilag = $('#bilag'), mva = $('#mvaplikt');
let ans = 2;
const sett = (id, v) => { $(id).textContent = v; };
function regn() {
  const b = +bilag.value, m = mva.checked, sum = 1190 + b * 16 + ans * 210 + (m ? 290 : 0);
  sett('#o-bilag', b); bilag.setAttribute('aria-valuetext', b + ' bilag i måneden');
  sett('#o-ans', ans); sett('#e-ans', ans === 1 ? 'ansatt' : 'ansatte'); sett('#o-mva', m ? 'Ja' : 'Nei');
  sett('#t-bilag', b + ' bilag à 16 kr'); sett('#p-bilag', kr(b * 16));
  sett('#t-ans', ans ? `Lønn for ${ans} à 210 kr` : 'Ingen lønn'); sett('#p-ans', kr(ans * 210));
  sett('#t-mva', m ? 'Mva-melding annenhver måned' : 'Ingen mva-melding'); sett('#p-mva', m ? 290 : 0);
  sett('#p-sum', kr(sum)); sett('#s-sum', kr(sum));
  sett('#s-tekst', `${b} bilag, ${ans === 0 ? 'ingen ansatte' : ans === 1 ? '1 ansatt' : ans + ' ansatte'}, ${m ? 'mva-pliktig' : 'ikke mva-pliktig'}`);
  const [ned, opp] = document.querySelectorAll('.tell button');
  ned.setAttribute('aria-disabled', ans === 0); opp.setAttribute('aria-disabled', ans === 20);
}
bilag.addEventListener('input', regn);
mva.addEventListener('change', regn);
document.querySelectorAll('.tell button').forEach(k => k.addEventListener('click', () => { ans = Math.min(20, Math.max(0, ans + +k.dataset.d)); regn(); }));

/* Fristene. Datoene er de vanlige; Skatteetaten har fasiten. */
const MND = 'januar februar mars april mai juni juli august september oktober november desember'.split(' ');
const FRISTER = [
  ['as', 'aksjonærregisteroppgave', [[31, 0]]], ['alle', 'skattemelding', [[31, 4]]], ['as', 'årsregnskap', [[31, 6]]],
  ['as', 'forskuddsskatt', [[15, 1], [15, 3]]], ['enk', 'forskuddsskatt', [[15, 2], [15, 5], [15, 8], [15, 11]]],
  ['ansatte', 'arbeidsgiveravgift', [0, 2, 4, 6, 8, 10].map(m => [15, m])], ['ansatte', 'a-\u2060melding', MND.map((_, m) => [5, m])],
  ['mva', 'mva-melding', [[10, 1], [10, 3], [10, 5], [31, 7], [10, 9], [10, 11]]]];
const filter = $('#filter'), hjul = $('.aarshjul');
function frister() {
  const f = new FormData(filter), har = { alle: true, as: f.get('form') === 'as', enk: f.get('form') === 'enk', ansatte: f.has('ansatte'), mva: f.has('mva') };
  for (const k of ['as', 'enk', 'ansatte', 'mva']) hjul.classList.toggle('ute-' + k, !har[k]);
  if (film) return;
  const naa = new Date(), idag = new Date(naa.getFullYear(), naa.getMonth(), naa.getDate());
  let best = null, hva = [];
  for (const [hvem, navn, dager] of FRISTER) if (har[hvem]) for (const [d, m] of dager) {
    let t = new Date(idag.getFullYear(), m, d); if (t < idag) t = new Date(idag.getFullYear() + 1, m, d);
    if (!best || t < best) { best = t; hva = [navn]; } else if (+t === +best) hva.push(navn);
  }
  sett('#neste-hva', hva.join(' og ')); sett('#neste .n', best.getDate()); sett('#neste .e', MND[best.getMonth()]);
  $('#neste').hidden = false;
}
filter.addEventListener('change', frister);
filter.addEventListener('submit', e => e.preventDefault());
$('#kalk').addEventListener('submit', e => e.preventDefault());

/* Forespørselen */
const skjema = $('#skjema'), kvitt = $('#kvittering');
const FEIL = { navn: 'Skriv navnet ditt.', firma: 'Skriv hva bedriften heter.', epost: 'Skriv en e-postadresse, som navn@eksempel.no.' };
const sjekk = id => {
  const f = $('#' + id), ok = f.value.trim() !== '' && f.validity.valid;
  f.setAttribute('aria-invalid', !ok); sett('#f-' + id, ok ? '' : FEIL[id]); return ok;
};
for (const id in FEIL) $('#' + id).addEventListener('input', () => $('#' + id).getAttribute('aria-invalid') === 'true' && sjekk(id));
skjema.addEventListener('submit', e => {
  e.preventDefault();
  const feil = Object.keys(FEIL).filter(id => !sjekk(id));
  if (feil.length) return $('#' + feil[0]).focus();
  const v = new FormData(skjema), dl = $('#k-linjer'); dl.textContent = '';
  const L = [['Navn', v.get('navn')], ['Bedrift', v.get('firma')], ['Svar til', v.get('epost')], ['Gjelder', v.get('hva')]];
  if (v.get('mer').trim()) L.push(['Beskjed', v.get('mer')]);
  L.push(['Grunnlag', $('#s-tekst').textContent], ['Svar innen', '1 virkedag'], ['Kr i måneden, eks. mva.', $('#s-sum').textContent]);
  for (const [a, b] of L) { const d = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = a; dd.textContent = b; d.append(dt, dd); dl.append(d); }
  skjema.hidden = true; kvitt.hidden = false; kvitt.focus({ preventScroll: true }); $('#skriv').scrollIntoView();
});
$('#igjen').addEventListener('click', () => { skjema.reset(); kvitt.hidden = true; skjema.hidden = false; $('#navn').focus(); });

regn(); frister();

/* Filmkrok: rydd, bla ned til prisen, dra i den, tilbake */
if (film) {
  rot.classList.add('demo');
  const kv = [...document.querySelectorAll('.kv')], ark = $('#pris');
  const myk = (t, a, b) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * x * (x * (6 * x - 15) + 10); };
  window.__demo = t => {
    t = ((t % 6) + 6) % 6;
    const ut = myk(t, 5.35, 5.95);
    kv.forEach((k, i) => k.style.setProperty('--p', myk(t, .45 + i * .06, 1.2 + i * .06) * (1 - ut)));
    const ryddig = t > 1.5 && t < 5.35;
    haug.classList.toggle('ryddig', ryddig);
    rydd.textContent = t > .45 && t < 5.35 ? 'Rot til igjen' : 'Rydd';
    const drag = myk(t, 2.95, 3.9) - myk(t, 4.75, 4.9);
    bilag.value = 60 + 120 * drag;
    ans = 2 + (t > 4.02 && t < 4.8) + (t > 4.2 && t < 4.8);
    regn();
    const maal = ark.offsetTop - 40;
    window.scrollTo(0, maal * (myk(t, 2.05, 2.9) - myk(t, 4.55, 5.3)));
  };
  window.__demo(0);
}
