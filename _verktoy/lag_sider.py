# Lager undersider for bergverket.no. Kjør fra repo-roten: python3 _verktoy/lag_sider.py
# Tjenestesider står i SIDER under. Artikler er egne JSON-filer i _verktoy/artikler/ (en fil per artikkel),
# med feltene path, kort, title, desc, h1, lead, body (HTML), faq ([[spm, svar], ...]) og dato (ÅÅÅÅ-MM-DD).
# Ny artikkel: legg til en JSON-fil og kjør skriptet. Det lager også /artikler/, sitemap.xml og lenker i footeren.
import hashlib, json, os, re, sys, html, glob

ROOT = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HER = os.path.dirname(os.path.abspath(__file__))

def ressurs_hash(navn):
    p = os.path.join(ROOT, navn)
    return hashlib.sha256(open(p, "rb").read()).hexdigest()[:10]

CSS_V = ressurs_hash("assets/site.css")

def stemple_css(tekst):
    def bytt(m):
        ren = m.group(1).split("?", 1)[0]
        return f'href="{ren}?v={CSS_V}"'
    return re.sub(r'href="([^"]*assets/site\.css(?:\?[^"]*)?)"', bytt, tekst)
BASE = "https://bergverket.no"
DATO = "2026-11-30"
LOGO = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M1.5 28.5 12 8.5l5.2 9.6 4-6.1 9.3 16.5Z" fill="currentColor"/><path d="M11.2 15h1.6v8.6h-1.6Z" fill="#101315"/><path d="m12 21.3 3 3-3 3-3-3Z" fill="#e57a41"/></svg>'

TJENESTER = [
    ("/nettside/", "Nettside for bedrifter"),
    ("/nettbutikk-shopify/", "Nettbutikk i Shopify"),
    ("/booking/", "Booking og bestilling"),
    ("/egne-verktoy/", "Egne verktøy"),
    ("/automatisering/", "Automatisering med AI-agenter"),
    ("/synlighet/", "Synlighet i Google og AI-søk"),
    ("/nettside-stavanger/", "Nettside i Stavanger"),
    ("/nettbutikk-stavanger/", "Nettbutikk i Stavanger"),
    ("/nettbyra-stavanger/", "Nettbyrå i Stavanger"),
    ("/nettbyra-sandnes/", "Nettbyrå i Sandnes"),
]

