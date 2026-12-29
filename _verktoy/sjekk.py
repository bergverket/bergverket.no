# Sjekker bergverket.no uten å endre filer.
# Kjør fra hvor som helst: python3 _verktoy/sjekk.py
# Avslutter med 1 hvis noe er galt.
# python3 _verktoy/sjekk.py --selvtest viser at ødelagte kopier blir stoppet.
import datetime, json, os, re, shutil, subprocess, sys, tempfile
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://bergverket.no"
GOOGLE = "googlecc4b3ce880b48861.html"
FELT = ("path", "kort", "title", "desc", "h1", "lead", "body", "faq", "dato")
# 404 er noindex. Bekreftelsesfila til Search Console er ikke en side.
UTENFOR_SITEMAP = {"404.html", GOOGLE}
# Artikler på main som mangler lenke til en annen artikkel (gir advarsel, ikke feil).
# Tom siden 2026-12-18: alle artikler har lenken nå. Nye artikler må ha den.
KJENT_UTEN_ARTIKKELLENKE = set()
TEKST = {".html", ".css", ".js", ".json", ".txt", ".md", ".xml", ".py", ".svg", ".yml", ".yaml", ".webmanifest"}
VALUTA = re.compile(r"\b\d[\d\s.]{0,8}\s*(?:kr|kroner|NOK)\b|\b\d+\s*,-", re.I)
# «Fra»-prisene Fabian sa ja til på nettsiden 2026-12-29. Andre priser fra Bergverket stoppes.
GODKJENTE_PRISER = {"9900", "19900", "34900"}
CLAUDE = re.compile(r"(?i)\bclaude\b")
HEMMELIGHETER = [
    ("privat nøkkel", re.compile(r"-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY-----")),
    ("GitHub-token", re.compile(r"\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}\b")),
    ("GitHub-token", re.compile(r"\bgithub_pat_[A-Za-z0-9_]{20,}\b")),
    ("AWS-nøkkel", re.compile(r"\bAKIA[0-9A-Z]{16}\b")),
    ("Slack-token", re.compile(r"\bxox[baprs]-[A-Za-z0-9-]{10,}\b")),
    ("Shopify-token", re.compile(r"\bshp(?:at|ca|ss)_[a-fA-F0-9]{20,}\b")),
    ("API-nøkkel", re.compile(r"\bsk-(?:live|test|proj|ant|or)-[A-Za-z0-9_-]{10,}\b")),
    ("Google API-nøkkel", re.compile(r"\bAIza[0-9A-Za-z_-]{30,}\b")),
    ("JWT", re.compile(r"\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b")),
    ("hemmelighet i klartekst", re.compile(
        r"(?i)\b(?:api[_-]?key|secret|token|password|passwd|passord)\b\s*[:=]\s*['\"][^'\"]{8,}['\"]")),
]


def rel(root, path):
    try:
        return str(path.resolve().relative_to(root.resolve()))
    except ValueError:
        return str(path)


def les(path):
    return path.read_text(encoding="utf-8")


class Parser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ids = set()
        self.lenker = []

    def handle_starttag(self, tag, attrs):
        d = {k: v for k, v in attrs if k and v is not None}
        if d.get("id"):
            self.ids.add(d["id"])
        for k in ("href", "src"):
            if d.get(k):
                self.lenker.append(d[k])
        if d.get("srcset"):
            for del_ in d["srcset"].split(","):
                bit = del_.strip().split()
                if bit:
                    self.lenker.append(bit[0])


def ekstern(url):
    u = url.strip()
    return u.startswith(("http://", "https://", "//", "mailto:", "tel:", "javascript:", "data:"))


def splitt(url):
    sti, frag = url.strip(), ""
    if "#" in sti:
        sti, frag = sti.split("#", 1)
    if "?" in sti:
        sti = sti.split("?", 1)[0]
    return sti.strip(), frag.strip()


def peker(kilde, url, root):
    sti, frag = splitt(url)
    rot = root.resolve()
    if sti == "":
        maal = kilde.resolve()
    elif sti.startswith("/"):
        rest = sti.lstrip("/")
        if rest == "" or rest.endswith("/"):
            maal = rot / rest / "index.html"
        else:
            maal = rot / rest
            if maal.suffix == "":
                maal = maal / "index.html"
    else:
        maal = (kilde.parent / sti).resolve()
        if sti.endswith("/"):
            maal = maal / "index.html"
        elif maal.suffix == "" and (maal.is_dir() or (maal / "index.html").is_file()):
            maal = maal / "index.html"
    maal = maal.resolve()
    try:
        maal.relative_to(rot)
    except ValueError:
        return None, frag
    return maal, frag


