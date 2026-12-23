# 视频学习：Excel 产品表 → ChatGPT → WooCommerce 草稿批量导入

| 项 | 内容 |
|---|---|
| 学习日期 | 2026-12-20 |
| 源视频 | `C:\Users\Administrator\Desktop\eb2d6587f3b87b1f3562cd106579ec11.mp4`（桌面原文件，未复制进工作区） |
| 视频属性 | 279.73 秒（4 分 39 秒）、960×544、H.264、15 fps、4196 帧；**只有 1 条视频轨，没有音轨**，所以没有旁白或字幕可转录 |
| 录制画面日期 | 2026-12-18（macOS 录屏，浏览器 + LibreOffice Calc + WhatsApp + ChatGPT） |
| 学习方式 | ffmpeg 每秒抽 1 帧（共 280 帧）通读全片，对关键画面放大后逐格核对；证据截图整理在本目录 `assets/` |
| 演示站点 | `haixiang-plastic.com`（页头 SHANDONG HAIXIANG PLASTIC），WordPress 7.2 + WooCommerce 11.3.2，带 Polylang 多语言、Yoast SEO、Elementor |
| 配套模板 | [模板_Excel产品表转WooCommerceCSV提示词.md](模板_Excel产品表转WooCommerceCSV提示词.md) |

> 说明：片中填的是测试数据（`Test`、`Testing material`），**不是海翔的真实产品规格**。以下内容来自画面文字；只有画面看不清或视频没展示的部分才标注为“未展示/推断”。

---

## 一、一句话结论

视频完整演示了一条**不写代码的商品批量上架流水线**：

**把产品页文案手工整理进固定列的 Excel 产品表 → 上传给 ChatGPT，用一段固定提示词生成 WooCommerce 可导入的 UTF-8 CSV → 在 WooCommerce 后台 Import 上传并核对字段映射 → 先以草稿导入 1 条 → 在后台把草稿改为已发布 → 到前台核对标题、短描述、长描述、分类、标签和两个属性都已落位。**

方法的核心不是“让 AI 随便写文案”，而是**让 AI 只做格式转换**：产品内容由人从真实产品页摘取，AI 负责把 `Product Name / Short Description / ...` 映射成 WooCommerce 的列名和属性编码，最后用 WooCommerce 自带导入器落地。

---

## 二、全流程一张图

```text
haixiang-plastic.com 产品页（Automotive Light Housing）
        │  人工摘取：标题、短描述、长描述、品类、标签、Material、Application
        ▼
Haixiang-Blank-Product-Sheet.xlsx（LibreOffice Calc，工作表 Products）
        │  保存：Use Excel 2007 Format（保留 .xlsx）
        ▼
ChatGPT 新会话：上传 xlsx + 一段英文提示词（界面模型标签 "6.2 Sol High"）
        │  约 1 分 02 秒
        ▼
下载 Haixiang-WooCommerce-Draft-Products(1).csv（下载记录显示 931 B）
        │
        ▼
WordPress 后台 → WooCommerce → Products → Import
        │  上传 CSV →（自动）列映射 → Run the importer
        ▼
Import complete! 1 product imported
        │  新商品 ID 1715，状态 Draft，标题 "Automotive Light Housing"
        ▼
Products 列表 → Quick Edit → Status: Draft → Published → Update
        │
        ▼
前台 /products/automotive-light-housing-2/ 核对全部字段
```

---

## 三、逐段拆解（带时间戳）

