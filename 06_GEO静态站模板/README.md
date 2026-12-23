# GEO 静态站模板 · 2026-12-04

配套方案：`../04_遗留项/GEO静态站域名方案_20261204.md`
配套验收：`../04_遗留项/GEO静态站上线验收包_20261204.md`

| 文件 | 放哪里 | 说明 |
|---|---|---|
| `llms.txt` | 站点根 `/llms.txt` | AI 抓取说明；部署前把 `geo.wewelder.com` 换成实际域名，删掉末尾“使用说明” |
| `robots.txt` | 站点根 `/robots.txt` | 允许 GPTBot/ClaudeBot/PerplexityBot 等；sitemap 指向实际域名 |
| `organization.json` | 首页 JSON-LD | 内容粘进 `<script type="application/ld+json">`；`logo`/地址按实际补 |
| `head模板.html` | 参考 | title/description/canonical/OG/JSON-LD 的写法 |
| `页面正文模板.md` | 参考 | 首页/产品/MIG/TIG/等离子/OEM/联系 7 页正文，可直接改 |

## 三条原则

1. `geo.wewelder.com` 独立 200，不 301 到主站。
2. 每个页面 canonical 自指，不 canonical 到主站（除非页面是主站内容的重复页）。
3. 只做实体页 + 品类页，不复制主站产品页。

## 上线前替换

- 全站 `geo.wewelder.com` → 实际域名（如果不用这个子域）。
- `organization.json` 的 `logo` 改成真实可访问图片；地址目前只写城市/省/国家，若要写街道地址，必须与主站 schema 一致。
- `llms.txt` 的 Key pages 只保留真实存在的页面。