SIDER = [
 {
  "path": "/nettbutikk-shopify/",
  "dato": "2027-01-02",
  "kort": "Nettbutikk i Shopify",
  "title": "Nettbutikk i Shopify · Bergverket nettbyrå",
  "desc": "Vi lager nettbutikker i Shopify for små bedrifter i hele Norge: design, vareimport, Vipps og kort, frakt og vilkår på norsk. Første prat er uforpliktende.",
  "eyebrow": "Tjeneste",
  "h1": "Nettbutikk i Shopify",
  "lead": "Vi bygger nettbutikken din i Shopify, klar til å ta imot ordre fra dag én. Du får én kontakt hele veien, og du eier alt når vi er ferdige.",
  "service": "Nettbutikk i Shopify",
  "body": """
<h2>Dette får du</h2>
<ul class="ticks">
<li>Oppsett av Shopify, tema og design som passer merkevaren din</li>
<li>Import av varer fra regneark, bilder eller kassesystemet du har i dag</li>
<li>Betaling med kort og norske løsninger som Vipps, koblet og testet</li>
<li>Frakt, salgsbetingelser, angrerett og e-poster til kundene på norsk</li>
<li>SEO på kategorier og produkter, så butikken kan bli funnet i Google</li>
<li>Google, Facebook og Instagram koblet til butikken, med måling av salg</li>
<li>Opplæring, så du kan legge inn varer og håndtere ordre selv</li>
</ul>

<h2>Hva koster en nettbutikk i Shopify?</h2>
<table>
<thead><tr><th scope="col">Nettbutikk</th><th scope="col">Pris eks. mva</th></tr></thead>
<tbody>
<tr><td>Ferdig tema, opptil omtrent 100 varer, betaling, frakt og vilkår</td><td>fra 19 900 kr</td></tr>
<tr><td>Eget tema, import fra bilder eller regneark, og måling</td><td>fra 34 900 kr</td></tr>
</tbody>
</table>
<p>I tillegg betaler du Shopify direkte hver måned. Den minste planen holder for de fleste små butikker. Priser og gebyrer på planene står i <a href="/artikler/hva-koster-en-nettbutikk/">Hva koster en nettbutikk i Shopify?</a></p>

<h2>Passer Shopify for deg?</h2>
<table>
<thead><tr><th scope="col">Shopify passer når</th><th scope="col">Se på noe annet når</th></tr></thead>
<tbody>
<tr><td>Du selger fysiske varer og vil styre butikken selv, også fra mobilen</td><td>Du selger mest tjenester. Da holder det ofte med <a href="/nettside/">nettside</a> og <a href="/booking/">booking</a></td></tr>
<tr><td>Du har butikklokale og vil ha samme lager på nett og i kassen</td><td>Du er bundet til et kassesystem som ikke kan kobles til</td></tr>
<tr><td>Du vil slippe servere, oppdateringer og sikkerhet</td><td>Du vil ha full kontroll over koden og egen server. Da er WooCommerce mer aktuelt</td></tr>
</tbody>
</table>
<p>Vi har skrevet mer om valget i <a href="/artikler/shopify-eller-woocommerce/">Shopify eller WooCommerce for en liten nettbutikk?</a></p>

<h2>Vipps, kort og frakt</h2>
<p><strong>Kort</strong> går gjennom Shopify Payments. <strong>Vipps</strong> kobles på med appen fra Vipps MobilePay. Du søker om avtalen i eget navn, og vi legger inn betalingsmåten og tester den før åpning. Shopify tar et eget transaksjonsgebyr når kunden betaler utenom Shopify Payments, og det gjelder også Vipps. Regn det med når du setter prisene.</p>
<p><strong>Frakt</strong> setter vi opp med faste priser, gratis frakt over en grense eller henting i butikken. Sender du mye, kan en avtale med Posten eller PostNord kobles på.</p>

<h2>Ferdig tema eller eget?</h2>
<p>Et ferdig tema med dine farger, bilder og skrifter er nok for mange, og du kommer rimeligere i gang. Eget tema er verdt pengene når varene må vises på en bestemt måte. On the Record selger brukte plater der det ofte finnes bare én av hver, så der viser hvert kort format, pris og at eksemplaret er unikt.</p>

<h2>Flytte fra en annen plattform</h2>
<p>Vi flytter varer, kategorier og kunder, og sender gamle adresser videre til de nye, så lenker i Google og på andre sider fortsatt virker. Passordene til kundene kan ikke flyttes, så de må logge inn på nytt. Hele rekkefølgen står i <a href="/artikler/fra-woocommerce-til-shopify/">Slik flytter du nettbutikken fra WooCommerce til Shopify</a>.</p>

<h2>Slik foregår det</h2>
<ol>
<li><strong>Første prat.</strong> Vi ser på hva du selger og til hvem. Du får et tilbud med pris og plan.</li>
<li><strong>Plan og innhold.</strong> Vi samler varer, bilder, tekster og logo.</li>
<li><strong>Bygging.</strong> Vi setter opp butikken, og du kan klikke rundt og teste underveis.</li>
<li><strong>Åpning.</strong> Vi tester kjøp, frakt og e-poster, og lærer deg å drive butikken.</li>
<li><strong>Drift (valgfritt).</strong> AI-agenter og vi holder butikken ved like etter åpning.</li>
</ol>

<h2>Eksempel: On the Record</h2>
<p>Platesjappa On the Record i Trondheim ville selge brukte plater på nett ved siden av butikken. Vi bygde nettbutikken i Shopify fra bunnen, med eget tema, over 700 plater lagt inn fra bilder og regneark, og kortbetaling, frakt og vilkår på norsk. Butikken åpnet kvelden 1. desember 2026, med offisiell åpning 2. desember.</p>
""",
  "faq": [
   ("Hva koster en nettbutikk i Shopify hos Bergverket?", "Fra 19 900 kr eks. mva med ferdig tema, opptil omtrent 100 varer, betaling, frakt og vilkår. Et eget tema med vareimport starter på 34 900 kr. Shopify, apper og domene betaler du selv."),
   ("Hvor lang tid tar det å lage en nettbutikk?", "Det kommer an på hvor mange varer du har og hvor klart innholdet er. Du får en tidsplan sammen med tilbudet etter første prat."),
   ("Hvem eier nettbutikken?", "Du. Shopify-kontoen, domenet og alle kundene står i ditt navn. Vi får tilgang som medarbeidere, og du kan ta den fra oss når du vil."),
   ("Kan jeg legge inn varer selv etterpå?", "Ja. Du får opplæring, og Shopify er laget for at du skal kunne gjøre det fra mobilen. Vil du heller slippe, kan agentene våre legge inn nye varer fra bilder."),
   ("Fungerer Vipps og Klarna i Shopify?", "Ja. Begge kan kobles til som betalingsmåter. Du inngår avtalene selv, og vi setter dem opp og tester før åpning."),
   ("Hvilken Shopify-plan bør jeg velge?", "Start med Basic. Du kan bytte plan senere uten å bygge butikken på nytt. En større plan lønner seg først når lavere gebyrer sparer deg for mer enn prisforskjellen."),
   ("Kan dere forbedre en Shopify-butikk jeg har?", "Ja. Vi ser på butikken først, og du får en liste over hva vi ville gjort og hva det koster."),
   ("Lager dere nettbutikker for hele Norge?", "Ja. Vi holder til i Stavanger, men jobber digitalt med bedrifter i hele landet."),
  ],
 },
 {
  "path": "/nettside/",
  "dato": "2026-12-29",
  "kort": "Nettside",
  "title": "Ny nettside for bedriften · Bergverket nettbyrå",
  "desc": "Rask, mobilvennlig nettside som er lett å finne i Google og får folk til å ta kontakt. For små bedrifter i hele Norge. Bergverket, nettbyrå i Stavanger.",
  "eyebrow": "Tjeneste",
  "h1": "Nettside for bedriften din",
  "lead": "En rask og ryddig nettside som viser hvem du er, hva du tilbyr og hvordan folk tar kontakt. Bygget for mobil og for Google fra første linje.",
  "service": "Nettside",
  "body": """
<h2>Dette får du</h2>
<ul class="ticks">
<li>Design som passer bedriften, bygget for mobil først</li>
<li>Korte tekster som sier det viktigste, skrevet sammen med deg</li>
<li>Kontaktskjema, kart, åpningstider og det kundene dine leter etter</li>
<li>Teknisk SEO: titler, beskrivelser, sitemap og strukturerte data for Google</li>
<li>Rask lasting og god tilgjengelighet, også for skjermlesere</li>
<li>Måling av besøk med samtykke, så du ser hva som virker</li>
<li>Domene og e-post satt opp, eller flyttet fra der du har det i dag</li>
</ul>

<h2>Hva koster en nettside?</h2>
<table>
<thead><tr><th scope="col">Hva</th><th scope="col">Pris eks. mva</th></tr></thead>
<tbody>
<tr><td>Nettside med én til fem sider</td><td>fra 9 900 kr</td></tr>
<tr><td>Flere sider, <a href="/booking/">booking</a> eller <a href="/egne-verktoy/">egne verktøy</a></td><td>Fast tilbud etter første prat</td></tr>
</tbody>
</table>
<p>Etterpå betaler du for domenet, og for e-post hvis du vil ha adresser som post@dinbedrift.no. Vil du at vi skal ta endringer og sjekker fast, kan vi avtale drift. Alt som koster penger hver måned eller hvert år, står i tilbudet før du sier ja.</p>

<h2>Hvilke sider trenger en liten bedrift?</h2>
<table>
<thead><tr><th scope="col">Side</th><th scope="col">Hva den skal svare på</th></tr></thead>
<tbody>
<tr><td>Forside</td><td>Hva gjør dere, for hvem, og hvor? Hvordan tar jeg kontakt?</td></tr>
<tr><td>Én side per tjeneste</td><td>Hva får jeg, hva koster det omtrent, og hvordan foregår det?</td></tr>
<tr><td>Om oss</td><td>Hvem er dere, og hvem møter jeg?</td></tr>
<tr><td>Arbeid</td><td>Har dere gjort dette før? Kan jeg se bilder?</td></tr>
<tr><td>Kontakt</td><td>Telefon, e-post, adresse, åpningstider og skjema</td></tr>
</tbody>
</table>
<p>Driver du alene med én tjeneste, kan alt få plass på én side. Rørleggeren, frisøren og regnskapskontoret i <a href="/eksempler/">eksemplene våre</a> er bygget ganske ulikt fordi kundene deres kommer for ulike ting. Bedriftene er oppdiktede, men du kan klikke rundt.</p>

<h2>Slik foregår det</h2>
<ol>
<li><strong>Første prat.</strong> Du forteller hva kundene spør om, og hva du vil at de skal gjøre på siden. Du får et fast tilbud.</li>
<li><strong>Innhold.</strong> Du sender det du har av bilder, tekst og logo. Vi skriver utkast til resten, og du retter.</li>
<li><strong>Bygging.</strong> Du får en lenke du kan åpne på mobilen og kommentere underveis.</li>
<li><strong>Åpning.</strong> Vi tester skjemaer og lenker, kobler domenet og melder siden til Google.</li>
<li><strong>Etterpå.</strong> Du får opplæring, og kan endre selv eller sende oss en melding.</li>
</ol>

<h2>Har du en gammel nettside?</h2>
<p>Da ser vi først på hvilke sider folk finner i Google i dag. De beholder vi eller sender videre til den nye adressen, så gamle lenker fortsatt virker. Plasseringen kan svinge en stund etter en flytting, også når alt er gjort riktig. Derfor følger vi med i Search Console etterpå.</p>
<p>Er siden du har grei nok, kan det holde å rette tekster, bilder og fart. Det sier vi fra om.</p>

<h2>Kravet om universell utforming</h2>
<p>Nettsider fra private bedrifter skal følge 35 punkter i standarden WCAG 2.0, ifølge <a href="https://www.uutilsynet.no/regelverk/kva-seier-forskrifta/153" rel="noopener">Tilsynet for universell utforming av ikt</a>. I praksis betyr det blant annet at teksten må ha nok kontrast, bilder må ha beskrivelse, og alt må kunne brukes med tastatur. Vi bygger etter kravene fra starten, siden det er tungvint å rette etterpå.</p>

<h2>Lett å finne i Google</h2>
<p>Holder du til i Stavanger-området? Se <a href="/nettside-stavanger/">nettside i Stavanger</a>, med eksempler på hvordan folk søker lokalt.</p>
<p>Vi setter opp Google Search Console, bedriftsprofilen og strukturerte data, så Google forstår hvem du er, hva du gjør og hvor du holder til. Mer om det på siden om <a href="/synlighet/">synlighet i Google og AI-søk</a>.</p>

<h2>Nettside eller nettbutikk?</h2>
<p>Skal du selge varer direkte på nett, trenger du en <a href="/nettbutikk-shopify/">nettbutikk</a>. Skal folk finne deg, lese om tjenestene og ta kontakt, holder det med en nettside. Les <a href="/artikler/trenger-bedriften-nettside/">Trenger bedriften din nettside eller nettbutikk?</a> hvis du er usikker.</p>
""",
  "faq": [
   ("Hva koster en nettside for en liten bedrift?", "Hos Bergverket fra 9 900 kr eks. mva for en nettside med én til fem sider. Flere sider og funksjoner koster mer. Du får et fast tilbud etter første prat."),
   ("Hva koster det å ha nettsiden etterpå?", "Du betaler for domenet, og for e-post hvis du vil ha det på eget domene. En fast avtale om drift er valgfri. Faste kostnader står i tilbudet."),
   ("Kan jeg oppdatere nettsiden selv?", "Ja. Vi lager den slik at du kan endre tekst og bilder selv, eller sende oss en melding så gjør vi det."),
   ("Kan dere flytte en nettside jeg har fra før?", "Ja. Vi flytter domenet og innholdet, og sender gamle adresser videre til de nye. Plasseringen i Google kan svinge litt etter flyttingen, og vi følger med i Search Console."),
   ("Hvem eier nettsiden?", "Du. Domenet, innholdet og kontoene står i ditt navn."),
   ("Hvor lang tid tar det?", "Det avhenger mest av hvor raskt tekst og bilder er klare. Du får en tidsplan sammen med tilbudet."),
  ],
 },
 {
  "path": "/automatisering/",
  "dato": "2027-01-02",
  "kort": "Automatisering",
  "title": "AI-agenter og automatisering for små bedrifter · Bergverket",
  "desc": "AI-agenter som skriver produkttekster, legger inn varer, sjekker butikken og sender ukesrapport. Et menneske godkjenner alt. Bergverket, nettbyrå i Stavanger.",
  "eyebrow": "Tjeneste",
  "h1": "Agenter som tar de faste oppgavene",
  "lead": "Hver kunde får egne AI-agenter som kjenner butikken og gjør det som ellers blir liggende: tekster, varer, sjekker og rapporter. Vi følger med og tar avgjørelsene.",
  "service": "Automatisering med AI-agenter",
  "body": """
<h2>Hva agentene kan gjøre</h2>
<table>
<thead><tr><th scope="col">Oppgave</th><th scope="col">Agenten gjør</th><th scope="col">Du gjør</th></tr></thead>
<tbody>
<tr><td>Nye varer</td><td>Leser bilder eller regneark og lager tittel, tekst, kategori og SEO</td><td>Ser over og publiserer</td></tr>
<tr><td>Sjekk av butikken</td><td>Finner varer uten bilde, tomme kategorier og døde lenker</td><td>Velger hva som skal rettes</td></tr>
<tr><td>Lager</td><td>Sier fra når noe holder på å gå tomt</td><td>Bestiller mer</td></tr>
<tr><td>Ukesrapport</td><td>Samler salg, besøk og mest solgte varer i én e-post</td><td>Leser den og bestemmer hva du vil gjøre</td></tr>
<tr><td>Nyhetsbrev og innlegg</td><td>Skriver utkast ut fra det som er nytt</td><td>Retter og sender</td></tr>
</tbody>
</table>

<h2>Slik så det ut for On the Record</h2>
<p>Platesjappa <a href="/arbeid/on-the-record/">On the Record i Trondheim</a> har fått over 700 plater på nett, og nesten alle er enkelteksemplarer. Det gikk slik:</p>
<ol>
<li>Platene kom i bunker, med bilder og opplysninger fra sjappa.</li>
<li>Agenter leste artist, tittel og format, og skrev produkttekst, kategori og søketittel.</li>
<li>Vi gikk gjennom hver bunke og rettet feil.</li>
<li>Først da ble platene synlige i butikken.</li>
</ol>
<p>Kontrollen kan ikke hoppes over. En agent kan lese feil av et bilde, og da er det bedre at vi ser det enn at kunden gjør det.</p>

<h2>Når det lønner seg</h2>
<ul class="ticks">
<li>Oppgaven kommer igjen hver uke eller hver gang du får nye varer</li>
<li>Den følger omtrent samme oppskrift hver gang</li>
<li>Det er raskere å se over et utkast enn å lage det selv</li>
<li>Opplysningene finnes digitalt, for eksempel i butikken, et regneark eller en innboks</li>
</ul>
<p>Gjør du noe to ganger i året, er det som regel raskere å gjøre det for hånd. Trenger du heller en kalkulator eller en oversikt, se <a href="/egne-verktoy/">egne verktøy</a>.</p>

<h2>Et menneske sier alltid ja</h2>
<p>Agentene publiserer eller sender ingenting på egen hånd. De lager utkast og lister, og du eller vi godkjenner før noe går ut. Før vi starter, avtaler vi hva hver agent får lese, hva den får endre og hvem som godkjenner. Du kan skru dem av når du vil.</p>

<h2>Slik kommer du i gang</h2>
<ol>
<li>Skriv ned det du gjør om igjen hver uke, og omtrent hvor lang tid det tar.</li>
<li>Vi velger én oppgave sammen, helst den som tar mest tid og er lettest å kontrollere.</li>
<li>Agenten kjører på noen få eksempler, og du ser hva som må justeres.</li>
<li>Fungerer det, setter vi den opp fast. Så tar vi eventuelt neste oppgave.</li>
</ol>
""",
  "faq": [
   ("Hva er en AI-agent?", "Et program som bruker kunstig intelligens til å gjøre en bestemt oppgave, for eksempel å skrive produkttekster eller sjekke butikken for feil. Hos oss er agentene satt opp for akkurat din bedrift."),
   ("Fungerer det med butikken jeg har i dag?", "Vi har laget agentene for Shopify. Har du en annen plattform eller bare en nettside, ser vi på hva som er mulig i første prat."),
   ("Blir tekstene like for alle?", "Nei. Agentene får en beskrivelse av tonen din og varene dine, og vi går over tekstene før de publiseres."),
   ("Hva om agenten gjør en feil?", "Da stopper den i kontrollen, fordi et menneske godkjenner før noe publiseres eller sendes. Vi retter oppskriften, så den samme feilen ikke kommer igjen."),
   ("Hva koster en AI-agent?", "Det kommer an på oppgaven og hvor ofte den skal kjøre. Du får et fast tilbud etter første prat, der faste kostnader står for seg."),
  ],
 },
 {
  "path": "/nettbyra-stavanger/",
  "dato": "2026-12-29",
  "kort": "Nettbyrå i Stavanger",
  "title": "Nettbyrå i Stavanger · Nettbutikk og nettside · Bergverket",
  "desc": "Bergverket er et nettbyrå i Stavanger som lager nettbutikker i Shopify og nettsider for små bedrifter i Stavanger, Sandnes og resten av Rogaland.",
  "eyebrow": "Stavanger",
  "h1": "Nettbyrå i Stavanger",
  "lead": "Vi er to gründere i Stavanger som lager nettsider, nettbutikker, booking og egne verktøy for små bedrifter. Holder du til i Stavanger-området, kan vi gjerne møtes over en kaffe.",
  "service": "Nettbutikk og nettside i Stavanger",
  "body": """
<h2>Hva vi lager</h2>
<ul class="ticks">
<li><a href="/nettbutikk-shopify/">Nettbutikk i Shopify</a>: klar til å selge, med Vipps, kort, frakt og vilkår på norsk</li>
<li><a href="/nettside-stavanger/">Nettside</a>: rask, mobilvennlig og lett å finne i Google</li>
<li><a href="/automatisering/">Automatisering med AI-agenter</a>: produkttekster, vareimport og ukesrapporter</li>
<li><a href="/booking/">Booking</a>: timer, bord, billetter og utleie</li>
<li><a href="/egne-verktoy/">Egne verktøy</a>: kalkulatorer, konfiguratorer og interne oversikter</li>
<li><a href="/synlighet/">Synlighet i Google og AI-søk</a>: bedriftsprofil, Search Console og sider som svarer på det kundene spør om</li>
</ul>

<h2>For bedrifter i Stavanger og Rogaland</h2>
<p>Vi lager nettbutikker og nettsider for butikker, håndverkere, frisører, kafeer og andre små bedrifter i Stavanger, <a href="/nettbyra-sandnes/">Sandnes</a> og resten av Rogaland, og for bedrifter i hele Norge. Du snakker med de samme to folka fra første prat til butikken eller nettsiden er oppe.</p>

<h2>Hva koster det?</h2>
<table>
<thead><tr><th scope="col">Hva</th><th scope="col">Pris eks. mva</th></tr></thead>
<tbody>
<tr><td>Nettside med én til fem sider</td><td>fra 9 900 kr</td></tr>
<tr><td>Nettbutikk i Shopify med ferdig tema</td><td>fra 19 900 kr</td></tr>
<tr><td>Nettbutikk med eget tema og vareimport</td><td>fra 34 900 kr</td></tr>
<tr><td>Booking, egne verktøy, automatisering og synlighet</td><td>Fast tilbud etter første prat</td></tr>
</tbody>
</table>

<h2>Når vi passer, og når vi ikke gjør det</h2>
<p>Vi passer for deg som vil snakke direkte med dem som gjør jobben, og som trenger en nettside, en liten nettbutikk eller et verktøy. Trenger du et stort team, reklamefilm eller vakt døgnet rundt, bør du velge et større byrå. Sammenlign gjerne flere. Vi har laget en liste over <a href="/artikler/velge-nettbyra/">hva du bør spørre et nettbyrå om</a>.</p>

<h2>Slik starter vi</h2>
<ol>
<li>Du sender noen linjer om bedriften og hva du vil få til.</li>
<li>Vi møtes i Stavanger eller tar det på video. Praten er uforpliktende.</li>
<li>Du får et tilbud med fast pris og tidsplan, og bestemmer deg i ro og mak.</li>
</ol>

<h2>Hvem vi er</h2>
<p>Bergverket er startet av Fabian Berg og Viktor Mellberg. Fabian studerer innovasjon, markedsføring og ledelse ved NLA Høgskolen, og Viktor studerer ved Universitetet i Stavanger. Vi driver byrået ved siden av studiene, med god tid til hver kunde. <a href="/om/">Les mer om oss</a>.</p>
""",
  "faq": [
   ("Kan vi møtes i Stavanger?", "Ja. Holder du til i Stavanger-området, møtes vi gjerne. Ellers tar vi første prat på video eller telefon."),
   ("Jobber dere bare med bedrifter i Stavanger?", "Nei. Vi jobber digitalt med bedrifter i hele Norge. Vår første nettbutikk laget vi for en platesjappe i Trondheim."),
   ("Hva koster det?", "Nettside fra 9 900 kr og nettbutikk i Shopify fra 19 900 kr, eks. mva. Du får fast tilbud etter første prat, og vi starter ikke før du har sagt ja."),
  ],
 }

 ,{
  "path": "/nettbyra-sandnes/",
  "dato": "2026-12-29",
  "kort": "Nettbyrå i Sandnes",
  "title": "Nettbyrå i Sandnes · Nettbutikk og nettside · Bergverket",
  "desc": "Bergverket lager nettbutikker i Shopify og nettsider for små bedrifter i Sandnes, på Forus og Jæren. Vi holder til i Stavanger og møtes gjerne i Sandnes.",
  "eyebrow": "Sandnes",
  "h1": "Nettbyrå for bedrifter i Sandnes",
  "lead": "Vi lager nettsider, nettbutikker, booking og egne verktøy for butikker, håndverkere og andre små bedrifter i Sandnes og på Jæren. Vi holder til i Stavanger, så det er kort vei til et møte.",
  "service": "Nettbutikk og nettside i Sandnes",
  "body": """
<h2>Hva vi kan hjelpe med</h2>
<ul class="ticks">
<li><a href="/nettbutikk-shopify/">Nettbutikk i Shopify</a> for deg som vil selge på nett ved siden av butikken i Sandnes</li>
<li><a href="/nettside/">Nettside</a> som viser hva du gjør, og som folk finner når de søker etter tjenesten din i Sandnes</li>
<li><a href="/booking/">Booking</a> av timer, bord, billetter og utleie, og <a href="/egne-verktoy/">egne verktøy</a> som kalkulatorer og konfiguratorer</li>
<li>Google-bedriftsprofil som er fylt ut, med riktig område, åpningstider og bilder</li>
<li><a href="/automatisering/">AI-agenter</a> som skriver produkttekster, legger inn varer og sender ukesrapport, med et menneske som godkjenner alt</li>
</ul>

<h2>Bli funnet når folk søker lokalt</h2>
<p>Mange søker på tjeneste og sted, som «rørlegger Sandnes» eller «blomsterbutikk Sandnes». Står ikke tjenesten og stedet tydelig på nettsiden og i Google-bedriftsprofilen, er det vanskelig å komme opp på de søkene. Vi skriver sidene slik at de svarer på det kundene dine faktisk søker etter, og setter opp Search Console, så du ser hvilke søk du dukker opp på. Les mer i artikkelen <a href="/artikler/bli-funnet-pa-google/">Slik blir bedriften din funnet på Google</a>.</p>

<h2>Butikk i Sandnes, kunder i hele landet</h2>
<p>Har du en fysisk butikk, kan en nettbutikk gi deg kunder utenfor Sandnes uten at du trenger flere ansatte. Vi kobler nettbutikken til kassen og lageret der det går, så du slipper å føre varene to steder. Vi gjorde det samme for platesjappa <a href="/arbeid/on-the-record/">On the Record i Trondheim</a>, der salget i butikken kommer inn i samme system som nettordrene.</p>

<h2>Møtes i Sandnes eller på video</h2>
<p>Første prat er uforpliktende. Vi kommer gjerne til deg i Sandnes, eller tar praten på video eller telefon. Etter praten får du et tilbud med pris og plan, og vi starter ikke før du har sagt ja.</p>
""",
  "faq": [
   ("Kan dere komme til oss i Sandnes?", "Ja. Vi holder til i Stavanger og møtes gjerne i Sandnes, på Forus eller på Jæren. Første prat kan også tas på video eller telefon."),
   ("Lager dere nettbutikker for små bedrifter?", "Ja. Vi lager nettbutikker i Shopify for små butikker og bedrifter, også for deg som bare har noen titalls varer."),
   ("Hva koster det?", "Nettside fra 9 900 kr og nettbutikk i Shopify fra 19 900 kr, eks. mva. Du får fast tilbud etter første prat, og vi starter ikke før du har sagt ja."),
  ],
 }

 ,{
  "path": "/nettside-stavanger/",
  "dato": "2027-01-02",
  "kort": "Nettside i Stavanger",
  "title": "Nettside i Stavanger fra 9 900 kr · Bergverket",
  "desc": "Trenger bedriften nettside i Stavanger? Bergverket lager nettsider for små bedrifter fra 9 900 kr eks. mva. Fast pris, du eier alt, og vi kan møtes.",
  "eyebrow": "Stavanger",
  "h1": "Nettside for bedrifter i Stavanger",
  "lead": "Bergverket er et nettbyrå i Stavanger som lager nettsider for små bedrifter, fra 9 900 kr eks. mva. Vi skriver tekstene sammen med deg, setter opp siden så den kan bli funnet i Google, og lærer deg å endre den selv.",
  "service": "Nettside i Stavanger",
  "body": """
<h2>Hvem vi lager nettsider for</h2>
<ul class="ticks">
<li>Håndverkere som vil ha forespørsler med bilder og adresse, ikke bare «ring meg»</li>
<li>Frisører, klinikker og andre som lever av timebestilling, med <a href="/booking/">booking</a> på siden</li>
<li>Kafeer og butikker som må vise åpningstider, meny og hvor de er</li>
<li>Regnskapsførere, rådgivere og andre der kunden vil vite hvem de møter</li>
<li>Nye firma som trenger en ryddig side å vise til</li>
</ul>
<p>Skal du selge varer på nett, se heller <a href="/nettbutikk-stavanger/">nettbutikk i Stavanger</a>.</p>

<h2>Hva koster en nettside i Stavanger?</h2>
<table>
<thead><tr><th scope="col">Hva</th><th scope="col">Pris eks. mva</th></tr></thead>
<tbody>
<tr><td>Nettside med én til fem sider: design, tekst sammen med deg, kontaktskjema og oppsett for Google</td><td>fra 9 900 kr</td></tr>
<tr><td>Flere sider, booking eller <a href="/egne-verktoy/">egne verktøy</a> som priskalkulator</td><td>Fast tilbud etter første prat</td></tr>
</tbody>
</table>
<p>Domene og e-post betaler du selv, direkte til leverandøren. En avtale om drift er valgfri.</p>

<h2>Spør alle byråene om dette</h2>
<p>Hent gjerne inn flere tilbud. Disse spørsmålene gjør dem lettere å sammenligne, og her er svarene våre.</p>
<table>
<thead><tr><th scope="col">Spørsmål</th><th scope="col">Hos oss</th></tr></thead>
<tbody>
<tr><td>Er prisen fast?</td><td>Ja. Tilbudet sier hva som er med, og hva som koster noe hver måned eller hvert år</td></tr>
<tr><td>Hvem eier siden og domenet?</td><td>Du. Domenet, innholdet og kontoene står i ditt navn</td></tr>
<tr><td>Hvem skriver tekstene?</td><td>Vi skriver utkast etter praten med deg, og du retter</td></tr>
<tr><td>Hvem gjør jobben?</td><td>Fabian Berg og Viktor Mellberg, de samme to som du møter</td></tr>
<tr><td>Kan jeg endre siden selv?</td><td>Ja. Du får opplæring, eller sender oss en melding</td></tr>
<tr><td>Hva har dere laget før?</td><td>Nettbutikken til <a href="/arbeid/on-the-record/">On the Record</a>, denne siden og <a href="/eksempler/">tretten eksempler</a>, de fleste for oppdiktede bedrifter. Vi startet i 2026, så listen er kort</td></tr>
</tbody>
</table>

<h2>Slik søker folk etter bedrifter i Stavanger</h2>
<p>Mange skriver tjenesten og stedet, som «rørlegger Stavanger» eller «frisør Hillevåg». Da må begge deler stå på siden din. Vi gjør det slik:</p>
<ul class="ticks">
<li>Hver viktig tjeneste får sin egen side, med hva kunden får og hva det koster fra</li>
<li>Stedene du faktisk tar oppdrag i, står i vanlig tekst: for eksempel Madla, Hundvåg, Sola og Sandnes</li>
<li>Google-bedriftsprofilen har samme navn, telefonnummer og åpningstider som nettsiden</li>
<li>Bilder fra egne jobber får en tekst som sier hva som ble gjort, og hvor</li>
</ul>
<p>Én side per bydel med nesten lik tekst lager vi ikke. Google regner mange slike sider som spam, og kundene har ingen nytte av dem.</p>
<p>Vi har prøvd rådet på oss selv. 29. desember 2026 nevnte ikke AI-svaret i Google oss da vi søkte etter noen som kan lage nettbutikk i Stavanger. Samme dag la vi ut en egen side om det. Dagen etter sto vi i svaret, og ett av søkene lenket til den nye siden. Men da var vi innlogget i Google. 2. januar 2027 søkte vi utlogget, og da var vi ikke med. En egen side er altså en start, ikke en garanti. Test alltid utlogget. Slik sjekker du <a href="/artikler/bli-anbefalt-av-ai/">din egen bedrift</a>.</p>

<h2>Dette kan du finne fram før første prat</h2>
<ol>
<li>De fem spørsmålene kundene stiller oftest på telefon eller e-post.</li>
<li>Tjenestene du helst vil ha mer av, og omtrent hva de koster.</li>
<li>Bilder fra jobber, lokalet eller folkene. Mobilbilder i godt dagslys duger.</li>
<li>Logo, og innloggingen til domenet hvis du har et fra før. Passord skal du ikke sende oss.</li>
</ol>
<p>Mangler du noe av dette, tar vi det sammen. Vi kan møtes hos deg i Stavanger eller snakke på video. Alt som følger med, og hvordan vi jobber, står på siden om <a href="/nettside/">nettside for bedrifter</a>.</p>
""",
  "faq": [
   ("Hvem kan lage nettside til bedriften min i Stavanger?", "Bergverket lager nettsider for små bedrifter i Stavanger, Sandnes, Sola og resten av Rogaland, fra 9 900 kr eks. mva. Du snakker med Fabian Berg og Viktor Mellberg hele veien. Trenger du et stort team eller en stor løsning, passer et større byrå bedre."),
   ("Hva koster en nettside i Stavanger?", "Hos Bergverket fra 9 900 kr eks. mva for én til fem sider. Du får et fast tilbud etter første prat. Domene og e-post kommer i tillegg."),
   ("Hvor lang tid tar det å lage nettsiden?", "Det avhenger mest av hvor raskt tekst og bilder er klare. Du får en tidsplan sammen med tilbudet."),
   ("Kan dere fornye nettsiden vi har?", "Ja. Vi ser først på hvilke sider folk finner i Google i dag, og tar vare på dem. Holder det å rette tekster, bilder og fart, sier vi det."),
   ("Kan vi møtes?", "Ja. Vi holder til i Stavanger og kommer gjerne til deg. Første prat er uforpliktende."),
  ],
 }

 ,{
  "path": "/nettbutikk-stavanger/",
  "dato": "2027-01-02",
  "kort": "Nettbutikk i Stavanger",
  "title": "Nettbutikk i Stavanger · Shopify med Vipps · Bergverket",
  "desc": "Trenger du nettbutikk i Stavanger? Bergverket lager nettbutikker i Shopify for små butikker, med Vipps, frakt, kasse og lager koblet sammen. Du eier alt selv.",
  "eyebrow": "Stavanger",
  "h1": "Nettbutikk i Stavanger",
  "lead": "Bergverket er et nettbyrå i Stavanger som lager nettbutikker i Shopify for små butikker og bedrifter. Vi setter opp betaling med Vipps og kort, frakt og vilkår, legger inn varene og lærer deg å drive butikken.",
  "service": "Nettbutikk i Stavanger",
  "body": """
<h2>Hvem dette passer for</h2>
<ul class="ticks">
<li>Du har en fysisk butikk i Stavanger-området og vil selge til resten av landet</li>
<li>Du starter fra null og vil ha noen til å sette opp alt første gang</li>
<li>Du har mange varer og ikke tid til å legge dem inn én og én</li>
<li>Du har en nettbutikk i WooCommerce eller et annet system og vil over til Shopify</li>
</ul>
<p>Vi bygger i Shopify. Vil du ha WooCommerce, eller trenger du en stor løsning med mange fagsystemer koblet på, bør du velge et byrå som jobber mest med det. Er du usikker på plattform, les <a href="/artikler/shopify-eller-woocommerce/">Shopify eller WooCommerce for en liten nettbutikk?</a></p>

<h2>Dette er med</h2>
<table>
<thead><tr><th scope="col">Del</th><th scope="col">Hva vi gjør</th></tr></thead>
<tbody>
<tr><td>Design</td><td>Tema tilpasset butikken din, laget for mobil først</td></tr>
<tr><td>Varer</td><td>Import fra regneark, bilder eller kassesystem, med tekst og kategori</td></tr>
<tr><td>Betaling</td><td>Vipps og kort, koblet og testet før åpning</td></tr>
<tr><td>Frakt</td><td>Fraktpriser og avtale med for eksempel PostNord eller Posten, og henting i butikken</td></tr>
<tr><td>Kasse og lager</td><td>Salg i butikken og på nett i samme system, der kassen støtter det</td></tr>
<tr><td>Vilkår</td><td>Salgsbetingelser, angrerett og e-poster til kundene på norsk</td></tr>
<tr><td>Google</td><td>Titler, beskrivelser og Search Console, så varene kan bli funnet</td></tr>
<tr><td>Opplæring</td><td>Du lærer å legge inn varer, sende ordre og endre forsiden selv</td></tr>
</tbody>
</table>

<h2>En butikk vi har laget</h2>
<p>Platesjappa <a href="/arbeid/on-the-record/">On the Record</a> selger brukte plater i Trondheim. Vi bygde nettbutikken i Shopify og la inn over 700 plater fra bilder og regneark. Salg i sjappa og på nett går i samme system. Butikken åpnet i desember 2026, og du finner den på <a href="https://ontherecord.no" rel="noopener">ontherecord.no</a>.</p>

<h2>Pris</h2>
<table>
<thead><tr><th scope="col">Nettbutikk</th><th scope="col">Pris eks. mva</th></tr></thead>
<tbody>
<tr><td>Ferdig tema, opptil omtrent 100 varer, betaling, frakt og vilkår</td><td>fra 19 900 kr</td></tr>
<tr><td>Eget tema, import fra bilder eller regneark, og måling</td><td>fra 34 900 kr</td></tr>
</tbody>
</table>
<p>Shopify, apper og domene betaler du selv, direkte til dem.</p>

<h2>Slik kommer du i gang</h2>
<ol>
<li>Send noen linjer om hva du selger, og omtrent hvor mange varer du har.</li>
<li>Vi tar en prat, hos deg i Stavanger eller på video.</li>
<li>Du får et tilbud med pris og tidsplan. Vi begynner når du har sagt ja.</li>
</ol>
<p>Shopify-kontoen og domenet står i ditt navn hele tiden, så du kan bytte byrå eller drive butikken selv når du vil.</p>
""",
  "faq": [
   ("Hvem kan lage nettbutikk for en liten bedrift i Stavanger?", "Bergverket lager nettbutikker i Shopify for små bedrifter i Stavanger, Sandnes og resten av Rogaland. Du snakker med Fabian Berg og Viktor Mellberg fra første prat til butikken er åpen."),
   ("Kan kundene betale med Vipps?", "Ja. Vi kobler Vipps og kortbetaling til Shopify og tester begge før butikken åpner. Du inngår selv avtalen med Vipps, og vi hjelper deg med søknaden."),
   ("Kan nettbutikken bruke samme lager som butikken?", "Ja, når kassesystemet kan kobles til Shopify. Da trekkes varen fra lageret enten den selges over disk eller på nett. Vi sjekker kassen din før du får tilbud."),
   ("Hva koster en nettbutikk i Stavanger?", "Fra 19 900 kr eks. mva med ferdig tema, opptil omtrent 100 varer, betaling, frakt og vilkår. Eget tema og import fra bilder eller regneark koster mer. Du får et fast tilbud etter første prat, og betaler abonnementet direkte til Shopify."),
   ("Kan vi møtes?", "Ja. Vi holder til i Stavanger og kommer gjerne til butikken din."),
  ],
 }

 ,{
  "path": "/om/",
  "dato": "2026-12-29",
  "kort": "Om Bergverket",
  "title": "Om Bergverket · Nettbyrå i Stavanger, startet i 2026",
  "desc": "Bergverket er et nettbyrå i Stavanger, startet i 2026 av Fabian Berg og Viktor Mellberg. Her er hva vi lager, hvem vi er og hvor navnet kommer fra.",
  "eyebrow": "Om oss",
  "h1": "Hva er Bergverket?",
  "om": True,
  "lead": "Bergverket er et nettbyrå i Stavanger som lager nettsider, nettbutikker, booking og smarte verktøy for bedrifter i hele Norge. Fabian Berg og Viktor Mellberg startet det i 2026.",
  "body": """
<h2>Kort om Bergverket</h2>
<table>
<tbody>
<tr><th scope="row">Navn</th><td>Bergverket</td></tr>
<tr><th scope="row">Hva</th><td>Nettbyrå</td></tr>
<tr><th scope="row">Startet</th><td>2026</td></tr>
<tr><th scope="row">Grunnleggere</th><td>Fabian Berg og Viktor Mellberg</td></tr>
<tr><th scope="row">Sted</th><td>Stavanger. Tar oppdrag i hele Norge</td></tr>
<tr><th scope="row">Lager</th><td><a href="/nettside/">Nettsider</a>, <a href="/nettbutikk-shopify/">nettbutikker i Shopify</a>, <a href="/booking/">booking</a>, <a href="/egne-verktoy/">egne verktøy</a> og <a href="/automatisering/">automatisering med AI-agenter</a></td></tr>
<tr><th scope="row">Nettside</th><td>bergverket.no</td></tr>
<tr><th scope="row">E-post</th><td><a href="mailto:hei@bergverket.no">hei@bergverket.no</a></td></tr>
</tbody>
</table>

<h2>Hvem står bak?</h2>
<p><strong>Fabian Berg</strong> har ansvar for butikkoppsett, markedsføring og oppfølging av kundene. Han studerer innovasjon, markedsføring og ledelse ved NLA Høgskolen og er skiftleder i dagligvarebransjen. Han bygde nettbutikken til <a href="/arbeid/on-the-record/">On the Record</a>.</p>
<p><strong>Viktor Mellberg</strong> har ansvar for teknologi og automatisering. Han studerer biologisk kjemi ved Universitetet i Stavanger.</p>
<p>Vi driver byrået ved siden av studiene. Kundene snakker direkte med oss to.</p>

<h2>Hvor kommer navnet fra?</h2>
<p>Vi heter Berg og Mellberg, og et bergverk er en gruve. Derfor Bergverket. Vi driver ikke med gruvedrift, og vi har ingenting med romanen «Bergverket» av Ingvild Schade å gjøre.</p>

<h2>Hva har Bergverket laget?</h2>
<p>Den første nettbutikken vår åpnet i desember 2026, for platesjappa <a href="/arbeid/on-the-record/">On the Record i Trondheim</a>. Vi har også laget <a href="/eksempler/">tretten eksempelsider</a>, tolv for oppdiktede bedrifter og ett forslag til en ekte restaurant, så du kan prøve hva som er mulig før du bestiller noe.</p>
""",
  "faq": [
   ("Er Bergverket et gruveselskap?", "Nei. Bergverket på bergverket.no er et nettbyrå i Stavanger som lager nettsider og nettbutikker."),
   ("Hvor holder Bergverket til?", "I Stavanger. Vi jobber digitalt med bedrifter i hele Norge og møter gjerne kunder i Stavanger-området."),
   ("Hvordan kontakter jeg Bergverket?", "Send e-post til hei@bergverket.no eller bruk skjemaet på forsiden. Første prat er uforpliktende."),
  ],
 }

 ,{
  "path": "/booking/",
  "dato": "2026-12-29",
  "kort": "Booking",
  "title": "Nettside med booking for små bedrifter · Bergverket",
  "desc": "Vi lager booking på nettsiden din: timer, bord, billetter og utleie. Se hva som må avklares, prøv eksempler og få fast pris. Nettbyrå i Stavanger.",
  "eyebrow": "Tjeneste",
  "h1": "Booking og bestilling på nett",
  "lead": "Vi lager nettsider der kundene kan bestille time, bord, billett eller leie selv, også når du har stengt. Bestillingen ligger på din egen side, med dine farger og priser.",
  "service": "Booking og bestilling på nett",
  "body": """
<h2>Hva kan bookes?</h2>
<table>
<thead><tr><th scope="col">Type</th><th scope="col">Passer for</th><th scope="col">Det kunden velger</th></tr></thead>
<tbody>
<tr><td>Time</td><td>Frisør, klinikk, verksted, rådgiver</td><td>Behandling, person, dag og klokkeslett</td></tr>
<tr><td>Bord</td><td>Restaurant og kafé</td><td>Antall, dag og tid</td></tr>
<tr><td>Billett</td><td>Konsert, kurs og arrangement</td><td>Arrangement, billettype og antall</td></tr>
<tr><td>Plass</td><td>Badstue, gokart, gruppetimer</td><td>Tidspunkt, og hvor mange som kommer</td></tr>
<tr><td>Utleie</td><td>Lokale, hytte, utstyr</td><td>Fra og til, og hva som skal være med</td></tr>
</tbody>
</table>

<h2>Prøv tre eksempler</h2>
<p>Bedriftene er oppdiktede, men bestillingen kan du klikke deg gjennom. Ingenting blir sendt.</p>
<ul class="ticks">
<li><a href="/eksempler/pannelugg/">Pannelugg</a>: frisør der du bestiller ved å fylle ut én setning</li>
<li><a href="/eksempler/glovik/">Glovik</a>: badstue der du drar gjennom døgnet og ser hvilke timer som er ledige</li>
<li><a href="/eksempler/subbass/">Subbass</a>: nattklubb med billetter til natta</li>
</ul>

<h2>Ferdig system eller eget?</h2>
<table>
<thead><tr><th scope="col"></th><th scope="col">Ferdig bookingsystem på siden</th><th scope="col">Booking laget for deg</th></tr></thead>
<tbody>
<tr><th scope="row">Passer når</th><td>Du har vanlige timer, og kanskje et system du liker fra før</td><td>Bestillingen din er uvanlig, eller skal være en del av opplevelsen</td></tr>
<tr><th scope="row">Fordel</th><td>Raskt i gang. Kalender, påminnelser og kasse følger ofte med</td><td>Du bestemmer hvert steg, og kunden blir på din side</td></tr>
<tr><th scope="row">Ulempe</th><td>Fast månedspris til leverandøren, og mindre frihet i utseendet</td><td>Koster mer å lage, og må vedlikeholdes</td></tr>
</tbody>
</table>
<p>For en vanlig salong eller klinikk anbefaler vi som regel å beholde eller velge et ferdig system og bygge en god side rundt det. Eget lønner seg når de ferdige ikke får til det du trenger.</p>

<h2>Dette må avklares før vi bygger</h2>
<ol>
<li>Hvor lang er hver time, og trenger du tid mellom kundene?</li>
<li>Hvem kan ta hva, og når jobber de?</li>
<li>Skal kunden betale når de bestiller, betale depositum eller betale på stedet?</li>
<li>Hvor sent kan de avbestille, og hva koster det å ikke møte?</li>
<li>Hvor vil du se bestillingene: e-post, kalender eller i systemet?</li>
<li>Tar du fortsatt imot på telefon? Da må de timene inn samme sted, ellers blir noe dobbeltbooket.</li>
</ol>

<h2>Dette er med</h2>
<ul class="ticks">
<li>Bestilling som er lett å bruke med tommelen på mobilen</li>
<li>Bekreftelse til kunden og beskjed til deg på e-post</li>
<li>Priser, varighet og regler for avbestilling synlig før kunden bestiller</li>
<li>Test av hele løpet, også når to vil ha samme time</li>
<li>Personvern: vi ber bare om opplysninger du trenger for å gjennomføre timen</li>
</ul>

<h2>Hva koster det?</h2>
<p>En <a href="/nettside/">nettside</a> med én til fem sider koster fra 9 900 kr eks. mva. Booking kommer i tillegg og prises etter hva den skal gjøre. Du får et fast tilbud etter første prat. Bruker du et ferdig system, betaler du abonnementet direkte til dem. Betaling på nett og påminnelser på SMS har egne gebyrer hos leverandørene.</p>
""",
  "faq": [
   ("Kan jeg beholde bookingsystemet jeg har?", "Som regel ja. Mange systemer har en lenke eller en modul som kan legges på nettsiden. Vi sjekker ditt før du får tilbud."),
   ("Kan kundene betale når de bestiller?", "Ja, med kort eller Vipps. Du inngår avtalen med betalingsleverandøren i eget navn, og vi kobler den til og tester."),
   ("Hvordan unngår jeg dobbeltbooking?", "Alle timer må ligge ett sted, også de du tar på telefon. Når noen bestiller, blir tiden sperret for andre."),
   ("Hva koster en nettside med booking?", "Nettside hos Bergverket koster fra 9 900 kr eks. mva. Booking prises i tillegg etter hva den skal gjøre, og du får et fast tilbud etter første prat."),
   ("Har dere laget booking for kunder?", "Ikke ennå. De tre eksemplene på siden er konsepter for oppdiktede bedrifter, laget så du kan prøve før du bestemmer deg."),
  ],
 }

 ,{
  "path": "/egne-verktoy/",
  "dato": "2026-12-29",
  "kort": "Egne verktøy",
  "title": "Priskalkulator, konfigurator og egne verktøy · Bergverket",
  "desc": "Vi lager priskalkulatorer, konfiguratorer, interne oversikter og koblinger mellom systemer for små bedrifter. Prøv eksempler og se når det lønner seg.",
  "eyebrow": "Tjeneste",
  "h1": "Egne verktøy for bedriften din",
  "lead": "Når det du trenger ikke finnes ferdig, lager vi det: en priskalkulator på nettsiden, en konfigurator der kunden setter sammen produktet, eller en oversikt som samler tallene dine.",
  "service": "Egne digitale verktøy",
  "body": """
<h2>Fire ting vi lager</h2>
<h3>Priskalkulator</h3>
<p>Kunden svarer på noen spørsmål og ser omtrent hva det koster. Du slipper å svare på samme prisspørsmål om igjen, og de som tar kontakt, vet hva de går til. Regnskapskontoret <a href="/eksempler/bilagsro/">Bilagsro</a> er et eksempel på det.</p>
<h3>Konfigurator</h3>
<p>Kunden setter sammen produktet selv og ser det endre seg. Hos <a href="/eksempler/tapp-og-not/">Tapp &amp; Not</a> velger du størrelse, tak og kledning på et anneks i 3D og sender skissen med forespørselen. Hos <a href="/eksempler/slurpen/">Slurpen</a> bygger du en nudelbolle og ser prisen med en gang.</p>
<h3>Intern oversikt</h3>
<p>Én side med det du ellers leter etter flere steder: ordre, oppdrag, frister eller salg. Vi bruker en slik selv for å holde styr på kunder og oppgaver.</p>
<h3>Kobling mellom systemer</h3>
<p>Skjemaet på nettsiden kan havne rett i regnearket eller systemet du jobber i, i stedet for at noen skriver det av. Det krever at systemene har en åpen kobling (API) eller kan eksportere filer. Det sjekker vi først.</p>
<p>Bilagsro, Tapp &amp; Not og Slurpen er oppdiktede bedrifter. Vi laget dem for å vise hva som er mulig.</p>

<h2>Når lønner det seg?</h2>
<table>
<thead><tr><th scope="col">Lag eget når</th><th scope="col">Bruk noe ferdig når</th></tr></thead>
<tbody>
<tr><td>Du svarer på det samme spørsmålet mange ganger i uka</td><td>Et regneark gjør jobben, og bare du bruker det</td></tr>
<tr><td>Prisen følger faste regler, som areal, antall eller tid</td><td>Hver jobb må vurderes på stedet</td></tr>
<tr><td>Kunden må se produktet for å bestemme seg</td><td>Du selger standardvarer. Da er en <a href="/nettbutikk-shopify/">nettbutikk</a> bedre</td></tr>
<tr><td>Noen skriver de samme tallene inn to steder</td><td>Systemene dine har en ferdig kobling du kan slå på</td></tr>
</tbody>
</table>
<p>En enkel test: gang tiden oppgaven tar med hvor ofte du gjør den i løpet av et år. Bruker du et kvarter fem ganger i uka, blir det rundt 60 timer i året.</p>

<h2>Slik lager vi det</h2>
<ol>
<li><strong>Én oppgave.</strong> Du viser oss hvordan du gjør det i dag, gjerne med regnearket åpent.</li>
<li><strong>Første versjon.</strong> Vi lager det minste som er nyttig, så du kan prøve det på ordentlige eksempler.</li>
<li><strong>Kontroll.</strong> Vi sammenligner svarene med dine egne regnestykker, også de rare tilfellene.</li>
<li><strong>I bruk.</strong> Verktøyet legges på nettsiden eller bak innlogging.</li>
<li><strong>Endringer.</strong> Priser og regler endrer seg. Vi avtaler hva du kan endre selv.</li>
</ol>

<h2>Dette bør du ha klart til første prat</h2>
<ul class="ticks">
<li>Hva verktøyet skal svare på, i én setning</li>
<li>Tre ekte eksempler med riktig svar</li>
<li>Prislisten eller regnearket du bruker nå</li>
<li>Hvem som skal bruke det: kundene, du eller de ansatte</li>
</ul>

<h2>Hva koster det?</h2>
<p>Et verktøy med få valg er en liten jobb. En konfigurator i 3D eller kobling mot flere systemer er en større. Du får et fast tilbud når vi vet hva det skal gjøre. Skal oppgaven heller gjøres for deg hver uke, se på <a href="/automatisering/">automatisering med AI-agenter</a>.</p>
""",
  "faq": [
   ("Kan dere lage en priskalkulator til nettsiden min?", "Ja. Vi trenger prislisten eller regnestykket du bruker i dag, og noen ekte eksempler å teste mot. Kalkulatoren kan vise en omtrentlig pris og sende valgene videre som en forespørsel."),
   ("Må jeg ha nettside hos dere?", "Nei. Kalkulatorer og skjemaer kan ofte legges inn på en nettside du har fra før. Vi sjekker om siden din tillater det."),
   ("Blir prisen i kalkulatoren bindende?", "Det bestemmer du. Vi skriver tydelig på siden om prisen er et anslag eller et tilbud."),
   ("Hvem eier verktøyet?", "Du eier det vi lager for deg, og kontoene står i ditt navn."),
   ("Har dere laget slike verktøy for kunder?", "Ikke som egne oppdrag ennå. Eksemplene på siden er konsepter for oppdiktede bedrifter, og den interne oversikten bruker vi selv."),
  ],
 }

 ,{
  "path": "/synlighet/",
  "dato": "2026-12-29",
  "kort": "Synlighet",
  "title": "Bli funnet i Google og AI-søk som ChatGPT · Bergverket",
  "desc": "Vi hjelper små bedrifter å bli funnet i Google, på kartet og i AI-svar. Se hva som virker, hva du kan droppe, og hva ingen kan love. Nettbyrå i Stavanger.",
  "eyebrow": "Tjeneste",
  "h1": "Bli funnet i Google og AI-søk",
  "lead": "Vi hjelper små bedrifter å bli funnet når folk søker i Google, på kartet eller spør en AI som ChatGPT. Det meste er godt håndverk på din egen side, og resten er hva andre sier om deg.",
  "service": "SEO og synlighet i AI-søk",
  "body": """
<h2>Tre steder kunden leter</h2>
<table>
<thead><tr><th scope="col">Hvor</th><th scope="col">Hva som avgjør</th><th scope="col">Hva vi gjør</th></tr></thead>
<tbody>
<tr><td>Vanlige treff i Google</td><td>Om siden svarer på søket, kan leses av Google og blir lenket til</td><td>Én side per tjeneste, titler, fart, sitemap og Search Console</td></tr>
<tr><td>Kartet</td><td>Relevans, avstand og hvor kjent bedriften er</td><td>Fyller ut Google-bedriftsprofilen og viser deg hvordan du ber om anmeldelser</td></tr>
<tr><td>AI-svar</td><td>Hvilke sider AI-en finner når den søker, og om flere kilder sier det samme</td><td>Tydelige fakta, svar på spørsmål kundene stiller, og like opplysninger overalt</td></tr>
</tbody>
</table>
<p>Raden om kartet bygger på <a href="https://support.google.com/business/answer/7091?hl=no" rel="noopener">Googles egen forklaring</a>. Der står det også at du ikke kan betale for bedre plassering i de lokale treffene.</p>

<h2>Det vi ser når vi spør AI om lokale bedrifter</h2>
<p>I desember 2026 spurte vi Google og ChatGPT om hvem som kan lage nettside og nettbutikk i Stavanger. Vi leste hvilke bedrifter som ble anbefalt, og hvilke sider svarene lenket til. Bedriftene som kom med, hadde ofte dette til felles:</p>
<ul class="ticks">
<li>En egen side om akkurat den tjenesten det ble spurt om</li>
<li>Stedet skrevet tydelig i teksten</li>
<li>En Google-bedriftsprofil med anmeldelser</li>
<li>Pris, adresse og kontaktinfo som var lett å finne</li>
</ul>
<p>Det var en liten test i én bransje, og svarene skifter fra gang til gang. Den viser hva som gikk igjen, og beviser ikke hva som var årsaken. <a href="/artikler/bli-anbefalt-av-ai/">Slik tester du din egen bedrift</a>.</p>

<h2>Dette gjør vi</h2>
<ol>
<li><strong>Måler.</strong> Vi skriver ned søkene og spørsmålene kundene dine bruker, og sjekker hvor du dukker opp nå.</li>
<li><strong>Rydder.</strong> Vi retter feil som hindrer Google og AI-søk i å lese siden, og sørger for at navn, sted og tjenester står likt overalt.</li>
<li><strong>Skriver.</strong> Tjenester som mangler egen side, får det. Vi bruker det du kan: priser, vanlige feil, bilder og svar du gir på telefonen.</li>
<li><strong>Bygger tillit.</strong> Du får en enkel måte å be fornøyde kunder om en ærlig anmeldelse på. Vi finner foreninger, leverandører og kataloger som naturlig kan nevne deg.</li>
<li><strong>Måler igjen.</strong> Samme spørsmål, samme sted, så vi ser om noe har endret seg.</li>
</ol>

<h2>Dette kan du droppe</h2>
<table>
<thead><tr><th scope="col">Tilbudet du får</th><th scope="col">Hvorfor vi lar være</th></tr></thead>
<tbody>
<tr><td>Garantert førsteplass</td><td>Ingen kan love det. Google gir ingen garanti for at en side blir vist</td></tr>
<tr><td>Spesialfil eller egen kode for AI i Google</td><td>Google skriver at <a href="https://developers.google.com/search/docs/fundamentals/ai-optimization-guide" rel="noopener">det ikke trengs</a></td></tr>
<tr><td>Hundre nesten like sider, én per by</td><td>Leserne får ingenting ut av dem, og Google regner masseprodusert innhold som spam</td></tr>
<tr><td>Kjøpte anmeldelser</td><td>Det er å lure kundene, og Google kan fjerne dem</td></tr>
</tbody>
</table>

<h2>Hvor lang tid tar det?</h2>
<p>Tekniske feil kan rettes med en gang. En ny side må først oppdages av Google, og det kan ta dager eller uker. Brede søk med mange konkurrenter tar lengst tid. Søk på navnet ditt og tjeneste pluss sted er et bedre sted å begynne.</p>
<p>Vil du starte selv, har vi skrevet ned det gratis arbeidet i <a href="/artikler/bli-funnet-pa-google/">Slik blir bedriften din funnet på Google</a>. Grunnarbeidet er med når vi lager <a href="/nettside/">nettside</a> eller <a href="/nettbutikk-shopify/">nettbutikk</a>.</p>
""",
  "faq": [
   ("Hvordan blir bedriften min anbefalt av ChatGPT?", "Siden må være åpen for søkeroboten OAI-SearchBot, si tydelig hva du gjør og hvor, og helst bli bekreftet av andre kilder, som bedriftsprofilen og omtaler. Ingen kan garantere en plass i svaret."),
   ("Er AI-søk noe annet enn SEO?", "Mye er det samme. Google sier at vanlig SEO fortsatt gjelder for AI-svarene deres. Forskjellen er at spørsmålene er lengre, og at svaret ofte settes sammen av flere kilder."),
   ("Kan dere garantere førsteplass i Google?", "Nei, og det kan ingen andre heller. Vi kan rette feil, lage bedre sider og vise deg tallene før og etter."),
   ("Må jeg betale for annonser?", "Nei. Vanlige treff, bedriftsprofilen og Search Console er gratis. Annonser kan gi trafikk mens du venter på at sidene skal bli funnet."),
   ("Kan dere hjelpe med en nettside noen andre har laget?", "Ja, hvis vi får tilgang til å endre den. Vi ser på siden først, så får du en liste over det viktigste og et fast tilbud."),
  ],
 }

]

