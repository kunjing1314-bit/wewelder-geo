# -*- coding: utf-8 -*-
import os
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.table import Table, TableStyleInfo

OUT = r"C:\Users\Administrator\Desktop\SEO&GEO\09_产品资料\WEWELDER_亚洲目标客户官网清单_20261208.xlsx"

NAVY = "1F3864"
BLUE = "2F5597"
LIGHT_BLUE = "D9E2F3"
LIGHT_GREEN = "E2EFDA"
LIGHT_AMBER = "FFF2CC"
LIGHT_GREY = "F2F2F2"
WHITE = "FFFFFF"

thin = Side(style="thin", color="BFBFBF")
border = Border(left=thin, right=thin, top=thin, bottom=thin)

# priority, region, country, company, website, site_status, customer_type, scale, why_fit, angle, entry, owner, status, next
ROWS = [
    ("Tier 1", "东亚", "日本", "SC Welding Corporation", "http://scwel.co.jp/", "需复核（本地超时）", "焊接设备/耗材综合商社", "80+ 年，9 个网点（大阪/福冈/北九州等）", "日本老牌焊接商社，代理焊接设备与耗材，覆盖汽车/造船/钢结构；需要稳定的 MIG/TIG 枪及易耗件补充。", "先问 MIG/TIG 枪与耗材的进口/自有品牌采购；附 10 个畅销 SKU 与兼容对照表。", "官网 Contact / About", "", "未联系", "首封邮件 + 目录"),
    ("Tier 1", "东亚", "日本", "Shinwa Co., Ltd.", "https://www.shinwa-jpn.co.jp/", "200", "工程型商社（金属接合/焊接）", "东京/大阪等，海外事业部，金属接合与焊接材料", "工程型商社，做金属接合、焊接材料与设备，有海外事业本部；适合做进口分销/互补品类。", "用“金属接合耗材补充”切入，问海外事业部是否采购兼容 MIG/TIG 耗材。", "官网 海外事业本部 / Contact", "", "未联系", "LinkedIn + 官网表单"),
    ("Tier 1", "东亚", "韩国", "Gana Connect (가나커넥)", "http://ganaconnect.com/", "200", "焊接机专业流通商", "首尔九老、大邱；焊接机/自动化", "韩国焊接机专业流通商，面向钢铁/造船/机械客户；适合补充 MIG/TIG 枪与耗材。", "先问焊接机客户的耗材配套；发韩英双语目录与兼容表。", "官网 Contact / 焊接机事业部", "", "未联系", "首封邮件（韩/英）"),
    ("Tier 1", "南亚", "印度", "Adonweld", "https://adonweld.com/", "200", "焊接机/配件分销（孟买）", "孟买，ARC/MIG/TIG 设备与配件库存", "孟买焊接机与配件分销商，明确做兼容备件、快速更换；与 WEWELDER 耗材高度匹配。", "直接问“兼容导电嘴/喷嘴/送丝管”采购，强调现货与兼容对照。", "官网 Contact / Welding Accessories", "", "未联系", "首封邮件 + 兼容表"),
    ("Tier 1", "东南亚", "泰国", "Linkweld (Thailand) Co., Ltd.", "https://linkweldthailand.com/en/", "200", "焊接/激光切割分销", "泰国，AWS 企业会员，代理 15+ 国际品牌", "泰国专业焊接与激光分销商，AWS 会员，做焊接线材/设备/耗材；适合做 MIG/TIG 耗材补充。", "问耗材品类采购；以“AWS 会员渠道 + 兼容耗材”切入。", "官网 Contact / About", "", "未联系", "首封邮件 + 目录"),
    ("Tier 1", "东南亚", "泰国", "Laemthong Welding Equipment", "http://www.laemthong.co.th/", "200", "焊接设备/耗材分销（曼谷）", "曼谷，Harris 代理；焊机/等离子/MIG/TIG 枪及配件", "曼谷焊接设备与耗材分销，代理 Harris，产品含 MIG/TIG 枪及配件；适合枪配件与耗材。", "先问 MIG/TIG 枪配件与耗材补充；附兼容品牌对照。", "官网 Contact / Products", "", "未联系", "首封邮件"),
    ("Tier 1", "东南亚", "越南", "Hoa Thinh Production & Trading JSC", "https://hoathinh.com.vn/en/", "200", "授权分销（Miller/Panasonic 等）", "1995 年起，越南，焊接切割设备/耗材", "越南老牌焊接切割分销，Miller/Panasonic 等授权，覆盖设备+耗材；适合做耗材补充与私标。", "问 MIG/TIG 耗材与枪配件采购；强调稳定交期与兼容性。", "官网 Contact / About", "", "未联系", "首封邮件（英/越）"),
    ("Tier 1", "东南亚", "越南", "TEMCO (T.E.M Trading JSC)", "https://www.temco.vn/", "200", "进口/分销（Binzel/Thermacut）", "2003 年起，越南，焊接切割设备与耗材", "越南进口分销商，代理 Binzel/Thermacut，做焊接切割耗材；与 WEWELDER 枪/耗材直接互补。", "用“Binzel 兼容枪与耗材”切入，问品类采购与私标。", "官网 Contact / About", "", "未联系", "首封邮件 + 兼容表"),
    ("Tier 1", "东南亚", "印度尼西亚", "PT Intan Sukses Globalindo", "https://intansukses.com/en/", "200", "焊接材料/耗材分销", "雅加达总部、坦格朗仓库；实心焊丝/药芯焊丝/NDT", "印尼焊接材料分销，Taseto 合作，覆盖焊丝/耗材；适合补充 MIG/TIG 耗材。", "问 MIG/TIG 耗材配套；先发目录与 MOQ。", "官网 Contact / About", "", "未联系", "首封邮件"),
    ("Tier 1", "东南亚", "印度尼西亚", "PT Duta Graha Miller", "https://www.dutagrahamiller.co.id/", "200", "焊接切割分销（油气/电厂）", "雅加达，油气/电厂/炼油/管道项目", "印尼油气与电力项目焊接分销，设备+耗材+CNC 切割；适合项目备件与 MRO 耗材。", "问项目备件/MRO 耗材采购；强调批次一致与文件。", "官网 Contact / About", "", "未联系", "首封邮件 + 项目案例"),
    ("Tier 1", "东南亚", "马来西亚", "ST Gases Trading Sdn Bhd", "https://www.stgases.com.my/", "200", "焊接/切割设备与耗材分销", "吉隆坡，焊接/切割设备、耗材、配件", "吉隆坡焊接切割分销，明确做焊接耗材与配件；适合 MIG/TIG 耗材补充。", "问耗材与枪配件采购；附兼容品牌表。", "官网 Contact / Products", "", "未联系", "首封邮件"),
    ("Tier 1", "东南亚", "马来西亚", "TSIS Welding Solutions Sdn Bhd", "https://www.tsiswelding.com.my/", "200", "Fronius 马来西亚独家分销", "雪兰莪 Klang，2015 年起；MIG/TIG/机器人/配件", "Fronius 马来西亚独家分销，做 MIG/TIG 设备、自动化与焊接配件；适合配件/耗材补充。", "不碰 Fronius 整机，切“焊接配件与通用耗材补充”。", "官网 Contact / Products", "", "未联系", "首封邮件"),
    ("Tier 1", "东南亚", "菲律宾", "Center Industrial Supply Corporation", "https://centerindustrial.com/", "需复核（反爬）", "焊接/切割分销", "菲律宾，焊接切割设备/耗材/配件", "菲律宾领先焊接切割分销，覆盖设备、耗材、配件与自动化；适合耗材补充。", "问焊接耗材品类采购；先发目录与兼容表。", "官网 Contact / About", "", "未联系", "首封邮件（人工复核官网）"),
    ("Tier 1", "东南亚", "新加坡", "Nippon Sanso Singapore", "https://apac.nipponsanso.com/sg/", "200", "焊接产品分销（东南亚）", "新加坡/东南亚，代理 Miller/Hobart/OTC 等", "东南亚主要焊接产品分销商，代理 Miller/Hobart/OTC，覆盖设备、耗材、配件；适合耗材补充。", "问 MIG/TIG 耗材与配件采购；强调兼容与稳定供应。", "官网 Contact / Welding Solutions", "", "未联系", "首封邮件"),
    ("Tier 1", "东亚", "中国台湾", "生田有限公司 (STN)", "http://www.da-an.com.tw/", "需复核（反爬）", "焊接设备/耗材批发零售", "新北新庄，台湾焊接设备/耗材/零件", "台湾焊接设备与耗材批发零售，做氩焊/半自动/电焊/等离子与耗材；适合兼容耗材。", "问 MIG/TIG 耗材与枪配件采购；附兼容表。", "官网 Contact / About", "", "未联系", "首封邮件（繁体中文）"),
    ("Tier 1", "中东", "阿联酋/卡塔尔/沙特/科威特", "Fabricast", "https://fabricast.net/", "200", "焊接设备/耗材分销（多国）", "迪拜/卡塔尔/沙特/科威特，2005 年起", "中东多国焊接设备与耗材分销，代理 ESAB/Lincoln/Kemppi/Hyundai 等；适合耗材补充与项目备件。", "问耗材品类采购与项目备件；强调文件/批次/交期。", "官网 Request Quote / Our Locations", "", "未联系", "首封邮件 + 目录"),
    ("Tier 1", "中东", "沙特阿拉伯", "Saleh & Abdulaziz Abahsain (Welding Division)", "https://www.abahsainwelding.com/", "200", "焊接切割分销（沙特）", "Al Khobar 总部 + Riyadh/Jeddah/Yanbu/Jubail/Abha", "沙特大型焊接切割分销，代理 Lincoln/Koike/Hyundai/Jasic 等，6 个分支；适合耗材与备件。", "问 MIG/TIG 耗材与枪配件采购；用“多分支供货”切入。", "官网 Contact / Quote", "", "未联系", "首封邮件 + 目录"),
    ("Tier 1", "中东", "卡塔尔", "Buzwair Industrial Gases", "https://buzwairgases.com/", "200", "工业气体/焊接切割分销", "卡塔尔，1954 年起；焊接切割设备/耗材", "卡塔尔工业气体与焊接切割分销，覆盖 TIG/MIG/MAG 耗材；适合耗材补充。", "问焊接耗材品类采购；强调兼容与稳定供应。", "官网 Contact / Showroom", "", "未联系", "首封邮件"),
    ("Tier 2", "东亚", "日本", "MonotaRO Co., Ltd.", "https://www.monotaro.com/", "403（反爬）", "MRO 电商", "日本最大 MRO 电商之一，约 1,800 万 SKU", "日本 MRO 电商，焊接/切割品类在售；适合 marketplace 入驻或供应商合作。", "问 marketplace 供应商入驻与焊接品类采购。", "官网 Supplier / Corporate", "", "未联系", "供应商入驻调研"),
    ("Tier 2", "东亚", "日本", "TRUSCO Nakayama", "https://www.trusco.co.jp/", "200", "MRO 分销/自有品牌", "日本全国 MRO 分销网络，自有品牌", "日本 MRO 分销商，自有品牌与全国网络；适合私标/常备库存。", "问自有品牌焊接耗材/配件的 OEM 采购。", "官网 Contact / 商品部", "", "未联系", "OEM 私标邮件"),
    ("Tier 2", "东亚", "日本", "MISUMI", "https://jp.misumi-ec.com/", "403（反爬）", "FA/模具 MRO 电商", "日本/全球 FA 与模具零部件", "FA/模具客户群，MRO 电商；焊接耗材可交叉销售。", "问焊接品类供应商入驻/交叉销售。", "官网 Supplier / Contact", "", "未联系", "供应商入驻调研"),
    ("Tier 2", "东亚", "日本", "AS ONE", "https://www.as-1.co.jp/", "403（反爬）", "研究/工业 MRO", "日本研究/工业 MRO 目录", "研究/工业 MRO 目录，适合实验室/工厂小额高频；可做焊接耗材补充。", "问焊接/金属加工品类采购与目录入驻。", "官网 Contact / 商品部", "", "未联系", "目录入驻调研"),
    ("Tier 2", "南亚", "印度", "Moglix", "https://www.moglix.com/", "200", "B2B MRO 电商", "印度 B2B MRO 平台", "印度 B2B MRO 电商，焊接耗材可上架；适合品牌曝光与中小客户。", "问 marketplace 供应商入驻与焊接品类。", "官网 Supplier / Contact", "", "未联系", "供应商入驻"),
    ("Tier 2", "南亚", "印度", "Industrybuying", "https://www.industrybuying.com/", "403（反爬）", "B2B 工业品电商", "印度工业品电商", "印度工业品电商，MRO/焊接品类；适合上架与分销。", "问供应商入驻与焊接耗材采购。", "官网 Supplier / Contact", "", "未联系", "供应商入驻"),
    ("Tier 2", "南亚", "印度", "Bombay Tools Center", "https://www.bombaytools.com/", "200", "工业工具/焊接配件分销", "孟买，工业工具与焊接配件", "印度工业工具分销，焊接配件/耗材可补充；适合区域分销。", "问焊接配件与耗材采购；发兼容表。", "官网 Contact / Products", "", "未联系", "首封邮件"),
    ("Tier 3", "东亚", "韩国", "Hyundai Welding", "https://www.hyundaiwelding.com/", "200", "焊接材料/设备制造商", "韩国，1975 年起，80+ 国", "韩国焊接材料/设备大厂，做耗材与设备；可谈 OEM/私标或互补品类，但属强势品牌。", "只谈互补品类/OEM，不碰其核心焊材；先问采购/战略合作。", "官网 Contact / About", "", "未联系", "OEM 合作调研"),
    ("Tier 3", "南亚", "印度", "Ador Welding", "https://adorwelding.com/", "200", "焊接材料/设备制造商", "印度上市焊接公司，焊材/设备/自动化", "印度焊接材料与设备制造商，有渠道与品牌；可谈 OEM/私标或配件互补。", "问配件/耗材 OEM 或私标；避开其核心焊材。", "官网 Contact / Investor", "", "未联系", "OEM 合作调研"),
    ("Tier 3", "南亚", "印度", "ESAB India", "https://www.esabindia.com/", "200", "焊接材料/设备制造商", "印度焊接龙头，设备/耗材/自动化", "印度焊接龙头，渠道强；可谈配件/耗材 OEM 或互补，但竞争强。", "只谈其非核心配件/耗材 OEM；先找采购/品类。", "官网 Contact / About", "", "未联系", "OEM 合作调研"),
]

