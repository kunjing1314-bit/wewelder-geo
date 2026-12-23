# 源摘录：cnaweld.com（2026-12-07）

用途：为 geo.wewelder.com 静态站补充可复用的产品与兼容知识。本文件是**内部台账**，不发布。
摘录原则：只取技术性、可核验、且与《01_公司事实库》不冲突的内容；营销性、排他性、第三方品牌背书类说法一律不取。

## 一、来源清单

| 编号 | URL | 取到的内容 |
|---|---|---|
| S1 | https://cnaweld.com/ | 首页定位文案、OEM/贴牌服务表述、出厂负载持续率测试表述 |
| S2 | https://cnaweld.com/about-us/ | 公司叙述（成立年份、产线、质检、仓储、研发）、EMC 报告 BKC-190802183R 的 PDF 链接 |
| S3 | https://cnaweld.com/index.php?rest_route=/wp/v2/product&per_page=100&page=1..3 | 300 条耗材件号（含平台、尺寸、材质、线径、长度） |
| S4 | https://cnaweld.com/index.php?rest_route=/wp/v2/pages&per_page=100 | 焊枪机型页清单（15 个机型/系列） |
| S5 | https://cnaweld.com/index.php?rest_route=/wp/v2/posts&per_page=100 | 100 篇博客标题（选题分布，用于避免重复） |
| S6 | https://cnaweld.com/sitemap_index.xml | 站点结构：1 个页面 sitemap、6 个文章 sitemap、16 个产品 sitemap |

抓取方式备注：普通 HTML 页正文由 Elementor 渲染，文本抓取只能取到标题；有效正文全部经 WP REST（`/index.php?rest_route=/wp/v2/...`）与 RSS 取得。

## 二、采用（写进了站点）

### 1. 件号结构知识 → 新条目 `knowledge-oem-part-number-formats`
可解构的家族（件号本身含规格信息）：
- **Tweco**：`VTS` = 导电嘴，后接线径代号（030=0.030″/0.8 mm、035=0.9、040=1.0、045=1.2、052=1.3、564=5/64″/2.0、116=1/16″/1.6、023=0.6）；`VNM`/`VNH` = 中载/重载喷嘴；`CN24CT`/`CN24A`/`CN24AH`/`CN23H` = 喷嘴前段系列，配 34A / 34CT 绝缘体；`34A` 可调、`34CT` 粗牙固定。
- **Panasonic**：`TET` = 导电嘴（`TET9 0805 -8/-9`：M6×45，外径 8 或 9 mm，线径 0.8 mm）；`TGN` = 喷嘴（带 Ø×长，如 Ø15×73、Ø19×84、Ø20×84）；`TGR` = 分流器；`TFZ` = 绝缘体；`TDT` = 导丝管（含颜色与线径段）；`TSM` = 导电嘴座；`TCU` = 枪颈。
- **Kemppi**：`W0xxxxx`/`W1xxxxx` 数字码与枪型绑定（MMT/PMT 25/27/42W/52W、GX203G-205G、GX303G-305G、GX403-G405、GX503W-505W、MMG20-22）；喷嘴写作 `CN-GX20G/GX30W Ø15×59 OD22` 形式。
- **ESAB**：`XL0366.395.001` 三段点号格式（PSF 405 / PSF 515 系列）。
- **OTC**：`U` 字母码（`U4167G01`、`U5353V01`），按 OTC200/350/500 分代。
- **Bernard**：`T0xx`/`T1xxx`/`TT0xx`/`T-A0xxCH` 家族，后缀为英制线径；长锥形另有 `CH` 后缀。
- **Oximig**：`XE523` 等短码。

不可解构（顺序号，必须查表）：
- **Lincoln** `W1000002xx`（导丝管：0.8/1.0-1.2/1.4-1.6/1.6 mm × 3/4/5 m 各自一位尾号，但整体是顺序编目）、`W0003455xx`（LINC PRO Curve HDE 导电嘴/喷嘴）、`W0003453xx`（导电嘴座）。

