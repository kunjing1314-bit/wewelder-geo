from openpyxl import load_workbook
from pathlib import Path
from collections import Counter
import re, json

src=Path(r"C:\Users\Administrator\Desktop\400实测外链-出海SEO独立站-最新.xlsx")
wb=load_workbook(src, data_only=True, read_only=True)
ws=wb["400 实测成功提交"]
rows=[]
for r in ws.iter_rows(min_row=2, values_only=True):
    if not r or not r[0]: continue
    domain,status,first,last,ev = [str(x).strip() if x is not None else "" for x in r]
    rows.append({"domain":domain,"first":first,"last":last,"evidence":ev})
print("total",len(rows))

def typ(ev):
    m=re.search(r"—\s*([^,，]+?),\s*(dofollow|nofollow)", ev, re.I)
    if m: return m.group(1).strip()
    m=re.search(r"—\s*([^,，]+)", ev)
    return m.group(1).strip() if m else "?"

for r in rows:
    r["type"]=typ(r["evidence"])
    dl = "dofollow" in r["evidence"].lower()
    nl = "nofollow" in r["evidence"].lower()
    r["follow"]="dofollow" if dl and not nl else ("nofollow" if nl and not dl else ("both" if dl and nl else "?"))
    m=re.search(r"\((\d+)/(\d+)\s*次\)", r["evidence"])
    r["online"]=int(m.group(1)) if m else None
    r["tries"]=int(m.group(2)) if m else None
    m2=re.search(r"DR\s*(\d+)", r["evidence"], re.I)
    r["dr"]=int(m2.group(1)) if m2 else None

print("types:")
for k,v in Counter(r["type"] for r in rows).most_common(): print(v,k)
print("follow:",Counter(r["follow"] for r in rows))
print("online ratio buckets:",Counter("none" if r["online"] is None else ("100%" if r["online"]==r["tries"] else ("50%+" if r["online"]/r["tries"]>=0.5 else "<50%")) for r in rows))
print("DR present",sum(1 for r in rows if r["dr"]))
print("sample 15:")
for r in rows[:15]: print(r)
Path(r"C:\Users\Administrator\Desktop\SEO&GEO\04_外链\_backlinks_parsed.json").write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding="utf-8")