def html_filer(root):
    ut = []
    for p in root.rglob("*.html"):
        if ".git" in p.parts or "_verktoy" in p.parts:
            continue
        ut.append(p)
    return ut


def sider(root):
    """Stier som skal være med i sitemap og llms.txt."""
    stier = []
    for p in html_filer(root):
        if p.name in UTENFOR_SITEMAP and p.parent == root:
            continue
        if p.name == "index.html":
            katalog = p.parent.relative_to(root).as_posix()
            if katalog.startswith("eksempler/"):
                continue  # konseptsider for oppdiktede bedrifter er noindex
            stier.append("/" if katalog == "." else "/" + katalog + "/")
        elif p.parent == root:
            stier.append("/" + p.name)
    return stier


def les_tjenester(root):
    src = root / "_verktoy" / "lag_sider.py"
    if not src.is_file():
        return None
    m = re.search(r"TJENESTER\s*=\s*\[(.*?)\]", les(src), re.S)
    if not m:
        return None
    return re.findall(r'\(\s*"(/[^"]+)"', m.group(1))


def hrefs(tekst):
    return re.findall(r"""href\s*=\s*["']([^"']+)["']""", tekst)


def artikkel_tekst(a):
    deler = [a.get("body") or ""]
    for par in a.get("faq") or []:
        if isinstance(par, (list, tuple)):
            deler.extend(str(x) for x in par)
    return "\n".join(deler)


def sjekk_artikler(root):
    feil, advarsler = [], []
    katalog = root / "_verktoy" / "artikler"
    if not katalog.is_dir():
        return ["mangler _verktoy/artikler"], advarsler
    tjenester = les_tjenester(root)
    if not tjenester:
        feil.append("fant ikke TJENESTER i _verktoy/lag_sider.py")
        tjenester = []
    sett = set()
    for fil in sorted(katalog.glob("*.json")):
        navn = rel(root, fil)
        try:
            data = json.loads(les(fil))
        except json.JSONDecodeError as e:
            feil.append(f"{navn}: ugyldig JSON ({e.msg}, linje {e.lineno})")
            continue
        if not isinstance(data, dict):
            feil.append(f"{navn}: må være et objekt")
            continue
        for felt in FELT:
            if felt not in data:
                feil.append(f"{navn}: mangler feltet {felt}")
        for felt in ("path", "kort", "title", "desc", "h1", "lead", "body", "dato"):
            verdi = data.get(felt)
            if felt in data and (not isinstance(verdi, str) or not verdi.strip()):
                feil.append(f"{navn}: {felt} må være en ikke-tom tekst")
        dato = data.get("dato")
        if isinstance(dato, str):
            try:
                datetime.date.fromisoformat(dato)
            except ValueError:
                feil.append(f"{navn}: dato må være ÅÅÅÅ-MM-DD")
        faq = data.get("faq")
        if "faq" in data:
            if not isinstance(faq, list) or not faq:
                feil.append(f"{navn}: faq må være en liste med minst ett spørsmål")
            else:
                for i, par in enumerate(faq, 1):
                    if (not isinstance(par, (list, tuple)) or len(par) != 2
                            or not all(isinstance(x, str) and x.strip() for x in par)):
                        feil.append(f"{navn}: faq {i} må være [spørsmål, svar]")
        sti = data.get("path")
        ventet = "/artikler/" + fil.stem + "/"
        if isinstance(sti, str):
            if sti != ventet:
                feil.append(f"{navn}: path er {sti}, fila heter {ventet}")
            elif sti in sett:
                feil.append(f"{navn}: path {sti} er brukt i en annen artikkel")
            else:
                sett.add(sti)
                side = root / sti.strip("/") / "index.html"
                if not side.is_file():
                    feil.append(f"{navn}: {sti} har ingen index.html. Kjør lag_sider.py.")
            lenker = hrefs(artikkel_tekst(data))
            if tjenester and not any(h.split("#", 1)[0] in tjenester for h in lenker):
                feil.append(f"{navn}: mangler lenke til en tjenesteside")
            if not any(h.split("#", 1)[0].startswith("/artikler/") and h.split("#", 1)[0] not in {sti, "/artikler/"} for h in lenker):
                if navn in KJENT_UTEN_ARTIKKELLENKE:
                    advarsler.append(navn)
                else:
                    feil.append(f"{navn}: mangler lenke til en annen artikkel")
    return feil, advarsler


