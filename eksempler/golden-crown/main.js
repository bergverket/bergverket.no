import { tegnRett, tegnSkive } from './mat.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rolig = matchMedia('(prefers-reduced-motion: reduce)'), smal = matchMedia('(max-width: 860px)');
const kr = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '\u00a0') + ' kr';
const RETTER = new Map($$('.rett').map(b => [b.dataset.nr, { nr: b.dataset.nr, navn: b.dataset.navn, pris: +b.dataset.pris, knapp: b }]));

/* Dreieskiva */
const PA_BORDET = [['69', 'chopsuey'], ['05', 'suppe'], ['22', 'biff'], ['36', 'sursot'], ['12', 'nudler'], ['39', 'and'], ['58', 'reker'], ['01', 'varrull']];
const N = PA_BORDET.length, STEG = 360 / N, bord = $('#bord'), dreie = $('#dreie'), tekst = $('#valgt');
let vinkel = 0, fart = 0, maal = null, drar = false, fram = -1, gang = 0;
const front = () => smal.matches ? 0 : -90; // øverst på mobil, mot teksten på stor skjerm
const plater = PA_BORDET.map(([nr], i) => {
  const c = document.createElement('canvas'), a = i * STEG * Math.PI / 180;
  c.className = 'plate'; c.style.left = 50 + Math.sin(a) * 30.5 + '%'; c.style.top = 50 - Math.cos(a) * 30.5 + '%';
  c.style.setProperty('--v', i * STEG + 'deg'); dreie.append(c); return c;
});
function vis() {
  dreie.style.transform = `rotate(${vinkel + front()}deg)`;
  const i = ((Math.round(-vinkel / STEG) % N) + N) % N;
  if (i === fram) return;
  fram = i; plater.forEach((p, k) => p.classList.toggle('fram', k === i));
  const r = RETTER.get(PA_BORDET[i][0]);
  $('#v-nr').textContent = r.nr; $('#v-navn').textContent = r.navn; $('#v-pris').textContent = kr(r.pris);
  tekst.classList.remove('ny'); void tekst.offsetWidth; tekst.classList.add('ny');
}
function tikk() {
  gang = 0;
  if (drar) return;
  if (maal === null) { // trill til farten er borte, og stopp ved nærmeste tallerken
    fart *= .955; vinkel += fart;
    if (Math.abs(fart) < .35) maal = Math.round(vinkel / STEG) * STEG;
  } else {
    vinkel += (maal - vinkel) * .13;
    if (Math.abs(maal - vinkel) < .05) { vinkel = maal; vis(); return; }
  }
  vis(); gaa();
}
const gaa = () => { if (!gang) gang = requestAnimationFrame(tikk); };
function steg(d) { maal = (Math.round((maal ?? vinkel) / STEG) - d) * STEG; if (rolig.matches) { vinkel = maal; vis(); } else gaa(); }
$('#forrige').onclick = () => steg(-1); $('#neste').onclick = () => steg(1);
$('#leggtil').onclick = () => legg(PA_BORDET[fram][0], 1);
{
  let sist = 0, tid = 0, flyttet = 0;
  const v = e => { const b = bord.getBoundingClientRect(); return Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2) * 180 / Math.PI; };
  bord.addEventListener('pointerdown', e => { if (e.button) return; drar = true; fart = 0; flyttet = 0; maal = null; sist = v(e); tid = e.timeStamp; bord.setPointerCapture(e.pointerId); bord.classList.add('drar'); });
  bord.addEventListener('pointermove', e => { if (!drar) return; const n = v(e); let d = n - sist; if (d > 180) d -= 360; if (d < -180) d += 360; vinkel += d; flyttet += Math.abs(d); const dt = Math.max(1, e.timeStamp - tid); fart = fart * .6 + (d / dt * 16) * .4; sist = n; tid = e.timeStamp; vis(); });
  const slipp = e => { if (!drar) return; drar = false; bord.classList.remove('drar');
    if (e.type === 'pointerup' && flyttet < 2) { // et trykk henter tallerkenen fram
      const rel = (v(e) + 90 - front() - vinkel) / STEG; let d = Math.round(rel) + Math.round(vinkel / STEG); d = ((d % N) + N) % N; if (d > N / 2) d -= N; maal = (Math.round(vinkel / STEG) - d) * STEG;
    } else if (e.timeStamp - tid > 80 || rolig.matches) fart = 0;
    fart = Math.max(-22, Math.min(22, fart)); gaa(); };
  bord.addEventListener('pointerup', slipp); bord.addEventListener('pointercancel', slipp);
}
smal.addEventListener('change', vis);
document.fonts.load('40px Dela', '金69').then(() => {
  tegnSkive($('#skive'), PA_BORDET.map(p => p[0]), 1600); plater.forEach((p, i) => tegnRett(p, PA_BORDET[i][1], 620));
  bord.classList.add('klar');
  if (location.search.includes('demo')) demo();
  else if (!rolig.matches) { vinkel = 150; maal = 0; gaa(); }
});
vis();