HEADERS = ["序号", "优先级", "区域", "国家/地区", "公司", "官网", "官网状态", "客户类型", "规模/覆盖", "为什么适合 WEWELDER", "首封切入角度", "建议入口", "负责人", "状态", "下一步"]


def style_header(ws, row, ncols, fill=NAVY):
    for c in range(1, ncols + 1):
        cell = ws.cell(row=row, column=c)
        cell.font = Font(bold=True, color=WHITE, size=10)
        cell.fill = PatternFill("solid", fgColor=fill)
        cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        cell.border = border
    ws.row_dimensions[row].height = 28


def title_row(ws, text, ncols, sub=None):
    ws.merge_cells(start_row=1, start_column=1, end_row=1, end_column=ncols)
    c = ws.cell(row=1, column=1, value=text)
    c.font = Font(bold=True, size=16, color=WHITE)
    c.fill = PatternFill("solid", fgColor=NAVY)
    c.alignment = Alignment(horizontal="left", vertical="center", indent=1)
    ws.row_dimensions[1].height = 40
    if sub:
        ws.merge_cells(start_row=2, start_column=1, end_row=2, end_column=ncols)
        c2 = ws.cell(row=2, column=1, value=sub)
        c2.font = Font(italic=True, size=9, color="595959")
        c2.alignment = Alignment(horizontal="left", vertical="center", indent=1)
        ws.row_dimensions[2].height = 20
        return 3
    return 2


