# GPT 协作接口 — WEWELDER 知识库共建

> 本文档定义 DeepSeek 与 GPT 双线协作的接口规范。
> 双方各自独立生产内容，通过统一的文件格式和目录结构合并到 build.mjs 构建流程。

---

## 一、架构总览

```
GEO.wewelder.com 构建链路
├── build.mjs (主构建脚本，Node.js ESM)
│   ├── kb/catalog.json            → 产品目录 (CNAWELD 3106 SKU)
│   ├── kb/sources/brand_products.json  → Products 页品牌对照
│   ├── kb/sources/esab_products.json   → ESAB MIG 补充对照
│   ├── kb/sources/brand_documents.json → Catalog 页 (68 份样册)
│   ├── tools/build_wch_map.mjs    → WCH MIG/TIG 对照 JSON + CSV
│   ├── kb/entries/*.md            → Knowledge / FAQ 页 (frontmatter 知识条目)
│   ├── data/content.json          → 表单维护的补充内容
│   └── 内联 pages.push({...})     → About / Brand / Quality / Capabilities / Contact
│
└── tools/check.mjs                → 构建后链接、SEO 与 schema 校验
```

## 二、内容生产接口

### 2.1 知识条目 (kb/entries/*.md)

**格式**：YAML frontmatter + Markdown body

```yaml
---
id: "unique-slug"              # 文件名必须匹配
type: "knowledge"              # knowledge | faq | process | oem | news
title: "Page title for SEO"    # ≤60 chars recommended
description: "Meta description" # ≤155 chars
h1: "Main heading"
lead: "Opening paragraph"
keywords:
  - "keyword1"
  - "keyword2"
related:
  - "other-slug"
updated: "YYYY-MM-DD"
---

Body content in Markdown. Use ## for h2, ### for h3.
Tables, lists, and links are supported.
```

**命名规则**：`knowledge-{topic}.md`, `faq-{topic}.md`, `process-{topic}.md`

**GPT 写入路径**：`kb/entries/` 目录，直接放 `.md` 文件即可被 build.mjs 自动读取。

### 2.2 品牌对照数据 (`brand_products.json` / `esab_products.json`)

**格式**：二维数组，每行一个零件

```json
[
  [
    "030.0145",
    "ABICOR BINZEL",
    "MIG",
    "Standard diffuser",
    "MB 501 D",
    "",
    "B00",
    "4",
    "Catalog",
    "气体分流器"
  ]
]
```

严格保持 10 列字符串，顺序为：原件号、品牌、工艺、英文品名、适用系列、规格、文档 ID、页码、来源类型、中文品名。ESAB 独立文件使用同一格式，不再把新 ESAB 行重复追加进 `brand_products.json`；原有 4 条 W050 仅在 `esab_products.json` 中保留审计副本，由构建器去重。

**GPT 可做的事**：
- 补充新品牌数据（追加到数组）
- 修正中文翻译
- 补充 specification 字段
- 添加新零件编号

### 2.3 样册文档库 (kb/sources/brand_documents.json)

**格式**：对象数组

```json
[
  {
    "id": "tweco-master",           // 唯一标识
    "brand": "Tweco",              // 品牌名
    "title": "Tweco Master Catalog", // 文档标题
    "url": "https://...",          // 原始链接
    "pages": 60,                   // 页数
    "file": "path/to/pdf",         // 本地文件路径
    "status": "PDF",               // PDF|Web|Link|Pending
    "sha256": "hash..."            // 文件哈希
  }
]
```

**GPT 可做的事**：
- 添加新品牌样册记录
- 更新文档状态（Pending → PDF）
- 补充缺失的文档链接

### 2.4 WCH 编号对照 (由脚本生成，不手工改产物)

```powershell
cd site
node tools/build_wch_map.mjs
```

- 规则与字段：见 `kb/WCH_MAPPING.md`。
- 权威产物：`kb/sources/wch_cross_reference.json` 与 `.csv`。
- 网站镜像：`site/data/wch-cross-reference.json` 与 `.csv`。
- 编号（GIN）格式严格为 `WCH {原装编号}`（`WCH` + 一个空格 + 原始件号），例如 `WCH 0366.315.880`、`WCH 10N23`；保留原始编号中的点、连字符和空格，`25I-62` 与 `25I62` 是不同 GIN。
- 同一过程、同一品牌、同一原始编号对应一条记录；不同品牌若原装编号相同，会共享同一 GIN 字符串（63 个跨品牌共享 GIN，因此 2,073 条映射对应 2,001 个不同 GIN 字符串），共享 GIN 本身不代表已验证互换。旧格式 `WCH-MIG-...` 仅保存在 `legacy_wch_reference` 供检索回溯。
- 当前 2,073 条映射（MIG 1,201、TIG 872；ESAB 139 条）；18 条 `part_number_basis=fallback_*` 的 ESAB 目录 SKU 回退记录不分配 GIN，完整保留在 `deferred_fallback_rows`，在六列索引表中 GIN 留空。公开索引 2,352 行，其中 279 行 GIN 留空（261 行 Plasma/PPE + 18 行回退）。
- WCH 编号是稳定的识别键，不证明库存、量产状态或尺寸/适配验证；每条保留原品牌、原编号和来源。
- GPT 可读取 JSON/CSV、报告缺号或修正建议；不要手工给编号或覆盖生成文件。