/* Lappen */
const lapp = new Map(); let hente = true;
function legg(nr, d) { const n = (lapp.get(nr) || 0) + d; if (n > 0) lapp.set(nr, Math.min(n, 20)); else lapp.delete(nr); tegnLapp(); $('#si').textContent = `${RETTER.get(nr).navn}: ${lapp.get(nr) || 0} på lappen`; }
RETTER.forEach(r => r.knapp.addEventListener('click', () => legg(r.nr, 1)));
const ordre = () => [...lapp].sort((a, b) => a[0] - b[0]);
const uttale = nr => `nummer ${+nr}`;
function replikk() {
  const d = ordre().map(([nr, n]) => `${n > 1 ? n + ' av ' : ''}${uttale(nr)}`);
  return `Hei! Jeg vil gjerne bestille til henting: ${d.length > 1 ? d.slice(0, -1).join(', ') + ' og ' + d.at(-1) : d[0]}.`;
}
function tegnLapp() {
  const o = ordre(), ant = o.reduce((s, x) => s + x[1], 0), sum = o.reduce((s, [nr, n]) => s + RETTER.get(nr).pris * n, 0);
  const aktiv = document.activeElement?.dataset?.k;
  $('#linjer').innerHTML = o.map(([nr, n]) => { const r = RETTER.get(nr); return `<li><b>${nr}</b><span>${r.navn}<small>${kr(r.pris * n)}</small></span><span class="ant"><button type="button" data-k="${nr}-" aria-label="Én mindre av ${r.navn}">−</button><i>${n}</i><button type="button" data-k="${nr}+" aria-label="Én til av ${r.navn}">+</button></span></li>`; }).join('');
  if (aktiv) ($(`[data-k="${aktiv}"]`) || $('#h-lapp')).focus({ preventScroll: true });
  $('.lapp').classList.toggle('tom', !ant);
  $('#rabatt').hidden = !hente; $('#sum').textContent = kr(sum); $('#avslag').textContent = '−' + kr(sum - Math.round(sum * .85));
  $('#total').textContent = kr(hente ? sum * .85 : sum);
  $('#replikk').textContent = !ant ? '' : hente ? replikk() : 'Ta med lappen til bordet og les opp numrene når dere bestiller.';
  $('#replikk-h').textContent = hente ? 'Si dette i telefonen' : 'Når dere sitter der';
  $('#ring').hidden = !hente;
  RETTER.forEach(r => { const n = lapp.get(r.nr) || 0; r.knapp.classList.toggle('paa', n > 0); $('.stk', r.knapp).textContent = n ? n + ' ×' : ''; });
  const b = $('#bunn'); b.hidden = !ant; $('#b-ant').textContent = ant + (ant === 1 ? ' rett' : ' retter'); $('#b-sum').textContent = $('#total').textContent;
}
$('#linjer').addEventListener('click', e => { const k = e.target.dataset.k; if (k) legg(k.slice(0, 2), k[2] === '+' ? 1 : -1); });
$$('input[name=hvor]').forEach(i => i.addEventListener('change', () => { hente = $('input[name=hvor]:checked').value === 'hente'; tegnLapp(); }));
$('#ring').onclick = () => $('#ringdialog').showModal();
$('#kopier').onclick = async e => { const t = ordre().map(([nr, n]) => `${n} × ${nr} ${RETTER.get(nr).navn}`).join('\n') + `\n${hente ? 'Hentes' : 'Spises der'}: ${$('#total').textContent}`; const k = e.currentTarget; try { await navigator.clipboard.writeText(t); k.textContent = 'Kopiert'; } catch { k.textContent = 'Fikk ikke kopiert'; } setTimeout(() => k.textContent = 'Kopier lappen', 1800); };
new IntersectionObserver(([x]) => $('#bunn').classList.toggle('bort', x.isIntersecting), { threshold: .15 }).observe($('.lapp'));
tegnLapp();

/* Søk og styrke */
let chili = '';
const norm = s => s.toLowerCase().trim();
function filtrer() {
  const q = norm($('#sok').value); let n = 0;
  RETTER.forEach(r => { const treff = (!q || (/^\d+$/.test(q) ? r.nr.startsWith(q) || +r.nr === +q : norm(r.navn + ' ' + r.knapp.dataset.mer).includes(q))) && (chili === '' || r.knapp.dataset.chili === chili); r.knapp.parentElement.hidden = !treff; n += treff; });
  $$('.gruppe').forEach(g => g.hidden = !$('li:not([hidden])', g));
  $('#ingen').hidden = n > 0; $('#treff').textContent = q || chili ? `${n} av ${RETTER.size} retter` : `${RETTER.size} retter`;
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

/* Film til eksempellista: én hel runde på seks sekunder */
function demo() {
  document.documentElement.classList.add('demo');
  window.__demo = t => { const p = ((t % 6) + 6) % 6 / 6 * N, h = Math.floor(p), f = Math.max(0, Math.min(1, (p - h - .35) / .65)), e = f < .5 ? 4 * f ** 3 : 1 - (2 - 2 * f) ** 3 / 2; vinkel = -(h + e) * STEG; vis(); };
  window.__demo(0);
}
