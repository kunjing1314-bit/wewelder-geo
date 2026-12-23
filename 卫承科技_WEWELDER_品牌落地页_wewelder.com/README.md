# wewelder.com 品牌落地页 · 部署与上线说明

版本 2026-11-24 · 交付对象：常州卫承机械有限公司 / WEWELDER®
配套文件：`wewelder_landing/`（静态站全部文件）、`wewelder_landing.zip`

---

## 0. 先弄清楚它是什么、不是什么

**是：** wewelder.com 的品牌门面。一页讲清楚"WEWELDER 是谁、供什么、怎么配合经销商"，把询盘收进来，再把产品流量导向主站目录。

**不是：** 第二个产品站。页面里没有任何产品详情正文，只有分类入口外链到 `weiching-tech.com`。这是故意的——两个域名放重复产品页，Google 会当成 doorway/重复站，两边都受伤。

**当前阻塞：** wewelder.com 现在有一条 Cloudflare 301 规则，把所有路径（含 `/`）跳到主站。**不处理这条规则，落地页永远打不开。** 处理步骤见第 3 节，顺序不能反。

---

## 1. 目录结构

```
wewelder_landing/
├── index.html            品牌首页（H1、统一句、6 个分类入口、视频墙、兼容表、RFQ 表单、FAQ、schema）
├── thank-you.html        表单提交后跳转页（noindex, nofollow）
├── 404.html              404 页（noindex, follow）
├── styles.css            全站样式（无外部依赖、无内联样式）
├── app.js                移动端菜单、视频懒加载、UTM 采集、表单未配置时的兜底提示
├── robots.txt            允许抓取，屏蔽 thank-you
├── sitemap.xml           只有首页一条
├── llms.txt              给 AI 爬虫/助手的实体说明（含 disambiguation）
├── _headers              Cloudflare Pages / Netlify 的安全头与缓存头
├── assets/
│   ├── logo-wewelder-dark.png   深色字标（页头用）
│   ├── logo-wewelder-white.png  白色字标（页脚用）
│   ├── og-image.png             1200×630 社交分享图
│   ├── favicon.svg
│   └── apple-touch-icon.png
└── README.md             本文件
```

页面没有引用任何 CDN、字体或第三方脚本。YouTube 只在点击视频卡片时才加载 `youtube-nocookie.com` 的播放器，首屏零第三方请求。

---

## 2. 上线前必须改的 6 处（不改就上线 = 表单收不到、视频点不开）

| # | 位置 | 现在是什么 | 改成什么 | 不改的后果 |
|---|---|---|---|---|
| 1 | `index.html` 的 `<form action="...">` | `https://formspree.io/f/REPLACE_ME` | 你自己的表单 endpoint（见第 5 节） | 提交只会弹"表单未接通"，收不到询盘 |
| 2 | 邮箱（`index.html` 联系块 + 页脚 + schema 的 `email`、`thank-you.html`、`404.html`、`llms.txt`） | `sales@weiching-tech.com` | 确认存在的公开邮箱（建议就在主域建 `sales@` 别名） | 邮件退信，客户直接流失 |
| 3 | `index.html` 里 6 个 `data-video-id=""` | 空（显示"Shooting now"） | 填 YouTube 视频 ID（11 位，`v=` 后面那串） | 视频墙永远点不开 |
| 4 | 电话 `+86 185 0519 6937` | 只有"Phone"标注 | 确认是否 WhatsApp；是的话在联系块加 "Phone / WhatsApp" | 中东/南美/非洲买家少一个下单渠道 |
| 5 | 页脚 "Registered address" | 住宅注册地址 | 拿到工厂/办公地址后替换；没有就保留并注明 registered office | 买家把住宅当工厂，信任度打折 |
| 6 | `index.html` 标题与正文里的 "manufacturer" | 已按制造商措辞写 | 若公司实际是贸易/组装，改成 supplier / supplier & assembler | 被客户或平台认定为虚假描述 |

> 第 6 条是判断项，不是必改项。公司名是 Machinery Co.、主站也自称工厂，所以这里按 manufacturer 写；但**如果实际没有自有产线，一定要改**，B2B 买家验厂一次就穿帮，代价远大于一个关键词。

