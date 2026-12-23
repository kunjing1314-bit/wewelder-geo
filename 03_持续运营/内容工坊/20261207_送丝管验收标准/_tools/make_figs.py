# -*- coding: utf-8 -*-
"""生成《送丝管验收》配图（自制示意图，依据客户规程附图重绘，不直接使用原件）。
运行：python make_figs.py  输出到 ../04_配图/
"""
import os
from PIL import Image, ImageDraw, ImageFont

W, H = 1400, 840
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "04_配图")
os.makedirs(OUT, exist_ok=True)

INK = (26, 35, 48)
SUB = (90, 104, 120)
ACC = (31, 95, 139)
LIGHT = (232, 238, 244)
TUBE = (176, 190, 205)
WARN = (180, 83, 9)
WHITE = (255, 255, 255)

F_T = "C:/Windows/Fonts/msyhbd.ttc"
F_R = "C:/Windows/Fonts/msyh.ttc"


def font(path, size):
    return ImageFont.truetype(path, size)


def new(title, sub=""):
    img = Image.new("RGB", (W, H), WHITE)
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, W, 8], fill=ACC)
    d.text((60, 46), title, font=font(F_T, 42), fill=INK)
    if sub:
        d.text((60, 106), sub, font=font(F_R, 22), fill=SUB)
    d.text((60, H - 52), "依据客户验收规程附图重绘 · WEWELDER 内容工坊 · 示意，非实测照片",
           font=font(F_R, 18), fill=SUB)
    return img, d


def rbox(d, x, y, w, h, r=14, fill=LIGHT, outline=ACC, width=3):
    d.rounded_rectangle([x, y, x + w, y + h], radius=r, fill=fill, outline=outline, width=width)


def num(d, cx, cy, s, rad=17, fill=ACC):
    d.ellipse([cx - rad, cy - rad, cx + rad, cy + rad], fill=fill)
    f = font(F_T, 22)
    tw = d.textlength(s, font=f)
    d.text((cx - tw / 2, cy - rad + 2), s, font=f, fill=WHITE)


def arrow(d, x1, y1, x2, y2, color=WARN, w=4, head=14):
    d.line([x1, y1, x2, y2], fill=color, width=w)
    import math
    a = math.atan2(y2 - y1, x2 - x1)
    for s in (0.5, -0.5):
        d.line([x2, y2, x2 - head * math.cos(a - s), y2 - head * math.sin(a - s)], fill=color, width=w)


def dim(d, x1, y1, x2, y2, label, off=0, vertical=False, color=SUB):
    """简化尺寸线：两端小竖线 + 中间文字"""
    if vertical:
        d.line([x1, y1, x1, y2], fill=color, width=2)
        d.line([x1 - 12, y1, x1 + 12, y1], fill=color, width=3)
        d.line([x1 - 12, y2, x1 + 12, y2], fill=color, width=3)
        d.text((x1 + 16 + off, (y1 + y2) / 2 - 12), label, font=font(F_R, 20), fill=color)
    else:
        d.line([x1, y1, x2, y1], fill=color, width=2)
        d.line([x1, y1 - 12, x1, y1 + 12], fill=color, width=3)
        d.line([x2, y1 - 12, x2, y1 + 12], fill=color, width=3)
        d.text(((x1 + x2) / 2 - d.textlength(label, font=font(F_R, 20)) / 2, y1 + 10 + off),
               label, font=font(F_R, 20), fill=color)


def tube(d, x1, x2, y, w=20, spiral=True, step=18):
    d.line([x1, y - w / 2, x2, y - w / 2], fill=TUBE, width=2)
    d.line([x1, y + w / 2, x2, y + w / 2], fill=TUBE, width=2)
    if spiral:
        x = x1 + 6
        while x < x2 - 6:
            d.line([x, y + w / 2, x + 10, y - w / 2], fill=TUBE, width=2)
            x += step


def legend(d, items, x=930, y=190, gap=62, w=420):
    for i, (s, t) in enumerate(items):
        yy = y + i * gap
        num(d, x, yy + 16, s)
        # wrap
        f = font(F_R, 21)
        words = t
        line = ""
        lines = []
        for ch in words:
            if d.textlength(line + ch, font=f) > w - 60:
                lines.append(line)
                line = ch
            else:
                line += ch
        lines.append(line)
        for j, ln in enumerate(lines):
            d.text((x + 30, yy + 2 + j * 28), ln, font=f, fill=INK)


