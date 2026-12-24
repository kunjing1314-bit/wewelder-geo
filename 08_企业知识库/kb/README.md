# 企业知识库 · 源文件说明

这是 `geo.wewelder.com` 企业知识库的**唯一内容源**。站点上的知识页全部由这里的文件生成，不手改 HTML。

## 目录

```
kb/
├─ entries/            知识条目（每页一个 Markdown，带 frontmatter）
├─ inbox/              采集表导出的 JSON → 转换器的落点与待办（pending/company-update/assets/notes）
├─ sources/            外部来源摘录与品牌件号源数据
│  ├─ brand_products.json    原品牌件号（10 列数组，Products / WCH 映射读取）
│  ├─ esab_products.json     ESAB 157 条来源记录（含 CNAWELD 镜像与 4 条 W050）
│  ├─ esab_audit.md          ESAB 去重、回退编号与证据边界审计
│  ├─ miller_b04_audit.md    Miller / Weldcraft B04 本轮净新增 138 行、修正 5 条旧记录及排除 2 条 N/A 的来源、范围与对账
│  └─ brand_documents.json   品牌文档登记（W001…W073）
├─ faq.json            每个条目的问答（按条目 id 分组）
├─ glossary.json       术语表（生成 /glossary）
├─ claims.json         事实登记表（白名单 / 禁写 / 证据等级）
├─ company.json        公司档案（生成 /company 与 data/company.json，也是表单默认值来源）
├─ catalog.json        产品目录（8 个家族 / 3,106 个件号，生成 /catalog、data/catalog.json、表单分类默认值）
├─ _catalog_cache/     harvest_catalog.mjs 的断点缓存（删掉即重新抓取）
└─ README.md           本文件
```

## 品牌件号与 WCH 对照

- `brand_products.json` 与 `esab_products.json` 使用相同的 10 列二维数组：件号、品牌、工艺、英文品名、适用系列、规格、文档 ID、页码、来源类型、中文品名。
- `site/data/wch-cross-reference.json` 和 `.csv` 是由 `site/tools/build_wch_map.mjs` 确定性生成的派生数据，不手工编号。当前共 2,073 条：MIG 1,201、TIG 872；ESAB 为 139 条（另有 18 条 catalog SKU 回退记录不分配 GIN）。公开六列索引共 2,352 行，其中 2,073 行有 GIN，279 行留空（261 行 Plasma/PPE + 18 行回退记录）。
- 编号（GIN）格式严格为 `WCH {原装编号}`（前缀 `WCH` + 一个空格 + 原始件号），保留原始编号中的空格、点和连字符，例如 `WCH 10N23`、`WCH 030.0145`、`WCH 0366.315.880`。同一过程、同一品牌、同一原始编号为一条记录；`25I-62` 与 `25I62` 是不同 GIN。不同品牌若原装编号完全相同，会按规则共享同一个 GIN 字符串（共 63 个跨品牌共享 GIN，因此不同 GIN 字符串共 2,001 个）；共享 GIN 本身不代表已验证互换或适配。源文件位置和原始行保存在 `source_records` 供审计，旧格式 `legacy_wch_reference` 仅供检索回溯。
- WCH 是公开识别索引，不是内部 ERP 料号，也不表示已验证适配、现货或量产 SKU。CNAWELD 镜像不是 ESAB 官方适配清单；没有核实 ESAB 原厂件号的 18 条目录记录标为 `fallback_*` 并暂不分配 GIN（`deferred_fallback_rows`），在六列索引表中 GIN 留空。
- 修改源数据后，在 `site/` 依次运行 `node tools/build_wch_map.mjs`、`node tools/build.mjs`、`node tools/check.mjs`。完整规则见 `WCH_MAPPING.md`。

## 条目 frontmatter

```yaml
---
id: mig-contact-tips            # 必填，小写连字符，决定 URL /knowledge-mig-contact-tips
type: product                   # entity | product | compatibility | selection | troubleshooting | buying | process
title: ...                      # 必填，<= 60 字符（含空格）
description: ...                # 必填，140–155 字符
h1: ...                         # 必填，页面唯一 H1
lead: ...                       # 一句话导语
keywords: a, b, c               # 逗号分隔，用于 library.json
related: mig-consumables.html, knowledge-mig-gas-nozzles.html
updated: 2026-12-07
---
```

正文用受限 Markdown：`##` / `###` 标题、段落、`-` 列表、`1.` 列表、表格、`**粗体**`、`[文字](相对链接.html 或 https://…)`。不支持 HTML 与图片。

