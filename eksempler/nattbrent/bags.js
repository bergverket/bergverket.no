/* Posefamilien: seks poser, samme snitt, ett nattdyr hver. Alt er tegnet som SVG. */
const speil = s => `${s}<g transform="matrix(-1 0 0 1 300 0)">${s}</g>`;
const oye = (x, y, r, iris, pr, pc = '#120a08') =>
  `<g class="oye" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="${r}" fill="${iris}"/><g class="pup"><circle cx="${x}" cy="${y}" r="${pr}" fill="${pc}"/><circle cx="${x - pr * .38}" cy="${y - pr * .42}" r="${pr * .3}" fill="#fffaf0"/></g></g>`;
const oyne = (dx, y, r, iris, pr) => oye(150 - dx, y, r, iris, pr) + oye(150 + dx, y, r, iris, pr);

const fjaer = (c1, c2) => {
  let s = '';
  for (let r = 7; r >= 0; r--) for (let i = -3; i <= 3; i++) {
    const x = 150 + i * 26 + (r % 2 ? 13 : 0), y = 218 + r * 14;
    s += `<path d="M${x - 14} ${y}v6c0 10 7 17 14 21 7-4 14-11 14-21v-6z" fill="${r % 2 ? c1 : c2}" stroke="#5b1329" stroke-width="2.4"/>`;
  }
  return s;
};