| 时间（约） | 画面在做什么 | 要点 |
|---|---|---|
| 00:00–00:12 | 打开 `Haixiang-Blank-Product-Sheet.xlsx`，LibreOffice Calc，工作表 `Products` | 第 1 行是固定表头：A `Product Name`、B `Short Description`、C `Long Description`、D `Product Category`、E `Tags`、F `Material`、G `Application`，H 列为空 |
| 00:12–00:16 | 在 A2 填 `Automotive Light Housing`，B2 填短描述 | 短描述是一段给采购看的摘要（见第四节原文） |
| 00:16–00:21 | 在 C2 填长描述 | C2 带换行和加粗小标题；开头一段与短描述相同，随后是 `Project specifications`、`Component features` 两个小节 |
| 00:22–00:32 | 切到浏览器看源产品页（已登录后台的 WordPress 前台），再切回表格 | 源页标题 `Automotive Light Housing`，面包屑 `Home / Automotive Parts / Automotive Light Housing`；页面有图、短描述、`Application: Automotive lighting assemblies`、`Made for your project` 说明框 |
| 00:34–00:52 | 依次补 D2 `Automotive Parts`、E2 `Test , Test`、F2 `Testing`、G2 `Automotive lighting assemblies` | D2 是从候选里选出/输入后变成蓝色下划线的分类项 |
| 00:52–01:00 | 把 F2 从 `Testing` 补全为 `Testing material`；保存 | LibreOffice 弹 “Non-standard file format” 警告，选 **Use Excel 2007 Format** 保留 xlsx（不是转成 ODF） |
| 01:04–01:09 | 桌面弹出 WhatsApp 窗口后又切回 | **与教程无关**，属录制时的私人消息打扰，不转录、不纳入方法 |
| 01:11–01:29 | 打开 ChatGPT 新会话；点 `+` → `Add photos & files`，在“下载”目录选 `Haixiang-Blank-Product-Sheet.xlsx`；粘贴并发送提示词 | 模型选择器显示 `6.2 Sol High`；会话标题自动变成 `Convert Excel Sheet to WooCommerce CSV` |
| 01:29–02:41 | ChatGPT 处理 | 期间演示者去看了附件预览（01:37）、前台产品页（01:45）、WordPress 仪表盘和产品列表（01:52–02:00）。产品列表导入前：`All (40) / Published (40) / Trash (2) / English (21) / 简体中文 (21)` |
| 02:32–02:41 | ChatGPT 给出结果与下载卡片 | `Worked for 1m 2s`；列出 1 product、Simple、Draft (Published = -1)、Attributes Material & Application (local, visible)、内容保留、空行排除、可导入 |
| 02:41–02:49 | 下载 CSV；打开 `WooCommerce → Products → Import` | 下载记录：`Haixiang-WooCommerce-Draft-Products(1).csv 931 B Done`；另有一条更早的 `...Draft-Products.csv 622 B`（前一次尝试，没用于本次导入）。`Update existing products` **不勾选** |
| 02:53–03:10 | 上传 CSV → 列映射 | 上传后先转圈分析；进入 `Map CSV fields to products`，所有列已被正确匹配（03:00 顶部标准字段，03:05 属性字段）；03:09 点 `Run the importer` |
| 03:10–03:44 | 导入进度条 | 约半分钟，步骤条：Upload CSV file → Column mapping → Import → Done |
| 03:44–03:52 | 完成页 | `Import complete! 1 product imported. File uploaded: product-Haixiang-WooCommerce-Draft-Products1-emv8gcx1nj.csv`（WooCommerce 给上传文件改的临时名），点 `View products` |
| 03:52–04:02 | 产品列表出现新草稿；用 `Quick Edit` 改成已发布 | 导入后计数：`All (41) / Published (40) / Draft (1) / Trash (2) / English (22) / 简体中文 (21)`。新行显示 `Automotive Light Housing — Draft`，ID 1715。Quick Edit 里 Title 实际是 `Automotive Light Housing`，`— Draft` 只是列表的状态后缀。状态下拉 `Draft → Published`，点 `Update` |
| 04:02–04:21 | 列表中该行变为 Published；打开编辑页检查 | 日期 `2026/12/18 at 6:03 am`；固定链接 `.../products/automotive-light-housing-2/`；长描述 50 words；短描述、分类、标签都在；产品图/图库为空 |
| 04:21–04:40 | 前台核对新商品页，最后停在 Additional information 标签 | 标题、短描述、Material/Application、Description 长描述、Additional information 属性表全部出现；主图是主题占位图，不是源产品照片 |

---

## 四、视频里实际填的产品表

### 4.1 列结构

`Product Name | Short Description | Long Description | Product Category | Tags | Material | Application | (空列 H)`

### 4.2 唯一一行数据（逐字记录）

