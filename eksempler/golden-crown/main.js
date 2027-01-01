import { tegnRett } from './mat.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RETTER = $$('.rett');

/* Det dekkede bordet på toppen */
document.querySelectorAll('.duk canvas').forEach(c => tegnRett(c, c.dataset.rett, 760));

/* Ringeknappene. Siden er et forslag, så de forklarer i stedet for å ringe. */
$$('.ring').forEach(b => b.onclick = () => $('#ringdialog').showModal());
new IntersectionObserver(([x]) => $('#bunn').classList.toggle('fram', x.isIntersecting), { rootMargin: '-40% 0px -20% 0px' }).observe($('.grupper'));

/* Søk og styrke */
let chili = '';
const norm = s => s.toLowerCase().trim();
function filtrer() {
  const q = norm($('#sok').value); let n = 0;
  RETTER.forEach(r => { const { nr, navn, mer } = r.dataset, treff = (!q || (/^\d+$/.test(q) ? nr.startsWith(q) || +nr === +q : norm(navn + ' ' + mer).includes(q))) && (chili === '' || r.dataset.chili === chili); r.hidden = !treff; n += treff; });
  $$('.gruppe').forEach(g => g.hidden = !$('li:not([hidden])', g));
  $('#ingen').hidden = n > 0; $('#treff').textContent = q || chili ? `${n} av ${RETTER.length} retter` : `${RETTER.length} retter`;
}
$('#sok').addEventListener('input', filtrer);
$$('.styrke button').forEach(b => b.onclick = () => { chili = b.dataset.c; $$('.styrke button').forEach(x => x.setAttribute('aria-pressed', x === b)); filtrer(); });
$('#verktoy').hidden = false; filtrer();

/* Åpningstid nå, etter klokka i Norge */
function klokka() {
  const d = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Oslo', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(p => [p.type, p.value]));
  const dag = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(d.weekday), m = +d.hour * 60 + +d.minute;
  $$('#tider tr').forEach((t, i) => t.classList.toggle('idag', i === dag));
  $('#naa').textContent = dag === 1 ? 'Stengt i dag, åpner onsdag 15.00' : m < 900 ? 'Åpner 15.00 i dag' : m < 1275 ? 'Åpent nå, kjøkkenet tar imot til 21.15' : m < 1320 ? 'Kjøkkenet er stengt, åpent til 22.00' : dag === 0 ? 'Stengt nå, åpner onsdag 15.00' : 'Stengt nå, åpner i morgen 15.00';
}
klokka(); setInterval(klokka, 30000);

/* Film til eksempellista: ned til menyen, litt videre, og opp igjen */
if (location.search.includes('demo')) {
  document.documentElement.classList.add('demo');
  const mjuk = x => x * x * (3 - 2 * x), ramp = (t, a, b) => mjuk(Math.max(0, Math.min(1, (t - a) / (b - a))));
  window.__demo = t => { t = ((t % 6) + 6) % 6; scrollTo(0, ($('#meny').offsetTop - 24) * (ramp(t, 1.2, 2.8) - ramp(t, 4.4, 5.9))); };
}