# Samme dato: behold rekkefølgen sidene ble publisert i. glob() er ikke stabil,
# og en ny sortering ville byttet hvilke artikler som vises under «Mer fra Bergverket».
PUBLISERT_REKKEFOLGE = [
    "/artikler/hva-koster-en-nettbutikk/",
    "/artikler/bli-funnet-pa-google/",
    "/artikler/sjekkliste-for-nettbutikk-for-apning/",
    "/artikler/shopify-eller-woocommerce/",
    "/artikler/produkttekster-som-selger/",
    "/artikler/fra-woocommerce-til-shopify/",
    "/artikler/trenger-bedriften-nettside/",
    "/artikler/velge-nettbyra/",
    "/artikler/bli-anbefalt-av-ai/",
]

def _artikkel_nokkel(a):
    try:
        return PUBLISERT_REKKEFOLGE.index(a["path"])
    except ValueError:
        return len(PUBLISERT_REKKEFOLGE)

ART_SIDER = []
for f in glob.glob(os.path.join(HER, "artikler", "*.json")):
    a = json.load(open(f, encoding="utf-8"))
    a["article"] = True
    a["eyebrow"] = "Artikkel"
    ART_SIDER.append(a)
ART_SIDER.sort(key=_artikkel_nokkel)
# Case-sider (bare med kundens ja). Trond sa ja til On the Record-caset 2026-11-25.
CASES = [
 {
  "path": "/arbeid/on-the-record/",
  "kort": "On the Record",
  "title": "Case: nettbutikk for platesjappa On the Record · Bergverket",
  "desc": "Slik bygde vi nettbutikken i Shopify for platesjappa On the Record i Trondheim: eget tema, over 700 plater lagt inn fra bilder, kasse og butikk i samme system.",
  "eyebrow": "Case · Nettbutikk i Shopify",
  "hero_media": """
<div class="case-hero">
      <figure class="browser">
        <div class="browser__bar" aria-hidden="true"><i></i><i></i><i></i><span>On the Record · nettbutikk</span></div>
        <picture><source srcset="/assets/arbeid/otr-forside-800.webp 800w, /assets/arbeid/otr-forside.webp 1493w" sizes="(max-width: 1200px) 92vw, 1120px" type="image/webp"><img src="/assets/arbeid/otr-forside.jpg" alt="Forsiden til nettbutikken On the Record: mørk bakgrunn, gul tekst «Plater, ikke algoritmer» og en stabel med plater" width="1493" height="812" fetchpriority="high" decoding="async"></picture>
      </figure>
    </div>""",
  "h1": "On the Record",
  "dato": "2027-01-02",
  "lead": "Platesjappa On the Record i Trondheim ville selge brukte plater på nett, ved siden av butikken. Vi bygde nettbutikken i Shopify fra bunnen. Butikken åpnet kvelden 1. desember 2026, med offisiell åpning 2. desember.",
  "butikk": "https://ontherecord.no",
  "butikk_tekst": "Besøk butikken på ontherecord.no",
  "body": """
<div class="case-facts">
  <div><b>700+</b><span>plater lagt inn</span></div>
  <div><b>2.12</b><span>offisiell åpning</span></div>
  <div><b>1</b><span>lager for butikk og nett</span></div>
</div>
<p><a href="https://ontherecord.no" rel="noopener">Besøk butikken på ontherecord.no</a></p>
<h2>Utgangspunktet</h2>
<p>On the Record selger brukte CD-er og LP-er i Trondheim. Hver plate er ofte den eneste i sitt slag, så alt må legges inn én og én, med riktig artist, tittel, format og stand. Det tar lang tid å gjøre for hånd, og det er derfor mange sjapper aldri kommer seg på nett.</p>
<h2>Det vi gjorde</h2>
<ul class="ticks">
<li>Satte opp Shopify med et eget tema i sjappas stil</li>
<li>La inn lageret i bunker fra bilder og regneark. Agenter skrev produkttekstene, og vi så over før de ble publisert</li>
<li>Koblet kassen i butikken til Shopify, så salg i sjappa og på nett havner i samme system</li>
<li>Satte opp kortbetaling, frakt, salgsbetingelser og e-poster på norsk</li>
<li>Koblet måling av salg og besøk, så Trond ser hva som selger</li>
</ul>
<figure class="case-fig">
  <div class="browser">
    <div class="browser__bar" aria-hidden="true"><i></i><i></i><i></i><span>Nytt på vinyl</span></div>
    <picture><source srcset="/assets/arbeid/otr-nytt.webp" type="image/webp"><img src="/assets/arbeid/otr-nytt.jpg" alt="Seksjonen «Nytt på vinyl» med fire brukte LP-er, pris og knapp for å legge i kurven" width="1084" height="600" loading="lazy" decoding="async"></picture>
  </div>
  <figcaption>Hver plate er ofte den eneste i sitt slag. Pris, format og «unikt eksemplar» vises rett på kortet.</figcaption>
</figure>
<h2>Slik gikk vareimporten</h2>
<ol>
<li><strong>Bunker.</strong> Platene kom inn i bunker, med bilder og opplysninger fra sjappa.</li>
<li><strong>Agenter.</strong> Agenter laget produkttekst, kategori og søkeord for hver plate.</li>
<li><strong>Kontroll.</strong> Vi gikk gjennom alt før platene ble satt som aktive i butikken.</li>
</ol>
<p>Over 400 plater kom inn på denne måten før åpning, og nå har vi passert 700. Det samme oppsettet bruker vi når nye bunker kommer.</p>
<h2>Hva betyr det for deg?</h2>
<p>Har du mange varer, eller varer som ikke finnes i en ferdig produktliste, er det her vi sparer deg mest tid. Les mer om <a href="/nettbutikk-shopify/">nettbutikk i Shopify</a> og <a href="/automatisering/">automatisering med AI-agenter</a>.</p>
""",
 },
]
SIDER = SIDER + CASES
ART_SIDER.sort(key=lambda a: a["dato"], reverse=True)
ARTIKLER = [(a["path"], a["kort"]) for a in ART_SIDER]
SIDER = SIDER + ART_SIDER