| 列 | 值 |
|---|---|
| Product Name | `Automotive Light Housing` |
| Short Description | `Custom automotive light housing for automotive lighting assemblies. Review the drawing, material requirements and assembly interfaces for your project.` |
| Product Category | `Automotive Parts` |
| Tags | `Test , Test`（画面显示两个相同的 Test，中间有逗号与空格） |
| Material | `Testing material`（约 00:51 时还是 `Testing`，保存前补成 `Testing material`） |
| Application | `Automotive lighting assemblies` |

### 4.3 Long Description 全文

Excel 里 `Project specifications` 与 `Component features` 两个小标题是加粗的；下面按纯文本列出：

```text
Custom automotive light housing for automotive lighting assemblies. Review the drawing, material requirements and assembly interfaces for your project.
Project specifications
Application: Automotive lighting assemblies
Final dimensions, color, finish and quantity follow the project drawing and agreed sample.
Component features
Lighting surround and shell geometry
Mating edges and installation interfaces
```

> 注意：长描述的第一段与 Short Description **是同一句话**。ChatGPT 生成 CSV 时，`Description` 列保留了这段开头 + 后续小节，导入器映射页的 `Sample` 预览与编辑页正文都证实了这一点。

![产品表完成态](assets/02_产品表_完成态_f061.jpg)

![产品表放大](assets/02b_产品表_放大_f051.png)

---

## 五、核心资产：那段英文提示词（逐字抄录）

画面 01:28 完整可读，原文如下（可直接复制使用，已同时存入[模板文件](模板_Excel产品表转WooCommerceCSV提示词.md)）：

```text
Convert this Excel sheet into a WooCommerce-compatible UTF-8 CSV for importing new products as drafts.
Map Product Name → Name, Short Description → Short description, Long Description → Description, Product Category → Categories, and Tags → Tags.
Map Material and Application as local product attributes using WooCommerce's standard numbered attribute columns. Set attribute visibility to 1 and global to 0. Set Type to simple and Published to -1.
Preserve all content, exclude empty rows, and provide the downloadable CSV file.
```

中文意思：

1. 把这张 Excel 表转成 WooCommerce 兼容的 UTF-8 CSV，用于导入为**草稿**的新商品。
2. 映射：Product Name → Name；Short Description → Short description；Long Description → Description；Product Category → Categories；Tags → Tags。
3. 把 Material 和 Application 映射为**本地商品属性**，使用 WooCommerce 标准的编号属性列（Attribute 1 …、Attribute 2 …）。属性可见性设为 1、全局设为 0。类型设为 simple，Published 设为 -1。
4. 保留全部内容，排除空行，并提供可下载的 CSV 文件。

![ChatGPT 提示词画面](assets/03_ChatGPT提示词_f089.jpg)

### ChatGPT 的回复（02:41 画面）

```text
Successfully converted the Excel sheet into a WooCommerce-compatible UTF-8 CSV.
Download Haixiang-WooCommerce-Draft-Products(1).csv
• Products: 1
• Product type: Simple
• Status: Draft (Published = -1)
• Attributes: Material and Application (local, visible)
• All original product content preserved.
• Empty rows excluded.
The CSV has been validated and is ready to import via WooCommerce → Products → Import.
```

附一个可点击下载的文件卡片：`Haixiang-WooCommerce-Draft-Products(1).csv`。

![ChatGPT 结果画面](assets/04_ChatGPT结果_f161.jpg)

> 以上“已验证”是 ChatGPT 自己的说法；视频中没有打开 CSV 检查字节、表头或转义，也没有展示报错日志。见第七节风险项。

---

## 六、字段映射与导入结果

### 6.1 导入器里看到的映射（CSV 列 → WooCommerce 字段）

WooCommerce 导入器对这段提示词生成的 CSV **自动匹配正确**，演示者没有手动改下拉框。

| CSV 列名（映射页左侧） | 视频中看到的 Sample 值 | 映射到的 WooCommerce 字段 |
|---|---|---|
| `Type` | `simple` | Type |
| `Published` | `-1` | Published |
| `Name` | `Automotive Light Housing` | Name |
| `Short description` | Custom automotive light housing … for your project. | Short description |
| `Description` | 短描述开头 + 两个小节全文 | Description |
| `Categories` | `Automotive Parts` | Categories |
| `Tags` | `Test , Test` | Tags (comma separated) |
| `Attribute 1 name` | `Material` | Attribute name |
| `Attribute 1 value(s)` | `Testing material` | Attribute value(s) |
| `Attribute 1 visible` | `1` | Attribute visibility |
| `Attribute 1 global` | 值在画面中未直接露出（提示词要求 0） | Is a global attribute? |
| `Attribute 2 name` | `Application` | Attribute name |
| `Attribute 2 value(s)` | `Automotive lighting assemblies` | Attribute value(s) |
| `Attribute 2 visible` | `1` | Attribute visibility |
| `Attribute 2 global` | 值在画面中未直接露出（提示词要求 0） | Is a global attribute? |