替换后自检：

```powershell
Select-String -Path .\index.html -Pattern "REPLACE_ME|data-video-id=\"\"|sales@weiching-tech.com"
```

---

## 3. 先关 301，再上线（顺序错了会 522）

### 3.1 现状

- 区域：`wewelder.com`，Cloudflare zone id `7c73fe1f50d9399093bb7b7f75a14d1d`
- 规则集：`b249195aa35045c088399d6d1f9214ed`
- 规则 id：`5431dd8b7b1a432896e95f0083c5ce84`（已到 version 2）
- 动作：动态重定向 `concat("https://www.weiching-tech.com", http.request.uri.path)`，保留 query string
- 效果：`/`、`/anything`、带 query 的请求，全部 301 到主站

### 3.2 正确顺序（方案 A，推荐）

1. **先部署到 Cloudflare Pages 的预览域名**（`xxx.pages.dev`），在预览域名上把页面、表单、视频、移动端全部测完。此时**不要动** wewelder.com 的 DNS 和 301。
2. 预览通过后，在 Pages 项目里绑自定义域 `wewelder.com` 和 `www.wewelder.com`。Pages 会让你删掉 apex 上冲突的 A/AAAA 记录、把 www 指到项目；按提示操作。
3. 等证书状态变成 Active（通常几分钟）。
4. **这时才去禁用 301 规则**：Cloudflare 控制台 → 选中 `wewelder.com` → Rules → Redirect Rules → 找到 id `5431...` 那条 → Edit → 把状态改成 Disabled（或直接删除）。
5. 立刻验证（见 3.5）。如果出现 522/1016，说明源站没接上，先把规则重新启用，回到第 2 步。

> 为什么不能先关规则：规则一关，请求就落到源站；此刻 Pages 还没绑定域名，DNS 指向的还是旧记录，结果就是 522 或 1016，站点全黑。

### 3.3 方案 B：保留规则，只给落地页开例外

如果不想删规则（比如还想保留其余路径回主站），把表达式改成下面这条。落地页文件返回 200，其它路径继续 301：

```
(not (
  http.request.uri.path eq "/"
  or http.request.uri.path eq "/thank-you.html"
  or http.request.uri.path eq "/thank-you"
  or http.request.uri.path eq "/404.html"
  or http.request.uri.path eq "/robots.txt"
  or http.request.uri.path eq "/sitemap.xml"
  or http.request.uri.path eq "/llms.txt"
  or http.request.uri.path eq "/styles.css"
  or http.request.uri.path eq "/app.js"
  or starts_with(http.request.uri.path, "/assets/")
))
```

目标 URL 和"保留 query string"保持不变。改完必须用 3.5 的清单逐条验。

> 建议：**首发用方案 A**。wewelder.com 目前没有历史收录路径需要保，规则留着只会增加以后误伤的概率。等真有旧链接要保，再加路径级规则。

### 3.4 如果要用 API 而不是控制台

必须用**新签发**的 token（旧 token 已暴露，先吊销，见第 8 节）。示例（PowerShell，token 放环境变量，不要写进脚本）：

```powershell
$env:CF_TOKEN = "<new-token>"
$zone = "7c73fe1f50d9399093bb7b7f75a14d1d"
$ruleset = "b249195aa35045c088399d6d1f9214ed"

# 先读，确认当前表达式和 version
Invoke-RestMethod -Uri "https://api.cloudflare.com/client/v4/zones/$zone/rulesets/$ruleset" `
  -Headers @{ Authorization = "Bearer $env:CF_TOKEN" } | ConvertTo-Json -Depth 8
```

禁用整条规则最简单的做法仍然是在控制台点 Disabled；用 API 改规则需要提交完整 rules 数组，容易把别的规则覆盖掉，不熟练不要用 API 改。

### 3.5 上线验证（逐条打勾）

```powershell
# 1) 首页 200，且不再 301
curl.exe -sI https://www.wewelder.com/ | Select-String -Pattern "HTTP/|location"

# 2) www 也 200（或按你的选择 301 到 apex，二选一，别两个都 301）
curl.exe -sI https://www.wewelder.com/ | Select-String -Pattern "HTTP/|location"