# Konseptsidene i /eksempler/. Selve sidene ligger som egne filer i eksempler/<slug>/ og er noindex.
# Bedriftene er oppdiktede, og det skal alltid stå tydelig. Unntak: Golden Crown er en ekte restaurant og merkes som et forslag. Rekkefølgen her er rekkefølgen på siden.
# Felt: slug, navn, hva det er, én setning, alt-tekst, grupper (nøklene i GRUPPER, for knappene på /eksempler/).
EKSEMPLER = [
    ("golden-crown", "Golden Crown", "Forslag til en restaurant i Horten", "Kinarestaurant fra 1999. Finn nummeret på menyen og ring inn bestillingen.",
     "Navnet Golden Crown i gult på plommelilla, ved siden av et gult bord med tegnede retter på blåhvite tallerkener", "rolig"),
    ("svidd-gummi", "Svidd Gummi", "Gokarthall med bane du kan kjøre", "Forsiden er banen. Kjør en runde, svi litt gummi og ta med tida til bestillingen.",
     "Rødt gokart sladder gjennom en blå hårnålssving på oker gulv, over navnet Svidd Gummi", "gass booking"),
    ("styrtregn", "Styrtregn", "Regnjakker med nettbutikk", "Dra i værspaken og se jakka stå i storm. Fargen du velger, endrer hele siden.",
     "Mintgrønn regnjakke blafrer i storm foran bokstavene STYRTREGN på rød bunn, med vanndråper på glasset", "gass butikk"),
    ("pannelugg", "Pannelugg", "Frisør med timebestilling", "Bestill ved å fylle ut én setning. Velg time, så klippes luggen øverst på siden rett.",
     "En saks klipper en kobberrød lugg rett over teksten Litt kortere, takk", "rolig booking"),
    ("subbass", "Subbass", "Nattklubb med billettsalg", "Skru på lyden og spill på høyttalerveggen, eller kjøp billett til natta.",
     "Vegg av grønne høyttalere med SUBBASS malt i oransje tvers over membranene", "gass booking"),
    ("drapestopp", "Dråpestopp", "Rørlegger med hjelp når det lekker", "Rolig, rask og nyttig. Steng krana, så slutter det å dryppe.",
     "Grønn forside med hvitt rør, gul hendel og en dråpe under teksten Drypper det, kommer vi", "rolig tjeneste"),
    ("glovik", "Glovik", "Flytende badstue med booking", "Dra gjennom døgnet, så skifter fjorden lys og du ser hvilke timer som er ledige.",
     "Badstue på en flåte i en fjord, med torvtak, lys i vinduene og kveldssol bak fjellene", "gass booking"),
    ("blekksol", "Blekksøl", "Tatoveringsstudio med prøving på huden", "Dra i blekket, velg et motiv, prøv det på armen og bestill time.",
     "En tegnet møll løses opp i svart og grønt blekk over navnet Blekksøl i tykke, svarte bokstaver", "gass booking"),
    ("bilagsro", "Bilagsro", "Regnskapskontor med priskalkulator", "Alle tall står på linje. Trykk Rydd, så gjør kvitteringene det også.",
     "Teksten Gi oss rotet ved en skjev haug kvitteringer i hvitt, rosa, gult og blått", "rolig tjeneste"),
    ("slurpen", "Slurpen", "Nudelbar med henting", "Én lang nudel løper gjennom hele siden. Gjesten bygger bolla si og ser prisen med en gang.",
     "Tegnet nudelbolle på rosa bakgrunn, der en nudel skriver navnet Slurpen", "gass butikk"),
    ("tapp-og-not", "Tapp & Not", "Snekkerfirma med husbygger", "Huset bygges i 3D mens du leser. Kunden velger størrelse, tak og kledning, og sender skissen med forespørselen.",
     "Modell av et lite trehus der tak, vegger og vinduer svever fra hverandre", "gass tjeneste"),
    ("nattbrent", "Nattbrent", "Kaffebrenneri med nettbutikk", "Brenn bønna fra rå til mørk, og finn posen som passer. Kurv, frakt og abonnement er på plass.",
     "Store kaffebønner og en kaffepose med en ugle på, over en skala for brennegrad", "gass butikk"),
    ("villvikke", "Villvikke", "Blomsterbutikk med bukettbinder", "Velg blomster og se buketten vokse fram. Pris, kort og levering følger med.",
     "Fargesterk blomstereng foran navnet Villvikke på gul bakgrunn", "gass butikk"),
]
GRUPPER = [("gass", "Full gass"), ("rolig", "Rolig og enkelt"), ("butikk", "Nettbutikk"), ("booking", "Booking og billetter"), ("tjeneste", "Håndverk og tjenester")]
TALLORD = {5: "fem", 6: "seks", 7: "sju", 8: "åtte", 9: "ni", 10: "ti", 11: "elleve", 12: "tolv", 13: "tretten"}
ANTALL = TALLORD.get(len(EKSEMPLER), str(len(EKSEMPLER)))
FORSIDE_EKSEMPLER = ["svidd-gummi", "styrtregn", "blekksol", "pannelugg", "subbass", "drapestopp"]
# Hvilke tre eksempler som vises på tjenestesidene
SIDE_EKSEMPLER = {
    "/booking/": ["pannelugg", "glovik", "subbass"],
    "/egne-verktoy/": ["tapp-og-not", "slurpen", "bilagsro"],
    "/nettbutikk-shopify/": ["styrtregn", "nattbrent", "villvikke"],
    "/nettside/": ["drapestopp", "svidd-gummi", "pannelugg"],
    "/nettside-stavanger/": ["drapestopp", "bilagsro", "blekksol"],
    "/nettbutikk-stavanger/": ["nattbrent", "slurpen", "styrtregn"],
    "/nettbyra-stavanger/": ["glovik", "bilagsro", "subbass"],
    "/nettbyra-sandnes/": ["tapp-og-not", "blekksol", "slurpen"],
}

