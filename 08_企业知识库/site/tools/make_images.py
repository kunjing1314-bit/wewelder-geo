from PIL import Image, ImageDraw, ImageFont
import os

W, H = 1200, 630
img = Image.new("RGB", (W, H), "#03253F")
d = ImageDraw.Draw(img)

# gradient background (vertical)
top = (3, 37, 63)
bot = (10, 60, 92)
for y in range(H):
    t = y / (H - 1)
    c = tuple(int(top[i] + (bot[i] - top[i]) * t) for i in range(3))
    d.line([(0, y), (W, y)], fill=c)

# cyan glow circle
glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
gd = ImageDraw.Draw(glow)
gd.ellipse([820, 300, 1500, 980], fill=(78, 191, 226, 40))
img = Image.alpha_composite(img.convert("RGBA"), glow).convert("RGB")
d = ImageDraw.Draw(img)

fonts = r"C:\Windows\Fonts"
def f(name, size):
    p = os.path.join(fonts, name)
    return ImageFont.truetype(p, size) if os.path.exists(p) else ImageFont.load_default()

f_logo = f("seguisb.ttf", 74)
f_tag = f("segoeui.ttf", 34)
f_small = f("segoeui.ttf", 26)
f_eyebrow = f("seguisb.ttf", 24)

# eyebrow
d.text((80, 92), "CHANGZHOU, CHINA  ·  25 COUNTRIES", font=f_eyebrow, fill="#4EBFE2")

# logo
d.text((76, 150), "WEWELDER", font=f_logo, fill="#FFFFFF")
bb = d.textbbox((76, 150), "WEWELDER", font=f_logo)
d.text((bb[2] + 8, 150), "®", font=f("segoeui.ttf", 30), fill="#4EBFE2")

# tagline
d.text((80, 268), "MIG, TIG and plasma welding", font=f_tag, fill="#CFE3EE")
d.text((80, 318), "torches and consumables", font=f_tag, fill="#CFE3EE")

# divider
d.line([(80, 404), (420, 404)], fill="#0987BE", width=4)

# company line
d.text((80, 436), "Changzhou Weicheng Machinery Co., Ltd.", font=f_small, fill="#8FB6CB")
d.text((80, 476), "weiching-tech.com", font=f_small, fill="#4EBFE2")

# right-side mark: zigzag welding arc
pts = [(900, 250), (960, 380), (1020, 290), (1080, 400), (1140, 250)]
d.line(pts, fill="#4EBFE2", width=10, joint="curve")

img.save("assets/og-image.png", optimize=True)

# apple touch icon
ic = Image.new("RGB", (180, 180), "#03253F")
di = ImageDraw.Draw(ic)
di.line([(38, 62), (58, 122), (78, 82), (98, 122), (118, 62)], fill="#4EBFE2", width=10, joint="curve")
di.ellipse([132, 78, 146, 92], fill="#0987BE")
ic.save("assets/apple-touch-icon.png", optimize=True)
print("images ok")