wb = Workbook()

# ---------------- Sheet 1: 使用说明 ----------------
ws = wb.active
ws.title = "使用说明"
ws.sheet_view.showGridLines = False
ws.merge_cells("A1:D1")
c = ws["A1"]
c.value = "WEWELDER® 亚洲目标客户官网清单"
c.font = Font(bold=True, size=20, color=WHITE)
c.fill = PatternFill("solid", fgColor=NAVY)
c.alignment = Alignment(horizontal="left", vertical="center", indent=1)
ws.row_dimensions[1].height = 44

intro = [
    ("用途", "亚洲重点市场焊接分销商、MRO 电商、OEM/私标客户的开发清单；配套首封邮件、目录与兼容表使用。"),
    ("覆盖", "日本、韩国、印度、泰国、越南、印尼、马来西亚、菲律宾、新加坡、中国台湾、阿联酋/卡塔尔/沙特/科威特。"),
    ("优先级", "Tier 1 = 直接卖 MIG/TIG 焊枪与耗材、可做区域分销；Tier 2 = MRO/电商平台，适合入驻/上架；Tier 3 = 制造商/OEM，适合互补品类或私标合作。"),
    ("官网状态", "200=当前可访问；403=反爬（Grainger/MSC 等常见）；需复核=本地网络超时或反爬，需人工再确认。名单来自公开官网与搜索，不构成合作承诺。"),
    ("首封原则", "不群发、不附大文件、不先报价格/交期/认证；先问品类采购与供应商准入，再发 10 个畅销 SKU 目录 + 兼容对照表（PDF ≤5MB）。"),
    ("合规口径", "WEWELDER® 为常州卫承机械有限公司（Changzhou Weicheng Machinery Co., Ltd.）的焊接品牌；配件为兼容替换件，适配 Binzel/Fronius/Kemppi/ESAB/Tweco/Panasonic/OTC 等，不宣称原厂授权。"),
    ("更新", "2026-12-08 初版；每次联系后更新“状态/下一步/负责人”，每月复盘回复率与样品转化。"),
]
row = 3
for k, v in intro:
    ws.cell(row=row, column=1, value=k).font = Font(bold=True, size=10)
    ws.cell(row=row, column=1).fill = PatternFill("solid", fgColor=LIGHT_BLUE)
    ws.cell(row=row, column=1).alignment = Alignment(vertical="top")
    ws.cell(row=row, column=1).border = border
    ws.merge_cells(start_row=row, start_column=2, end_row=row, end_column=4)
    ws.cell(row=row, column=2, value=v).alignment = Alignment(wrap_text=True, vertical="top")
    ws.cell(row=row, column=2).border = border
    ws.row_dimensions[row].height = 52 if k in ("用途", "覆盖", "优先级", "官网状态", "首封原则", "合规口径") else 38
    row += 1