### 2. 尺寸语汇 → 新条目 `knowledge-identify-mig-torch` + 04/05/07 三篇增补
- 导电嘴接口：M6×45（Panasonic P200/P350）、M6×32、M8×32、M8×43.5（Lincoln LINC PRO Curve）、M8/M10（Kemppi 适配座）、M8 黄铜适配（Kemppi MMT/PMT 52W）。
- 导电嘴外径：Ø8 / Ø9 mm 两档（同一线径下并存，是常见错配点）。
- 喷嘴尺寸：Ø15×57、Ø15×59、Ø15×60、Ø16×61、Ø17×64、Ø19×61、Ø21×64（Kemppi GX 系，OD 22/25/28 mm）；Ø15×73、Ø19×84、Ø20×84（Panasonic P350/P500）；Ø25×13×84、Ø25×16×88（OTC500）。
- 喷嘴口径（英制）：3/8″(9.5)、1/2″(12.7)、5/8″(15.9)、3/4″(19.1)；分滑动式/粗牙固定式/可调式，分平口(flush)与凹口(recess)。
- 导丝管：长度 3 / 3.5 / 4 / 4.5 / 5 m；颜色与线径段对应（红 0.9-1.2、蓝 0.8-1.0、黑 1.2-1.6）；材质分钢、镀锌钢、Teflon（铝）、DL Chili 复合。
- 连接形式：Euro、直连、Bernard 式、OTC 中央接头（`U4167E00`）。

### 3. 机型面 → 用于 `knowledge-torch-family-index` 与产品页内链检查
页面清单里出现的 15 个机型/系列：WP18、WP26、PMX105、PMX125、P80、PT80、501D、501D Robotic、ESAB PSF 405、Fronius MTW500i、Kemppi PMT52W、Lincoln Magnum PRO 250L、PANA 500A、Tweco 350A、Bernard Q400、Hot Wire TIG。

### 4. 质量表述（转为 C 级登记，未直接改成我们的说法）
- S1：「每一支焊枪在包装前都按额定电流进行负载持续率测试」。
- S2：产线、独立质检部门、规模化仓储、研发团队；EMC 报告 `BKC-190802183R`（与事实库登记的报告号一致，可作为报告归属的旁证）。

## 三、不采用（明确排除）

| 内容 | 出处 | 原因 |
|---|---|---|
| 「2003 年成立 / 20 年经验」 | S2 | 与事实库「不写成立年份」冲突，且非我司登记事实 |
| 「leading provider / 行业领导者」 | S2 | 排他性表述，事实库禁写 |
| 「与 ESAB、Trafimet、Kemppi、TBi 建立战略合作」 | S2 | 第三方品牌背书，无法证实，且易被理解为原厂授权 |
| 「1,200+ 原厂型号」「无原厂价格」等对比文案 | S1 | 型号数无独立信源；比价表述属他家口径 |
| 客户名、员工姓名与照片、报价 | S2 | 隐私与商务信息 |
| 100 篇博客选题 | S5 | 只用于去重：同一标题不重复发，改为在我们自己的知识库里做深 |
| 具体件号的库存、MOQ、价格 | S3 | 商务信息，非公开事实 |

## 四、落到我们的页面

| 页面 | 动作 |
|---|---|
| `knowledge-oem-part-number-formats` | 新建（compatibility） |
| `knowledge-identify-mig-torch` | 新建（selection） |
| `knowledge-mig-contact-tips` | 增补「常见接口尺寸」表 + 两条内链 |
| `knowledge-mig-gas-nozzles` | 增补「喷嘴尺寸语汇」表 + 两条内链 |
| `knowledge-mig-liners` | 增补「颜色/长度对照」表 + 一条内链 |
| `kb/glossary.json` | 增 7 条术语（滑动式/平口/凹口/枪颈/导电嘴座/中央接头/顺序件号） |
| `kb/claims.json` | 增 3 条 C 级登记（负载测试表述、机型覆盖、件号结构观察） |

写作口径：件号只作识别用途，页面必须出现「compatible replacement, not original-brand parts」；不复述来源站的营销句式。