def sjekk_lenker(root):
    feil = []
    ider = {}

    def les_ider(path):
        if path not in ider:
            parser = Parser()
            if path.is_file():
                parser.feed(les(path))
            ider[path] = parser.ids
        return ider[path]

    for fil in html_filer(root):
        parser = Parser()
        parser.feed(les(fil))
        ider[fil.resolve()] = parser.ids
        for url in parser.lenker:
            if not url or ekstern(url):
                continue
            maal, frag = peker(fil, url, root)
            if maal is None:
                feil.append(f"{rel(root, fil)}: lenken {url} peker ut av repoet")
                continue
            if not maal.is_file():
                feil.append(f"{rel(root, fil)}: {url} finnes ikke ({rel(root, maal)})")
                continue
            if frag and maal.suffix == ".html" and frag not in les_ider(maal):
                feil.append(f"{rel(root, fil)}: {url} har ingen id «{frag}»")
    for css in root.rglob("*.css"):
        if ".git" in css.parts or "_verktoy" in css.parts:
            continue
        for m in re.finditer(r"""url\(\s*(['"]?)([^'")]+)\1\s*\)""", les(css)):
            url = m.group(2).strip()
            if not url or ekstern(url):
                continue
            maal, _frag = peker(css, url, root)
            if maal is None or not maal.is_file():
                feil.append(f"{rel(root, css)}: {url} finnes ikke")
    return feil


def sitemap_stier(root):
    import xml.etree.ElementTree as ET
    fil = root / "sitemap.xml"
    if not fil.is_file():
        return None, ["mangler sitemap.xml"]
    try:
        tre = ET.parse(fil)
    except ET.ParseError as e:
        return None, [f"sitemap.xml er ugyldig XML: {e}"]
    ns = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
    locs = []
    for el in tre.findall(".//sm:loc", ns):
        if not el.text or not el.text.strip():
            return None, ["sitemap.xml har en tom <loc>"]
        loc = el.text.strip()
        if not loc.startswith(BASE):
            return None, [f"sitemap.xml har en adresse utenfor nettstedet: {loc}"]
        rest = loc[len(BASE):] or "/"
        if not rest.startswith("/"):
            rest = "/" + rest
        locs.append(rest)
    return locs, []


def llms_har(tekst, sti):
    if sti == "/":
        return re.search(r"https://bergverket\.no/?(?=[\s).,;:]|$)", tekst) is not None
    return re.search(re.escape(sti) + r"(?=[\s)#\"',.;:]|$)", tekst) is not None


def sjekk_sitemap(root):
    feil = []
    forventet = set(sider(root))
    locs, parsefeil = sitemap_stier(root)
    feil.extend(parsefeil)
    if locs is None:
        return feil
    faktisk = set(locs)
    for sti in sorted(forventet - faktisk):
        feil.append(f"sitemap.xml mangler {BASE}{sti}")
    for sti in sorted(faktisk - forventet):
        maal, _ = peker(root / "index.html", sti, root)
        if maal is None or not maal.is_file():
            feil.append(f"sitemap.xml peker på {sti}, som ikke finnes")
    llms_fil = root / "llms.txt"
    if not llms_fil.is_file():
        feil.append("mangler llms.txt")
        return feil
    llms = les(llms_fil)
    for sti in sorted(forventet):
        if not llms_har(llms, sti):
            feil.append(f"llms.txt mangler {sti}")
    if "## Artikler" not in llms:
        feil.append("llms.txt mangler overskriften ## Artikler")
        seksjon = ""
    else:
        seksjon = llms.split("## Artikler", 1)[1]
    for fil in sorted((root / "_verktoy" / "artikler").glob("*.json")):
        try:
            sti = json.loads(les(fil)).get("path")
        except json.JSONDecodeError:
            continue
        if isinstance(sti, str) and not llms_har(seksjon, sti):
            feil.append(f"llms.txt mangler {sti} under ## Artikler")
    robot = root / "robots.txt"
    if not robot.is_file() or f"{BASE}/sitemap.xml" not in les(robot):
        feil.append("robots.txt peker ikke på sitemap.xml")
    if not (root / GOOGLE).is_file():
        feil.append(f"mangler {GOOGLE}")
    return feil