def eksempel_kort(e, nivaa):
    slug, navn, hva, tekst, alt, grupper = e
    b = f"/assets/eksempler/{slug}"
    return f'''<li class="ex" data-g="{grupper}">
  <a href="/eksempler/{slug}/">
    <span class="ex__film"><picture><source srcset="{b}-720.webp 720w, {b}.webp 1200w" sizes="(max-width: 880px) 92vw, 720px" type="image/webp"><img src="{b}.webp" alt="{esc(alt)}" width="1200" height="750" loading="lazy" decoding="async"></picture><video data-src="{b}.mp4" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video></span>
    <span class="ex__txt"><span class="ex__hode"><{nivaa}>{esc(navn)}</{nivaa}><span class="ex__hva">{esc(hva)}</span></span><span class="ex__om">{esc(tekst)}</span></span>
  </a>
</li>'''

def eksempel_liste(nivaa="h3", slugs=None, klasse=""):
    valgt = EKSEMPLER if slugs is None else [next(e for e in EKSEMPLER if e[0] == s) for s in slugs]
    return f'<ul class="exs{klasse}">\n' + "\n".join(eksempel_kort(e, nivaa) for e in valgt) + "\n</ul>"

def eksempel_knapper():
    """Knapper som viser et utvalg. Skjult til site.js slår dem på."""
    k = [("", "Alle", len(EKSEMPLER))] + [(g, t, sum(g in e[5].split() for e in EKSEMPLER)) for g, t in GRUPPER]
    return '<div class="ex-valg" role="group" aria-label="Vis eksempler" hidden>\n' + "\n".join(
        f'<button type="button" data-vis="{g}" aria-pressed="{"true" if not g else "false"}">{esc(t)} <span>{n}</span></button>' for g, t, n in k) + '\n</div>'