# 3) 关键静态文件
curl.exe -sI https://www.wewelder.com/robots.txt
curl.exe -sI https://www.wewelder.com/sitemap.xml
curl.exe -sI https://www.wewelder.com/llms.txt
curl.exe -sI https://www.wewelder.com/assets/og-image.png

# 4) thank-you 必须带 noindex（看响应头 X-Robots-Tag 或页面 meta）
curl.exe -sI https://www.wewelder.com/thank-you.html
```

浏览器里再确认：

- [ ] 手机竖屏：菜单能开合，表单不横向溢出
- [ ] 表单空提交：浏览器原生校验拦住必填项
- [ ] 表单填完提交：跳到 `/thank-you.html`，邮箱收到询盘，UTM 字段有值
- [ ] 点视频卡片：能加载播放器（填了 ID 之后）
- [ ] 页面源码里只有一个 `<h1>`
- [ ] `view-source:` 搜 `REPLACE_ME`，应该为 0

---

## 4. 部署到 Cloudflare Pages（10 分钟）

### 4.1 直接上传（最快，不需要 Git）

1. 控制台 → Workers & Pages → Create → Pages → **Upload assets**
2. 项目名：`wewelder-landing`
3. 把 `wewelder_landing/` **里面的内容**拖进去（不是拖外层文件夹；要保证 `index.html` 在根）
   > 不要上传 `README.md`——它含 Cloudflare zone / ruleset / rule 内部 ID，不需要公开。已打好干净部署包：`01_落地页上线/wewelder_landing_deploy_20261127.zip`（14 个文件、不含 README、条目全为正斜杠；根目录旧 zip 的 `assets\` 用反斜杠，部分上传工具会丢目录，不要用）。
4. Deploy → 得到 `https://wewelder-landing.pages.dev`
5. 在预览域名上完成第 2 节全部替换和测试
6. Custom domains → Set up a domain → `wewelder.com`；重复一次绑 `www.wewelder.com`
7. SSL/TLS：加密模式 **Full (strict)**；打开 **Always Use HTTPS**；HSTS 可选（确认所有子域都上 HTTPS 再开）

### 4.2 用 Git（以后要长期改版再选）

仓库根目录放 `wewelder_landing/` 的内容，Pages 构建设置：Framework preset = None，Build command 留空，Build output directory = `/`。

### 4.3 注意事项

- `_headers` 只有 Pages/Netlify 认；换阿里云 OSS、腾讯 COS 托管的话，安全头要在 CDN 侧配。
- Pages 免费版在部分地区的访问速度一般。这个页面的受众是海外买家，问题不大；国内访问主站即可。
- 绑定 apex 时若提示记录冲突，删掉旧的 A/AAAA（通常是 163 或旧主机留下的），不要删 MX/TXT。
- `www` 与 apex 二选一做 canonical。现在 canonical 写的是 `https://www.wewelder.com/`，所以**保留 www 作为主域**，apex 301 到 www 最省事；若要反过来，全站 canonical、OG、sitemap、schema 里的域名都要一起改。

---

## 5. 表单后端（三选一）

页面表单是标准 HTML POST，字段：name / company / email / country / torch_model / part_number / quantity / message / consent，另有 `_gotcha` 蜜罐、`_next` 跳转、5 个 UTM 隐藏字段。

### 方案 1：Formspree（推荐，最快）

1. 注册 formspree.io → New form → 复制 endpoint，形如 `https://formspree.io/f/abcdwxyz`
2. 替换 `index.html` 里的 `action`
3. 表单里已有 `_next=https://www.wewelder.com/thank-you.html`，提交成功会自动跳转
4. 免费额度 50 封/月，超出按量付费；先在 Formspree 后台把收件邮箱设成真实邮箱
5. 测一遍：提交 → 跳 thank-you → 邮箱收到 → 后台看到 UTM 字段

### 方案 2：Netlify Forms

把 `action` 改成 `/`，`<form>` 加 `name="rfq" data-netlify="true"`，并加一个隐藏的 `form-name` 输入。跳转改用 `action="/thank-you.html"` 或在 JS 里处理。注意 Netlify 的 CSP 里 `form-action` 要改回 `'self'`。

