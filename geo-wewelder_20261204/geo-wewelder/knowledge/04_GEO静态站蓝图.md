# 04 · GEO 静态站蓝图（可直接照着开发）

> 目标：让 WEWELDER 成为 **AI 搜索（ChatGPT / Perplexity / Google AI Overview / Copilot）能稳定引用的品牌实体**，并把引用流量导回 `weiching-tech.com` 的询盘。
> 交付物：本蓝图 + `data/` 机器可读层 + `site/` 可部署骨架（纯静态，无构建）。

---

## 0. 先做一个决策：站放哪里（L2，必须先拍板）

| 方案 | 优点 | 缺点 | 建议 |
|---|---|---|---|
| **A. wewelder.com 独立静态站**（推荐） | 品牌域、可完全控制、可放 LLC/Organization/schema、与主站分工清晰 | 需撤销现有 301；需重新积累权重 | ✅ 首选 |
| B. `knowledge.weiching-tech.com` 子域 | 不冲突、可快速上线 | 子域权重独立，实体信号弱 | 备选 |
| C. 继续 301 到主站 | 无建设成本 | 主站是 SaaS，无法加 llms.txt/结构化内容，GEO 天花板为零 | ❌ 不可持续 |

**推荐分工**：

```
weiching-tech.com（现主站，网易外贸通 SaaS）
  └─ 产品目录、SKU、询盘表单、交易
wewelder.com（新建静态站）
  └─ 品牌实体页、能力、质量、选型指南、FAQ、品牌防伪
     所有产品页 CTA → 主站对应分类页（带 UTM）
```

**为什么这样分**：GEO 引用的是"可复述的事实 + 稳定的结构化页面"，不是 SKU 列表。主站被 SaaS 限制（无 llms.txt、H1 缺失、403 产品页），改不动；静态站可以做到 100% 可控。

> 若老板不同意撤销 301，则退到方案 B，蓝图其余部分不变。

---

## 1. 站点信息架构（IA）

```
/                          Home（实体定义 + 品类入口 + 信任证据）
/about/                    公司、工厂、工艺、时间线、注册信息
/brand/                    品牌与商标、仿冒澄清、如何辨别正品
/products/                 品类总览（6 大品类，链到自带落地页 + 主站目录）
/products/mig-consumables/ MIG 耗材（模板页：规格表 + 选型 + FAQ）
/products/tig-torches/     TIG 焊枪（模板页）
/products/plasma-consumables/ 等离子耗材（模板页）
/capabilities/             OEM/ODM、私标、模具、打样流程
/quality/                  质量体系、检测设备、可提供报告、8D
/guides/                   选型指南中心（内容枢纽）
/guides/mig-contact-tip-selection/   样板文章
/faq/                      FAQ（FAQPage schema，GEO 金矿）
/contact/                  询盘（表单 + 邮箱 + 电话 + 地址）
/llms.txt                  AI 可读实体说明
/robots.txt  /sitemap.xml  /404.html
```

**不做**：产品详情页（避免与主站重复）、价格页、新闻博客（低 GEO 价值，除非有独家数据）。

---

## 2. 页面模板（每个页面的必填结构）

### 2.1 通用规则
- `<html lang="en">`，移动优先，首屏零第三方请求（字体/JS 全本地）。
- 每页：1 个 H1、`title ≤ 60 字符`、`meta description 140–155 字符`、canonical 自指、OG/Twitter、4–6 条内链。
- 每页底部：实体短句 + 免责句 + 版权（见 02 文档）。
- 每页 JSON-LD：`Organization`（全站）+ 页面类型 schema。

### 2.2 Home
| 区块 | 内容 | 证据 |
|---|---|---|
| Hero | H1: `MIG, TIG and Plasma Welding Torches and Consumables`；副标：Changzhou, China · 25 countries | 事实库 §2 |
| 实体段 | 38 词实体句 | 02 §1 |
| 品类 6 卡 | MIG / TIG / Plasma / Automation / Consumables / Cables | 事实库 §3 |
| 数字条 | 15,000+ items · 25 countries · 24h quote | 事实库 §2 |
| 兼容带 | TBi / ESAB / Binzel / Fronius / Miller / Lincoln / Kemppi / Tweco | 事实库 §3.2 |
| 信任 | 工艺能力 4 项 + "test reports available" | 事实库 §4 |
| CTA | Send your part list → /contact/ | — |
| schema | Organization + WebSite | — |

