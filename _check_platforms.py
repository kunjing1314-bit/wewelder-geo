import urllib.request, ssl, json, re, time
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor, as_completed

domains = [
 "wordpress.com","blogger.com","sites.google.com","substack.com","gitbook.com",
 "home.blog","write.as","mataroa.blog","site123.com","wixsite.com","telegra.ph",
 "graph.org","issuu.com","github.com","gravatar.com","medium.com",
 "linktr.ee","bio.site","lit.link","sites.google.com"
]
domains = list(dict.fromkeys(domains))
ctx = ssl.create_default_context()
ctx.check_hostname=False; ctx.verify_mode=ssl.CERT_NONE
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125 Safari/537.36"

def check(d):
    url = "https://" + d + "/"
    try:
        req = urllib.request.Request(url, headers={"User-Agent": UA})
        with urllib.request.urlopen(req, timeout=20, context=ctx) as r:
            body = r.read(150000).decode("utf-8","ignore")
            title = re.search(r"<title[^>]*>(.*?)</title>", body, re.S|re.I)
            return {"domain":d,"status":r.status,"final":r.geturl(),"x_robots":r.headers.get("x-robots-tag",""),"title":(title.group(1).strip()[:90] if title else "")}
    except Exception as e:
        return {"domain":d,"status":"ERR","error":str(e)[:120]}

res=[]
with ThreadPoolExecutor(max_workers=8) as ex:
    for f in as_completed([ex.submit(check,d) for d in domains]):
        res.append(f.result())
res.sort(key=lambda x: (x["domain"]))
Path(r"C:\Users\Administrator\Desktop\SEO&GEO\04_外链\_platform_live_20261204.json").write_text(json.dumps(res,ensure_ascii=False,indent=2),encoding="utf-8")
for r in res:
    print(r.get("domain"), r.get("status"), r.get("final",""), ("NOINDEX" if "noindex" in str(r.get("x_robots","")).lower() else ""), r.get("title","")[:60])
