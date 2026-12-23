from openpyxl import load_workbook
from pathlib import Path
from collections import Counter, defaultdict
import re, csv, json

src = Path(r"C:\Users\Administrator\Desktop\400实测外链-出海SEO独立站-最新.xlsx")
out = Path(r"C:\Users\Administrator\Desktop\SEO&GEO\04_外链")
out.mkdir(parents=True, exist_ok=True)
wb = load_workbook(src, data_only=True, read_only=True)
ws = wb["400 实测成功提交"]
rows = []
for r in ws.iter_rows(min_row=2, values_only=True):
    if not r or not r[0]:
        continue
    domain, status, first, last, ev = [str(x).strip() if x is not None else "" for x in r]
    m = re.search(r"—\s*([^,，]+?),\s*(dofollow|nofollow)", ev, re.I)
    typ = m.group(1).strip() if m else "?"
    dl = "dofollow" in ev.lower()
    nl = "nofollow" in ev.lower()
    follow = "dofollow" if dl and not nl else ("nofollow" if nl and not dl else ("both" if dl and nl else "?"))
    mo = re.search(r"\((\d+)/(\d+)\s*次\)", ev)
    online, tries = (int(mo.group(1)), int(mo.group(2))) if mo else (None, None)
    rate = online / tries if online is not None and tries else None
    rows.append({"domain": domain, "status": status, "first": first, "last": last,
                 "type": typ, "follow": follow, "online": online, "tries": tries, "rate": rate, "evidence": ev})

with (out / "400条外链解析.csv").open("w", encoding="utf-8-sig", newline="") as f:
    w = csv.DictWriter(f, fieldnames=["domain","status","first","last","type","follow","online","tries","rate","evidence"])
    w.writeheader(); w.writerows(rows)

def bucket(r):
    if r["online"] is None: return "unknown"
    if r["tries"] == 0: return "unknown"
    if r["online"] == r["tries"]: return "100%"
    if r["rate"] >= 0.5: return "50-99%"
    return "<50%"

lines = ["# 400 条外链数据结构", "", f"总数：{len(rows)}", ""]
lines += ["## 按类型", "", "| 类型 | 条数 | dofollow | nofollow | 未知 |", "|---|---:|---:|---:|---:|"]
for t, n in Counter(r["type"] for r in rows).most_common():
    sub = [r for r in rows if r["type"] == t]
    lines.append(f"| {t} | {n} | {sum(1 for r in sub if r['follow']=='dofollow')} | {sum(1 for r in sub if r['follow']=='nofollow')} | {sum(1 for r in sub if r['follow']=='?')} |")
lines += ["", "## 按跟进属性", "", "| 属性 | 条数 |", "|---|---:|"]
for k, n in Counter(r["follow"] for r in rows).most_common():
    lines.append(f"| {k} | {n} |")
lines += ["", "## 在线复查比例", "", "| 区间 | 条数 |", "|---|---:|"]
for k in ["100%", "50-99%", "<50%", "unknown"]:
    lines.append(f"| {k} | {sum(1 for r in rows if bucket(r)==k)} |")

# best dofollow: rate high, type not blog comment
best = [r for r in rows if r["follow"] == "dofollow" and r["rate"] is not None and r["rate"] >= 0.5]
best.sort(key=lambda r: (-r["rate"], r["domain"]))
lines += ["", f"## dofollow 且在线率≥50%（{len(best)} 条）", "", "| 域名 | 类型 | 在线率 |", "|---|---|---:|"]
for r in best:
    lines.append(f"| {r['domain']} | {r['type']} | {r['online']}/{r['tries']} |")

# directories high rate
dirs = [r for r in rows if "目录" in r["type"] and r["rate"] is not None and r["rate"] >= 0.5]
dirs.sort(key=lambda r: (-r["rate"], r["domain"]))
lines += ["", f"## 目录/发布站且在线率≥50%（{len(dirs)} 条）", "", "| 域名 | 跟进 | 在线率 |", "|---|---|---:|"]
for r in dirs:
    lines.append(f"| {r['domain']} | {r['follow']} | {r['online']}/{r['tries']} |")

(out / "外链结构分析_20261204.md").write_text("\n".join(lines), encoding="utf-8")
print("ok", len(rows), "best", len(best), "dirs", len(dirs))