def tekstfiler(root):
    ut = []
    for p in root.rglob("*"):
        if not p.is_file() or ".git" in p.parts:
            continue
        if p.suffix.lower() in TEKST or p.name == "CNAME":
            ut.append(p)
    return ut


def kundetekst(root):
    """Tekst besøkende eller søk kan lese, pluss artikkelkildene."""
    ut = []
    for p in root.rglob("*"):
        if not p.is_file() or ".git" in p.parts or "_verktoy" in p.parts:
            continue
        if p.suffix == ".html" or p.name in {"llms.txt", "robots.txt", "site.webmanifest"}:
            ut.append(p)
    katalog = root / "_verktoy" / "artikler"
    if katalog.is_dir():
        ut.extend(sorted(katalog.glob("*.json")))
    return ut


def skjul(treff):
    s = treff.group(0)
    if len(s) <= 8:
        return s[:2] + "…"
    return s[:4] + "…" + s[-2:]


def sjekk_hemmeligheter(root):
    feil = []
    for fil in tekstfiler(root):
        try:
            tekst = les(fil)
        except UnicodeDecodeError:
            continue
        for i, linje in enumerate(tekst.splitlines(), 1):
            for navn, monster in HEMMELIGHETER:
                m = monster.search(linje)
                if m:
                    feil.append(f"{rel(root, fil)}:{i}: mulig {navn} ({skjul(m)})")
                    break
    return feil


def sjekk_forbudt(root):
    feil = []
    for fil in kundetekst(root):
        tekst = les(fil)
        navn = rel(root, fil)
        if CLAUDE.search(tekst):
            feil.append(f"{navn}: inneholder «Claude» i tekst om merkevaren")
        for m in VALUTA.finditer(tekst):
            if re.sub(r"\D", "", m.group(0)) in GODKJENTE_PRISER:
                continue
            start = max(0, m.start() - 80)
            slutt = min(len(tekst), m.end() + 80)
            if "Bergverket" in tekst[start:slutt]:
                feil.append(f"{navn}: pris fra Bergverket ({m.group(0).strip()})")
                break
    return feil


def kjor(root):
    feil = []
    art_feil, advarsler = sjekk_artikler(root)
    feil.extend(art_feil)
    feil.extend(sjekk_lenker(root))
    feil.extend(sjekk_sitemap(root))
    feil.extend(sjekk_hemmeligheter(root))
    feil.extend(sjekk_forbudt(root))
    return feil, advarsler


def skriv_advarsler(advarsler):
    if not advarsler:
        return
    print("advarsel (stopper ikke): disse artiklene lenker ikke til en annen artikkel.")
    print("De er slik på main allerede, så sjekken feiler ikke. Nye artikler må ha lenken:")
    for navn in advarsler:
        print(" -", navn)
        if os.environ.get("GITHUB_ACTIONS"):
            print(f"::warning file={navn}::Artikkelen lenker ikke til en annen artikkel")


def main():
    feil, advarsler = kjor(ROOT)
    skriv_advarsler(advarsler)
    if feil:
        print(f"{len(feil)} feil:")
        for f in feil:
            print(" -", f)
        return 1
    print("ok")
    return 0


def krev(vilkar, melding):
    if not vilkar:
        raise SystemExit("selvtest feilet: " + melding)


def mini():
    d = tempfile.TemporaryDirectory()
    root = Path(d.name)
    (root / "_verktoy" / "artikler").mkdir(parents=True)
    (root / "_verktoy" / "lag_sider.py").write_text(
        'TJENESTER = [\n    ("/nettside/", "Nettside"),\n]\n', encoding="utf-8")
    return d, root