row += 1
ws.cell(row=row, column=1, value="首封邮件结构（建议 120–160 词）").font = Font(bold=True, size=11, color=NAVY)
row += 1
steps = [
    ("1. 一句来意", "We supply MIG/TIG/plasma torches and consumables for distributors and private-label programs."),
    ("2. 一句匹配", "I saw you carry [品牌/品类] — we can support compatible consumables and torch spares with stable supply."),
    ("3. 一句证据", "3,106 SKUs, 58 categories, OEM cross-reference, batch traceability; catalogue attached (5 MB)."),
    ("4. 一个低门槛问题", "Who is the right person for consumables purchasing, and would a 10-SKU trial list be useful?"),
    ("5. 退出语", "If this is not your area, feel free to point me to the right colleague."),
]
for k, v in steps:
    ws.cell(row=row, column=1, value=k).font = Font(bold=True, size=9)
    ws.merge_cells(start_row=row, start_column=2, end_row=row, end_column=4)
    ws.cell(row=row, column=2, value=v).alignment = Alignment(wrap_text=True, vertical="top")
    for cc in range(1, 5):
        ws.cell(row=row, column=cc).border = border
    ws.row_dimensions[row].height = 34
    row += 1

row += 1
ws.cell(row=row, column=1, value="下一步建议").font = Font(bold=True, size=11, color=NAVY)
row += 1
for s in [
    "1) 先做 Tier 1 的 18 家，本周 6 家（日本/韩国/泰国/越南优先）；",
    "2) 每封邮件只发目录 + 兼容表，不先报价；对方回复后再给 MOQ/交期；",
    "3) 用“目标客户官网”表记录状态：未联系 → 已发 → 已回 → 样品 → 报价 → 成交/暂停；",
    "4) 每月底统计回复率、样品数、报价数，淘汰无响应客户，补充新名单。",
]:
    ws.merge_cells(start_row=row, start_column=1, end_row=row, end_column=4)
    ws.cell(row=row, column=1, value=s).alignment = Alignment(wrap_text=True, vertical="center")
    ws.row_dimensions[row].height = 24
    row += 1

