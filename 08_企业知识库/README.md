# 08_企业知识库 · WEWELDER GEO 知识库与静态站

> 目标：把 `geo.wewelder.com` 从 16 页营销站，扩成「企业知识库 + 静态站」，供搜索引擎与 AI 抓取引用（GEO）。
> 技术路线：内容与站点分离 —— `kb/` 里写 Markdown，构建器生成 HTML，产物打 `dist/` 后整包拖上 Cloudflare Pages。
> 站点域名：https://geo.wewelder.com/ ｜ Pages 项目：`wewelder-geo`

## 目录

```
08_企业知识库/
├─ kb/                        ← 唯一内容源（改这里，不改 HTML）
│  ├─ entries/                ← 26 篇文章，一篇一个 .md（frontmatter + 正文）
│  ├─ faq.json                ← 补充 FAQ（拼进 faq 页，进 FAQPage schema）
│  ├─ glossary.json           ← 46 条术语（生成 glossary 页）
│  ├─ claims.json             ← 25 条事实登记（写之前查这张表）
│  ├─ company.json            ← 公司档案（法定名/地址/社媒/B2B/案例/动态，带证据等级）
│  ├─ catalog.json            ← 产品目录（8 家族 / 3,106 个件号，从 CNAWELD 采集）
│  ├─ _catalog_cache/         ← 采集断点缓存（删掉即重抓）
│  ├─ sources/                ← 品牌件号、ESAB 数据、品牌文档与外部来源审计
│  ├─ WCH_MAPPING.md          ← WCH 确定性编号规则、来源与兼容免责声明
│  ├─ inbox/                  ← 采集表导出的 JSON，以及转换器生成的 pending/company-update/assets/notes
│  └─ README.md               ← 写作规范：frontmatter 字段、硬约束、新增流程
├─ form/intake.html           ← 内容采集表（离线单文件，填完导出 JSON）
├─ site/                      ← 站点工作副本（构建、校验在这里跑）
│  ├─ tools/build.mjs         ← 构建器：读 ../kb，生成 47 个页面 + sitemap/llms/data
│  ├─ tools/build_wch_map.mjs ← 原品牌件号 → WCH MIG/TIG 对照 JSON/CSV
│  ├─ tools/check.mjs         ← 产物校验：title/description/H1/canonical/内链/schema/禁写词
│  ├─ tools/check_kb.mjs      ← 源文件校验：frontmatter/长度/related 链接/JSON 合法性
│  ├─ tools/intake.mjs        ← 采集表转换器：JSON → entries/faq/glossary/claims/company/inbox 待办
│  ├─ tools/make_form_defaults.mjs ← 用 kb 现状回填表单默认值（company/catalog/faq）
│  ├─ tools/harvest_catalog.mjs    ← 采集 CNAWELD 目录 → kb/catalog.json（支持断点续采）
│  ├─ tools/esbuild-stub.cjs       ← 部署用：让 wrangler 在禁子进程的沙箱里能跑
│  ├─ tools/clean_urls.mjs    ← 把 .html 内链改成 clean URL（最后一步）
│  ├─ tools/publish_dist.mjs  ← 组包到 ../dist，并核对 sitemap 每条 URL 都有文件
│  ├─ tools/preview_server.mjs← 本地预览（带 clean URL 回退）http://127.0.0.1:8788/
│  └─ *.html / assets / data / _headers / robots.txt / sitemap.xml / llms.txt
├─ 静态站预览.html             ← 单文件自包含预览（双击即可看整站，无需起服务）
├─ dist/                      ← 可直接上传 Cloudflare Pages 的产物（53 个文件/目录）
└─ dist-report.txt            ← 最近一次组包的时间、页面数、sitemap 覆盖情况
```

看效果最快的两种方式：双击 `静态站预览.html`；或 `node tools/preview_server.mjs 8788` 起本地服务（clean URL 与 Pages 行为一致）。

## 一条命令跑完构建链

```powershell
cd 08_企业知识库\site
node tools/check_kb.mjs; if ($LASTEXITCODE -ne 0) { exit 1 }
node tools/make_form_defaults.mjs     # kb 变了才需要：把 company/catalog/faq 现状回填进表单
node tools/build_wch_map.mjs          # brand_products/esab_products 变了时重算 WCH
node tools/build.mjs
node tools/check.mjs
node tools/clean_urls.mjs
node tools/publish_dist.mjs
```

顺序不能换：`check.mjs` 校验的是带 `.html` 的中间态；`clean_urls.mjs` 会把内链、canonical、sitemap、llms 统一改成 clean URL；`publish_dist` 必须在最后。目录有变动时先跑 `node tools/harvest_catalog.mjs` 再跑 `make_form_defaults.mjs`。