def selvtest():
    feil, advarsler = kjor(ROOT)
    krev(feil == [], "repoet feiler allerede: " + "; ".join(feil))
    krev(set(advarsler) == KJENT_UTEN_ARTIKKELLENKE, "uventede artikkel-advarsler: " + "; ".join(advarsler))
    print("ok: ingen uventede artikkel-advarsler på main")

    d, root = mini()
    (root / "index.html").write_text(
        '<a href="/mangler/">x</a><a href="/#savnet">y</a><h1 id="finnes">z</h1>', encoding="utf-8")
    (root / "nettside").mkdir()
    (root / "nettside" / "index.html").write_text("<h1>Nettside</h1>", encoding="utf-8")
    (root / "assets").mkdir()
    (root / "assets" / "site.css").write_text('p{background:url(mangler.png)}', encoding="utf-8")
    lenkefeil = sjekk_lenker(root)
    krev(any("mangler/" in f for f in lenkefeil), "manglende lenke ble ikke stoppet")
    krev(any("ingen id" in f and "savnet" in f for f in lenkefeil), "manglende anker ble ikke stoppet")
    krev(any("mangler.png" in f for f in lenkefeil), "manglende css-fil ble ikke stoppet")
    (root / "index.html").write_text('<a id="kontakt" href="/nettside/">ok</a><a href="/#kontakt">x</a><link rel="stylesheet" href="/assets/site.css?v=abc">', encoding="utf-8")
    (root / "assets" / "site.css").write_text("p{}", encoding="utf-8")
    krev(sjekk_lenker(root) == [], "gyldige lenker ble stoppet: " + "; ".join(sjekk_lenker(root)))
    (root / "index.html").write_text('<link rel="stylesheet" href="/assets/mangler.css?v=abc">', encoding="utf-8")
    krev(any("mangler.css" in f for f in sjekk_lenker(root)), "versjonert lenke til manglende fil ble ikke stoppet")
    print("negativ test: manglende lenke og anker ble stoppet")

    art = root / "_verktoy" / "artikler" / "en-test.json"
    art.write_text("{", encoding="utf-8")
    krev(any("ugyldig JSON" in f for f in sjekk_artikler(root)[0]), "ugyldig JSON ble ikke stoppet")
    print("negativ test: ugyldig artikkel-JSON ble stoppet")

    god = {
        "path": "/artikler/en-test/",
        "kort": "En test",
        "title": "En test",
        "desc": "En test",
        "h1": "En test",
        "lead": "En test",
        "body": '<p><a href="/nettside/">nettside</a></p>',
        "faq": [["Spørsmål?", "Svar."]],
        "dato": "2026-11-26",
    }
    (root / "artikler" / "en-test").mkdir(parents=True)
    (root / "artikler" / "en-test" / "index.html").write_text("<h1>En test</h1>", encoding="utf-8")
    art.write_text(json.dumps(god), encoding="utf-8")
    afeil, advarsler = sjekk_artikler(root)
    krev(any("annen artikkel" in f for f in afeil), "manglende artikkellenke ble ikke stoppet")
    krev(advarsler == [], "ny artikkel uten lenke ble bare en advarsel")
    god["body"] += '<p><a href="/artikler/annen/">annen</a></p>'
    art.write_text(json.dumps(god), encoding="utf-8")
    afeil, advarsler = sjekk_artikler(root)
    krev(afeil == [] and advarsler == [], "artikkel med begge lenkene ga feil: " + "; ".join(afeil))
    god["title"] = "Claude skrev dette"
    art.write_text(json.dumps(god), encoding="utf-8")
    krev(any("Claude" in f for f in sjekk_forbudt(root)), "Claude i artikkel ble ikke stoppet")
    print("negativ test: Claude i merkevaretekst ble stoppet")
    print("negativ test: ny artikkel uten lenke til en annen artikkel ble stoppet")

    god["title"] = "En test"
    art.write_text(json.dumps(god), encoding="utf-8")
    (root / "index.html").write_text("<p>Bergverket koster 5000 kr.</p>", encoding="utf-8")
    krev(any("pris fra Bergverket" in f for f in sjekk_forbudt(root)), "pris fra Bergverket ble ikke stoppet")
    (root / "index.html").write_text('<img alt="To plater til 120 kroner">', encoding="utf-8")
    krev(sjekk_forbudt(root) == [], "platepris uten Bergverket-pris ble stoppet: " + "; ".join(sjekk_forbudt(root)))
    print("negativ test: pris fra Bergverket ble stoppet, platepris ble ikke")

    token = "ghp_" + ("a" * 36)
    (root / "assets" / "site.js").write_text("var t = '%s';\n" % token, encoding="utf-8")
    hem = sjekk_hemmeligheter(root)
    krev(any("GitHub-token" in f for f in hem), "token ble ikke stoppet")
    krev(token not in " ".join(hem), "feilmeldingen viste hele tokenet")
    (root / "assets" / "site.js").write_text("var META_PIXEL_ID = '1836795680873219';\n", encoding="utf-8")
    krev(sjekk_hemmeligheter(root) == [], "offentlig piksel-ID ble stoppet")
    print("negativ test: token ble stoppet, piksel-ID ble ikke")

    (root / "personvern.html").write_text("<h1>Personvern</h1>", encoding="utf-8")
    (root / "404.html").write_text("<h1>404</h1>", encoding="utf-8")
    (root / GOOGLE).write_text("google-site-verification: x\n", encoding="utf-8")
    (root / "robots.txt").write_text(f"Sitemap: {BASE}/sitemap.xml\n", encoding="utf-8")
    (root / "llms.txt").write_text(
        f"Nettside: {BASE}.\n## Tjenester\n- {BASE}/nettside/\n## Artikler\n- {BASE}/artikler/en-test/\n",
        encoding="utf-8")
    # Forsiden og personvern mangler i sitemap. Artikkelindeksen er ikke en ekte side her.
    (root / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        f"  <url><loc>{BASE}/nettside/</loc></url>\n"
        "</urlset>\n", encoding="utf-8")
    sm = sjekk_sitemap(root)
    krev(any("mangler https://bergverket.no/" in f or "mangler https://bergverket.no/personvern.html" in f for f in sm),
         "sitemap ute av sync ble ikke stoppet: " + "; ".join(sm))
    krev(any("personvern.html" in f for f in sm), "personvern ute av sitemap ble ikke stoppet")
    krev(not any("404" in f for f in sm), "404 ble krevd inn i sitemap")
    print("negativ test: sitemap ute av sync ble stoppet")
    d.cleanup()

    bevis_generator()
    print("negativ test: ok")
    return 0