for col, w in {"A": 16, "B": 46, "C": 30, "D": 30}.items():
    ws.column_dimensions[col].width = w
ws.freeze_panes = "A3"

# ---------------- Sheet 2: 目标客户 ----------------
ws = wb.create_sheet("亚洲目标客户")
ws.sheet_view.showGridLines = False
start = title_row(ws, "WEWELDER® 亚洲目标客户官网清单（2026-12-08）", 15,
                  "按优先级排序 · 官网状态为 2026-12-08 实测 · 负责人/状态/下一步待填")
header_row = start
for idx, h in enumerate(HEADERS, 1):
    ws.cell(row=header_row, column=idx, value=h)
style_header(ws, header_row, len(HEADERS))
ws.row_dimensions[header_row].height = 32

for i, r in enumerate(ROWS, 1):
    row = header_row + i
    vals = [i] + list(r)
    for j, v in enumerate(vals, 1):
        cell = ws.cell(row=row, column=j, value=v)
        cell.border = border
        cell.alignment = Alignment(vertical="top", wrap_text=True)
        cell.font = Font(size=9)
    # priority fill
    tier = r[0]
    fill = LIGHT_GREEN if tier == "Tier 1" else (LIGHT_AMBER if tier == "Tier 2" else LIGHT_GREY)
    ws.cell(row=row, column=2).fill = PatternFill("solid", fgColor=fill)
    ws.cell(row=row, column=2).font = Font(size=9, bold=True)
    # website hyperlink
    url = r[4]
    wc = ws.cell(row=row, column=6)
    wc.hyperlink = url
    wc.font = Font(size=9, color="0563C1", underline="single")
    # status color
    st = r[5]
    sc = ws.cell(row=row, column=7)
    if st.startswith("200"):
        sc.fill = PatternFill("solid", fgColor=LIGHT_GREEN)
    elif st.startswith("403"):
        sc.fill = PatternFill("solid", fgColor=LIGHT_AMBER)
    else:
        sc.fill = PatternFill("solid", fgColor=LIGHT_GREY)
    ws.row_dimensions[row].height = 72