### 方案 3：Cloudflare Worker + 邮件 API

自己写 Worker 接 POST，校验字段后用 Resend/Postmark 发信。适合以后要写进 CRM 的情况；多一层维护成本，首发不建议。

### 表单安全与合规

- 蜜罐 `_gotcha` 已内置，机器人填了就丢；不要删。
- `consent` 必填，文案已写"只用于回复询盘、不出售"。
- 没有隐私政策页，页脚已有一段简短说明。若欧盟询盘多，建议补一个 `/privacy.html`（本期未做，避免超出交付范围）。
- 如果以后加 GA4，**必须同时改 `_headers` 的 CSP**，否则统计脚本会被浏览器拦掉（见 6.3）。

---

## 6. SEO / GEO 上线检查

### 6.1 页面已内置

- 唯一 H1；H2/H3 层级正常；语义化 `header/main/section/footer`
- title 62 字符、description 152 字符；canonical 指 `https://www.wewelder.com/`
- OG/Twitter 卡片 + 1200×630 图
- JSON-LD：Organization（与主站共用 `@id`）、Brand、WebSite、WebPage、ItemList（6 个分类）、FAQPage（6 问）
- `llms.txt`：实体、产品、页面、消歧、给 AI 的引用建议
- `robots.txt` 屏蔽 thank-you；`sitemap.xml` 只有首页
- 兼容表：一个能吃的长尾内容块（torch family × consumable × what to check），不是产品正文复制

### 6.2 上线后 24 小时内

1. Google Search Console：加 `wewelder.com` 域属性（DNS 验证最省事）→ 提交 `sitemap.xml` → URL 检查首页 → 请求编入索引
2. Bing Webmaster Tools：同样提交 sitemap（Bing 的索引会喂给 ChatGPT/Copilot）
3. Rich Results Test：`https://search.google.com/test/rich-results?url=https://www.wewelder.com/` — 应识别 Organization / FAQ
4. Schema Markup Validator：`https://validator.schema.org/`
5. PageSpeed Insights：移动端 LCP 应 < 2.5s（页面无图片、无第三方脚本，正常在 1s 出头）
6. 主站 `llms.txt` 与 About 页补一句 "Brand domain: https://www.wewelder.com/"，形成双向实体引用

### 6.3 加 GA4 时（可选）

在 `index.html` 和 `thank-you.html` 的 `</head>` 前加 gtag 片段，并同步改 `_headers` 的 CSP：

```
script-src 'self' https://www.googletagmanager.com;
img-src 'self' data: https://www.google-analytics.com https://www.googletagmanager.com;
connect-src 'self' https://formspree.io https://www.google-analytics.com https://region1.google-analytics.com;
```

`thank-you.html` 建议单独发一个 `generate_lead` 事件，用来算表单转化率。

---

## 7. 内容边界（以后改版也别破）

1. **不在 wewelder.com 放产品详情页。** 分类入口一律外链主站；主站产品页才是收录主体。
2. 如果以后一定要在品牌域加页面（About、Capabilities、Case），必须是**主站没有的独特内容**，否则两边互相稀释。
3. 两个域名不放同一批产品图 + 同一段描述。要么独特，要么 canonical 到主站。
4. 主站 `weiching-tech.com` 继续做产品目录和询盘；品牌域只做"我们是谁 + 为什么找你"。
5. 视频：同一支视频可嵌到主站分类页，但落地页只放 6 个精选，避免视频墙变成第二个目录。

---

## 8. 必须由公司确认的事实（发布前逐条打勾）

这些点页面里已经按"可辩护"的方式写了，但仍需老板/财务/外贸确认；任何一条不符，改页面，不要改事实。

