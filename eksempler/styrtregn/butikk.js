// Handel, størrelser, vannsøyle og reparasjon. Alt skjer i nettleseren, ingenting sendes.
const VARER = { yr: ['Yr', 1890], skur: ['Skur', 2690], styrt: ['Styrt', 3490], sydvest: ['Sydvest', 549], trekk: ['Sekketrekk', 449], lapper: ['Lappesaker', 149] };
const STR = [['XS', 78, 86, 152, 164, 79], ['S', 86, 94, 162, 172, 82], ['M', 94, 102, 170, 180, 85], ['L', 102, 110, 178, 188, 88], ['XL', 110, 120, 186, 196, 91], ['XXL', 120, 132, 192, 204, 94]];
const kr = n => n.toLocaleString('nb-NO') + ' kr', KONSEPT = 'Dette er et konsept, så ingenting er sendt, lagret eller betalt.';

export function settOppButikk({ T, FARGER, $, $$, proev, RO }) {
  const kurv = [], dlg = $('#kurv'), inn = $('#k-innhold'), tit = $('#k-tittel'); const si = t => { const e = $('#si'); e.textContent = ''; requestAnimationFrame(() => e.textContent = t); };
  const sum = () => kurv.reduce((s, l) => s + l.n * VARER[l.id][1], 0), stk = () => kurv.reduce((s, l) => s + l.n, 0);
  function tell() { const n = stk(), e = $('#antall'); e.textContent = n; e.setAttribute('aria-label', n === 1 ? '1 vare' : n + ' varer'); }
  function mini(id) { const c = $(`[data-vare=${id}] canvas, [data-ting=${id}] canvas`), m = document.createElement('canvas'); m.className = 'mini'; m.width = 152; m.height = 176; const x = m.getContext('2d'), k = c || $(`[data-vare=${id}] img, [data-ting=${id}] img`); if (k) { const w = k.width || k.naturalWidth, h = k.height || k.naturalHeight, s = Math.min(152 / w, 176 / h); try { x.drawImage(k, (152 - w * s) / 2, (176 - h * s) / 2, w * s, h * s); } catch { } } else { x.fillStyle = FARGER[T.farge].stoff; x.strokeStyle = FARGER[T.farge].blekk; x.lineWidth = 5; x.beginPath(); x.roundRect(22, 50, 70, 60, 12); x.moveTo(136, 104); x.arc(104, 104, 32, 0, 7); x.fill(); x.stroke(); } return m; }
  function legg(id, str) { const f = id === 'sydvest' || VARER[id] ? T.farge : ''; let l = kurv.find(l => l.id === id && l.str === str && l.farge === f); if (l) l.n++; else kurv.push(l = { id, str, farge: f, n: 1, bilde: mini(id) }); tell(); visKurv(); dlg.showModal(); si(VARER[id][0] + ' ligger i kurven'); }

  /* ---- jakker og småting ---- */
  for (const id of ['yr', 'skur', 'styrt']) {
    const f = $(`[data-vare=${id}] .velg`); f.innerHTML = `<fieldset><legend>Størrelse</legend><div class="valg">${STR.map(s => `<label><input type="radio" name="str-${id}" value="${s[0]}"${s[0] === 'M' ? ' checked' : ''}><span>${s[0]}</span></label>`).join('')}</div></fieldset><div class="knapper"><button class="knapp" type="submit">Legg i kurven</button><button class="lenke" type="button">Ta den ut i været</button></div>`;
    f.addEventListener('submit', e => { e.preventDefault(); legg(id, new FormData(f).get('str-' + id)); });
    f.querySelector('.lenke').addEventListener('click', () => { proev(id); $('#heronavn').textContent = VARER[id][0]; $('#heropris').textContent = kr(VARER[id][1]); scrollTo({ top: 0, behavior: RO.matches ? 'auto' : 'smooth' }); });
  }
  $('#herokjop').addEventListener('click', () => legg(T.plagg, 'M'));
  $$('[data-ting]').forEach(l => l.querySelector('button').addEventListener('click', () => legg(l.dataset.ting, '')));

  /* ---- kurv og kasse ---- */
  const frakt = () => sum() >= 1500 ? 0 : 99, el = h => { const d = document.createElement('div'); d.innerHTML = h; return d; };
  $('#aapnekurv').addEventListener('click', () => { visKurv(); dlg.showModal(); }); $('.lukk', dlg).addEventListener('click', () => dlg.close()); dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  function visKurv() {
    tit.textContent = 'Kurven'; inn.textContent = '';
    if (!kurv.length) { inn.append(el(`<p>Tom. Som en fjelltopp i november.</p><button class="knapp bred" type="button">Finn en jakke</button>`)); $('button', inn).onclick = () => { dlg.close(); $('#jakkene').scrollIntoView(); }; return; }
    kurv.forEach((l, i) => { const d = el(`<div><b>${VARER[l.id][0]}</b><small>${[l.str && 'Str. ' + l.str, FARGER[l.farge].navn].filter(Boolean).join(', ')}</small></div><span class="p">${kr(VARER[l.id][1] * l.n)}</span><div class="antall"><button type="button" aria-label="Én færre ${VARER[l.id][0]}">−</button><span>${l.n}</span><button type="button" aria-label="Én til ${VARER[l.id][0]}">+</button></div>`); d.className = 'linje'; d.prepend(l.bilde); const [m, p] = $$('.antall button', d); const nr = k => { l.n += k; if (!l.n) kurv.splice(i, 1); tell(); visKurv(); ($$('.linje', inn)[Math.min(i, kurv.length - 1)]?.querySelectorAll('.antall button')[k > 0 ? 1 : 0] || $('button', inn)).focus(); }; m.onclick = () => nr(-1); p.onclick = () => nr(1); inn.append(d); });
    const f = el(`<p class="tot"><span>Frakt</span><span>${frakt() ? kr(frakt()) : '0 kr'}</span></p><p class="tot stor"><span>Til sammen</span><span>${kr(sum() + frakt())}</span></p>${stk() > 0 && !frakt() ? '' : `<p>${kr(1500 - sum())} til, så bærer vi den gratis.</p>`}<button class="knapp bred" type="button">Til kassen</button>`); f.querySelector('.bred').onclick = visKasse; inn.append(f);
  }
  function visKasse() {
    tit.textContent = 'Kassen'; inn.textContent = '';
    const d = el(`<form novalidate><label for="b-navn">Navn</label><input type="text" id="b-navn" autocomplete="name"><p class="feil" id="f-navn"></p><label for="b-epost">E-post</label><input type="email" id="b-epost" autocomplete="email" placeholder="navn@eksempel.no"><p class="feil" id="f-epost"></p>
    <fieldset><legend>Levering</legend><div class="valg"><label><input type="radio" name="lev" value="post" checked><span>I posten, 2 til 4 dager</span></label><label><input type="radio" name="lev" value="naust"><span>Henter i naustet</span></label></div></fieldset>
    <div id="b-adr"><label for="b-gate">Adresse</label><input type="text" id="b-gate" autocomplete="street-address"><label for="b-post">Postnummer og sted</label><input type="text" id="b-post" autocomplete="off"><p class="feil" id="f-adr"></p></div>
    <fieldset><legend>Betaling</legend><div class="valg"><label><input type="radio" name="bet" value="Vipps" checked><span>Vipps</span></label><label><input type="radio" name="bet" value="kort ved levering"><span>Kort ved levering</span></label><label><input type="radio" name="bet" value="faktura"><span>Faktura</span></label></div></fieldset>
    <p class="tot stor"><span>Å betale</span><span id="b-sum"></span></p><button class="knapp bred" type="submit">Bestill</button><button class="lenke" type="button" style="background:none;border:0;text-decoration:underline">Tilbake til kurven</button></form>`), f = $('form', d); inn.append(d); tit.focus();
    const lev = () => new FormData(f).get('lev'), tot = () => sum() + (lev() === 'naust' ? 0 : frakt()), vis = () => { $('#b-adr').hidden = lev() === 'naust'; $('#b-sum').textContent = kr(tot()); }; f.addEventListener('change', vis); vis(); f.addEventListener('input', e => { const k = { 'b-navn': 'navn', 'b-epost': 'epost', 'b-gate': 'adr', 'b-post': 'adr' }[e.target.id]; if (k) { $('#f-' + k).textContent = ''; e.target.removeAttribute('aria-invalid'); } }); $('.lenke', f).onclick = () => { visKurv(); tit.focus(); };
    f.addEventListener('submit', e => { e.preventDefault(); const feil = {}; if (!$('#b-navn').value.trim()) feil.navn = 'Vi trenger et navn på pakken.'; if (!/^\S+@\S+\.\S+$/.test($('#b-epost').value)) feil.epost = 'Den e-posten når ikke fram. Sjekk at den har @ og punktum.'; if (lev() === 'post' && (!$('#b-gate').value.trim() || !$('#b-post').value.trim())) feil.adr = 'Posten finner deg ikke uten adresse, postnummer og sted.';
      for (const [k, id] of [['navn', 'b-navn'], ['epost', 'b-epost'], ['adr', 'b-gate']]) { $('#f-' + k).textContent = feil[k] || ''; $('#' + id).setAttribute('aria-invalid', !!feil[k]); $('#' + id).setAttribute('aria-describedby', 'f-' + k); } const forst = Object.keys(feil)[0]; if (forst) { $('#' + { navn: 'b-navn', epost: 'b-epost', adr: 'b-gate' }[forst]).focus(); return; }
      kvittering($('#b-navn').value.trim().split(' ')[0], tot(), lev(), new FormData(f).get('bet')); });
  }
  function kvittering(navn, t, lev, bet) {
    tit.textContent = 'Takk'; inn.textContent = ''; const d = document.createElement('div'); const p = (s, c) => { const e = document.createElement('p'); e.textContent = s; if (c) e.className = c; d.append(e); return e; };
    p('Nr. ' + (4000 + Math.floor(Math.random() * 900)), 'kv-num'); p(`${navn}, ${lev === 'naust' ? 'vi henger av bestillingen i naustet. Den er klar i morgen etter klokka ti.' : 'pakken går fra kaien i morgen tidlig, med mindre båten er innstilt.'}`); p(`Du får ${stk()} ${stk() === 1 ? 'vare' : 'varer'}: ${kurv.map(l => `${l.n > 1 ? l.n + ' × ' : ''}${VARER[l.id][0]}${l.str ? ' i ' + l.str : ''}, ${FARGER[l.farge].navn.toLowerCase()}`).join('; ')}.`).style.marginTop = '12px';
    const s = p(''); s.className = 'tot stor'; s.innerHTML = `<span>${bet[0].toUpperCase() + bet.slice(1)}</span><span>${kr(t)}</span>`; s.style.marginTop = '20px'; p(KONSEPT).style.cssText = 'font-weight:600;margin:14px 0'; const b = document.createElement('button'); b.className = 'knapp bred'; b.textContent = 'Ut i regnet igjen'; b.onclick = () => dlg.close(); d.append(b); inn.append(d); kurv.length = 0; tell(); tit.focus(); dlg.scrollTop = 0;
  }

  /* ---- størrelse ---- */
  const sf = $('#strskjema'), LEN = { yr: 68, skur: 84, styrt: 116 }; let valgt = 'M', kan = true;
  $('#s-tabell').innerHTML = STR.map(s => `<tr data-s="${s[0]}"><th scope="row">${s[0]}</th><td>${s[1]}–${s[2]}</td><td>${s[3]}–${s[4]}</td><td>${s[5]}</td></tr>`).join('');
  function regn() {
    const d = new FormData(sf), h = +$('#hoyde').value, b = +$('#bryst').value, u = +d.get('under'), p = +d.get('passform'), j = d.get('jakke'), krav = b + Math.max(0, u - 2) + p; $('#o-hoyde').textContent = h + ' cm'; $('#o-bryst').textContent = b + ' cm';
    let ib = STR.findIndex(s => krav <= s[2]), ih = STR.findIndex(s => h <= s[4]); if (ih < 0) ih = 5; let i, t; const N = k => STR[k][0]; kan = ib >= 0;
    const lag = u === 0 ? 'bare T-skjorte under' : u === 4 ? 'ullgenser under' : 'boblejakke under';
    if (!kan) { i = 5; t = `Med ${b} cm rundt brystet og ${lag} vil du ha noe større enn XXL. Det syr vi på mål til samme pris. Ring oss, så tar vi det derfra.`; }
    else if (ih === ib) { i = ib; t = `${b} cm rundt brystet og ${lag} gir ${N(i)}. Høyden din sier det samme. Enklere blir det ikke.`; }
    else if (ih > ib) { i = Math.min(ib + 1, 5); t = ih - ib > 1 ? `Brystet sier ${N(ib)}, armene sier ${N(ih)}. Ta ${N(i)}, så legger vi ut ermene uten å ta betalt.` : `Brystet sier ${N(ib)}, men du er ${h} cm. Vi hører på armene og går for ${N(i)}, så slipper du kalde håndledd.`; }
    else { i = ib; t = `Brystet og ${lag} krever ${N(i)}. Ermene blir litt lange på deg. Det er en fordel i sidevind.`; }
    valgt = N(i); $('#s-str').textContent = kan ? valgt : 'På mål'; $('#s-hvorfor').textContent = t; $('#s-maal').textContent = kan ? `${VARER[j][0]} i ${valgt} måler ${STR[i][2] + 22} cm rundt brystet, ${LEN[j] + (i - 2) * 2} cm i ryggen og ${STR[i][5]} cm i ermet.` : ''; const k = $('#s-kjop'); k.disabled = !kan; k.hidden = !kan; k.textContent = `Legg ${VARER[j][0]} i ${valgt} i kurven`; $('#s-str').style.fontSize = kan ? '' : 'clamp(100px,13vw,200px)';
    $$('#s-tabell tr').forEach(r => r.classList.toggle('din', kan && r.dataset.s === valgt)); if (kan) $$(`.velg input[value="${valgt}"]`).forEach(e => e.checked = true);
  }
  sf.addEventListener('input', regn); sf.addEventListener('submit', e => e.preventDefault()); regn(); $$('.velg input[value="M"]').forEach(e => e.checked = true); $('#s-kjop').addEventListener('click', () => legg(new FormData(sf).get('jakke'), valgt));

  /* ---- reparasjon ---- */
  const SK = { rift: ['Rift', 190], las: ['Glidelås', 450], som: ['Søm', 0], knapp: ['Trykknapp', 60] }, skader = [], fl = $('#flatjakke');
  const hvor = (x, y) => y < 112 ? 'på hetta' : x < 88 && y > 130 ? 'på høyre erme' : x > 214 && y > 130 ? 'på venstre erme' : y < 160 ? 'på skuldrene' : y > 345 ? 'nede ved kanten' : y > 275 ? 'ved lommene' : Math.abs(x - 151) < 14 ? 'midt foran' : 'på brystet';
  function visSkader() {
    $('#l-merker').innerHTML = skader.map((s, i) => `<g transform="translate(${s.x} ${s.y}) rotate(${(i * 37) % 24 - 12})">${s.t === 'knapp' ? '<circle r="13"/>' : `<rect x="-16" y="-12" width="32" height="24" rx="5"/>`}<text y="4.6">${i + 1}</text></g>`).join('');
    const u = $('#l-liste'); u.textContent = ''; skader.forEach((s, i) => { const li = document.createElement('li'); li.innerHTML = `<span>${i + 1}. ${SK[s.t][0]} ${hvor(s.x, s.y)}, ${kr(SK[s.t][1])}</span><button type="button" aria-label="Fjern merke ${i + 1}">Fjern</button>`; $('button', li).onclick = () => { skader.splice(i, 1); visSkader(); $('#l-legg').focus(); }; u.append(li); });
    const s = skader.reduce((a, k) => a + SK[k.t][1], 0); $('#l-sum').textContent = kr(s ? s + 99 : 0);
  }
  function nySkade(x, y) { if (skader.length >= 6) { $('#l-feil').textContent = 'Seks skader på én jakke? Kom innom, så ser vi på den sammen.'; return; } skader.push({ x, y, t: new FormData($('#lappskjema')).get('skade') }); $('#l-feil').textContent = ''; visSkader(); }
  fl.addEventListener('click', e => { if (!e.target.closest('.stoff')) return; const m = fl.getScreenCTM().inverse(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); nySkade(Math.round(p.x), Math.round(p.y)); });
  $('#l-legg').addEventListener('click', () => { const [x, y] = $('#l-sted').value.split(',').map(Number), n = skader.filter(s => Math.hypot(s.x - x, s.y - y) < 40).length; nySkade(x + n * 14, y + n * 12); });
  $('#lappskjema').addEventListener('submit', e => { e.preventDefault(); const f = $('#l-feil'); if (!skader.length) { f.textContent = 'Merk av minst én skade på jakka først.'; return; } if (!/^\S+@\S+\.\S+$/.test($('#l-epost').value)) { f.textContent = 'Skriv en e-post vi kan svare på.'; $('#l-epost').focus(); return; } f.textContent = '';
    const k = $('#l-kvitt'); k.innerHTML = `<h3>Meldt inn</h3><p>${skader.length === 1 ? 'Én skade' : skader.length + ' skader'}, ${$('#l-sum').textContent} med frakt hjem. Skyll jakka, legg den i en pose og skriv <b>R-${100 + Math.floor(Math.random() * 800)}</b> utenpå. Den er tilbake hos deg etter to uker.</p><p><b>${KONSEPT}</b></p>`; k.hidden = false; k.focus(); skader.length = 0; visSkader(); $('#l-epost').value = ''; });
  $('#l-epost').addEventListener('input', () => $('#l-feil').textContent = '');
  visSkader();

  /* ---- vannsøyle ---- */
  const mt = $('#meter'), lr = $('#rorlerret'), x = lr.getContext('2d'), PROV = [['Yr', 8], ['Skur', 15], ['Styrt', 20]]; let niva = 10, tid = 0, synlig = false, gar = 0;
  const SOM = [[1, 'Omtrent en god slagregnbyge. Alt vi lager ler av det.'], [3, 'Som å stå med vann til langt over hodet. En billig ponsjo har gitt opp.'], [6, 'Her ligger det å sette seg på en våt benk og bli sittende.'], [8, 'Åtte meter. Så mye tåler Yr, og det er like høyt som huset ved siden av.'], [11, 'Som å stå på kne i en myr. Eller ti-meteren i svømmehallen, sett nedenfra.'], [15, 'Tung sekk, lang dag, våte reimer. Skur holder fortsatt tett.'], [20, 'Nå er det bare Styrt igjen. Tjue meter vann, rett på stoffet.'], [24, 'Dette er ikke lenger vær. Dette er dykking.']];
  function visMeter() { const m = +mt.value; $('#m-tall').textContent = (m * 1000).toLocaleString('nb-NO') + ' mm'; $('#m-som').textContent = SOM.find(s => m <= s[0])[1]; $('#prove').innerHTML = PROV.map(([n, g]) => `<li><b>${n}</b><span>${m <= g ? 'Tett' : 'Drypper'}. Laget for ${(g * 1000).toLocaleString('nb-NO')}\u00a0mm</span></li>`).join(''); mt.setAttribute('aria-valuetext', m + ' meter vann'); if (RO.matches) niva = m; kjor(); }
  function tegnRor() {
    const d = Math.min(2, devicePixelRatio || 1), w = lr.clientWidth, h = lr.clientHeight; if (!w) return; if (lr.width !== Math.round(w * d) || lr.height !== Math.round(h * d)) { lr.width = Math.round(w * d); lr.height = Math.round(h * d); } x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h);
    const f = FARGER[T.farge], ink = f.feltblekk, vann = f.verden, bunn = h - 74, m = (bunn - 26) / 24.6, y = v => bunn - v * m, rb = Math.min(74, w * .13), gap = Math.min(26, w * .045), x0 = w - 3 * rb - 2 * gap - 8; x.lineJoin = x.lineCap = 'round'; x.strokeStyle = x.fillStyle = ink; x.lineWidth = 3;
    // målestokk
    x.font = '600 14px "Instrument Sans",sans-serif'; x.textAlign = 'left'; for (let v = 0; v <= 24; v += 4) { x.globalAlpha = v ? .35 : 1; x.beginPath(); x.moveTo(34, y(v)); x.lineTo(v ? x0 - 14 : w, y(v)); x.lineWidth = v ? 1 : 3; x.stroke(); x.globalAlpha = 1; x.fillText(v + ' m', 0, y(v) + 5); }
    // hus, stupetårn og menneske i samme målestokk
    const hx = 44, hb = Math.max(60, Math.min(m * 7, x0 * .36)); x.fillStyle = ink; x.beginPath(); x.moveTo(hx, y(0)); x.lineTo(hx, y(5.2)); x.lineTo(hx + hb / 2, y(8)); x.lineTo(hx + hb, y(5.2)); x.lineTo(hx + hb, y(0)); x.fill(); x.fillStyle = f.felt; for (const [a, b] of [[.18, 3.2], [.6, 3.2], [.6, .9]]) x.fillRect(hx + hb * a, y(b + 1.3), hb * .22, 1.3 * m); x.fillRect(hx + hb * .18, y(2.1), hb * .2, 2.1 * m);
    const tx = hx + hb + Math.min(46, x0 * .1); if (tx + 60 < x0 - 40) { x.fillStyle = ink; x.fillRect(tx, y(10), 9, 10 * m); x.fillRect(tx - 4, y(10), 52, 6); x.fillRect(tx - 4, y(5), 40, 5); x.lineWidth = 3; x.strokeStyle = ink; x.beginPath(); x.moveTo(tx, y(11)); x.lineTo(tx + 20, y(11)); x.stroke(); x.beginPath(); x.arc(tx + 38, y(10) - 1.62 * m, .15 * m + 1.2, 0, 7); x.fill(); x.lineWidth = Math.max(3, .34 * m); x.beginPath(); x.moveTo(tx + 38, y(10) - 1.2 * m); x.lineTo(tx + 38, y(10) - 2); x.stroke(); }
    const px = x0 - 32; x.fillStyle = x.strokeStyle = ink; x.beginPath(); x.arc(px, y(1.62), .15 * m + 1.4, 0, 7); x.fill(); x.lineWidth = Math.max(3.4, .36 * m); x.beginPath(); x.moveTo(px, y(1.2)); x.lineTo(px, y(.1)); x.stroke();
    PROV.forEach(([n, g], i) => {
      const X = x0 + i * (rb + gap), lek = niva > g + .01, b = 7 * (lek ? Math.min(1, (niva - g) / 3 + .4) : 0);
      x.fillStyle = vann; x.beginPath(); x.moveTo(X, bunn); const yy = y(niva); for (let k = 0; k <= 12; k++) x.lineTo(X + rb * k / 12, yy + Math.sin(k * .9 + tid * 3 + i) * (RO.matches ? 0 : 1.8)); x.lineTo(X + rb, bunn); x.quadraticCurveTo(X + rb / 2, bunn + b * 2, X, bunn); x.fill();
      x.fillStyle = 'rgba(255,255,255,.34)'; x.fillRect(X + rb * .16, yy + 9, rb * .1, Math.max(0, bunn - yy - 18)); x.strokeStyle = ink; x.lineWidth = 3; x.beginPath(); x.moveTo(X, 14); x.lineTo(X, bunn); x.moveTo(X + rb, 14); x.lineTo(X + rb, bunn); x.stroke();
      x.setLineDash([5, 6]); x.beginPath(); x.moveTo(X - 7, y(g)); x.lineTo(X + rb + 7, y(g)); x.stroke(); x.setLineDash([]);
      x.strokeStyle = ink; x.lineWidth = 15; x.beginPath(); x.moveTo(X - 9, bunn); x.quadraticCurveTo(X + rb / 2, bunn + b * 2, X + rb + 9, bunn); x.stroke(); x.strokeStyle = f.felt === f.stoff || f.felt === '#A6E3C8' ? f.papir : f.stoff; x.lineWidth = 9; x.stroke();
      if (lek) for (let k = 0; k < 4; k++) { const u = (tid * .9 + k * .27 + i * .13) % 1, r = 2 + 3.4 * Math.min(1, u * 3), q = Math.max(0, u - .3) / .7; x.fillStyle = vann; x.strokeStyle = ink; x.lineWidth = 1.5; x.beginPath(); const cx = X + rb * (.2 + .2 * k), cy = bunn + 12 + b * .8 + q * q * 46; x.moveTo(cx, cy - r * 1.9); x.quadraticCurveTo(cx + r * 1.4, cy, cx, cy + r); x.quadraticCurveTo(cx - r * 1.4, cy, cx, cy - r * 1.9); x.fill(); x.stroke(); }
      x.fillStyle = ink; x.textAlign = 'center'; x.font = '26px "League Gothic",sans-serif'; if (!lek) x.fillText(n.toUpperCase(), X + rb / 2, bunn + 40);
    });
  }
  let sist = 0; function anim(t) { gar = 0; const d = Math.min(.05, (t - sist) / 1000 || .016); sist = t; const m = +mt.value; niva += (m - niva) * Math.min(1, d * 5); if (!T.stans) tid += d; tegnRor(); if (synlig && !document.hidden && !RO.matches && (!T.stans || Math.abs(m - niva) > .01)) gar = requestAnimationFrame(anim); }
  function kjor() { if (RO.matches) tegnRor(); else if (!gar && synlig) gar = requestAnimationFrame(anim); }
  mt.addEventListener('input', visMeter); new IntersectionObserver(e => { synlig = e[0].isIntersecting; if (synlig) kjor(); }).observe(lr); addEventListener('farge', kjor); addEventListener('visibilitychange', kjor); document.fonts.ready.then(kjor); visMeter();
  return {};
}
