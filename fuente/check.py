"""Daily site check. Runs on GitHub Actions, needs no secrets. Exit 0 always writes result.json; the workflow decides what to do."""
import datetime as dt, json, re, sys, time, urllib.request, urllib.error
from pathlib import Path
R=Path(__file__).resolve().parent.parent
F=next(p for p in (R/"fuente",R) if (p/"config.json").exists())
C=json.loads((F/"config.json").read_text("utf8")); P=json.loads((F/"pines.json").read_text("utf8"))
U="https://wrenandkeel-dotcom.github.io"; bad=[]; info={}; soft=[]
def get(u,n=3):
    for i in range(n):
        try:
            with urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"site-check"}),timeout=20) as r: return r.status,r.read()
        except urllib.error.HTTPError as e: r=(e.code,b"")
        except Exception as e: r=(0,str(e).encode())
        if i<n-1: time.sleep(4*(i+1))
    return r
s,b=get(U+"/sitemap.xml"); urls=re.findall(r"<loc>(.*?)</loc>",b.decode("utf8","ignore"))
if s!=200 or len(urls)<13: bad.append(f"sitemap: status {s}, {len(urls)} addresses")
links=set()
for u in urls:
    s,b=get(u); t=b.decode("utf8","ignore")
    if s!=200: bad.append(f"{u}: status {s}"); continue
    if "<h1" not in t or "noindex" in t: bad.append(f"{u}: no heading, or hidden from search")
    links|=set(re.findall(r'(?:href|src)="(/[^"#?]*)',t))
for l in sorted(links-{u[len(U):] for u in urls}):
    s,_=get(U+l)
    if s!=200: bad.append(f"link {l}: status {s}")
feed="";ok=True  # one feed per Pinterest board
for f in ("feed","feed-budget","feed-wedding","feed-reselling"):
    s,b=get(f"{U}/{f}.xml"); feed+=b.decode("utf8","ignore")
    if s!=200: ok=False; bad.append(f"{f}: status {s}")
day0=dt.date(2026,12,22); today=dt.datetime.now(dt.timezone.utc).date(); due=[p for p in P if p.get("dia",0)<=(today-day0).days]
missing=[p["img"] for p in due if "/"+p["img"] not in feed]
info["feed"]=f"{len(due)-len(missing)} of {len(due)} pins due"
stale=not ok or bool(missing)
if missing: bad.append("feed: missing "+", ".join(missing[:5]))
info["days_left"]=max(p["dia"] for p in P)-(today-day0).days
if info["days_left"]<14: soft.append(f"only {info['days_left']} days of pins left")
s,b=get("https://www.youtube.com/feeds/videos.xml?channel_id=UCo1Nqt-6jE4BUq4yvkydo7g",2)
info["youtube_public"]=b.count(b"<entry>") if s==200 else f"status {s}"
info["pages"]=len(urls); info["links"]=len(links)
out={"date":str(today),"bad":bad,"soft":soft,"stale":bool(stale),"info":info}
Path("result.json").write_text(json.dumps(out,indent=1,ensure_ascii=False),"utf8")
print(json.dumps(out,indent=1,ensure_ascii=False))