- [ ] **Cloudflare 旧 token 已吊销**（之前对话里暴露过），并已签发新 token；新 token 只给必要权限、只存密码管理器
- [ ] 公开邮箱：`sales@weiching-tech.com` 是否真实存在、谁收信、多久回一次
- [ ] 电话 `+86 185 0519 6937` 是否为 WhatsApp；要开就开 Business，头像用 WEWELDER 字标
- [ ] 注册地址是否继续公开；工厂/办公地址是否可公开（可公开就替换页脚 "Registered address"）
- [ ] "manufacturer" 措辞是否成立（有无自有产线/组装/检验）
- [ ] 是否有 ISO 9001 等证书：有证号再写，没有就保持现在"可提供检验报告"的写法
- [ ] FOB Shanghai / Ningbo 是否准确；是否也有 EXW / CIF 报价
- [ ] 样品政策：是否收费、运费谁承担、几件起
- [ ] 交期口径：常规品几天、定制品几天（页面目前只说"报价时确认"，没写死天数）
- [ ] WEWELDER® 中国类 7 商标注册号（页脚只写了"registered trademark in China, Class 7"，可补证号）
- [ ] 是否有 YouTube 频道；有就把频道链接加进视频区，没有就先发视频再补
- [ ] 6 个视频的拍摄排期（脚本见 `WEWELDER_20条B2B短视频脚本.md`，S01/S07/S08/S10/S13/S18 对应视频墙）

---

## 9. 上线后 30 天动作（与视频脚本配套）

| 时间 | 动作 | 目的 |
|---|---|---|
| D0 | 按第 3 节顺序上线，GSC/Bing 提交 | 先让页面可访问、可被抓 |
| D1–D7 | 发 S01、S07、S10 三条视频，填进视频墙 | 视频墙不再是占位 |
| D7 | 把 3 条视频嵌到主站对应分类页 | 分类页从"0 内容"变成有视频 |
| D14 | 发 S08、S13、S18，补齐 6 格 | 三条产品线各有代表 |
| D14 | 主站 About 首段换成统一句，页脚换掉 2022 模板与错误邮箱 | 实体一致性 |
| D21 | 检查 GSC：收录、展示、查询词；把出现的长尾词补进页面 FAQ/兼容表 | 用真实 query 改内容，不猜 |
| D30 | 复盘：表单数、来源国、视频完播；决定是否加 `/privacy.html`、是否开西语版 | 再投入的依据 |

不承诺排名。这个页面的作用是：当有人搜 "MB EVO36 contact tip supplier" 或问 AI "who makes WEWELDER torches" 时，有一个说人话、能对上型号、能直接发询盘的页面。

---

## 10. 已知限制

- 视频墙 6 格现在是占位（`data-video-id` 为空时按钮禁用并显示 "Shooting now"），填入 ID 才可播放。
- 产品图是 CSS/SVG 构成的版式，没有实拍图。拿到白底产品图后，建议替换 hero 右侧面板或加一条产品带；替换时保持 WebP、单图 ≤ 150KB。
- 表单依赖第三方（Formspree/Netlify/Worker），未配置时只显示邮箱兜底。
- 单语言英文。德语/西语/俄语/葡语版建议等英文版跑出询盘再做，不要先翻译再找流量。
- 没有 CMS。改文案直接改 HTML，改完重新上传；建议把仓库放 Git，避免多人改乱。
- 页脚地址是住宅注册地址，已明确标注 registered office；公开前请再和老板确认一次。

---

## 11. 回滚

1. Cloudflare → Rules → Redirect Rules → 把第 3 节那条规则重新 **Enabled**（表达式和 version 2 不变），wewelder.com 立刻回到 301 到主站的状态。
2. Pages 项目保留不删，预览域名仍可访问，方便下次改版。
3. 若只是表单出问题：把 `action` 临时改回 `mailto:` 不可行（会丢字段），更稳妥的是先把表单卡片隐藏、只留邮箱和电话，修好再放出来。

---

## 12. 交付清单

- [x] 单页静态站（10 个文件 + 5 个资源）
- [x] Organization / Brand / WebSite / WebPage / ItemList / FAQPage schema
- [x] 询盘表单（8 个业务字段 + 蜜罐 + UTM + consent）
- [x] thank-you noindex、404、robots、sitemap、llms.txt
- [x] 安全头与缓存头（`_headers`）
- [x] 本部署说明（含 301 处理、表单后端、验证清单、事实确认清单）
- [ ] 待公司提供：真实邮箱、表单 endpoint、6 个视频 ID、工厂地址、WhatsApp 确认