![导入映射顶部](assets/05_导入映射_顶部_f180.jpg)

![导入映射属性](assets/06_导入映射_属性_f185.jpg)

### 6.2 导入完成页

`Import complete! 1 product imported.`

![导入完成](assets/07_导入完成_f225.jpg)

### 6.3 导入后的后台事实

- 新商品 **ID 1715**，标题 `Automotive Light Housing`。列表中显示成 `Automotive Light Housing — Draft` 是 WooCommerce 给草稿加的状态后缀；Quick Edit 的 Title 字段与发布后的列表都证明真实标题没有 `— Draft`。
- 初始状态 `Draft`；`Published = -1` 的含义被导入结果验证（草稿 0 → 1）。
- 计数变化：`All 40 → 41`，`Draft 0 → 1`，`English 21 → 22`，`简体中文 21` 不变，`Trash 2` 不变。即：**只新增了一条英文商品，没有生成中文翻译**。
- 列表行显示：Stock `In stock`（绿色）、Price 空、Categories `Automotive Parts`、Tags `Test`、最右英语国旗；Brands 为 0。
- Quick Edit 的 Product tags 框里是 `Test`（单个），不是 CSV 里的 `Test , Test` —— **重复标签被去重**。
- `Update existing products` 未勾选，所以是新建而不是更新已有商品。

![产品列表：新草稿](assets/08_产品列表_草稿_f233.jpg)

![Quick Edit：状态改为 Published](assets/09_快速编辑_状态下拉_f237.jpg)

![产品列表：已发布](assets/10_产品列表_已发布_f249.jpg)

### 6.4 编辑页核对

- Title：`Automotive Light Housing`；Permalink：`https://haixiang-plastic.com/products/automotive-light-housing-2/`；页面提供 `Edit with Elementor`。
- **Product description（长描述）**：Visual 编辑器里 7 段全部存在，右下角显示 `Word count: 50`；发布框显示 `Status: Published`、`Published on Dec 18, 2026 at 06:03`。
- **Product short description**：完整一段。
- **Product categories**：`Automotive Parts` 勾选。
- **Product tags**：只有一个 `Test`。
- **Product image / Product gallery**：均为空；所以前台显示的是灰色山形占位图。
- **Product data**：`Simple product`；Regular price / Sale price 为空；库存显示 In stock。
- **Yoast SEO** 面板存在；提示词没有涉及任何 Yoast 字段，导入后也没有看到被填写的 SEO 标题/描述。
- 画面中 Long Description 的加粗小标题在编辑器和前台都只显示为普通行文本（未看到保留 heading 样式）；如果在意排版层级，需要在 WordPress 里重排或额外处理。

![编辑页长描述](assets/11_编辑页_长描述_f254.jpg)

![编辑页短描述与标签](assets/12_编辑页_短描述与标签_f257.jpg)

### 6.5 前台核对（新 URL）

`https://haixiang-plastic.com/products/automotive-light-housing-2/`

- 面包屑 `Home / Automotive Parts / Automotive Light Housing`；蓝色分类徽标 `Automotive Parts`。
- 标题 `Automotive Light Housing`，下方短描述与表格一致。
- 标题区直接列出：`Material  Testing material`、`Application  Automotive lighting assemblies`。
- 主题按钮与说明框正常（`Request a Quote →`、`Upload Drawings ↗`、`Made for your project`）。
- 主图为占位图（因为没传图）。
- `Description` 标签：显示完整长描述。
- `Additional information` 标签：表格两行 —— `Material | Testing material`、`Application | Automotive lighting assemblies`。
- `Reviews (0)`。
- **URL 带 `-2`**：因为站上原有一条已发布的 `Automotive Light Housing` 占用了 slug `automotive-light-housing`，新商品自动得到 `automotive-light-housing-2`。这说明视频实际是在一个已有正式商品之外**新建了一条重复的测试商品并发布到了线上**。