### 2.5 表单内容 (data/content.json)

**格式**：

```json
{
  "version": 1,
  "guides": [
    {
      "slug": "unique-slug",
      "title": "Guide title",
      "description": "SEO description",
      "body": "HTML content",
      "date": "YYYY-MM-DD"
    }
  ],
  "faqs": [
    {
      "slug": "unique-slug",
      "question": "FAQ question",
      "answer": "FAQ answer (HTML)"
    }
  ]
}
```

### 2.6 产品目录 (kb/catalog.json)

**格式**：CNWELD 产品目录，8 families / 3106 SKU

```json
{
  "version": 1,
  "source": "https://cnaweld.com",
  "products": [
    {
      "sku": "CN-0366.315.880",
      "name": "Swan Neck (0366.315.880) for ESAB PSF250",
      "family": "MIG Consumables",
      "sub": "ESAB Compatible"
    }
  ]
}
```

## 三、8 大板块分工

| 板块 | 数据源 | DeepSeek 负责 | GPT 负责 |
|------|--------|--------------|----------|
| **About / Brand** | build.mjs 内联 | ✅ 已完成 | 审核/补充 |
| **Products / WCH** | brand_products.json + esab_products.json | ✅ 构建与映射脚本 | 补充品牌数据/翻译 |
| **Catalog** | catalog.json + brand_documents.json | ✅ 构建脚本 | 补充样册记录 |
| **Knowledge Base** | kb/entries/*.md | 构建脚本 | ✅ 撰写新条目 |
| **Quality** | build.mjs 内联 | ✅ 构建脚本 | 补充认证信息 |
| **Capabilities** | build.mjs 内联 | ✅ 构建脚本 | 补充行业案例 |
| **FAQ** | kb/entries/faq-*.md | 构建脚本 | ✅ 撰写新 FAQ |
| **Contact** | build.mjs 内联 | ✅ 已完成 | — |

## 四、协作流程

### GPT 新增知识条目的流程：

1. GPT 撰写 `kb/entries/knowledge-new-topic.md`
2. 提交到仓库（PR 或直接 push）
3. DeepSeek 运行 `node tools/build_wch_map.mjs`，再运行 `node tools/build.mjs`
4. 依次运行 `check.mjs`、`clean_urls.mjs`、`publish_dist.mjs`
5. push → GitHub Actions 自动部署

### GPT 补充品牌数据的流程：

1. GPT 修改 `kb/sources/brand_products.json`（追加行）
2. 提交到仓库
3. DeepSeek 先运行 `build_wch_map.mjs`，再运行 `build.mjs`
4. Products 页面自动更新

### 文件冲突避免：

- **DeepSeek 独占**：`tools/build.mjs`, `tools/build_wch_map.mjs`, `tools/check.mjs`, `tools/publish_dist.mjs`
- **GPT 独占**：`kb/entries/` 新增文件
- **共享（追加式）**：`kb/sources/brand_products.json`, `kb/sources/esab_products.json`, `kb/sources/brand_documents.json`, `data/content.json`
- **共享（需协调）**：`build.mjs` 内联页面内容（About, Quality, Capabilities）

## 五、构建命令

```bash
cd site/
node tools/check_kb.mjs
node tools/build_wch_map.mjs
node tools/build.mjs
node tools/check.mjs
node tools/clean_urls.mjs
node tools/publish_dist.mjs
```

## 六、部署链路

```
git push origin main (wewelder-geo repo)
  → GitHub Actions: Build and Check
    → node tools/check_kb.mjs + build_wch_map.mjs + build.mjs + check.mjs
    → node tools/clean_urls.mjs + publish_dist.mjs
    → repository_dispatch → WEWELDER repo
      → Deploy GEO to Cloudflare Pages
        → wrangler-action@v3 → geo.wewelder.com
```

## 七、联系信息

- **公司**：Changzhou Weicheng Machinery Co., Ltd. / 常州卫承机械有限公司
- **品牌**：WEWELDER
- **站点**：https://geo.wewelder.com
- **仓库**：https://github.com/kunjing1314-bit/wewelder-geo (public, 构建)
- **知识库**：https://github.com/kunjing1314-bit/WEWELDER (private, 数据)
