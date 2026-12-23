from openpyxl import load_workbook
from pathlib import Path
import json, re, csv

src = Path(r"C:\Users\Administrator\Desktop\400实测外链-出海SEO独立站-最新.xlsx")
out = Path(r"C:\Users\Administrator\Desktop\SEO&GEO\04_外链")
out.mkdir(parents=True, exist_ok=True)

wb = load_workbook(src, data_only=True, read_only=True)
summary = {"sheets": wb.sheetnames, "files": str(src)}
all_rows = {}
for ws in wb.worksheets:
    rows = []
    headers = []
    for i, row in enumerate(ws.iter_rows(values_only=True), 1):
        if i == 1:
            headers = [str(x).strip() if x is not None else "" for x in row]
            continue
        if all(v is None or str(v).strip() == "" for v in row):
            continue
        rows.append(dict(zip(headers, row)))
    all_rows[ws.title] = {"headers": headers, "rows": rows, "count": len(rows)}

(out / "_backlinks_raw.json").write_text(json.dumps(all_rows, ensure_ascii=False, indent=2, default=str), encoding="utf-8")

lines = []
for title, info in all_rows.items():
    lines.append(f"== {title} == headers={info['headers']} count={info['count']}")
    # status counts
    if "状态" in info["headers"]:
        from collections import Counter
        c = Counter(str(r.get("状态", "")) for r in info["rows"])
        lines.append("status: " + json.dumps(c, ensure_ascii=False))
    # evidence type keyword counts
    if "证据凭证" in info["headers"]:
        from collections import Counter
        ev = " ".join(str(r.get("证据凭证", "")) for r in info["rows"])
        lines.append("dofollow count rows: %d" % sum("dofollow" in str(r.get("证据凭证", "")).lower() for r in info["rows"]))
        lines.append("nofollow count rows: %d" % sum("nofollow" in str(r.get("证据凭证", "")).lower() for r in info["rows"]))
        lines.append("需审核 count rows: %d" % sum("审核" in str(r.get("证据凭证", "")) for r in info["rows"]))
        for kw in ["目录", "博客", "论坛", "书签", "社交", "平台", "profile", "web2", "文章", "评论", "新闻", "分类"]:
            lines.append(f"kw {kw}: {ev.count(kw)}")
    lines.append("")
summary["report"] = "\n".join(lines)
(out / "_backlinks_summary.txt").write_text(summary["report"], encoding="utf-8")
print("written", out)
