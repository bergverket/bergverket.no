# Verktøy for bergverket.no (publiseres ikke, Jekyll hopper over mapper med _)

## Lage eller endre undersider
- Tjenestesider: rediger `SIDER` i `lag_sider.py`.
- Artikler: én JSON-fil per artikkel i `artikler/` (felt: path, kort, title, desc, h1, lead, body, faq, dato).
- Kjør `python3 _verktoy/lag_sider.py` fra repo-roten. Den lager sidene, `/artikler/`, `sitemap.xml` og lenkene.
- Legg ny artikkel til i `llms.txt` under «## Artikler».
- Før en PR: kjør `python3 _verktoy/sjekk.py` fra repo-roten. GitHub Actions kjører den samme sjekken, og feiler hvis `lag_sider.py` ville endret filer som allerede er committet.

## Regler for artikler
- Norsk, kort og konkret. Svar på noe kundene faktisk søker etter.
- `oppdatert` (valgfri, ÅÅÅÅ-MM-DD): sett den når en artikkel får nytt innhold. `dato` er publiseringsdatoen og endres ikke.
- Priser fra Bergverket: bare de vedtatte «fra»-prisene (nettside 9 900, nettbutikk 19 900 / 34 900, eks. mva). Ingen andre tall. Ikke gjett fakta: skriv bare det som er sikkert, og lenk heller til kilden.
- Ikke «Claude» i tekst om merkevaren. Lenk til minst én tjenesteside og én annen artikkel.
- Ikke slett `googlecc4b3ce880b48861.html` i roten (Google Search Console).

## Eksempler (konseptsider)
- Hver konseptside ligger ferdig i `eksempler/<slug>/` og redigeres der. Listen på `/eksempler/` og forsiden lages fra `EKSEMPLER` i `lag_sider.py`.
- Bedriftene er oppdiktede, bortsett fra Golden Crown, som er et forslag til en ekte restaurant. Baren øverst og feltet nederst som sier det, skal stå. Sidene er `noindex` og skal ikke i sitemap.
- Film og bilder til listen ligger i `assets/eksempler/`. Åpne en konseptside med `?demo` og kall `window.__demo(t)` (t fra 0 til 6) for å filme på nytt.
- Biblioteker ligger i `eksempler/lib/` (GSAP og three.js), ikke fra CDN.
- Ny konseptside: legg mappa i `eksempler/`, legg den til i `EKSEMPLER` med grupper (`gass`, `rolig`, `butikk`, `booking`, `tjeneste`), og kjør `lag_sider.py`. Den oppdaterer `/eksempler/`, forsiden, tjenestesidene og «Neste: …» nederst på hver side. Tallet «13» i menyen og «tretten» i teksten på forsiden og i `llms.txt` endres for hånd.

## AI-søk
- `/om/` er fasitsiden om hvem Bergverket er. Endres tjenester, sted eller folk, oppdater den, `ORG` i `lag_sider.py`, JSON-LD i `index.html` og `llms.txt` samtidig.
- `indexnow.py` melder nye og endrede sider til Bing etter hver merge (etter `lastmod` i sitemap). Ikke slett nøkkelfila `<32 tegn>.txt` i roten.
- Endre `dato` bare når innholdet faktisk er endret.