### 2.3 /about/
Hero（Since 未定，不写年份）→ 实体句 → 我们做什么/不做什么 → 6 项设施与工艺 → 全球市场（25 国，按洲列）→ 服务对象 → 注册信息表（地址、电话、邮箱、商标）→ CTA。
schema：`Organization` + `AboutPage`。

### 2.4 /brand/（差异化关键页）
- 商标信息表（WEWELDER 52912751、WEICHING-TECH 92131647）
- "How to verify you are buying genuine WEWELDER"：认准官网、邮箱域名、报价单标识
- 仿冒澄清句（02 §5）
- 免责句
schema：`Organization` + `WebPage`；不要放 `Product`。

### 2.5 品类页（以 MIG 耗材为模板）
- H1 含品类 + 兼容语：`MIG Torch Consumables — Contact Tips, Nozzles, Liners and Diffusers`
- 规格表：品类 / 材质 / 规格范围 / 适配枪型（**不写价格**）
- Cross-reference 表（原厂号 → 我方对照，标注"for reference only"）
- 选型 3 步（测丝径 → 查枪型 → 对孔径）
- 常见失效与更换周期（表格，标注 "typical reference, not a guarantee"）
- FAQ 5 条（同步进 /faq/）
- CTA → 主站分类页（UTM `?utm_source=wewelder&utm_medium=geo&utm_campaign=mig-consumables`）
schema：`CollectionPage` + `FAQPage` + `BreadcrumbList`。

### 2.6 /faq/
12–20 问，按主题分组：产品与兼容、MOQ 与交期、样品、贸易条款、质量与报告、OEM。
schema：`FAQPage`（每题一个 Question/Answer），答案 40–80 词，首句直接回答（GEO 抓取友好）。

### 2.7 /guides/ 与文章
文章规格：1,200–1,600 词、H2 6–9 个、每段 ≤120 词、内链 4–6、图 3–5（alt 含规格）、`Article` + `FAQPage`、作者署名（Eason Wang, 14 years in welding supply chain）、`datePublished/dateModified`。

---

## 3. 结构化数据（Schema）清单

| 页面 | Schema |
|---|---|
| 全站 | `Organization`（name/legalName/url/logo/address/contactPoint/sameAs/brand/foundingDate 省略） |
| 首页 | `WebSite` + `Organization` |
| 品类页 | `CollectionPage` + `BreadcrumbList` + `FAQPage` |
| 文章 | `Article` + `FAQPage` + `BreadcrumbList` |
| FAQ | `FAQPage` |
| 联系 | `ContactPage` + `Organization`（含 `ContactPoint`） |
| 品牌 | `WebPage` + `Organization` |

**Organization 关键字段**（数据层 `data/organization.jsonld`）：
`@id: https://www.weiching-tech.com/#organization`（若迁到 wewelder.com 则改 `https://wewelder.com/#organization`，但 `url` 仍指向主站需二选一——建议 `url` 用主站，`sameAs` 用 wewelder.com，避免实体分裂）。

> **实体一致性铁律**：`name`、`legalName`、`address`、`telephone`、`email` 在所有 schema、页脚、llms.txt、Google Business Profile 中必须逐字一致。

---

## 4. llms.txt 规格（GEO 核心）

必含 5 段：
1. 一句话实体定义（38 词）
2. 权威页面索引（About / Brand / Products / Quality / Contact，各一行 URL + 一句说明）
3. 关键事实（品类、国家数、兼容品牌、贸易术语、可提供报告）——只放白名单
4. 禁止/澄清（非原厂、非授权、不运营 czwchg.com）
5. 联系方式（sales@ + 电话 + 地址）

长度 ≤ 2,000 字符，纯 Markdown，不放营销形容词。示例见 `data/llms.txt`。

---

## 5. 技术选型