## 内容采集表（业务同事用这个，不用碰代码）

打开 `form/intake.html`（双击即可，单文件、不联网），七个页签，打开时会按 `kb/` 现状**自动预填**公司字段、社媒/B2B 名单、案例与动态、产品分类：

| 页签 | 填什么 | 落点 |
|---|---|---|
| ① 公司信息与事实 | 中英法定名、品牌、地区、电话/邮箱/官网、注册与生产地址、WhatsApp、成立时间/占地/员工/产能、主营产品线、应用领域、能力工艺、质量检测、服务市场、与同行差别；每条事实可标「能否公开」与「依据」 | 标量字段与社媒 → `kb/company.json`（非 A 级自动降级为待确认）；事实 → `kb/claims.json`；成段文字 → `kb/inbox/company-update-*.md` 由人决定放哪 |
| ② 新知识文章 | 中文标题/正文 + 英文 title/H1/description/正文/关键词/关联页 | 合规的写 `kb/entries/`，不合规的进 `kb/inbox/pending-*.md` |
| ③ FAQ | 分组 + 中英问答 | 并入 `kb/faq.json`（自动去重） |
| ④ 术语 | 术语、别名、英文定义、中文解释 | 并入 `kb/glossary.json`（自动去重排序） |
| ⑤ 图片资料 | 文件名、用在哪、说明 | `kb/inbox/assets-*.md` 清单，文件本身放 `kb/inbox/` |
| ⑥ 社媒与 B2B | Facebook/LinkedIn/YouTube/TikTok 等主页、阿里/中国制造/环球资源店铺 | `kb/company.json` 的 `social`/`b2b`；只有填了 `http(s)://` 才从「待确认」变「已确认」，已确认的才进 `/company` 的 sameAs |
| ⑦ 案例与动态 | 案例（背景/发现/处理/用到的件号/能否公开）、新闻动态（日期/类型/标题/链接）、产品分类 | 案例与动态 → `kb/company.json`（`public: yes` 的案例才上页）；分类只与 `catalog.json` 做差异对比 |

表单自带实时自检（title 长度、description 140–155、缺英文正文标「待译」、禁写词提示），但**最终以 `node tools/intake.mjs` 的校验为准**。流程：

```powershell
# 1. 表单里点「导出 JSON」，文件丢进 08_企业知识库\kb\inbox\
cd 08_企业知识库\site
node tools/intake.mjs ../kb/inbox/intake-20261207.json          # 预览
node tools/intake.mjs ../kb/inbox/intake-20261207.json --apply  # 落盘
# 2. 补反向链接（新文章在相关旧页 related 里加上它）
# 3. 走上面的构建链 → 部署
```

`kb/inbox/example-intake.json` 是填法示例，可在表单里「载入示例」直接看效果。

当前基线（2026-12-23）：`KB OK: 26 entries, 46 glossary terms, 16 FAQ items, 25 registered claims` → `WCH 2,002 mappings` → `built 47 pages` → `PASS 47 pages, 64 internal links` → `dist OK: 47 html pages, 46 sitemap urls`。

## 页面清单（47 个 HTML，46 条进 sitemap，404 不进）

| 分组 | 数量 | 说明 |
|---|---|---|
| 原有页面 | 16 | index / about / brand / products / capabilities / quality / guides / faq / contact / 404 / MIG / TIG / plasma / 4 篇 guide |
| 知识库 hub | 1 | `/knowledge` —— 26 篇按 7 个类别分组，附 CollectionPage + 面包屑 schema |
| 知识库文章 | 26 | `/knowledge-<id>` —— 每篇 Article + Breadcrumb schema，页尾 3 条 Related + 询价按钮 |
| 术语表 | 1 | `/glossary` —— 46 条术语表格，DefinedTermSet schema |
| 产品目录 | 1 | `/catalog` —— 8 个家族 × 子类表格（件号数 + 代表件号），CollectionPage schema |
| 公司档案 | 1 | `/company` —— 只渲染 `allowed` 的公司字段、6 条产品线、8 个应用行业、`confirmed` 的社媒/B2B 链接，AboutPage schema |

机器可读入口：`/llms.txt`、`/sitemap.xml`、`/data/knowledge.json`、`/data/catalog.json`、`/data/wch-cross-reference.json`、`/data/wch-cross-reference.csv`、`/data/company.json`、`/data/faq.json`、`/data/organization.json`。

## 品牌件号与 WCH 对照（2026-12-23）