# ---------- 1 总览 ----------
def fig_overview():
    img, d = new("一根送丝管，十道关", "十项并联：任何一项失守，现场都表现为「堵丝」，根因却不同")
    d.text((60, 168), "来料四关 · 收货端就能查（质量部门）", font=font(F_T, 24), fill=ACC)
    labels1 = ["尺寸与丝径", "材料与接头", "外观六项", "接头固定"]
    for i, t in enumerate(labels1):
        x = 60 + i * 310
        rbox(d, x, 212, 280, 96, fill=WHITE)
        num(d, x + 34, 260, f"{i+1}", rad=20)
        d.text((x + 66, 246), t, font=font(F_T, 26), fill=INK)
    d.text((60, 346), "验证六关 · 上装置，结论永远是「比基线好还是差」（研发做设计验证）", font=font(F_T, 24), fill=ACC)
    labels2 = ["拉脱力", "偏摆与刚度", "内摩擦", "耐蚀盐雾", "塑料耐温", "拉伸形变"]
    for i, t in enumerate(labels2):
        x = 60 + (i % 3) * 420
        y = 390 + (i // 3) * 128
        rbox(d, x, y, 390, 100, fill=WHITE)
        num(d, x + 34, y + 50, f"{i+5}", rad=20)
        d.text((x + 66, y + 34), t, font=font(F_T, 26), fill=INK)
        d.text((x + 66, y + 68), "与标准管对比", font=font(F_R, 19), fill=SUB)
    rbox(d, 60, 664, 1280, 96, fill=(255, 246, 235), outline=WARN, width=3)
    d.text((96, 682), "基线", font=font(F_T, 26), fill=WARN)
    d.text((96, 718), "没有双方认可的标准送丝管，十项里至少六项无法判定——先立基线，再谈指标。",
           font=font(F_R, 24), fill=INK)
    return os.path.join(OUT, "00_十道关总览.png"), img


# ---------- 2 外观六项 ----------
def fig_visual():
    img, d = new("外观：六处，收货时就能看", "最像「挑毛病」的一关，拦下的是最早的堵丝隐患")
    y = 330
    tube(d, 90, 800, y, w=26, step=22)
    # 毛刺
    for dx in (150, 158, 166):
        d.line([dx, y - 13, dx + 8, y - 40], fill=WARN, width=3)
    num(d, 150, y - 66, "1")
    # 丝端
    d.line([300, y - 13, 300, y + 13], fill=INK, width=3)
    d.line([300, y - 6, 330, y - 20], fill=INK, width=3)
    num(d, 330, y - 48, "2")
    # 颜色（一段黑）
    d.rectangle([400, y - 13, 470, y + 13], fill=(70, 70, 70))
    num(d, 435, y - 46, "3")
    # 扭距（疏密不均：左侧密右侧疏）
    num(d, 545, y - 46, "4")
    for i, x in enumerate(range(500, 600, 12)):
        d.line([x, y + 13, x + 12, y - 13], fill=(120, 130, 140), width=2)
    for x in range(606, 690, 40):
        d.line([x, y + 13, x + 12, y - 13], fill=(120, 130, 140), width=2)
    # 波浪度
    pts = []
    import math
    for x in range(700, 790, 4):
        pts.append((x, y + 26 * math.sin((x - 700) / 12)))
    d.line(pts, fill=TUBE, width=3)
    num(d, 745, y - 60, "5")
    # 绝缘层
    d.rectangle([800, y - 20, 860, y + 20], fill=(60, 90, 120))
    num(d, 830, y - 56, "6")
    legend(d, [
        ("1", "毛刺：会刮伤焊丝并积粉"),
        ("2", "螺旋端头（丝端）：没处理会顶穿或勾丝"),
        ("3", "颜色：不对多半是材料或批次不对"),
        ("4", "扭距：疏密不匀，局部先磨穿"),
        ("5", "整管波浪度：一路发抖，送丝不稳"),
        ("6", "绝缘层：破损是漏电风险"),
    ], y=250, gap=78)
    return os.path.join(OUT, "01_外观六项.png"), img


# ---------- 3 拉脱力 ----------
def fig_pulloff():
    img, d = new("拉脱力：轴向拉，记录脱出前的力", "绝对值意义有限，与基线的差值才是结果")
    y = 430
    # 台面
    d.rectangle([60, 560, 900, 572], fill=(210, 216, 224))
    # 左固定夹具
    d.rectangle([120, 330, 170, 560], fill=(225, 231, 238), outline=INK, width=3)
    d.rectangle([140, y - 16, 172, y + 16], fill=WHITE, outline=INK, width=3)
    num(d, 120, 300, "1")
    # 管
    tube(d, 170, 520, y, w=26)
    num(d, 330, y - 60, "2")
    # 测力计
    d.ellipse([520, y - 46, 620, y + 46], fill=WHITE, outline=ACC, width=4)
    d.text((545, y - 12), "N", font=font(F_T, 24), fill=ACC)
    d.rectangle([535, y - 74, 605, y - 46], fill=WHITE, outline=ACC, width=3)
    num(d, 570, y - 106, "3")
    # 右台钳主轴
    d.rectangle([620, y - 30, 700, y + 30], fill=(235, 240, 245), outline=INK, width=3)
    d.rectangle([700, 300, 720, 560], fill=(210, 216, 224), outline=INK, width=3)
    arrow(d, 730, y, 860, y, color=WARN)
    num(d, 800, y - 46, "4")
    d.text((736, y + 22), "轴向拉", font=font(F_R, 20), fill=WARN)
    legend(d, [
        ("1", "接头固定端：夹持接头，管身自由"),
        ("2", "送丝管试样：真实管长，不截短"),
        ("3", "测力计：数字读数，记录脱出前的最大力"),
        ("4", "台钳主轴：沿轴向缓慢拉"),
        ("5", "与标准送丝管比差值，不设绝对值"),
    ], y=250, gap=72)
    return os.path.join(OUT, "02_拉脱力.png"), img


# ---------- 4 偏摆 ----------
def fig_stiffness():
    img, d = new("偏摆与刚度：100 mm 垫块，量自由端", "100 mm 是垫块高度，不是偏摆量")
    table_y, edge = 600, 560
    # 台面与台沿
    d.rectangle([60, table_y, edge, table_y + 14], fill=(210, 216, 224))
    d.line([edge, table_y + 14, edge, table_y + 120], fill=(200, 206, 214), width=3)
    d.text((72, table_y + 26), "台面", font=font(F_R, 20), fill=SUB)
    # 垫块（100 mm 高，坐在台面上）
    d.rectangle([210, table_y - 100, 330, table_y], fill=(226, 232, 238), outline=INK, width=3)
    d.text((222, table_y - 74), "100 mm", font=font(F_T, 24), fill=INK)
    d.text((222, table_y - 40), "垫块高度", font=font(F_R, 18), fill=SUB)
    num(d, 210, table_y - 140, "1")
    # 管：一端搭在垫块上，自然下垂，自由端触到台沿
    pts = [(90, table_y - 104), (180, table_y - 106), (210, table_y - 104), (300, table_y - 104),
           (380, table_y - 96), (450, table_y - 70), (510, table_y - 26), (edge, table_y)]
    d.line(pts, fill=INK, width=8, joint="curve")
    num(d, 150, table_y - 144, "2")
    # 接触点（自由端与台沿）
    d.ellipse([edge - 11, table_y - 11, edge + 11, table_y + 11], outline=WARN, width=3)
    d.text((edge + 22, table_y - 8), "自由端触到台沿（接触点）", font=font(F_R, 19), fill=WARN)
    num(d, edge + 6, table_y + 44, "3")
    # 尺寸线：自由端到台沿的长度
    dim(d, 330, table_y - 160, edge, table_y - 160, "支撑点到自由端的长度 L", off=10)
    num(d, 470, table_y - 214, "4")
    d.text((72, 700), "同一管长、同一垫块下与标准管同法测得 L₀：L 越长越硬，L 越短越软；不比绝对值。",
           font=font(F_R, 21), fill=INK)
    legend(d, [
        ("1", "100 mm 垫块：垫起管的一端，只做支撑"),
        ("2", "管身自然下垂：不张紧、不扶、不压"),
        ("3", "记录自由端落点，量支撑点到自由端的长度 L"),
        ("4", "L 与标准送丝管同法所得 L₀ 对比"),
        ("5", "结论是「比基线硬还是软」，不是合格/不合格"),
    ], x=880, y=250, gap=76, w=440)
    return os.path.join(OUT, "03_偏摆刚度.png"), img


# ---------- 5 内摩擦 ----------
def fig_friction():
    img, d = new("内摩擦：真丝、真送丝、真回路", "摩擦不是「手感滑不滑」，是拖拽力和送丝速度波动")
    # 送丝单元
    rbox(d, 90, 470, 210, 150, fill=(235, 240, 246))
    d.text((110, 496), "送丝单元", font=font(F_T, 24), fill=INK)
    d.text((110, 534), "恒定设定", font=font(F_R, 19), fill=SUB)
    d.text((110, 568), "1.2 mm 铝丝", font=font(F_R, 19), fill=SUB)
    num(d, 90, 440, "1")
    # 回路
    d.arc([340, 240, 740, 640], start=0, end=360, fill=ACC, width=14)
    d.text((478, 418), "Φ400 mm", font=font(F_T, 30), fill=ACC)
    d.text((452, 460), "环形回路", font=font(F_R, 22), fill=SUB)
    num(d, 540, 218, "2")
    # 焊丝进丝
    arrow(d, 306, 546, 372, 546)
    # 测力计
    rbox(d, 700, 300, 120, 90, fill=WHITE)
    d.text((716, 322), "拖拽力", font=font(F_R, 19), fill=INK)
    num(d, 700, 270, "3")
    # WFS
    rbox(d, 700, 520, 130, 90, fill=WHITE)
    d.text((712, 542), "WFS", font=font(F_T, 22), fill=INK)
    d.text((712, 574), "速度波动", font=font(F_R, 18), fill=SUB)
    num(d, 700, 490, "4")
    # 记录
    d.rectangle([860, 250, 1320, 460], fill=(250, 251, 252), outline=LIGHT, width=2)
    d.text((876, 264), "同一设定下的记录：力 / 速度", font=font(F_R, 20), fill=SUB)
    import math
    p1, p2 = [], []
    for x in range(880, 1300, 4):
        p1.append((x, 350 + 24 * math.sin(x / 26) + 8 * math.sin(x / 7)))
        p2.append((x, 415 + 13 * math.sin(x / 30 + 1)))
    d.line(p1, fill=ACC, width=3)
    d.line(p2, fill=WARN, width=3)
    num(d, 1290, 285, "5")
    legend(d, [
        ("1", "送丝单元：恒定设定下送真实焊丝"),
        ("2", "Φ400 mm 环形回路：模拟真实走管路径"),
        ("3", "测力计：读拖拽力"),
        ("4", "WFS 传感器：读送丝速度波动"),
        ("5", "两条曲线都只与基线比，不设绝对值"),
    ], x=860, y=500, gap=52, w=440)
    return os.path.join(OUT, "04_内摩擦回路.png"), img


# ---------- 6 拉伸 ----------
def fig_stretch():
    img, d = new("拉伸形变：同一装置，量标记位移", "测的是伸长，不是拉断")
    y = 420
    d.rectangle([60, 500, 760, 512], fill=(210, 216, 224))
    d.rectangle([110, 320, 156, 500], fill=(225, 231, 238), outline=INK, width=3)
    tube(d, 156, 470, y, w=24)
    num(d, 120, 312, "1")
    # 标记
    for mx, lab in ((300, "A"), (400, "B")):
        d.line([mx, y - 26, mx, y + 26], fill=WARN, width=4)
        d.text((mx - 8, y + 30), lab, font=font(F_T, 22), fill=WARN)
    d.text((300, y - 70), "管身两处标记", font=font(F_R, 20), fill=WARN)
    num(d, 430, y - 96, "2")
    dim(d, 300, y + 62, 400, y + 62, "原始间距", off=2)
    # 测力计 + 主轴
    d.ellipse([470, y - 40, 560, y + 40], fill=WHITE, outline=ACC, width=4)
    d.rectangle([480, y - 70, 550, y - 40], fill=WHITE, outline=ACC, width=3)
    num(d, 515, y - 102, "3")
    d.rectangle([560, y - 26, 640, y + 26], fill=(235, 240, 245), outline=INK, width=3)
    arrow(d, 650, y, 780, y, color=WARN)
    d.text((662, y + 22), "施加同一个力", font=font(F_R, 20), fill=WARN)
    num(d, 720, y - 46, "4")
    # 结果示意
    d.rectangle([860, 250, 1320, 560], fill=(248, 250, 252), outline=LIGHT, width=2)
    d.text((884, 268), "同力下量 A→B 的位移 Δ", font=font(F_R, 21), fill=SUB)
    d.line([(884, 360), (1000, 360)], fill=TUBE, width=12)
    d.line([(884, 430), (1060, 430)], fill=TUBE, width=12)
    d.text((884, 330), "基线管", font=font(F_R, 18), fill=SUB)
    d.text((884, 400), "试样", font=font(F_R, 18), fill=SUB)
    d.line([1000, 344, 1000, 376], fill=INK, width=2)
    d.line([1060, 414, 1060, 446], fill=INK, width=2)
    d.text((1010, 452), "Δ 越大，导丝点漂得越多", font=font(F_R, 19), fill=INK)
    legend(d, [
        ("1", "同一台卧式拉力装置，与拉脱力共用"),
        ("2", "管身做标记，量间距变化"),
        ("3", "测力计：控制「同一个力」"),
        ("4", "轴向施力，不拉到断"),
        ("5", "结果与基线比，用于批次一致性"),
    ], y=536, gap=42, x=60, w=760)
    return os.path.join(OUT, "05_拉伸形变.png"), img


if __name__ == "__main__":
    for fn in (fig_overview, fig_visual, fig_pulloff, fig_stiffness, fig_friction, fig_stretch):
        path, img = fn()
        img.save(path, "PNG", optimize=True)
        print("saved", path, os.path.getsize(path))
