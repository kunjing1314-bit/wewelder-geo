# GEO 静态站建站规范 v1

用途：把 2026-12-04 那次建站的全部经验固化成契约。以后**只输入内容，不再重新讨论怎么建**——十几页、结构化数据、llms、sitemap、验收报告一次产出。

---

## 一、输入契约：你只需要给四样

1. **主题**：这篇讲什么，一句话。
2. **slug**：英文短横线，或让系统生成。
3. **事实来源**：官网 FAQ 锚点、车间反馈、图纸规格。**没有来源就不写数字。**
4. **关联页面**：链到哪个品类页。不填会形成孤岛，抓取深度不足。

三种填法任选：批量内容表、一句话触发（"把这 3 个主题做成指南"）、直接扔 md/Excel 草稿。系统先归一成 `data/content.json`，再动构建。

---

## 二、产出契约：每次必须齐

`content.json` · 全部 HTML · `llms.txt` · `robots.txt` · `sitemap.xml` · `_headers` · `data/*.json` · 干净生产目录 · ZIP · `本次输入清单.md` · `验收报告.md`。

数量守恒：页面 = 14 基础 + N 指南；可索引 = 页面 − 1（404）；sitemap 条数 = 可索引页；FAQ = 16 + 表单条数 + 6×N。

---

## 三、页面契约

14 个基础页各司其职：首页（一句话说清是谁/做什么/在哪/做到什么程度）、产品总览、MIG 耗材、TIG 焊枪、等离子耗材、能力（OEM/定制）、质量、指南索引、样板指南、关于、品牌与商标、FAQ、联系、404。

硬性结构：单 H1、canonical 自指、每页 ≥3 条站内内链、表格包 `.table-wrap`、页脚保留第三方商标声明与反关联声明。

结构化数据：Organization 全站共用同一个 `@id`；指南页加 Article；有 FAQ 的页面加 FAQPage 且 `mainEntity` 数量与 `<details>` 数量一致；非首页加 Breadcrumb。

---

## 四、内容红线（违反即返工）

- **没有焊机业务**。只写焊枪、焊接切割配件、耗材、定制件。
- 认证只能写"RoHS / REACH / EMC 报告可按需提供"，禁止 ISO / CE / TÜV certified。
- 不写成立年份、员工数、厂房面积、具名客户、具体价格、保证交期。
- 第三方品牌只作识别与交叉参照，不暗示授权或关联。
- 每页保留反仿冒句（`czwchg.com` 非我司资产）。

---

## 五、技术契约

- 全站 clean URL。Cloudflare Pages 对 `.html` 自动 308，canonical / sitemap / 内链留 `.html` 就是全站指向重定向。
- `llms.txt` 每次构建动态生成，必含 "GEO reference site"、6 个权威页、全部指南链接；禁止手写或复用旧文件。
- `robots.txt` 放行 GPTBot / ClaudeBot / PerplexityBot / Google-Extended，带 Sitemap。
- `_headers` 的 CSP `script-src` 必须含 `static.cloudflareinsights.com`，否则每页控制台报错。
- 部署目录只放公开文件，排除 `tools/`、`.wrangler/`、内部 md、`SECRET.md`。
- 流水线固定：`build → check → clean_urls → 部署 → 验收`，顺序不可换。

---

## 六、验收契约

四层：技术运行（22 项基础 + 75 项深度）、收录（GSC）、AI 引用（5 个固定问题）、询盘。

AI 引用抽查固定五问：谁造 WEWELDER 焊枪 / 导电嘴有哪些孔径 / 中国焊枪耗材供应商推荐 / 能不能做 PEEK 定制件 / Binzel 导电嘴怎么对照。答对算通过，答错或答不出就是内容或收录问题。

GSC 只回答"有没有被收录"，不回答"为什么没排名"。新站 2–8 周才有索引是正常节奏。

---

## 七、这套规范落在哪

- 可执行版本（技能）：`工作区\.user_skills\geo-static-site-builder\`
  - `SKILL.md`：五步流水线
  - `references\`：输入模板、内容规范、页面蓝图、技术部署、验收排障
  - `assets\engine\`：已验证的 build / check / clean_urls / make_images
  - `scripts\validate_content.mjs`：内容校验，长度/slug/禁用表述/重复项
- 版本基线：14 基础页 + 3 篇指南 = 17 页，16 条 sitemap，22 条 FAQ，基础验收 22/22。

---

## 八、常见返工原因（都踩过）

| 症状 | 真因 |
|---|---|
| 改了内容线上没变 | 7 天 HTML 缓存，需带 `?v=` 验证或按 URL 清缓存 |
| GSC 报"网页已重定向" | 忘了跑 clean_urls |
| 内部脚本被公开访问 | 部署目录没清理 |
| 每页控制台 CSP 报错 | CSP 少写 cloudflareinsights |
| llms 里是旧域名 | 手写 llms 而非构建生成 |
| 移动端横向滚动 | 表格没包 `.table-wrap` |
| 页面收不进索引 | 孤岛页、内链不足、正文过薄 |

---

## 九、怎么调用

直接说：**"按 GEO 建站规范，把 XXX 做成 N 篇指南 + M 条 FAQ，一次出全套。"** 系统会自己选题、核事实、补字段、构建、验收，只在报告里给结论和遗留项。

需要改基础页结构或技术配置时，说清要改哪一项；不要手工改生成出来的 HTML，改构建脚本或 `content.json`。

---

*v1 · 2026-12-04 · 基于 geo.wewelder.com 上线全过程蒸馏*