last_row = header_row + len(ROWS)
ws.auto_filter.ref = f"A{header_row}:O{last_row}"
ws.freeze_panes = f"A{header_row + 1}"

widths = {"A": 6, "B": 8, "C": 10, "D": 14, "E": 30, "F": 34, "G": 15, "H": 24,
          "I": 30, "J": 52, "K": 46, "L": 26, "M": 10, "N": 10, "O": 22}
for col, w in widths.items():
    ws.column_dimensions[col].width = w

# alternate row subtle
for i in range(1, len(ROWS) + 1):
    if i % 2 == 0:
        for j in range(1, 16):
            c = ws.cell(row=header_row + i, column=j)
            if c.fill.fgColor.rgb in ("00000000", None):
                c.fill = PatternFill("solid", fgColor="FBFBFB")

# ---------------- Sheet 3: 首轮开发计划 ----------------
ws = wb.create_sheet("首轮开发计划")
ws.sheet_view.showGridLines = False
start = title_row(ws, "亚洲客户首轮开发计划（4 周）", 6, "每周 6–8 家 · 先 Tier 1 · 首封不报价")
plan_headers = ["周次", "区域", "优先客户", "动作", "产出/目标", "负责人"]
for idx, h in enumerate(plan_headers, 1):
    ws.cell(row=start, column=idx, value=h)
style_header(ws, start, len(plan_headers), fill=BLUE)