## 写作硬约束（来自公司事实库，违反即不能上页）

- 认证只写 **RoHS / REACH / EMC 报告可提供**；不得写 ISO 9001 / CE / TÜV / certified。
- 兼容只说 compatible with / replacement for / fits；不得写成我方品牌或授权产品。
- 不写客户名、具体价格、未确认的成立年份 / 员工数 / 厂房面积。
- 不写年销售额、内部料号、账期、供应商、质量事故。
- 第三方商标首次出现需带归属声明（页脚已有全局声明，正文仍避免暗示关联）。

## 新增一条知识

1. 在 `entries/` 新建 `NN-<id>.md`，填 frontmatter 与正文；
2. 在 `faq.json` 加同名 key（可选）；
3. 在 `site/` 运行 `npm run build`（或 `node tools/build.mjs && node tools/check.mjs`）；
4. 构建会把条目自动加入导航、知识库首页、sitemap、llms.txt 与 `data/knowledge.json`。

## 用采集表填（推荐，不用手写 frontmatter）

`form/intake.html` 是给业务同事用的离线表单。填完导出 JSON 放到 `inbox/`，再跑转换器：

```powershell
cd 08_企业知识库\site
node tools/intake.mjs ../kb/inbox/intake-20261207.json          # 预览，不写盘
node tools/intake.mjs ../kb/inbox/intake-20261207.json --apply  # 落盘
```

转换器会做这些事：

- 文章通过校验（英文 title ≤60、description 140–155、有英文正文）→ 写 `entries/NN-<id>.md`，frontmatter 自动补齐 `lead`/`updated`/`related`；
- 不够格的 → 汇总进 `inbox/pending-<日期>.md`，补完英文再手动放回 `entries/`；
- FAQ 按问题去重并入 `faq.json`；术语按 term 去重并入 `glossary.json` 并重新排序；
- 事实并入 `claims.json`（`allowed` 只有「可公开 + 有依据」才为 true）；
- 公司字段、社媒、B2B 平台、案例、动态合并进 `company.json`：
  - 标量字段只覆盖值，来源记为 `content intake form`，非 A 级一律 `allowed: false` 并标注待确认；
  - 社媒 / B2B 提供了 `http(s)://` 地址才从 `to_confirm` 变 `confirmed`（只有名称的仍留待确认）；
  - 案例按标题去重追加（`public: yes` 才进公开页），动态按标题去重追加；
  - `products / applications / capabilities / quality / markets / differentiators` 这些成段文字不自动合并，收进 `inbox/company-update-<日期>.md` 由人决定放哪；
  - 分类框与 `catalog.json` 的家族做差异对比，只报告不改数据；
- 资料清单与随手记 → `inbox/assets-<日期>.md`、`inbox/notes-<日期>.md`。

## 表单的七个页签各落到哪

| 页签 | 落点 | 是否直接上页 |
| --- | --- | --- |
| ① 公司信息与事实 | `company.json` / `claims.json` | 是，`allowed` 为真的字段 |
| ② 新知识文章 | `entries/NN-<id>.md` 或 `inbox/pending` | 是（合规即发布，缺英文进待译） |
| ③ FAQ | `faq.json` | 是 |
| ④ 术语 | `glossary.json` | 是 |
| ⑤ 图片资料 + 随手记 | `inbox/assets-*.md`、`notes-*.md` | 否（人工处理） |
| ⑥ 社媒与 B2B | `company.json` 的 `social` / `b2b` | 仅 `confirmed` 的进 `/company` 的 sameAs |
| ⑦ 案例与动态 | `company.json` 的 `cases` / `news` | 案例 `public: yes` 才进 `/company` |

## 目录数据的来源

`catalog.json` 由 `site/tools/harvest_catalog.mjs` 从 CNAWELD 的产品接口采集（8 个家族、3,106 个件号、每个件号带 sku/名称/家族/子类）。采集不是每次构建都跑：

```powershell
cd 08_企业知识库\site
node tools/harvest_catalog.mjs            # 用 kb/_catalog_cache 续采，缺的才请求
node tools/harvest_catalog.mjs --refresh  # 忽略缓存重采（分类有变动时用）
node tools/harvest_catalog.mjs --dry-run  # 只看会抓多少
```

采集完要重跑 `node tools/make_form_defaults.mjs`，表单的「产品分类」默认值才会跟着更新。

`inbox/example-intake.json` 是填法示例，可直接导入表单对照。