![前台顶部](assets/13_前台_顶部_f274.jpg)

![前台 Description 标签](assets/14_前台_Description_f276.jpg)

![前台 Additional information 标签](assets/15_前台_附加信息_f280.jpg)

---

## 七、关键细节与坑（核对后值得记住的）

1. **AI 只做格式映射，不负责事实**。提示词明确 “Preserve all content / exclude empty rows”，而产品文案在表格里已经写好；喂进去的 Material 还是测试值 `Testing material`，AI 原样带入，并没有编造。这种用法比“让 AI 写产品文案”更可控。
2. **“草稿”链路是安全的，但视频后半段把它发布到了线上**。`Published = -1` 导入后确为 Draft；随后演示者在 Quick Edit 把状态改成 Published，于是这条带 `Test` 标签、`Testing material` 属性、占位图的测试商品对外可见。真实业务应停在草稿，审核/补图/补价格后才发布，并清理测试数据。
3. **重复商品与 slug 冲突**。源站本来就有同名的已发布商品；新建草稿再发布后产生了 `-2` 链接。若目标是“更新旧商品”，CSV 应带 `ID` 或 `SKU` 并勾选 `Update existing products`；若目标是“新建”，应先确认没有重复、标题/slug 规划好。
4. **标签去重**。表格里的 `Test , Test` 导入后只剩一个 `Test`。正式上架前应把 `Test` 换成真实标签（并去重、统一大小写）。
5. **本地属性 vs 全局属性**。提示词要求 `visible=1, global=0`：即属性显示在商品页（前台 Additional information 能看到），但属于该商品自己的本地属性，不是全站可复用的全局属性/筛选项。若要做属性筛选器或统一属性库，需要另行建全局属性并把 `global` 设为 1（视频未演示）。
6. **图片完全没有进 CSV**。表格没有图片列，提示词也没提图；导入后主图/图库为空。电商上架还需 Featured image、Gallery、图片文件名/Alt 文本，否则前台只剩占位图，对 SEO/GEO 也不完整。
7. **价格、SKU、库存、运费、SEO meta 都没填**。CSV 只带了视频列出的字段；WooCommerce 给默认值（In stock、价格空）。提示词说 `Type = simple`，但没提供 Regular price 等；正式商品需要补齐。Yoast SEO 标题/描述、Meta、Schema 也不在这段提示词范围内。
8. **多语言站只进了英文**。站点有 Polylang（English 21 → 22，简体中文 21 不变）。中文标题/描述/属性需要单独翻译导入并建立关联；视频未演示。
9. **LibreOffice 的 xlsx 警告是正常的**。点 `Use Excel 2007 Format` 保留 `.xlsx`，不要点 `Use ODF Format` 以免上传格式不符。
10. **视频没有展示 CSV 的真实内容与导入日志**。我们看不到 931 B 文件的字节、BOM、引号转义、换行处理；只看到 ChatGPT 的自述与导入器映射页的 Sample。对外宣称“已验证”之前，应自己打开 CSV（UTF-8 无 BOM/带 BOM、逗号与引号转义、多行 Description 是否被双引号正确包住）并用小样本试导。
11. **数据外发**。表格被上传到 ChatGPT 云端；若是未公开的 SKU、价格、客户定制信息，需要先确认数据合规，或改用本地脚本做同样的映射。
12. **这是无声录屏**。没有讲解者说明“为什么这样设计提示词”；以上机制是我们从画面和结果反推的。视频中也未见任何 SEO/GEO 专属设置，它首先是“WooCommerce 批量上架/格式转换”的实操，不要把它当成 SEO 教程来引用。

---

## 八、对我们的可迁移价值（WEWELDER / SEO&GEO）

> 下面是我的延伸判断，不是视频里说过的内容。

