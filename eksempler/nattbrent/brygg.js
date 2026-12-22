/* Bryggeguiden: tre tegnede bryggere som følger klokka. */
const kl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (a, b, x) => { const t = kl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const damp = (x, y) => `<g class="damp" transform="translate(${x} ${y})" fill="none" stroke="#fff6e2" stroke-width="11" stroke-linecap="round" opacity=".75"><path d="M-34 0c-18-22 16-34 0-60s12-34 4-52"/><path d="M4 6c-18-24 18-38 0-66s14-40 4-62"/><path d="M42 0c-16-20 14-32 0-56s10-30 4-46"/></g>`;
const kopp = (x, y, s = 1, c = '#d93a27', m = '#a52418') => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="6" cy="92" rx="86" ry="13" fill="#5a2a06" opacity=".35"/><path d="M56 20c44-8 46 48-4 46" fill="none" stroke="${m}" stroke-width="13"/><path d="M-62 0h124c0 46-8 72-22 90h-80C-54 72-62 46-62 0z" fill="${c}"/><path d="M28 0h34c0 46-8 72-22 90H12C24 66 28 40 28 0z" fill="${m}"/><path d="M-48 14c2 26 8 46 16 60" stroke="#fff" stroke-opacity=".45" stroke-width="7" fill="none" stroke-linecap="round"/><ellipse rx="62" ry="13" fill="${m}"/><ellipse cy="2" rx="54" ry="9.500" fill="#2d1208"/><path d="M-40 1c14-6 40-7 56-5" stroke="#8a4a22" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
const bord = `<path d="M0 640h700v200H0z" fill="#a8501b"/><path d="M0 640h700v12H0z" fill="#d57a30"/><path d="M0 700c200-10 420 14 700-4M0 746c260 10 460-14 700 0M90 676c60-6 140-4 220 0M430 724c60-6 130-4 200 2" stroke="#82380f" stroke-width="3" fill="none" opacity=".7"/>`;
const defs = `<defs><linearGradient id="g-glass"><stop offset="0" stop-color="#fff" stop-opacity=".65"/><stop offset=".12" stop-color="#fff" stop-opacity=".12"/><stop offset=".8" stop-color="#fff" stop-opacity=".06"/><stop offset="1" stop-color="#fff" stop-opacity=".45"/></linearGradient>
<linearGradient id="g-kaffe"><stop offset="0" stop-color="#7a3714"/><stop offset=".3" stop-color="#4a1d0a"/><stop offset="1" stop-color="#250d05"/></linearGradient>
<linearGradient id="g-staal"><stop offset="0" stop-color="#7b8798"/><stop offset=".22" stop-color="#f4f7fb"/><stop offset=".5" stop-color="#aab4c2"/><stop offset=".82" stop-color="#5a6577"/><stop offset="1" stop-color="#8e99aa"/></linearGradient>
<linearGradient id="g-emalje"><stop offset="0" stop-color="#2d49c4"/><stop offset=".24" stop-color="#5573f0"/><stop offset=".55" stop-color="#2f49cf"/><stop offset="1" stop-color="#14206e"/></linearGradient>
<radialGradient id="g-lys"><stop offset="0" stop-color="#ffd67c"/><stop offset="1" stop-color="#ffd67c" stop-opacity="0"/></radialGradient></defs>`;
const ramme = s => `<svg viewBox="0 0 700 760" preserveAspectRatio="xMidYMid slice">${defs}<rect x="-400" y="-300" width="1500" height="1400" fill="#f0a238"/><circle cx="290" cy="330" r="420" fill="url(#g-lys)"/><g>${bord.replace(/M0 640h700v200H0z/, 'M-400 640h1500v600H-400z').replace('M0 640h700v12H0z', 'M-400 640h1500v12H-400z')}</g>${s}</svg>`;

const KJELE = `<g id="t-kjele"><path d="M604 176c70-6 74 116 6 124" fill="none" stroke="#1c100b" stroke-width="20" stroke-linecap="round"/><path d="M502 262c-60 0-54-88-104-92" fill="none" stroke="#5a6577" stroke-width="20" stroke-linecap="round"/><path d="M502 258c-56-2-52-88-104-92" fill="none" stroke="#dfe5ee" stroke-width="9" stroke-linecap="round"/><path d="M506 156h108c14 40 20 92 22 140H484c2-48 8-100 22-140z" fill="url(#g-staal)"/><path d="M500 156c8-20 112-20 120 0z" fill="#9aa5b5"/><circle cx="560" cy="134" r="11" fill="#1c100b"/><path d="M482 296h156v8H482z" fill="#4a5466"/></g>`;

const M = {
  hand: {
    navn: 'Håndbrygg', mal: 'Middels', g: 15, dl: 2.5, tid: 180,
    trinn: k => [[0, `Hell ${k * 30} g vann over kaffen og la den boble.`], [40, `Hell i sirkler til vekta viser ${k * 150} g.`], [80, `Hell på resten, til ${k * 250} g.`], [120, 'La det renne ferdig i ro.']],
    ferdig: 'Ferdig. Rist kanna lett og hell opp.',
    tegn: () => ramme(`<ellipse cx="300" cy="664" rx="190" ry="20" fill="#4f2006" opacity=".45"/>
      <clipPath id="t-k"><path d="M232 486h136c20 26 56 60 56 112 0 34-16 56-34 56H210c-18 0-34-22-34-56 0-52 36-86 56-112z"/></clipPath>
      <g clip-path="url(#t-k)"><path d="M160 470h290v200H160z" fill="#fff" opacity=".2"/><g id="t-niva"><path d="M150 0h320v260H150z" fill="url(#g-kaffe)"/><ellipse cx="300" cy="0" rx="150" ry="9" fill="#9a4f20"/></g><path d="M212 500c-16 26-26 50-26 96" stroke="#fff" stroke-width="13" stroke-opacity=".6" fill="none" stroke-linecap="round"/></g>
      <path d="M232 486h136c20 26 56 60 56 112 0 34-16 56-34 56H210c-18 0-34-22-34-56 0-52 36-86 56-112z" fill="url(#g-glass)" stroke="#fff6e2" stroke-width="4"/>
      <path d="M414 536c60-8 66 82 6 92" fill="none" stroke="#fff6e2" stroke-width="11" stroke-linecap="round"/>
      <path d="M300 456V640" stroke="#4a1d0a" stroke-width="6" id="t-straale" stroke-dasharray="22 9" stroke-linecap="round"/>
      <path d="M210 462h180v20H210z" fill="#b22c1c"/><path d="M210 462h180v7H210z" fill="#f06a4c"/>
      <clipPath id="t-f"><path d="M182 262h236l-84 186h-68z"/></clipPath><path d="M182 262h236l-84 186h-68z" fill="#fff6e2"/>
      <g clip-path="url(#t-f)"><g id="t-vann"><path d="M150 0h300v260H150z" fill="#6b3215"/><ellipse cx="300" cy="0" rx="118" ry="13" fill="#a8683a"/><ellipse cx="300" cy="0" rx="88" ry="8" fill="#c98d55"/></g></g>
      <path d="M160 268h280l-94 194h-92z" fill="#d93a27"/><path d="M360 268h80l-94 194h-40z" fill="#a52418"/><path d="M186 282l80 166M226 282l54 166M300 282v166M374 282l-54 166M414 282l-80 166" stroke="#8c1c12" stroke-opacity=".5" stroke-width="4"/><path d="M180 288l62 128" stroke="#ff9a80" stroke-width="10" stroke-linecap="round"/>
      <ellipse cx="300" cy="266" rx="142" ry="22" fill="#b22c1c"/><ellipse cx="300" cy="264" rx="126" ry="16" fill="#fff6e2"/><g><clipPath id="t-t"><ellipse cx="300" cy="266" rx="116" ry="13"/></clipPath><g clip-path="url(#t-t)"><rect x="180" y="250" width="240" height="40" fill="#7a3c1a"/><g id="t-skum"><ellipse cx="300" cy="267" rx="92" ry="9" fill="#c98d55"/><circle cx="260" cy="266" r="5" fill="#e6b880"/><circle cx="330" cy="269" r="6" fill="#e6b880"/><circle cx="300" cy="263" r="4" fill="#e6b880"/></g></g></g>
      <path d="M438 320c50-4 54 74-24 72" fill="none" stroke="#a52418" stroke-width="16"/>
      <path d="M392 176C330 176 306 206 304 262" fill="none" stroke="#dff1f7" stroke-width="8" stroke-linecap="round" id="t-vannstraale"/>${KJELE}${kopp(566, 572, .92, '#2f49cf', '#1c2f9c')}${damp(300, 226)}`),
    sett(r, t) {
      const inn = [[0, 9, .12], [40, 62, .48], [80, 112, .4]].reduce((s, [a, b, v]) => s + v * kl((t - a) / (b - a)), 0), ut = kl(ss(14, 180, t) * 1.02);
      r('#t-niva').setAttribute('transform', `translate(0 ${650 - 132 * ut})`);
      const h = kl((inn - ut * .97) * 2.4 + (t < 175 ? .1 : 0)); r('#t-skum').style.transform = `scaleY(${.2 + h})`; r('#t-skum').style.transformOrigin = '300px 267px';
      const heller = (t < 9 || (t > 40 && t < 62) || (t > 80 && t < 112)) ? 1 : 0;
      r('#t-vannstraale').style.opacity = heller; r('#t-kjele').style.transform = heller ? '' : 'translate(34px,-26px) rotate(9deg)';
      r('#t-straale').style.opacity = t > 12 && t < 178 ? 1 : 0; r('#t-straale').style.strokeDashoffset = -t * 60; r('.damp').style.opacity = t < 178 ? .75 : .2;
    }
  },
  press: {
    navn: 'Presskanne', mal: 'Grov', g: 15, dl: 2.5, tid: 270,
    trinn: k => [[0, `Hell på alt vannet, ${k * 250} g, i ett strekk.`], [30, 'Rør én gang, så kaffen synker. Sett på lokket.'], [240, 'Press stemplet rolig ned. Stopp når det butter.']],
    ferdig: 'Ferdig. Hell opp med en gang, ellers trekker den videre.',
    tegn: () => ramme(`<ellipse cx="310" cy="660" rx="190" ry="22" fill="#4f2006" opacity=".45"/>
      <path d="M420 330c110-10 110 220 0 214" fill="none" stroke="#1c100b" stroke-width="28" stroke-linecap="round"/><path d="M426 326c84 0 96 100 70 160" fill="none" stroke="#5c4438" stroke-width="7" stroke-linecap="round"/>
      <clipPath id="t-k"><path d="M196 262h228v366H196z"/></clipPath><path d="M196 262h228v366H196z" fill="#fff" opacity=".22"/>
      <g clip-path="url(#t-k)"><g id="t-niva"><path d="M190 0h240v400H190z" fill="url(#g-kaffe)"/><path d="M190 0h240v26q-60 18-120 6T190 26z" id="t-lokk" fill="#a8683a"/><ellipse cx="310" cy="0" rx="114" ry="11" fill="#c98d55"/></g>
      <g id="t-stempel"><path d="M304-400h12V0h-12z" fill="url(#g-staal)"/><path d="M200-14h220v9H200z" fill="#c8d0dc"/><path d="M198-5h224v14H198z" fill="url(#g-staal)"/><path d="M200 9h220v8H200z" fill="#5a6577"/><path d="M206 17c10 8 14-6 24 0s14-4 26 0 14 6 26 0 16-6 28 0 16 6 28 0 14-6 26 0 14 6 24 0" stroke="#3c4656" stroke-width="4" fill="none"/></g></g>
      <path d="M196 262h228v366H196z" fill="url(#g-glass)" stroke="#fff6e2" stroke-width="4"/><path d="M216 286v300" stroke="#fff" stroke-width="13" stroke-opacity=".55" stroke-linecap="round"/><path d="M196 262l-26-12 26-8z" fill="#fff6e2"/>
      <path d="M186 300h248v16H186zM186 560h248v16H186z" fill="url(#g-staal)"/><path d="M196 316h12v330h-12zM412 316h12v330h-12zM304 316h12v244h-12z" fill="url(#g-staal)"/><path d="M182 622h256v24H182z" fill="url(#g-staal)"/><path d="M190 646l-10 14h34l-6-14zM424 646l12 14h-34l4-14z" fill="#5a6577"/>
      <g id="t-topp"><path d="M304 60h12v190h-12z" fill="url(#g-staal)"/><circle cx="310" cy="52" r="25" fill="#1c100b"/><path d="M296 44c4-7 10-9 16-8" stroke="#a07a66" stroke-width="5" fill="none" stroke-linecap="round"/></g>
      <path d="M190 246c10-34 230-34 240 0z" fill="url(#g-staal)"/><path d="M184 244h252v18H184z" fill="#5a6577"/><path d="M184 244h252v6H184z" fill="#e6ebf2"/>${kopp(574, 572, .92)}${damp(310, 206)}`),
    sett(r, t) {
      const f = kl(t / 12), pr = ss(240, 268, t); r('#t-niva').setAttribute('transform', `translate(0 ${622 - 306 * f})`); r('#t-lokk').style.opacity = 1 - ss(30, 60, t) * .8;
      r('#t-stempel').setAttribute('transform', `translate(0 ${290 + 296 * pr})`); r('#t-topp').setAttribute('transform', `translate(0 ${pr * 168})`); r('.damp').style.opacity = t > 3 ? .7 : 0;
    }
  },
  kok: {
    navn: 'Kokekaffe', mal: 'Kokmalt', g: 15, dl: 2.5, tid: 390,
    trinn: k => [[0, `Kok opp ${(k * 2.5).toLocaleString('nb')} dl vann, ta kjelen av og hell i kaffen.`], [60, 'Tilbake på varmen til det så vidt putrer.'], [90, 'Av varmen igjen. La kaffen trekke og synke.'], [360, 'Dunk kjelen lett i bordet, så gruten legger seg.']],
    ferdig: 'Ferdig. Hell rolig, og la den siste skvetten stå.',
    tegn: () => { let p = ''; for (let i = 0; i < 90; i++) { const a = Math.sin(i * 91.7) * 1e4, b = Math.sin(i * 47.3) * 1e4, x = a - Math.floor(a), y = b - Math.floor(b), yy = 262 + y * 270, hw = 96 + y * 62; p += `<ellipse cx="${(306 + (x * 2 - 1) * hw).toFixed(0)}" cy="${yy.toFixed(0)}" rx="${(2 + x * 3).toFixed(1)}" ry="${(1.6 + y * 2.4).toFixed(1)}"/>`; }
      return ramme(`<ellipse cx="310" cy="668" rx="230" ry="26" fill="#4f2006" opacity=".5"/>
      <g id="t-ild" class="flamme"><path d="M214 640c-34-32-6-60 6-92 22 28 44 56 18 92z" fill="#e0402a"/><path d="M286 644c-44-34-12-66 6-102 26 34 54 66 18 102z" fill="#f4701f"/><path d="M372 640c-32-30-8-56 6-90 22 30 42 56 16 90z" fill="#e0402a"/><path d="M252 644c-22-20-6-38 4-60 14 20 28 40 10 60zM338 644c-22-20-6-38 4-60 14 20 28 40 10 60z" fill="#ffd34f"/></g>
      <path d="M150 650l300-34 8 28-300 36z" fill="#6b3215"/><path d="M160 618l304 36-6 28-304-38z" fill="#8a4a22"/><path d="M160 618l304 36-1.500 7-304-37z" fill="#b87440"/><ellipse cx="461" cy="668" rx="9" ry="15" fill="#e0a868"/><ellipse cx="461" cy="668" rx="4" ry="8" fill="none" stroke="#8a4a22" stroke-width="2.500"/><ellipse cx="153" cy="665" rx="8" ry="14" fill="#d09455"/>
      <g fill="#5d5364"><path d="M96 672c0-30 20-44 46-42 24 2 34 20 32 42z"/><path d="M438 676c-2-34 22-48 48-44 26 4 34 24 32 44z"/></g><path d="M108 652c4-10 14-14 26-14M452 654c4-10 14-14 26-14" stroke="#9a8ea4" stroke-width="7" stroke-linecap="round" fill="none"/>
      <g id="t-kaffekjele"><path d="M202 250C150 110 462 110 410 250" fill="none" stroke="#1c100b" stroke-width="11"/><path d="M262 142h88" stroke="#b87440" stroke-width="20" stroke-linecap="round"/>
      <path d="M174 440c-50-10-60-100-92-136l-26 14c30 60 42 150 112 178z" fill="#22389f"/><path d="M80 304c30 36 42 122 92 134" stroke="#6f8bff" stroke-width="7" fill="none" stroke-linecap="round"/><ellipse cx="69" cy="311" rx="17" ry="8" transform="rotate(-28 69 311)" fill="#0e1546"/>
      <path d="M212 248h188c10 90 56 160 62 244 2 34-10 54-36 54H186c-26 0-38-20-36-54 6-84 52-154 62-244z" fill="url(#g-emalje)"/><g fill="#fff6e2">${p}</g><path d="M224 280c-10 80-42 130-46 196" stroke="#fff" stroke-opacity=".4" stroke-width="14" stroke-linecap="round" fill="none"/>
      <path d="M150 500c4 32 14 46 36 46h240c22 0 34-14 36-46-60 22-250 22-312 0z" fill="#1c100b" opacity=".6"/>
      <g id="t-kjelelokk"><path d="M206 248c8-44 192-44 200 0z" fill="url(#g-emalje)"/><path d="M202 246h208v11H202z" fill="#0e1546"/><circle cx="306" cy="204" r="14" fill="#1c100b"/></g></g>${kopp(588, 578, .9, '#fff1d8', '#e2b98a')}${damp(70, 280)}`); },
    sett(r, t) {
      const paa = t > 60 && t < 92, putr = t < 6 || paa; r('#t-ild').style.opacity = putr ? 1 : .0; r('.damp').style.opacity = putr ? .85 : .35;
      r('#t-kjelelokk').style.transform = putr ? `translateY(${-Math.abs(Math.sin(t * 9)) * 5}px)` : ''; const d = t > 360 && t < 366 ? Math.abs(Math.sin(t * 3)) : 0; r('#t-kaffekjele').style.transform = `translateY(${-d * 14}px)`;
    }
  }
};
export { M as METODER };