def eksempel_stripe(path):
    if path not in SIDE_EKSEMPLER:
        return ""
    return f'''<section class="ex-stripe dark" aria-labelledby="ex-stripe">
  <div class="wrap">
    <div class="ex-hode">
      <h2 id="ex-stripe">Prøv noe vi har laget</h2>
      <p>Konsepter for oppdiktede bedrifter, så du ser hva en side kan være. <a href="/eksempler/">Se alle {ANTALL}</a></p>
    </div>
{eksempel_liste("h3", SIDE_EKSEMPLER[path], " exs--tre")}
  </div>
</section>
'''

def stemple_neste():
    """Setter «Neste: …» nederst på hver konseptside, så man kan bla gjennom alle."""
    for i, e in enumerate(EKSEMPLER):
        n = EKSEMPLER[(i + 1) % len(EKSEMPLER)]
        p = os.path.join(ROOT, "eksempler", e[0], "index.html")
        gammel = open(p, encoding="utf-8").read()
        ny, antall = re.subn(r'(<aside class="bv-end".*?<a href="/#kontakt">Start et prosjekt</a>)\s*<a href="[^"]*">[^<]*</a>',
                             lambda m: f'{m.group(1)}<a href="/eksempler/{n[0]}/">Neste: {esc(n[1])}</a>', gammel, count=1, flags=re.S)
        if not antall:
            raise SystemExit(f"Fant ikke feltet nederst i eksempler/{e[0]}/index.html")
        if ny != gammel:
            open(p, "w", encoding="utf-8").write(ny)