1. **直接可用性**：我们当前线上 `geo.wewelder.com` 是 Cloudflare Pages 静态站（源在 `08_企业知识库/dist` 等），不是 WooCommerce，所以**不能直接把 CSV 导进我们的 GEO 站**。这套 SOP 适用于 WordPress + WooCommerce 站点（例如视频里的海翔站；工作区记录里 `cnaweld.com` 也是 WordPress + Elementor，需确认是否有 WooCommerce）。
2. **可复用的方法而不是某个提示词**：
   - 固定“产品字段模型”：名称 / 短描述 / 长描述小节 / 品类 / 标签 / 属性；
   - 用映射表把字段对到目标系统的列名与编码（草稿 = -1、simple、Attribute N 等）；
   - 先小样本草稿导入、核对映射页 Sample、检查前台渲染，再批量。
3. **SEO/GEO 角度要补的**：这套流程把内容变成结构化字段（品类、属性、描述、短描述），对页面可读性和 AI 抽取是好事；但视频里用的是测试属性、没有图片、没有价格、没有 Yoast 字段、属性是本地不可筛，且发布了一条重复测试页。真正用在海翔或我们自己的站上时，需要额外补：真实唯一的产品描述、属性真值与单位、图片与 Alt、URL/canonical、Product/Offer 等结构化数据、多语言版本、旧商品去重。此外源表应做成可维护的唯一事实源，不能靠 AI 复制粘贴一次性产出。

### 如果下一步要落地，我可以直接做

- 你把**目标产品表**（或要整理的源页面清单）给我，我可以按这套映射在本机用脚本生成可审阅的 WooCommerce CSV，不依赖上传 ChatGPT，并核对行数、UTF-8、空行、重复标签与属性列。
- 如果目标是把 WEWELDER 的产品资料做成 GEO 站可用的结构化数据（data/products.json 等），也可以照这套“固定字段 → 草稿 → 核对”的思路做成本地流水线。

---

## 九、证据帧索引

所有截图均为原视频 960×544 帧（`assets/`），时间 = 帧号 − 1 秒：

| 画面 | 截图 |
|---|---|
| 源产品页（00:32） | [01_源产品页_f033.jpg](assets/01_源产品页_f033.jpg) |
| 产品表完成态（01:00） | [02_产品表_完成态_f061.jpg](assets/02_产品表_完成态_f061.jpg)、[02b 放大图](assets/02b_产品表_放大_f051.png) |
| ChatGPT 提示词（01:28） | [03_ChatGPT提示词_f089.jpg](assets/03_ChatGPT提示词_f089.jpg) |
| ChatGPT 结果（02:40） | [04_ChatGPT结果_f161.jpg](assets/04_ChatGPT结果_f161.jpg) |
| 列映射·标准字段（03:00） | [05_导入映射_顶部_f180.jpg](assets/05_导入映射_顶部_f180.jpg) |
| 列映射·属性（03:04） | [06_导入映射_属性_f185.jpg](assets/06_导入映射_属性_f185.jpg) |
| 导入完成（03:44） | [07_导入完成_f225.jpg](assets/07_导入完成_f225.jpg) |
| 产品列表·草稿（03:52） | [08_产品列表_草稿_f233.jpg](assets/08_产品列表_草稿_f233.jpg) |
| Quick Edit 状态（03:56） | [09_快速编辑_状态下拉_f237.jpg](assets/09_快速编辑_状态下拉_f237.jpg) |
| 产品列表·已发布（04:08） | [10_产品列表_已发布_f249.jpg](assets/10_产品列表_已发布_f249.jpg) |
| 编辑页长描述（04:13） | [11_编辑页_长描述_f254.jpg](assets/11_编辑页_长描述_f254.jpg) |
| 编辑页短描述/标签（04:16） | [12_编辑页_短描述与标签_f257.jpg](assets/12_编辑页_短描述与标签_f257.jpg) |
| 前台顶部（04:33） | [13_前台_顶部_f274.jpg](assets/13_前台_顶部_f274.jpg) |
| 前台 Description（04:35） | [14_前台_Description_f276.jpg](assets/14_前台_Description_f276.jpg) |
| 前台 Additional information（04:39） | [15_前台_附加信息_f280.jpg](assets/15_前台_附加信息_f280.jpg) |

> 说明：以上为学习留档；原始 mp4 仍在桌面，抽帧临时目录已清理。若需精确到某一帧复核，可按时间用任意播放器/ffmpeg 重新定位。
