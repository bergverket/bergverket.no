const $ = s => document.querySelector(s), rot = document.documentElement;
const kr = n => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0');
const demo = new URLSearchParams(location.search).has('demo');

/* Krana: hendelen på tvers stenger. Den siste dråpen får falle ferdig. */
const kran = $('#kran'), steng = $('#steng'), drape = $('.drape');
const stopp = () => kran.classList.contains('lukket') && kran.classList.add('stille');
drape.addEventListener('animationiteration', stopp);
steng.addEventListener('click', () => {
  const lukket = kran.classList.toggle('lukket');
  if (!lukket) kran.classList.remove('stille');
  else if (matchMedia('(prefers-reduced-motion:reduce)').matches) stopp();
  steng.setAttribute('aria-pressed', lukket);
  steng.firstElementChild.textContent = lukket ? 'Åpne igjen' : 'Steng krana';
  $('#kranstatus').textContent = lukket ? 'Krana er stengt. Det slutter å dryppe.' : 'Krana er åpen og drypper.';
});
if (!demo) new IntersectionObserver(([e]) => kran.classList.toggle('pause', !e.isIntersecting)).observe(kran);

/* Telefon */
const dialog = $('#ringdialog');
document.querySelectorAll('[data-ring]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); dialog.showModal(); }));

/* Regnestykket */
const satser = { dag: [790, 1200], kveld: [1490, 1800], natt: [1990, 2400] };
let min = 45;
const tid = m => [m >= 60 && `${Math.floor(m / 60)} t`, m % 60 && `${m % 60} min`].filter(Boolean).join(' ');
function regn() {
  const [opp, time] = satser[$('[name=tid]:checked').value], arb = time * min / 60;
  $('#varighet').textContent = tid(min);
  $('#r-opp').textContent = kr(opp);
  $('#r-tekst').textContent = `${tid(min)} à ${kr(time)} per time`;
  $('#r-tid').textContent = kr(arb);
  $('#r-sum').textContent = `${kr(opp + arb)} kr`;
  $('#mindre').disabled = min <= 30; $('#mer').disabled = min >= 480;
}
$('#mindre').onclick = () => { min -= 15; regn(); };
$('#mer').onclick = () => { min += 15; regn(); };
document.querySelectorAll('[name=tid]').forEach(r => r.addEventListener('change', regn));
regn();

/* Åpent nå, etter norsk tid og helligdager */
function helligdag(y, m, d) {
  if (['1-1', '5-1', '5-17', '12-25', '12-26'].includes(`${m}-${d}`)) return true;
  const a = y % 19, b = y / 100 | 0, c = y % 100, h = (19 * a + b - (b >> 2) - ((b - ((b + 8) / 25 | 0) + 1) / 3 | 0) + 15) % 30,
    l = (32 + 2 * (b % 4) + 2 * (c >> 2) - h - c % 4) % 7, n = h + l - 7 * ((a + 11 * h + 22 * l) / 451 | 0) + 114;
  const paske = Date.UTC(y, (n / 31 | 0) - 1, n % 31 + 1);
  return [-3, -2, 0, 1, 39, 49, 50].includes(Math.round((Date.UTC(y, m - 1, d) - paske) / 864e5));
}
if (!demo) {
  const d = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Oslo', weekday: 'short', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map(p => [p.type, p.value]));
  const t = +d.hour, fri = /Sat|Sun/.test(d.weekday) || helligdag(+d.year, +d.month, +d.day);
  $('#apent').textContent = t >= 23 || t < 7 ? 'Akkurat nå er det nattevakt.' : fri || t >= 16 ? 'Akkurat nå er det vakt.' : 'Akkurat nå er vi på jobb, til vanlig pris.';
}

/* Skjemaet. Ingenting sendes eller lagres. */
const skjema = $('#skjema'), kvitt = $('#kvittering'), feil = $('#feil'), hva = $('.hva');
skjema.addEventListener('change', e => { if (e.target.name === 'hva') { $('#haster').hidden = e.target.value !== 'Noe lekker'; hva.classList.remove('mangler'); } });
skjema.addEventListener('input', e => e.target.removeAttribute('aria-invalid'));
skjema.addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(skjema), v = k => (f.get(k) || '').trim(), mangler = [];
  hva.classList.toggle('mangler', !v('hva'));
  if (!v('hva')) mangler.push(['hva det gjelder', skjema.querySelector('[name=hva]')]);
  for (const [k, ok, tekst] of [['tekst', v('tekst').length > 2, 'hva som skjer'], ['navn', v('navn'), 'navnet ditt'], ['tlf', v('tlf').replace(/\D/g, '').length >= 8, 'et telefonnummer med åtte siffer'], ['sted', v('sted'), 'hvor du bor']]) {
    const felt = skjema.querySelector(`[name=${k}]`);
    if (ok) felt.removeAttribute('aria-invalid'); else { felt.setAttribute('aria-invalid', 'true'); mangler.push([tekst, felt]); }
  }
  if (mangler.length) {
    const t = mangler.map(m => m[0]);
    feil.textContent = `Vi mangler ${t.length > 1 ? t.slice(0, -1).join(', ') + ' og ' + t.at(-1) : t[0]}.`;
    return mangler[0][1].focus();
  }
  feil.textContent = '';
  kvitt.querySelectorAll('[data-k]').forEach(n => { n.textContent = v(n.dataset.k); });
  skjema.hidden = true; kvitt.hidden = false;
  kvitt.focus({ preventScroll: true }); $('#skriv').scrollIntoView();
});
$('#ny').onclick = () => { skjema.reset(); $('#haster').hidden = true; kvitt.hidden = true; skjema.hidden = false; skjema.querySelector('input').focus(); };

/* Filmkrok: dråpe, steng, stille, ned til rådene og tilbake. */
if (demo) {
  rot.classList.add('demo');
  const ro = x => { x = Math.min(1, Math.max(0, x)); return x * x * x * (x * (6 * x - 15) + 10); }, hendel = $('.hendel');
  window.__demo = t => {
    t = ((t % 6) + 6) % 6;
    const vri = ro((t - 1.3) / .6) - ro((t - 5.3) / .6), stille = t >= 2.9;
    kran.classList.toggle('stille', stille);
    kran.style.setProperty('--d', `${-Math.min(t, 3.199)}s`);
    hendel.style.transform = `rotate(${-90 * vri}deg)`;
    $('.pil').style.visibility = vri > .02 ? 'hidden' : 'visible';
    steng.firstElementChild.textContent = vri > .5 ? 'Åpne igjen' : 'Steng krana';
    scrollTo(0, Math.round(($('.na').offsetTop - 72) * (ro((t - 2.8) / 1) - ro((t - 4.6) / 1))));
  };
  window.__demo(0);
}
