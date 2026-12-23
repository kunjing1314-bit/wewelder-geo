from openpyxl import Workbook, load_workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter
from pathlib import Path
import csv

base = Path(r"C:\Users\Administrator\Desktop\SEO&GEO\04_外链")
src = Path(r"C:\Users\Administrator\Desktop\400实测外链-出海SEO独立站-最新.xlsx")
out = base / "WEWELDER_外链诊断与可用清单_20261204.xlsx"

# read shortlist / tracker
def read_csv(p):
    with p.open(encoding="utf-8-sig", newline="") as f:
        return list(csv.reader(f))
short = read_csv(base / "可用外链清单_20261204.csv")
track = read_csv(base / "外链执行记录表_20261204.csv")

# read parsed 400
parsed = read_csv(base / "400条外链解析.csv")

# read paid & blacklist from source
wb0 = load_workbook(src, data_only=True, read_only=True)
paid = [["域名","状态","首次发现","最近提交","信任凭证"]]
for r in wb0["53 付费推荐 (Bonus)"].iter_rows(min_row=2, values_only=True):
    if r and r[0]: paid.append([str(x) if x is not None else "" for x in r])
black = [["域名","状态","首次发现","最近提交","信任凭证"]]
for r in wb0["1551 避坑黑名单 (Bonus)"].iter_rows(min_row=2, values_only=True):
    if r and r[0]: black.append([str(x) if x is not None else "" for x in r])

wb = Workbook()
ws = wb.active; ws.title = "诊断摘要"

summary = [
    ["WEWELDER® 外链诊断与可用清单（2026-12-04）", ""],
    ["数据源", "400实测外链-出海SEO独立站-最新.xlsx（Jim Liu / openaitoolshub.org，2026-10-30）"],
    ["总记录", "400 条（全部标记“已成功提交”），另有 53 条付费推荐、1551 条避坑黑名单"],
    ["链接属性", "dofollow 74 / nofollow 302 / 未知 24"],
    ["类型构成", "博客评论 278（其中 270 nofollow）/ 目录·发布站 84 / 互换徽章 14 / 待审·AI目录 24"],
    ["在线复查", "100% 在线 30 / 50–99% 124 / <50% 222 / 未知 24"],
    ["核心结论", "这不是“400 条高质量外链”，而是免费 web2.0、目录、博客评论的提交日志；多数 nofollow、近半在线率低、0 条焊接/工业 B2B 行业站。"],
    ["建议用法", "只取 18 个平台做品牌实体档案 + 2–3 篇技术文章分发；278 条博客评论、14 条互换徽章、53 条 AI 付费目录、1551 条黑名单不执行。"],
    ["技术前提", "wewelder.com 当前 301→https://www.weiching-tech.com/。外链指向 wewelder.com 会把权重传给主站，不会让 wewelder.com 本身变强。"],
    ["如果目标是加厚 wewelder.com 本身", "需把根域改成 200 品牌页（或品牌 hub），客户 CTA 再链到主站；否则只能把外链指向 geo.wewelder.com / 主站。"],
    ["执行节奏", "4 周内 18 条，每周 4–5 条；1 个平台 1 条；锚文本按模板轮换；不买外链、不刷评论。"],
    ["验收", "页面 200 且可索引、链接可点击、页面有实体句；4 周后复查存活/收录/GSC 引荐域。"],
    ["配套文件", "外链诊断_20261204.md / 可用外链清单_20261204.csv / 外链内容与签名模板_20261204.md / 外链执行记录表_20261204.csv"],
]
for row in summary:
    ws.append(row)
ws["A1"].font = Font(bold=True, size=15, color="1F4E79")
ws.merge_cells("A1:B1")
ws.column_dimensions["A"].width = 28
ws.column_dimensions["B"].width = 110
for cell in ws["A"]:
    cell.alignment = Alignment(vertical="top", wrap_text=True)
for cell in ws["B"]:
    cell.alignment = Alignment(vertical="top", wrap_text=True)

header_fill = PatternFill("solid", fgColor="1F4E79")
header_font = Font(bold=True, color="FFFFFF")
thin = Side(style="thin", color="D9E2F3")
border = Border(left=thin, right=thin, top=thin, bottom=thin)

def add_sheet(title, rows, widths=None, wrap_cols=None):
    ws = wb.create_sheet(title)
    for r in rows:
        ws.append(r)
    for c in ws[1]:
        c.fill = header_fill; c.font = header_font
        c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
    for row in ws.iter_rows(min_row=1, max_row=ws.max_row):
        for c in row:
            c.border = border
            c.alignment = Alignment(vertical="top", wrap_text=(wrap_cols is None or c.column in wrap_cols))
    ws.freeze_panes = "A2"
    ws.auto_filter.ref = f"A1:{get_column_letter(ws.max_column)}{ws.max_row}"
    if widths:
        for i, w in enumerate(widths, 1):
            ws.column_dimensions[get_column_letter(i)].width = w
    return ws

add_sheet("可用外链清单", short, [8,8,22,18,12,10,44,34,38,12,40])
add_sheet("执行记录", track, [6,22,18,44,34,38,12,10,12,12,34,10,10,12,28])
add_sheet("400条解析", parsed, [24,10,12,12,14,10,8,8,8,90])
add_sheet("53付费推荐", paid, [30,12,12,12,70])
add_sheet("1551黑名单", black, [30,12,12,12,70])

wb.save(out)
print("saved", out, out.stat().st_size)