- `kb/sources/esab_products.json`：ESAB 157 条，含 153 条 CNAWELD 目录去重记录与原 4 条 W050 记录；18 条无原厂件号的目录记录明确标为 catalog SKU fallback，不伪装成 ESAB 官方编号。
- `site/data/wch-cross-reference.json` / `.csv`：MIG 1,146 + TIG 856 = 2,002 个 WCH 对照；保留原品牌、原件号、中文品名、文档来源与原始行。
- Products 页支持按 WCH、原编号、品牌、中文品名、MIG/TIG 搜索与分页，也可下载完整 JSON/CSV；无 JavaScript 时数据下载仍可用。
- WCH 是公开识别索引，不是内部 ERP 料号；不表示已验证适配、现货或量产 SKU。选型与下单前必须工程确认。

## 26 篇文章的分组

| 类别 | 篇目 |
|---|---|
| Company（2） | company-profile、quality-and-test-reports |
| Company practice（1） | oem-private-label |
| Product（10） | mig-contact-tips、mig-gas-nozzles、mig-diffusers-insulators、mig-liners、mig-torch-bodies、tig-torches、tig-consumables、plasma-consumables、robotic-torch-parts、welding-cables |
| Compatibility（3） | compatibility-check、cross-reference-part-numbers、oem-part-number-formats |
| Selection（2） | contact-tip-wear、identify-mig-torch |
| Troubleshooting（4） | porosity-troubleshooting、wire-feed-troubleshooting、torch-overheating、plasma-cut-quality |
| Buying（4） | stock-spares-planning、moq-lead-time-samples、shipping-packaging-terms、rfq-checklist |

正文合计约 12,300 词，平均 474 词/篇（最短 303，最长 823），每篇 5-9 个 H2。

## 内容硬约束（写新文章必须遵守）

1. **只写事实库支持的内容**。法定名、地址、电话、邮箱、商标号一律照 `geo-wewelder_20261204/geo-welder/knowledge/01_公司事实库.md`；拿不准的去 `kb/claims.json` 查 grade。
2. **禁写**：ISO/CE/TÜV/certified、客户名、价格、成立年份、员工数、厂房面积、内部 ERP 料号、供应商、账期。报告只写 "RoHS, REACH and EMC test reports available on request"。经批准的公开 WCH 对照索引不属于内部 ERP 料号，但必须保留识别用途与工程确认声明。
3. **第三方品牌**（TBi / ESAB / Binzel / Fronius / Miller / Lincoln / Kemppi / Tweco）只能作"识别用途 + 兼容声明"：写 `compatible with` / `replacement for` / `fits`，不得写"授权""原厂"。
4. **frontmatter 全字段必填**，`description` 必须 140-155 字符，`title` ≤ 60 字符，`id` 用 kebab-case 且与文件名去序号后一致。
5. 新增一篇的流程：写 `kb/entries/NN-<id>.md` → 在相关老文章的 `related` 里补一条反向链接 → 跑构建链 → 看 `check.mjs` 是否 PASS。

## 部署

线上：https://geo.wewelder.com/ ｜当前生产 deployment `462a70c2`（2026-12-07）｜回滚目标 `ec2cac2c`（2026-12-04）

```powershell
$env:CLOUDFLARE_API_TOKEN = "<临时 Pages token>"
$env:CLOUDFLARE_ACCOUNT_ID  = "7e9df11ec5905d8348710808056ff3de"
cd 08_企业知识库\site
$w = (Get-ChildItem "$env:LOCALAPPDATA\npm-cache\_npx" -Recurse -Filter cli.js |
      Where-Object { $_.FullName -match 'wrangler-dist' } | Select-Object -First 1).FullName
node --require "./tools/esbuild-stub.cjs" $w pages deploy ../dist `
  --project-name=wewelder-geo --branch=main --commit-dirty=true
```

- 必须借 wrangler 本体发：沙箱禁子进程，`npx wrangler` 会 `spawn EPERM`，所以用 `--require tools/esbuild-stub.cjs` 预加载 stub；纯 API 上传（不带 `_worker.bundle`）会让本项目每个请求 500，**不要**再走那条路。
- `site/functions/` 已删除，不要恢复（会让 wrangler 走 esbuild 打包 Functions 并失败）。
- 需要 Cloudflare API Token（Pages:Edit，只给 `wewelder-geo` 一个项目），用完即撤销、不落盘。
- 先 `--branch=probe` 出预览域名验一遍，再 `--branch=main`。

Token 与历史部署记录见 `../04_遗留项/GEO静态站上线记录_20261204.md`（项目 ID `d30f5198-c427-40c1-8ce5-20c94980642a`）。上线后按 `上线清单_20261207.md` 逐条验收。