const dyr = {
  ugle: () => `
    <circle cx="150" cy="196" r="92" fill="#ffd9b8"/>
    <path d="M62 330V214c0-30 8-52 20-68L70 104c22 4 40 12 54 22a84 84 0 0 1 52 0c14-10 32-18 54-22l-12 42c12 16 20 38 20 68v116z" fill="#5b1329"/>
    
    <g clip-path="url(#ugleb)"><path d="M60 220h180v120H60z" fill="#7d1f33"/>${fjaer('#c9402f', '#f08a5a')}</g>
    ${speil(`<path d="M238 206c10 34 8 80-4 124h-24c10-36 10-76 2-104z" fill="#3c0a1a"/>
      <path d="M150 158c10-24 40-34 60-18 22 18 18 62-8 78-18 11-40 8-52-10z" fill="#fff0d6"/>
      <path d="M150 158c10-24 40-34 60-18 22 18 18 62-8 78-18 11-40 8-52-10z" fill="none" stroke="#f08a5a" stroke-width="5"/>
      <path d="M212 150l-13 9M219 168l-15 4M219 188l-15-2M210 206l-12-8M190 217l-5-13" stroke="#c9402f" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M150 156c8-22 28-38 66-46-10 18-32 28-50 36z" fill="#3c0a1a"/>`)}
    ${oyne(32, 180, 23, '#ffbf2e', 14)}
    <path d="M150 178c10 6 13 18 0 40-13-22-10-34 0-40z" fill="#e0482f"/><path d="M150 178c10 6 13 18 0 40z" fill="#a92a20"/>`,
  galago: () => `
    <circle cx="206" cy="142" r="44" fill="#f7a9b8"/><circle cx="222" cy="132" r="38" fill="#7c1d45"/>
    ${speil(`<path d="M192 168c0-40 18-70 40-70 20 0 24 34 12 62-8 20-24 34-40 36z" fill="#3b0c26"/>
      <path d="M202 168c2-30 14-54 28-54 12 0 13 24 5 44-6 14-16 24-27 26z" fill="#f2849b"/>
      <path d="M212 168c4-18 10-32 20-42M218 172c6-8 12-16 16-28" stroke="#c4506f" stroke-width="2.6" fill="none" stroke-linecap="round"/>`)}
    <path d="M86 330c0-46 20-74 64-74s64 28 64 74z" fill="#3b0c26"/>
    <path d="M118 330c0-34 10-54 32-54s32 20 32 54z" fill="#f3d9c4"/>
    <path d="M150 128c46 0 70 28 70 62 0 40-34 72-70 72s-70-32-70-72c0-34 24-62 70-62z" fill="#b98a7e"/>
    <path d="M150 128c46 0 70 28 70 62 0 40-34 72-70 72z" fill="#9b6c66"/>
    ${speil(`<circle cx="183" cy="190" r="35" fill="#3b0c26"/>`)}
    <path d="M141 134h18l5 62c6 12 14 22 14 32 0 16-12 28-28 28s-28-12-28-28c0-10 8-20 14-32z" fill="#f3d9c4"/>
    ${oyne(33, 190, 29, '#ff9d2e', 18)}
    <path d="M140 226c0-5 20-5 20 0 0 7-6 11-10 11s-10-4-10-11z" fill="#3b0c26"/><path d="M150 237v7m0 0c-4 5-10 5-14 1m14-1c4 5 10 5 14 1" stroke="#3b0c26" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    ${speil(`<path d="M172 238l30 4M171 244l28 10" stroke="#3b0c26" stroke-width="1.6" stroke-linecap="round"/>`)}`,
  bjorn: () => `
    <path d="M40 440V200l28-34 30 26 34-62 30 48 28-30 34 44 36-22v270H40z" fill="#a81f1c"/>
    ${speil(`<circle cx="209" cy="138" r="25" fill="#26090c"/><circle cx="210" cy="139" r="13" fill="#8a3524"/>`)}
    <path d="M62 330c0-32 12-56 32-68h112c20 12 32 36 32 68z" fill="#1b0609"/>
    <path d="M150 122c52 0 82 32 82 78 0 44-34 84-82 84s-82-40-82-84c0-46 30-78 82-78z" fill="#26090c"/>
    <path d="M150 122c52 0 82 32 82 78 0 44-34 84-82 84z" fill="#1b0609"/>
    ${speil(`<path d="M154 168c4-22 24-34 42-26 20 9 22 38 6 54-3 14-8 26-18 34l-10-4c10-8 14-18 14-28-20 4-36-10-34-30zm12 4c0 12 8 19 18 18s17-9 16-20-9-17-18-16-16 8-16 18z" fill="#ffdfae" fill-rule="evenodd"/>`)}
    <path d="M150 196c26 0 42 18 42 42 0 26-18 42-42 42s-42-16-42-42c0-24 16-42 42-42z" fill="#ffdfae"/>
    <path d="M150 196c26 0 42 18 42 42 0 26-18 42-42 42z" fill="#efbd83"/>
    <path d="M128 214c0-12 44-12 44 0 0 14-14 22-22 22s-22-8-22-22z" fill="#26090c"/><path d="M136 212c4-4 12-5 18-4" stroke="#a05a48" stroke-width="3" stroke-linecap="round" fill="none"/>
    <path d="M150 236v14c-6 9-18 9-24 2m24-2c6 9 18 9 24 2" stroke="#26090c" stroke-width="4" fill="none" stroke-linecap="round"/>
    ${oyne(33, 173, 12, '#ffb02e', 7.5)}`,
  flaggermus: () => `
    <circle cx="150" cy="190" r="84" fill="#ffb45c"/><circle cx="118" cy="164" r="13" fill="#f59a3c"/><circle cx="186" cy="232" r="18" fill="#f59a3c"/><circle cx="196" cy="146" r="8" fill="#f59a3c"/>
    <path d="M40 440V286c20-12 34-10 48-2 18-16 40-18 62-4 22-14 44-12 62 4 14-8 28-10 48 2v154z" fill="#1c2f9c"/>
    ${speil(`<path d="M158 176c14-26 30-44 48-58-1 8 1 14 5 18 16-2 34 2 50 14v110c-6-20-18-32-34-34-2-14-14-22-28-20-10-14-24-14-36 0z" fill="#0e1546"/>
      <path d="M160 184c18-18 34-36 48-48l53 24v76c-8-16-20-25-34-27-3-12-14-19-27-17-12-13-28-14-40-4z" fill="#33479f"/>
      <path d="M209 134c-4 22-6 42-9 60M210 134c8 26 14 48 17 76M211 134c22 20 38 52 50 92M158 184c18-18 36-38 52-50" stroke="#0e1546" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M152 158c4-24 10-42 22-52 6 18 4 38-6 58z" fill="#0e1546"/><path d="M157 156c3-16 7-28 14-37 3 14 1 26-6 40z" fill="#f28d7a"/>`)}
    <path d="M150 178c20 0 26 22 22 48-3 22-12 36-22 42-10-6-19-20-22-42-4-26 2-48 22-48z" fill="#0e1546"/>
    <path d="M150 146c20 0 29 14 29 28 0 17-14 28-29 28s-29-11-29-28c0-14 9-28 29-28z" fill="#0e1546"/>
    ${speil(`<path d="M150 206c4 3 9 3 14 1M150 216c5 3 9 3 14 1M150 226c5 3 8 3 12 1M150 236c4 3 6 3 9 1" stroke="#33479f" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M152 266l4 12 4-10" stroke="#0e1546" stroke-width="4" fill="none" stroke-linecap="round"/>`)}
    ${oyne(13, 170, 7.5, '#ffd35c', 4.6)}
    <path d="M144 184c0-4 12-4 12 0 0 4-3 6-6 6s-6-2-6-6z" fill="#f28d7a"/><path d="M143 194l3 6 3-5m8-1l-3 6-3-5" fill="#fff3dc"/>`,
  ulv: () => `
    <path d="M40 440V236c26-14 48-12 70-4 30-22 60-22 90-2 20-10 40-10 60 0v210z" fill="#dd8f12"/>
    <path d="M88 330c-6-60 18-98 62-98s68 38 62 98z" fill="#231009"/>
    ${speil(`<path d="M160 160c2-34 26-62 62-70 10 38 0 78-28 100z" fill="#b8420f"/><path d="M174 160c4-26 18-44 40-54 4 30-4 56-24 74z" fill="#fff0d6"/><path d="M182 160c6-18 14-30 26-40-1 22-6 38-18 52z" fill="#f3b27e"/>`)}
    <path d="M150 138c34 0 54 16 56 44 1 20-12 32-26 44-6 14-12 38-30 48-18-10-24-34-30-48-14-12-27-24-26-44 2-28 22-44 56-44z" fill="#e0621c"/>
    <path d="M150 138c34 0 54 16 56 44 1 20-12 32-26 44-6 14-12 38-30 48z" fill="#c74f12"/>
    <path d="M150 138c8 0 12 2 12 2l-5 60h-14l-5-60s4-2 12-2z" fill="#8f300b"/>
    ${speil(`<path d="M206 186c-2 16-14 28-26 40-6 14-12 38-30 48v-22c8-4 14-18 18-34 8-12 24-18 38-32z" fill="#fff0d6"/>
      <path d="M162 186c8-14 26-20 36-14-2 14-20 24-34 20z" fill="#231009"/>`)}
    ${oyne(28, 183, 8.5, '#ffd84a', 5)}
    <path d="M136 250c0-10 28-10 28 0 0 10-8 17-14 17s-14-7-14-17z" fill="#231009"/><path d="M141 249c3-3 8-3 11-2" stroke="#a86a4c" stroke-width="2.6" stroke-linecap="round" fill="none"/>`,
  tiger: () => `
    ${speil(`<circle cx="212" cy="136" r="26" fill="#e96f14"/><circle cx="213" cy="138" r="15" fill="#fff0d6"/><path d="M196 118c10-8 26-8 34 2l-10 12z" fill="#15100e"/>`)}
    <path d="M150 116c56 0 90 34 90 84 0 60-38 100-90 100s-90-40-90-100c0-50 34-84 90-84z" fill="#f58220"/>
    <path d="M150 116c56 0 90 34 90 84 0 60-38 100-90 100z" fill="#e06a10"/>
    ${speil(`<path d="M160 164c14-16 38-18 50-4-6 10-22 14-34 12z" fill="#fff0d6"/>
      <path d="M150 228c20-6 44 0 54 18 8 14 0 34-14 44-12 7-26 10-40 10z" fill="#fff0d6"/>
      <path d="M238 214c-12-2-22 0-30 6 8 4 18 6 28 6zM236 236c-12-2-22 0-28 5 8 5 16 6 24 5zM230 256c-10-2-18 0-24 5 6 4 12 5 18 5zM239 192c-10-6-20-6-28-3 8 6 18 9 29 9zM234 168c-8-6-16-8-24-6 6 7 15 12 26 14z" fill="#15100e"/>
      <path d="M156 118c2 10 1 18-1 26 10-4 14-14 15-24zM176 122c1 9-1 16-6 23 11-2 18-10 20-18zM196 130c-1 8-5 14-11 19 11 0 18-5 22-12zM154 148c4 5 5 11 3 18l-7-6v-10z" fill="#15100e"/>
      <path d="M160 196c12-22 36-26 48-14-4 20-32 28-48 14z" fill="#15100e"/>
      <path d="M170 252h1m9-6h1m-2 14h1m10-7h1m-12 21h1" stroke="#15100e" stroke-width="4" stroke-linecap="round"/>
      <path d="M182 256l44 2M181 264l42 12" stroke="#fffaf0" stroke-width="1.6" stroke-linecap="round"/>`)}
    ${oyne(35, 189, 11, '#c9ee7a', 6)}
    <path d="M139 178h22l8 48h-38z" fill="#f79a45"/>
    <path d="M130 226c6-7 34-7 40 0 0 10-12 18-20 18s-20-8-20-18z" fill="#e8836f"/><path d="M130 226c6-7 34-7 40 0-8 3-32 3-40 0z" fill="#b84f45"/>
    <path d="M150 244v12c-5 9-18 11-26 4m26-4c5 9 18 11 26 4" stroke="#15100e" stroke-width="4" fill="none" stroke-linecap="round"/>`
};

export const KAFFER = [
  { id: 'kvart-pa-tolv', navn: 'Kvart på tolv', kl: '23.45', land: 'Etiopia', sted: 'Guji', grad: 'Lys', temp: 204, r: .615, dyr: 'ugle', dyrnavn: 'ugla', farge: '#f39a80', trykk: '#5b1329', smak: ['fersken', 'bergamott', 'svart te'], ord: 'FERSKEN', pris: 169, tekst: 'Første kaffe i trommelen, mens den ennå er snill. Lett kropp og mye frukt. Best uten melk.' },
  { id: 'halv-ett', navn: 'Halv ett', kl: '00.30', land: 'Kenya', sted: 'Nyeri', grad: 'Lys', temp: 207, r: .685, dyr: 'galago', dyrnavn: 'galagoen', farge: '#7c1d45', trykk: '#ffc1cc', smak: ['solbær', 'rabarbra', 'råsukker'], ord: 'SOLBÆR', pris: 179, tekst: 'Syrlig og saftig, nesten som solbærtoddy. Den vi selv drikker når klokka har passert midnatt.' },
  { id: 'kvart-over-ett', navn: 'Kvart over ett', kl: '01.15', land: 'Colombia', sted: 'Huila', grad: 'Mellom', temp: 211, r: .755, dyr: 'bjorn', dyrnavn: 'brillebjørnen', farge: '#d93a27', trykk: '#ffdfae', smak: ['karamell', 'rødt eple', 'mandel'], ord: 'KARAMELL', pris: 149, tekst: 'Rund og søt. Tåler både trakter og travle morgener, og gjestene spør hva det er.' },
  { id: 'to-blank', navn: 'To blank', kl: '02.00', land: 'Guatemala', sted: 'Huehuetenango', grad: 'Mellom', temp: 215, r: .825, dyr: 'flaggermus', dyrnavn: 'flaggermusa', farge: '#2f49cf', trykk: '#ffb45c', smak: ['melkesjokolade', 'appelsin', 'kjeks'], ord: 'SJOKOLADE', pris: 155, tekst: 'Den de fleste begynner med og mange blir hos. Sjokolade først, litt appelsin etterpå.' },
  { id: 'ti-pa-tre', navn: 'Ti på tre', kl: '02.50', land: 'Brasil', sted: 'Cerrado', grad: 'Mørk', temp: 219, r: .895, dyr: 'ulv', dyrnavn: 'mankeulven', farge: '#f4b625', trykk: '#231009', smak: ['hasselnøtt', 'kakao', 'brent sukker'], ord: 'NØTTER', pris: 145, tekst: 'Mye kropp og lite syre. Lager tykk crema i espressomaskinen og er god med melk.' },
  { id: 'halv-fire', navn: 'Halv fire', kl: '03.30', land: 'Indonesia', sted: 'Sumatra', grad: 'Mørk', temp: 224, r: .965, dyr: 'tiger', dyrnavn: 'tigeren', farge: '#1a1412', trykk: '#f58220', smak: ['lakris', 'mørk sjokolade', 'pipetobakk'], ord: 'LAKRIS', pris: 159, tekst: 'Siste og mørkeste runde. Vi stopper like før andre sprekk, så den blir kraftig uten å bli bitter.' }
];

/* Felles lys og folder. Settes inn én gang i dokumentet. */
export const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<path id="p-kropp" d="M49 15q50 3 101 1t101-1l2 31c3 22 12 40 18 62 7 28 8 60 8 96v158c0 22-1 36-7 46-3 5-8 7-15 8-34 5-71 6-107 6s-73-1-107-6c-7-1-12-3-15-8-6-10-7-24-7-46V204c0-36 1-68 8-96 6-22 15-40 18-62z"/>
<clipPath id="p-klipp"><use href="#p-kropp"/></clipPath>
<clipPath id="p-front"><path d="M58 44h184c1 24 10 44 12 74 2 30 2 60 2 90v158c0 20 0 40-6 53-34 4-66 4-100 4s-66 0-100-4c-6-13-6-33-6-53V208c0-30 0-60 2-90 2-30 11-50 12-74z"/></clipPath>
<clipPath id="ugleb"><path d="M84 330v-86c20 14 112 14 132 0v86z"/></clipPath>
<linearGradient id="p-side"><stop offset="0" stop-color="#000" stop-opacity=".42"/><stop offset=".055" stop-color="#000" stop-opacity=".2"/><stop offset=".1" stop-color="#fff" stop-opacity=".2"/><stop offset=".13" stop-color="#fff" stop-opacity=".05"/><stop offset=".28" stop-color="#fff" stop-opacity=".2"/><stop offset=".46" stop-color="#fff" stop-opacity="0"/><stop offset=".72" stop-color="#000" stop-opacity=".06"/><stop offset=".88" stop-color="#000" stop-opacity=".24"/><stop offset=".905" stop-color="#fff" stop-opacity=".1"/><stop offset=".92" stop-color="#000" stop-opacity=".34"/><stop offset="1" stop-color="#000" stop-opacity=".56"/></linearGradient>
<linearGradient id="p-loddrett" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset=".09" stop-color="#000" stop-opacity=".22"/><stop offset=".17" stop-color="#fff" stop-opacity=".14"/><stop offset=".32" stop-color="#fff" stop-opacity="0"/><stop offset=".84" stop-color="#000" stop-opacity="0"/><stop offset=".95" stop-color="#000" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient>
<linearGradient id="p-fold" x2="1" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".34"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
<linearGradient id="p-foldl" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="p-skala"><stop offset="0" stop-color="#b9824a"/><stop offset=".5" stop-color="#6f3718"/><stop offset="1" stop-color="#1c0e09"/></linearGradient>
<radialGradient id="p-skygge"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset=".6" stop-color="#000" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
<g id="p-volum">
 <use href="#p-kropp" fill="url(#p-side)"/><use href="#p-kropp" fill="url(#p-loddrett)"/>
 <g clip-path="url(#p-klipp)">
  <path d="M49 46l64 0c-22 18-44 44-70 98z" fill="url(#p-fold)"/><path d="M251 46l-50 0c14 24 30 50 57 86z" fill="url(#p-fold)" opacity=".9"/>
  <path d="M112 46c-8 18-22 34-46 60 14-8 40-30 58-60z" fill="url(#p-foldl)"/><path d="M178 46c4 20 16 40 40 62-4-14-16-38-24-62z" fill="url(#p-foldl)" opacity=".7"/>
  <path d="M22 392c14-10 22-10 30-2-10 0-20 4-30 12zM280 384c-14-8-22-4-28 4 10-2 20 2 28 8z" fill="#000" opacity=".16"/>
  <path d="M24 378c10-7 16-7 24-1" stroke="#fff" stroke-opacity=".22" stroke-width="2.4" fill="none"/>
  <path d="M47 118c-4 26-5 60-5 90v158c0 20 1 38 6 52M253 118c4 26 5 60 5 90v158c0 20-1 38-6 52" stroke="#000" stroke-opacity=".28" stroke-width="1.6" fill="none"/>
  <path d="M49.500 118c-4 26-5 60-5 90v158c0 20 1 38 6 52" stroke="#fff" stroke-opacity=".34" stroke-width="1.2" fill="none"/>
  <path d="M40 44h220" stroke="#000" stroke-opacity=".4" stroke-width="2"/><path d="M40 46.500h220" stroke="#fff" stroke-opacity=".25" stroke-width="1.4"/>
  <path d="M46 21h208M46 25h208M46 29h208M46 33h208M46 37h208" stroke="#000" stroke-opacity=".15" stroke-width="1.6"/>
  <path d="M46 22.500h208M46 26.500h208M46 30.500h208M46 34.500h208M46 38.500h208" stroke="#fff" stroke-opacity=".13" stroke-width="1"/>
  <path d="M30 412c40 8 200 8 240 0" stroke="#000" stroke-opacity=".35" stroke-width="2" fill="none"/>
 </g></g>
<g id="p-ventil"><circle cx="150" cy="93" r="10.500" fill="#000" opacity=".25"/><circle cx="150" cy="91.500" r="10" fill="currentColor"/><circle cx="150" cy="91.500" r="10" fill="none" stroke="#fff" stroke-opacity=".35"/><circle cx="150" cy="91.500" r="6.400" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="1.200"/><circle cx="147.500" cy="91.500" r="1.100" opacity=".6"/><circle cx="152.500" cy="91.500" r="1.100" opacity=".6"/><circle cx="150" cy="89" r="1.100" opacity=".6"/><circle cx="150" cy="94" r="1.100" opacity=".6"/></g>
</defs></svg>`;

const bredde = { 'Kvart på tolv': [88, 20.5], 'Halv ett': [132, 23], 'Kvart over ett': [80, 20.5], 'To blank': [122, 23], 'Ti på tre': [128, 23], 'Halv fire': [122, 23] };

export function pose(k, { skygge = true } = {}) {
  const [w, s] = bredde[k.navn], m = 74 + 152 * (k.temp - 200) / 26;
  return `<svg class="pose" viewBox="0 0 300 440" aria-hidden="true" focusable="false">
  ${skygge ? '<ellipse cx="156" cy="417" rx="146" ry="17" fill="url(#p-skygge)"/>' : ''}
  <use href="#p-kropp" fill="${k.farge}"/>
  <text x="150" y="70" text-anchor="middle" class="p-disp" style="font-size:17px;font-stretch:150%" fill="${k.trykk}">NATTBRENT</text>
  <g clip-path="url(#p-front)">${dyr[k.dyr]()}</g>
  <g color="${k.trykk}"><use href="#p-ventil"/></g>
  <path d="M60 303h180v96q-90 5-180 0z" fill="#000" opacity=".22" transform="translate(1.500 2.500)"/>
  <path d="M60 303h180v96q-90 5-180 0z" fill="#fff4de"/>
  <text x="150" y="330" text-anchor="middle" class="p-disp" style="font-size:${s}px;font-stretch:${w}%" fill="#1c100b">${k.navn.toUpperCase()}</text>
  <text x="150" y="347" text-anchor="middle" class="p-tekst" fill="#1c100b">${k.land}, ${k.sted}</text>
  <path d="M74 358h152" stroke="#1c100b" stroke-width="1"/>
  <rect x="74" y="366" width="152" height="7" fill="url(#p-skala)"/><path d="M${m - 5} 361h10l-5 7z" fill="#e0402a"/>
  <text x="74" y="388" class="p-tekst" style="font-size:10.500px" fill="#1c100b">Ut kl. ${k.kl}</text><text x="226" y="388" text-anchor="end" class="p-tekst" style="font-size:10.500px" fill="#1c100b">${k.temp} grader</text>
  <use href="#p-volum"/></svg>`;
}