def esc(s): return html.escape(s, quote=True)

def related(current):
    items = [(p, t) for p, t in [t for t in TJENESTER[:6] if t[0] != current][:3] + [a for a in ARTIKLER if a[0] != current][:2] + [("/artikler/", "Alle artikler")]]
    cards = "\n".join(f'<li><a href="{p}"><span class="rel__k">{"Artikkel" if p.startswith("/artikler/") and p != "/artikler/" else "Les mer"}</span>{esc(t)}</a></li>' for p, t in items[:6])
    return f'''<nav class="related light-2" aria-label="Mer fra Bergverket">
  <div class="wrap">
    <h2>Mer fra Bergverket</h2>
    <ul class="rel stagger">
{cards}
    </ul>
  </div>
</nav>'''

def footer():
    tj = "\n".join(f'          <li><a href="{p}">{esc(t)}</a></li>' for p, t in TJENESTER + [("/artikler/", "Artikler")])
    return f'''<footer class="foot">
  <div class="wrap">
    <div class="grid">
      <div>
        <a class="mark" href="/">
          {LOGO.replace('#101315', '#0a0c0e')}
          Bergverket
        </a>
        <p>Nettbyrå i Stavanger. Nettsider, nettbutikker, booking, egne verktøy og automatisering for bedrifter i hele Norge. To berg, ett verk.</p>
      </div>
      <div>
        <h2 class="foot-h">Sider</h2>
        <ul>
          <li><a href="/om/">Om Bergverket</a></li>
          <li><a href="/#tjenester">Tjenester</a></li>
          <li><a href="/#slik">Slik jobber vi</a></li>
          <li><a href="/arbeid/on-the-record/">Arbeid</a></li>
          <li><a href="/eksempler/">Eksempler</a></li>
          <li><a href="/#sporsmal">Spørsmål</a></li>
        </ul>
      </div>
      <div>
        <h2 class="foot-h">Tjenester</h2>
        <ul>
{tj}
        </ul>
      </div>
      <div>
        <h2 class="foot-h">Kontakt</h2>
        <ul>
          <li><a href="/#kontakt">Start et prosjekt</a></li>
          <li><a href="mailto:hei@bergverket.no">hei@bergverket.no</a></li>
          <li><a href="https://www.instagram.com/bergverket.no/" rel="me noopener">Instagram</a></li>
          <li><a href="https://www.facebook.com/bergverket.no" rel="me noopener">Facebook</a></li>
          <li><a href="https://maps.google.com/?cid=9282270826489433244" rel="noopener">Google Maps</a></li>
          <li><a href="/personvern.html">Personvern</a></li>
          <li><button type="button" class="linkbtn" data-samtykke>Informasjonskapsler</button></li>
        </ul>
      </div>
    </div>
    <div class="base">
      <span>© 2026 Bergverket</span>
      <span><a href="/">bergverket.no</a></span>
    </div>
  </div>
</footer>'''

def header(current=""):
    art = ' aria-current="page"' if current.startswith("/artikler") else ""
    arb = ' aria-current="page"' if current.startswith("/arbeid/") else ""
    eks = ' aria-current="page"' if current.startswith("/eksempler/") else ""
    return f'''<header class="top">
  <div class="wrap">
    <a class="mark" href="/" aria-label="Bergverket, til forsiden">
      {LOGO}
      Bergverket
    </a>
    <a class="btn btn--ore top-cta" href="/#kontakt">Kontakt</a>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="meny"><span aria-hidden="true"></span>Meny</button>
    <nav class="nav" id="meny" aria-label="Hovedmeny">
      <a class="nav__eks" href="/eksempler/"{eks}>Eksempler <span aria-hidden="true">{len(EKSEMPLER)}</span></a>
      <a href="/#tjenester">Tjenester</a>
      <a href="/#oss">Om oss</a>
      <a href="/#slik">Slik jobber vi</a>
      <a href="/arbeid/on-the-record/"{arb}>Arbeid</a>
      <a href="/artikler/"{art}>Artikler</a>
      <a class="btn btn--ore" href="/#kontakt">Start et prosjekt</a>
    </nav>
  </div>
</header>'''

def hero_link(s):
    if s.get("article"):
        return '<a class="btn btn--ghost" href="/artikler/">Flere artikler</a>'
    if s["path"].startswith("/arbeid/"):
        return '<a class="btn btn--ghost" href="/#tjenester">Se hva vi lager</a>'
    if s["path"] in SIDE_EKSEMPLER:
        return f'<a class="btn btn--ghost" href="/eksempler/">Prøv {ANTALL} eksempler</a>'
    return '<a class="btn btn--ghost" href="/arbeid/on-the-record/">Se et eksempel</a>'

def butikk_lenke(s):
    url, tekst = s.get("butikk"), s.get("butikk_tekst")
    if not url or not tekst:
        return ""
    return f'\n      <a class="btn btn--ghost" href="{esc(url)}" rel="noopener">{esc(tekst)}</a>'

def cta_link(s):
    if s["path"].startswith("/arbeid/"):
        return '<a class="btn btn--ghost" href="/#tjenester">Se hva vi lager</a>'
    return '<a class="btn btn--ghost" href="/arbeid/on-the-record/">Se On the Record-caset</a>'

def aside_links(current):
    cur = ' aria-current="page"'
    return "\n".join(f'          <li><a href="{p}"{cur if p == current else ""}>{esc(t)}</a></li>' for p, t in TJENESTER)

ORG = {"@type": "ProfessionalService", "@id": BASE + "/#org", "name": "Bergverket", "url": BASE + "/",
       "alternateName": "Bergverket nettbyrå", "foundingDate": "2026",
       "description": "Bergverket er et nettbyrå i Stavanger som lager nettsider, nettbutikker, booking og smarte verktøy for bedrifter i hele Norge.",
       "disambiguatingDescription": "Norsk nettbyrå på bergverket.no. Ikke et gruveselskap.",
       "founder": [{"@type": "Person", "@id": BASE + "/#fabian", "name": "Fabian Berg"}, {"@type": "Person", "@id": BASE + "/#viktor", "name": "Viktor Mellberg"}],
       "logo": BASE + "/icon-512.png", "email": "hei@bergverket.no", "hasMap": "https://maps.google.com/?cid=9282270826489433244",
       "address": {"@type": "PostalAddress", "addressLocality": "Stavanger", "addressRegion": "Rogaland", "addressCountry": "NO"},
       "sameAs": ["https://www.instagram.com/bergverket.no/", "https://www.facebook.com/bergverket.no", "https://maps.google.com/?cid=9282270826489433244"]}

