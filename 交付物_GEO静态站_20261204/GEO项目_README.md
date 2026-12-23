# 常州卫承 / WEWELDER — GEO 知识资产与静态站

生成日期：2026-12-04　工作目录：`SEO&GEO/geo-wewelder_20261204/geo-wewelder`

本目录把公司知识（工作区会话、SEO&GEO 资产、Neo 记忆体导出 2026-10-21）蒸馏成两件可直接用的东西：**一套可复用的知识资产**，和**一个可部署的 GEO 静态站骨架**。

## 目录

```
geo-wewelder/
├─ knowledge/                    知识资产（先读这个）
│  ├─ 01_公司事实库.md            唯一事实源：主体、产品、认证、商务、证据等级
│  ├─ 02_品牌口径与合规表述.md     实体句、兼容表述、禁止说法、仿冒澄清
│  ├─ 03_Neo记忆体蒸馏_20261021.md 业务/技术/客户/供应知识，含过期标注
│  ├─ 04_GEO静态站蓝图.md         域名、IA、模板、schema、技术栈、90天排期
│  ├─ 05_知识资产与素材映射.md     所有素材路径与可用性
│  └─ 06_执行计划与验收清单.md     12 项阻塞事实 + 开发顺序 + 验收标准
└─ site/                         可部署静态站（14 页）
   ├─ index.html products.html mig-consumables.html tig-torches.html
   ├─ plasma-consumables.html capabilities.html quality.html guides.html
   ├─ guide-mig-contact-tip.html about.html brand.html faq.html contact.html 404.html
   ├─ sitemap.xml robots.txt llms.txt _headers
   ├─ assets/ styles.css app.js favicon.svg og-image.png apple-touch-icon.png
   ├─ data/ company.json organization.jsonld products.json faq.json
   └─ tools/ build.mjs check.mjs make_images.py
```

## 快速开始

```powershell
cd "C:\Users\Administrator\Desktop\SEO&GEO\geo-wewelder_20261204\geo-wewelder\site"
node tools/build.mjs      # 重新生成 14 页 + sitemap + robots
node tools/check.mjs      # 技术自检：title/meta/H1/canonical/JSON-LD/内链/sitemap/llms.txt
```

构建还会在项目主目录生成 `WEWELDER_GEO静态站_预览.html`：单文件、自包含、hash 路由、`noindex`，仅用于在线交互预览；正式 GEO 部署仍使用 `site/` 下的 14 个独立 HTML 页面。

本地预览（任选其一）：

```powershell
# 纯静态，无需构建
python -m http.server 8080
# 或
npx serve .
```

## 用表单更新内容

在项目主目录打开 `GEO内容更新表单.html`（推荐 Edge / Chrome），填写英文指南或 FAQ，预览后授权选择本站 `site/` 文件夹。表单会写入对应 HTML、`data/content.json`，指南还会更新 `guides.html` 与 `sitemap.xml`。相同 slug / FAQ 问题执行更新而非重复新增。

写入后运行 `node tools/check.mjs`；确认无误再部署 `site/`。`build.mjs` 会读取 `data/content.json` 并重建这些页面，不会把表单内容覆盖掉。

表单顶部“过往资料 · 一键填充”内置 `GEO表单预填内容库_20261204.json`：3 篇指南（MIG 焊枪耗材、MIG 焊枪选型与冷却、焊接/切割配件兼容）与 6 组 FAQ。内容以官网 `support.html` 的 28 条问答及已有耗材初稿为来源，不包含焊机业务。正文支持 Markdown 表格、加粗和内链；模板发布前仍需人工复核。

## 上线配置与可选增强

| 位置 | 当前值 | 说明 |
|---|---|---|
| `tools/build.mjs` 顶部 `SITE` | `https://geo.wewelder.com` | 静态 GEO 知识库；`MAIN` 固定为 `https://www.weiching-tech.com`，产品目录与转化仍在主站 |
| `contact.html` 表单 `action` | `mailto:sales@weiching-tech.com` | 可直接使用，提交时打开邮件客户端；如改 Formspree/自有 API，需同步修改 JS 与 CSP |
| `_headers` CSP | 允许 `mailto:` 与 Formspree | 更换表单服务时同步调整 |
| 图片 | `assets/og-image.png` 为程序生成占位 | 建议上线前用自有工厂或产品实拍替换 |
| GA4 | 未接入 | 方案见 `knowledge/04_GEO静态站蓝图.md`（G-T75DTHV2Y4） |

**本轮边界：** 仅生成和验收本地静态站；未撤销 `wewelder.com` 现有 301，未修改 DNS、主站或任何线上内容。

## 硬约束（写内容前必读）

- 认证只写 **RoHS / REACH / EMC 报告可提供**；**不得**写 ISO / CE / TÜV（证书目录只有 RoHS 文件，截至 2026-12-04）。
- 兼容表述只用 compatible with / fits / replacement for；**不得**把 Binzel、ESAB 等写成"我们的品牌"或"我们的产品"。
- **不得**写客户名、"某大客户供应商"、具体价格、未确认的成立年份/员工数/车间面积。
- 俄区沟通禁用 WEWELDER 品牌（GEO 内容面向全球，但俄语落地页需另走口径）。
- 仿冒站 `czwchg.com` 非我司资产；品牌页已放澄清句，任何渠道不得默认其为官网。
- `Neo记忆体导出_20261021/SECRET.md` 含账号密码与 API Key，**禁止**进入任何对外内容或站点仓库。

## 验收基线

- 技术自检：`node tools/check.mjs` → `PASS 14 pages`
- GEO 引用基线（2026-12-01，10 条 prompt）：官网 0/10、网易镜像 2/10、仿冒 2/10。上线后 30 天复测，目标 ≥3/10。
- 内容：首批 10 篇按 `knowledge/06_执行计划与验收清单.md` 排序，发布节奏 2 篇/周。

## 本轮已确认 / 上线前仍需确认

已按以下口径制作：

1. 双站分工：`wewelder.com` 为英文静态知识库，`weiching-tech.com` 为产品目录与询盘主站。
2. 静态站先做英文单语；未制作空的多语言或 hreflang 页面。
3. 询盘使用 `mailto:sales@weiching-tech.com` 兜底，不保留虚假表单地址。
4. GEO 站不复制主站 SKU 详情，只做品牌、品类、能力、质量、指南和 FAQ，并链接主站。

上线前仍需人工确认：`sales@weiching-tech.com` 实际收信、电话是否用于 WhatsApp、是否撤销 `wewelder.com` 的 301，以及工厂/产品实拍是否可公开。未确认的成立年份、员工数、厂房面积、具名客户和认证均未写入页面。
