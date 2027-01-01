// Det eneste som skjer på siden: er det åpent nå? Regnes etter klokka i Norge.
function klokka() {
  const d = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Oslo', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(p => [p.type, p.value]));
  const dag = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(d.weekday), m = +d.hour * 60 + +d.minute;
  document.querySelectorAll('#tider tr').forEach((t, i) => t.classList.toggle('idag', i === dag));
  document.getElementById('naa').textContent = dag === 1 ? 'Tirsdag er stengt. Vi åpner onsdag kl. 15.'
    : m < 900 ? 'Vi åpner kl. 15 i dag.' : m < 1275 ? 'Åpent nå. Kjøkkenet stenger kl. 21.15.'
    : m < 1320 ? 'Kjøkkenet har stengt for i kveld.' : dag === 0 ? 'Stengt nå. Vi åpner onsdag kl. 15.' : 'Stengt nå. Vi åpner i morgen kl. 15.';
}
klokka(); setInterval(klokka, 30000);

// Film til eksempellista: rolig rulling ned til menyen og opp igjen
if (location.search.includes('demo')) {
  document.documentElement.classList.add('demo');
  const mjuk = x => x * x * (3 - 2 * x), ramp = (t, a, b) => mjuk(Math.max(0, Math.min(1, (t - a) / (b - a))));
  window.__demo = t => { t = ((t % 6) + 6) % 6; scrollTo(0, (document.getElementById('meny').offsetTop - 20) * (ramp(t, 1.2, 3) - ramp(t, 4.2, 5.8))); };
}