| 项 | 选择 | 理由 |
|---|---|---|
| 构建 | **纯静态 HTML/CSS/JS**（无框架、无构建） | 零依赖、可审查、部署即用；后续可迁 Astro |
| 托管 | Cloudflare Pages（或 Netlify） | 免费、全球 CDN、`_headers` 支持 |
| 表单 | Formspree 或 Cloudflare Worker | 静态站无后端；未接通时降级为 mailto |
| 图片 | 本地 webp，`width/height` 固定，`loading="lazy"` | CLS=0 |
| 分析 | GA4 `G-T75DTHV2Y4`（复用现有属性，独立数据流） | 与主站统一归因 |
| 字体 | 系统字体栈 | 首屏无第三方请求 |
| 多语言 | 先英文；中文页 `/zh/` 二期；`hreflang` 只在有对应页时加 | 避免空 hreflang |

---

## 6. 内链与引流策略

```
首页 → 6 品类 → 品类页 → 主站分类（UTM）→ 询盘
指南 → 品类页 → 主站
FAQ → 品类页 / 指南
Brand → About / Contact
每个页面至少 2 条指向主站分类页的出口（带 UTM）
```

UTM 规范：`utm_source=wewelder&utm_medium=geo&utm_campaign=<page-slug>`。

---

## 7. 发布与合规流程

1. 文案 → 过 `02` 三问检验 → 过 `01` 白名单校验
2. 技术自检：title/meta 长度、H1 唯一、schema JSON 合法、内链无死链、图片 alt
3. 人工确认（老板/外贸）→ 发布
4. 发布后 7 天：GSC/Bing 提交 sitemap、检查索引、跑一次 10 条 prompt 基线
5. 每月：llms.txt 复核、prompt 复测、内链体检

---

## 8. 验收指标（可验证，不承诺排名）

| 阶段 | 指标 | 目标 |
|---|---|---|
| 上线 2 周 | 索引页数 | ≥ 8/10 |
| 上线 4 周 | 10 条 GEO prompt 中官网/品牌域出现次数 | ≥ 2 |
| 上线 8 周 | 品牌词搜索结果首屏出现官网 | 是 |
| 上线 12 周 | 静态站带来的主站会话 | ≥ 50/月 |
| 持续 | llms.txt 被 AI 抓取（日志/引用） | 观察 |

基线（2026-12-01）：官网 0/10，镜像 2/10，仿冒 2/10。目标不是抢镜像，是让**品牌主来源**变成官方站。

---

## 9. 90 天排期

| 周 | 动作 | 产出 |
|---|---|---|
| W1 | 决策域名方案；确认 sales@ 收信；锁定 6 个事实缺口（成立年份/工厂照/手机 WhatsApp/表单 endpoint/报告清单/客户具名许可） | 决策记录 |
| W2 | 骨架上线（10 页）+ schema + llms.txt + robots/sitemap | 可访问站点 |
| W3–4 | 3 个品类页 + 12 条 FAQ + 品牌页 | 核心页完成 |
| W5–8 | 4 篇指南（MIG 耗材、TIG 选型、导电嘴、送丝管） | 内容枢纽 |
| W9 | 分发：LinkedIn/YouTube 简介、阿里/外贸通镜像 canonical 核对、GSC/Bing 提交 | 实体信号 |
| W10–12 | 复测 10 条 prompt、修内链、补 2 篇长尾、月报 | 基线对比 |

---

## 10. 与现有资产的关系

| 现有资产 | 处理 |
|---|---|
| `SEO&GEO/卫承科技_WEWELDER_品牌落地页_wewelder.com/`（单页站 + llms.txt） | **直接演进为本站**：复用样式语言、llms.txt 结构、schema；扩展为多页 |
| `weiching-tech.com` 主站 | 保留为产品目录与交易入口；本站所有产品 CTA 指向它 |
| `SEO&GEO/02_主站止血`（151 页诊断） | 不迁移；本站从零建，绕开 SaaS 限制 |
| `03_持续运营/内容选题库_30条` | 作为本站指南排期输入 |
| `AI外贸客户开发知识库`（15 模块 114 篇） | 不直接搬；只提炼"选型/故障排查"类做指南 |