def page(s):
    dato = s.get("dato", DATO)
    url = BASE + s["path"]
    crumbs = [("Bergverket", BASE + "/"), (s["kort"], url)]
    if s.get("article"):
        crumbs = [("Bergverket", BASE + "/"), ("Artikler", BASE + "/artikler/"), (s["kort"], url)]
    elif s["path"].startswith("/arbeid/"):
        crumbs = [("Bergverket", BASE + "/"), ("Arbeid", BASE + "/#arbeid"), (s["kort"], url)]
    graph = [
        {"@type": "Article" if s.get("article") else "AboutPage" if s.get("om") else "WebPage", "@id": url + "#side", "url": url,
         ("name" if not s.get("article") else "headline"): s["h1"], "description": s["desc"], "inLanguage": "nb-NO",
         "isPartOf": {"@id": BASE + "/#website"}, "dateModified": s.get("oppdatert", dato),
         **({"mainEntity": {"@id": BASE + "/#org"}} if s.get("om") else {}),
         **({"datePublished": dato, "author": {"@id": BASE + "/#org"}, "publisher": {"@id": BASE + "/#org"}, "image": BASE + "/assets/og-2.jpg", "mainEntityOfPage": url, "about": {"@id": BASE + "/#org"}} if s.get("article") else {"about": {"@id": BASE + "/#org"}})},
        ORG,
        {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "item": u} for i, (n, u) in enumerate(crumbs)]},
    ]
    if s.get("service"):
        graph.append({"@type": "Service", "name": s["service"], "description": s["desc"], "url": url,
                      "serviceType": s["service"], "provider": {"@id": BASE + "/#org"},
                      "areaServed": [{"@type": "Country", "name": "Norge"}, {"@type": "City", "name": "Stavanger"}, {"@type": "AdministrativeArea", "name": "Rogaland"}]})
    if s.get("faq"):
        graph.append({"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in s["faq"]]})
    ld = json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False, indent=1)
    crumb_html = " <span aria-hidden=\"true\">/</span> ".join(
        f'<a href="{u.replace(BASE, "") or "/"}">{esc(n)}</a>' if i < len(crumbs) - 1 else f'<span aria-current="page">{esc(n)}</span>'
        for i, (n, u) in enumerate(crumbs))
    faq_html = ""
    if s.get("faq"):
        faq_html = '<h2>Spørsmål</h2>\n<div class="faq">\n' + "\n".join(
            f'<details><summary>{esc(q)}</summary><div class="a"><p>{esc(a)}</p></div></details>' for q, a in s["faq"]) + "\n</div>"
    # Hold tall som «9 900 kr» samlet på én linje
    fast = lambda t: re.sub(r"(?<=\d) (?=\d{3}\b)|(?<=\d) (?=kr\b)", "\u00a0", t)
    faq_html = fast(faq_html)
    og_type = "article" if s.get("article") else "website"
    if s.get("hero_media"):
        hero_class = " sub-hero--case"
    elif s.get("article"):
        hero_class = " sub-hero--art"
    elif s.get("liste") and not s.get("hel"):
        hero_class = " sub-hero--liste"
    else:
        hero_class = ""
    innhold = f'''<div class="sub light">
  <div class="wrap sub__grid">
    <article class="prose">
{fast(s["body"].strip())}
{faq_html}
    </article>
    <aside class="sub__aside" aria-label="Kontakt">
      <div class="aside-card">
        <div class="depth">Snakk med oss</div>
        <div class="aside-faces" aria-hidden="true">
          <img src="/assets/fabian.jpg" alt="" width="52" height="66" style="width:52px;height:66px;object-fit:cover">
          <img src="/assets/viktor.jpg" alt="" width="52" height="66" style="width:52px;height:66px;object-fit:cover">
        </div>
        <p>Fortell kort hva du vil få til, så svarer Fabian eller Viktor. Første prat er uforpliktende.</p>
        <a class="btn btn--ore" href="/#kontakt">Start et prosjekt</a>
        <a class="aside-mail" href="mailto:hei@bergverket.no">hei@bergverket.no</a>
      </div>
      <div class="aside-card aside-card--plain">
        <div class="depth">Tjenester</div>
        <ul>
{aside_links(s["path"])}
        </ul>
      </div>
    </aside>
  </div>
</div>''' if not s.get("hel") else s["body"].strip()
    ctas = "" if s.get("liste") else f'''    <div class="ctas">
      <a class="btn btn--ore" href="/#kontakt">Start et prosjekt <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 10h11M11 5l5 5-5 5"/></svg></a>
      {butikk_lenke(s).strip() or hero_link(s)}
    </div>'''
    return f'''<!doctype html>
<html lang="nb">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{esc(s["title"])}</title>
<meta name="description" content="{esc(s["desc"])}">
<link rel="canonical" href="{url}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<meta name="theme-color" content="#101315">
<meta name="color-scheme" content="light dark">
<meta property="og:type" content="{og_type}">
<meta property="og:locale" content="nb_NO">
<meta property="og:site_name" content="Bergverket">
<meta property="og:title" content="{esc(s["h1"])} · Bergverket">
<meta property="og:description" content="{esc(s["desc"])}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{BASE}{s.get('og', '/assets/og-2.jpg')}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/assets/fonts/big-shoulders.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/plex-sans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css?v={CSS_V}">
<script type="application/ld+json">
{ld}
</script>
</head>
<body>
<a class="skip" href="#innhold">Hopp til innholdet</a>
{header(s["path"])}
<main id="innhold">
<section class="sub-hero dark{hero_class}">
  <div class="wrap">
    <nav class="crumbs" aria-label="Brødsmuler">{crumb_html}</nav>
    <div class="depth">{esc(s["eyebrow"])}</div>
    <h1>{esc(s["h1"])}</h1>
    <p class="lead">{esc(s["lead"])}</p>{(chr(10) + '    <p class="updated">Publisert ' + dato + (", oppdatert " + s["oppdatert"] if s.get("oppdatert") else "") + "</p>") if s.get("article") else ""}
    {ctas}{s.get('hero_media', '')}
  </div>
</section>
{innhold}
{eksempel_stripe(s["path"])}<section class="sub-cta dark">
  <div class="wrap">
    <h2>Har du noe vi skal <em>grave i?</em></h2>
    <p>To folk, én kontakt, og du eier alt når vi er ferdige.</p>
    <div class="ctas">
      <a class="btn btn--ore" href="/#kontakt">Start et prosjekt</a>
      {cta_link(s)}
    </div>
  </div>
</section>
</main>
{related(s["path"])}
{footer()}
<script src="/assets/site.js" defer></script>
<script src="/assets/samtykke.js" defer></script>
</body>
</html>
'''

def vis_dato(iso):
    y, m, d = iso.split("-")
    return f"{int(d)}.{int(m)}.{y}"

def artikler_index():
    lis = "\n".join(
        f'<li><a href="{a["path"]}"><strong>{esc(a["h1"])}</strong>'
        f'<span class="art-index__desc">{esc(a["desc"])}</span>'
        f'<time class="art-index__dato" datetime="{esc(a["dato"])}">{esc(vis_dato(a["dato"]))}</time></a></li>'
        for a in ART_SIDER)
    s = {"path": "/artikler/", "kort": "Artikler", "title": "Artikler om nettbutikk og nettside · Bergverket",
         "desc": "Korte, ærlige artikler om nettbutikk i Shopify, nettsider, Google og automatisering for små bedrifter.",
         "eyebrow": "Artikler", "h1": "Artikler", "lead": "Korte svar på det folk lurer på før de lager nettbutikk eller nettside.",
         "liste": True,
         "body": f'<ul class="art-index">\n{lis}\n</ul>'}
    return page(s)

def eksempel_side():
    n = {"path": "/eksempler/", "kort": "Eksempler", "title": "Eksempler på nettsider og nettbutikk · Bergverket",
         "desc": f"{ANTALL.capitalize()} nettsider du kan prøve: spill, 3D og lyd, og rolige sider for frisør, rørlegger og regnskap. Se hva vi kan lage til bedriften din.",
         "eyebrow": "Eksempler", "h1": f"{ANTALL.capitalize()} sider du kan prøve", "liste": True, "hel": True, "og": "/assets/eksempler/og.jpg", "dato": "2026-12-23",
         "lead": "Noen gir full gass, andre holder seg i ro. Golden Crown er en ekte restaurant som har fått et forslag av oss. Resten av bedriftene er oppdiktede, men sidene virker på ordentlig, og alt du ser er laget i kode. Trykk deg inn og lek litt.",
         "body": f'''<section class="ex-side dark" aria-label="Konsepter">
  <div class="wrap">
{eksempel_knapper()}
{eksempel_liste("h2", klasse=" exs--alle")}
    <p class="ex-note">Vil du se noe vi har laget for en ekte kunde? <a href="/arbeid/on-the-record/">Les om nettbutikken til On the Record</a>.</p>
  </div>
</section>'''}
    return page(n)

for s in SIDER:
    d = os.path.join(ROOT, s["path"].strip("/"))
    os.makedirs(d, exist_ok=True)
    open(os.path.join(d, "index.html"), "w", encoding="utf-8").write(page(s))
os.makedirs(os.path.join(ROOT, "artikler"), exist_ok=True)
open(os.path.join(ROOT, "artikler", "index.html"), "w", encoding="utf-8").write(artikler_index())

os.makedirs(os.path.join(ROOT, "eksempler"), exist_ok=True)
open(os.path.join(ROOT, "eksempler", "index.html"), "w", encoding="utf-8").write(eksempel_side())

# Siste artikler på forsiden (mellom ARTIKLER-START og ARTIKLER-SLUTT i index.html)
def forside_artikler():
    kort = "\n".join(f'          <li><a href="{a["path"]}"><span class="rel__k">Artikkel</span>{esc(a["h1"])}</a></li>' for a in ART_SIDER[:3])
    return f'''      <div class="home-art reveal">
        <div class="home-art__head"><h3>Les mer i artiklene</h3><a href="/artikler/">Alle artikler →</a></div>
        <ul class="rel stagger">
{kort}
        </ul>
      </div>
'''
idx = os.path.join(ROOT, "index.html")
forside = open(idx, encoding="utf-8").read()
a, b = "<!-- ARTIKLER-START (lages av _verktoy/lag_sider.py) -->\n", "      <!-- ARTIKLER-SLUTT -->"
if a in forside and b in forside:
    forside = forside[:forside.index(a) + len(a)] + forside_artikler() + forside[forside.index(b):]
a, b = "<!-- EKSEMPLER-START (lages av _verktoy/lag_sider.py) -->\n", "      <!-- EKSEMPLER-SLUTT -->"
if a in forside and b in forside:
    forside = forside[:forside.index(a) + len(a)] + eksempel_liste("h3", FORSIDE_EKSEMPLER, " exs--hjem") + "\n" + forside[forside.index(b):]
forside = stemple_css(forside)
open(idx, "w", encoding="utf-8").write(forside)
stemple_neste()
for navn in ("404.html", "personvern.html"):
    p = os.path.join(ROOT, navn)
    if os.path.isfile(p):
        gammel = open(p, encoding="utf-8").read()
        ny = stemple_css(gammel)
        if ny != gammel:
            open(p, "w", encoding="utf-8").write(ny)

dato_for_sti = {s["path"]: s.get("dato", DATO) for s in SIDER}
urls = [("/", "2027-01-02"), ("/personvern.html", DATO)] + [(p, dato_for_sti.get(p, DATO)) for p, _ in TJENESTER] + [("/om/", dato_for_sti["/om/"])] + [(c["path"], c.get("dato", DATO)) for c in CASES] + [("/eksempler/", "2026-12-23")] + [("/artikler/", max([DATO] + [a["dato"] for a in ART_SIDER]))] + [(a["path"], a.get("oppdatert", a["dato"])) for a in ART_SIDER]
sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(
    f"  <url><loc>{BASE}{u}</loc><lastmod>{d}</lastmod></url>\n" for u, d in urls) + "</urlset>\n"
open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8").write(sm)
print("ok", len(SIDER) + 1, "sider")