plan = [
    ("第 1 周", "日本/韩国", "Shinwa、SC Welding、Gana Connect、MonotaRO、TRUSCO", "核对采购联系人；发首封邮件（目录+兼容表）；LinkedIn 加采购/品类经理", "5 家已发；至少 1 家转采购", ""),
    ("第 2 周", "印度", "Adonweld、Bombay Tools、Moglix、Industrybuying、Ador、ESAB India", "首封 + 供应商入驻；OEM 只问互补品类", "6 家已发；2 家进入供应商注册", ""),
    ("第 3 周", "东南亚", "Linkweld、Laemthong、Hoa Thinh、TEMCO、Intan、Duta、ST Gases、TSIS、Center、Nippon Sanso", "按国家分批发；附当地语言问候；问 MOQ/样品", "10 家已发；3 家要样品", ""),
    ("第 4 周", "中东/台湾", "Fabricast、Abahsain、Buzwair、生田", "首封 + 项目备件角度；台湾用繁体中文", "4 家已发；1 家要报价", ""),
    ("持续", "全部", "已回复客户", "48h 内回复；发 10 SKU 报价/样品；记录状态", "回复率≥15%；样品≥3 家", ""),
]
for i, r in enumerate(plan, 1):
    for j, v in enumerate(r, 1):
        c = ws.cell(row=start + i, column=j, value=v)
        c.border = border
        c.alignment = Alignment(wrap_text=True, vertical="top")
        c.font = Font(size=9)
    ws.row_dimensions[start + i].height = 58

for col, w in {"A": 10, "B": 14, "C": 52, "D": 50, "E": 32, "F": 10}.items():
    ws.column_dimensions[col].width = w
ws.freeze_panes = f"A{start+1}"

# ---------------- Sheet 4: 产品匹配速查 ----------------
ws = wb.create_sheet("产品匹配速查")
ws.sheet_view.showGridLines = False
start = title_row(ws, "WEWELDER® 产品与亚洲客户匹配速查", 4, "按客户类型选切入品类 · 3,106 SKU / 58 类目 / 8 产品族")
ph = ["产品族", "代表品类", "最适合的客户", "切入话术"]
for idx, h in enumerate(ph, 1):
    ws.cell(row=start, column=idx, value=h)
style_header(ws, start, len(ph), fill=BLUE)

match = [
    ("MIG 耗材（90.1%）", "导电嘴、喷嘴、分流器、送丝管、鹅颈、导电嘴座、绝缘套、手柄、接头、电缆", "Tier 1 分销/维修店/电商", "兼容耗材 + 3,106 SKU + 批次追溯；先寄 10 个畅销 SKU。"),
    ("MIG/MAG 焊枪（6.8%）", "风冷/水冷 MIG 枪、鹅颈、枪体、手柄、接头", "Tier 1 分销/OEM/私标", "整枪 OEM/私标；兼容 Binzel/Tweco/Bernard 等接口。"),
    ("TIG 耗材", "钨极夹、陶瓷嘴、气体透镜、夹头体、绝缘套", "TIG 分销/维修店", "TIG 小件配套；按 WP-17/26/18/9 系列做兼容表。"),
    ("TIG 焊枪", "WP-17/18/26/9 系列、堆焊枪", "TIG 分销/OEM", "整枪 + 易耗件；先做 1–2 个型号试单。"),
    ("等离子耗材", "电极、喷嘴、保护帽、涡流环", "等离子切割分销/维修店", "按 P80/PT31/AG60 等型号做兼容替代。"),
    ("等离子焊枪", "P80/PT31/AG60 等", "等离子分销", "整枪 + 耗材组合报价。"),
    ("焊枪线缆/接头", "中央连接器、电源接头、控制线、绝缘套", "MRO/电商/维修", "小件常备库存；适合目录/电商上架。"),
    ("OEM/私标", "按客户品牌/包装/图纸", "Tier 3 制造商/Tier 1 私标", "OEM/ODM：图纸/样品/包装/批次文件；不宣称原厂授权。"),
]
for i, r in enumerate(match, 1):
    for j, v in enumerate(r, 1):
        c = ws.cell(row=start + i, column=j, value=v)
        c.border = border
        c.alignment = Alignment(wrap_text=True, vertical="top")
        c.font = Font(size=9)
    ws.row_dimensions[start + i].height = 44

for col, w in {"A": 24, "B": 62, "C": 30, "D": 62}.items():
    ws.column_dimensions[col].width = w
ws.freeze_panes = f"A{start+1}"

# ---------------- save ----------------
os.makedirs(os.path.dirname(OUT), exist_ok=True)
wb.save(OUT)
print("SAVED", OUT)
print("ROWS", len(ROWS))