def git(args, cwd):
    return subprocess.run(["git", *args], cwd=cwd, check=True, capture_output=True, text=True)


def bevis_generator():
    with tempfile.TemporaryDirectory() as tmp:
        kopi = Path(tmp) / "repo"
        shutil.copytree(ROOT, kopi, ignore=lambda _d, names: [n for n in names if n == ".git"])
        git(["init", "-b", "main"], kopi)
        git(["config", "user.email", "ci@example.com"], kopi)
        git(["config", "user.name", "ci"], kopi)
        git(["add", "-A"], kopi)
        git(["commit", "-m", "test"], kopi)
        subprocess.run([sys.executable, str(ROOT / "_verktoy" / "lag_sider.py"), str(kopi)], check=True, capture_output=True, text=True)
        status = subprocess.run(["git", "status", "--porcelain"], cwd=kopi, check=True, capture_output=True, text=True).stdout
        krev(status.strip() == "", "lag_sider.py endret en ren kopi:\n" + status)

        fil = kopi / "artikler" / "hva-koster-en-nettbutikk" / "index.html"
        tekst = les(fil)
        krev("TAMPER-CI" not in tekst, "tamper fantes fra før")
        fil.write_text(tekst.replace("</h1>", "</h1><!-- TAMPER-CI -->", 1), encoding="utf-8")
        git(["add", "-A"], kopi)
        git(["commit", "-m", "tamper"], kopi)
        subprocess.run([sys.executable, str(ROOT / "_verktoy" / "lag_sider.py"), str(kopi)], check=True, capture_output=True, text=True)
        status = subprocess.run(["git", "status", "--porcelain"], cwd=kopi, check=True, capture_output=True, text=True).stdout
        krev("TAMPER-CI" not in les(fil), "generatoren lot den ødelagte sida stå")
        krev("artikler/hva-koster-en-nettbutikk/index.html" in status, "git status så ikke den ødelagte sida:\n" + status)
        print("negativ test: endret generert HTML ble oppdaget")


if __name__ == "__main__":
    if "--selvtest" in sys.argv:
        sys.exit(selvtest())
    sys.exit(main())
