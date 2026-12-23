# 常州卫承 / WEWELDER — GEO 知识资产与静态站

生成日期：2026-12-04　工作目录：`D:\deepseek-harness\geo-wewelder`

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
cd D:\deepseek-harness\geo-wewelder\site
node tools/build.mjs      # 重新生成 14 页 + sitemap + robots
node tools/check.mjs      # 技术自检：title/meta/H1/canonical/JSON-LD/内链/sitemap/llms.txt
```

本地预览（任选其一）：

```powershell
# 纯静态，无需构建
python -m http.server 8080
# 或
npx serve .
```

## 上线前必须替换

| 位置 | 当前值 | 说明 |
|---|---|---|
| `tools/build.mjs` 顶部 `SITE` | `https://www.wewelder.com` | 域名决策后改，同时改 `sitemap.xml`/`robots.txt` 生成逻辑 |
| `contact.html` 表单 `action` | `https://formspree.io/f/REPLACE_ME` | 换成真实 Formspree/后端地址，否则提交走 mailto 兜底 |
| `_headers` CSP | `form-action 'self' https://formspree.io` | 若换表单服务需同步 |
| 图片 | `assets/og-image.png` 为程序生成占位 | 用 `卫承工厂图片/` 或 `产品资料/` 实拍替换 |
| GA4 | 未接入 | 方案见 `knowledge/04_GEO静态站蓝图.md`（G-T75DTHV2Y4） |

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

## 尚未确认、需要你拍板

1. 域名：`wewelder.com`（推荐，需撤销现有 301）还是新域名？
2. 静态站语言：英文单语、中英双语、还是多语（俄/西/阿）？
3. 表单后端：Formspree、自有 API，还是直接 mailto？
4. 是否把网易外贸通 `weiching-tech.com` 的产品详情页作为 canonical 主来源、GEO 站只做品牌/品类/指南层？
