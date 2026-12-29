# Melder nye og endrede sider til IndexNow (Bing, og AI-søk som bruker Bing).
# Kjøres av .github/workflows/indexnow.yml etter push til main. Bruk --alle for å melde hele sitemap.
# Nøkkelen er offentlig og ligger i roten av nettstedet. Ikke slett den fila.
import json, re, subprocess, sys, urllib.request

HOST = "bergverket.no"
NOKKEL = "2bc308992785779513fb889177ac8e3d"

def rader(tekst):
    return dict(re.findall(r"<loc>(.*?)</loc><lastmod>(.*?)</lastmod>", tekst))

naa = rader(open("sitemap.xml", encoding="utf-8").read())
if "--alle" in sys.argv:
    urls = list(naa)
else:
    r = subprocess.run(["git", "show", "HEAD~1:sitemap.xml"], capture_output=True, text=True)
    for_ = rader(r.stdout)
    urls = [u for u, d in naa.items() if for_.get(u) != d]
if not urls:
    print("Ingen nye eller endrede sider.")
    sys.exit(0)
data = json.dumps({"host": HOST, "key": NOKKEL, "keyLocation": f"https://{HOST}/{NOKKEL}.txt", "urlList": urls}).encode()
req = urllib.request.Request("https://api.indexnow.org/indexnow", data=data, headers={"Content-Type": "application/json; charset=utf-8"})
with urllib.request.urlopen(req, timeout=30) as svar:
    print(svar.status, len(urls), "sider meldt")
