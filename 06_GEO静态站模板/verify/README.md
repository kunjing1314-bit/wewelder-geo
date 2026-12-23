# GEO 站验证环境 · GSC / Bing Webmaster

目标：`https://geo.wewelder.com/` 能被 Google Search Console 和 Bing Webmaster Tools 验证。

## 已具备的条件

| 条件 | 状态 |
|---|---|
| 站点根目录可放任意静态文件 | ✅ Cloudflare Pages |
| `robots.txt` 不拦验证文件 | ✅ 只有 `Disallow: /404.html` |
| `sitemap.xml` 可提交 | ✅ 16 条 clean URL |
| Cloudflare DNS 写权限 | ✅ API Token（Pages + DNS，7 天） |
| 发布脚本 | ✅ `05_外包对照/_publish_verify_file.mjs` |
| DNS TXT 脚本 | ✅ `05_外包对照/_add_dns_txt.mjs` |

## GSC 验证（二选一）

### 方案 A：DNS（推荐，最稳）

1. 在 GSC 点“添加资源” → **域名** → 输入 `geo.wewelder.com`。
2. 验证方式选 **DNS**。
3. 复制 GSC 给出的 TXT 值，形如：
   ```
   google-site-verification=xxxxxxxxxxxxxxxx
   ```
4. 把这一整串发我；我用脚本加到 Cloudflare：
   ```powershell
   $env:CF_API_TOKEN = "<你的 Cloudflare Token>"
   node 05_外包对照\_add_dns_txt.mjs geo.wewelder.com "google-site-verification=..."
   ```
5. 等 1–5 分钟，回 GSC 点“验证”。

> Cloudflare 里记录名显示为 `geo`，类型 TXT，内容就是整串 `google-site-verification=...`。

### 方案 B：HTML 文件（GSC 只给 URL 前缀属性时）

1. GSC 添加 **URL 前缀** `https://geo.wewelder.com/`。
2. 选 **HTML 文件** 验证，下载得到 `google<hash>.html`。
3. 把文件发我（或把文件名+内容发我）。
4. 我发布到根目录：
   ```powershell
   $env:CLOUDFLARE_API_TOKEN = "<你的 Cloudflare Token>"
   node 05_外包对照\_publish_verify_file.mjs C:\path\to\google<hash>.html
   ```
5. 回 GSC 点“验证”。

## Bing Webmaster Tools 验证

1. BWT 添加站点 `https://geo.wewelder.com/`。
2. 验证方式选 **XML 文件**，下载 `BingSiteAuth.xml`（或复制内容）。
3. 把文件发我（或内容发我），我发布：
   ```powershell
   $env:CLOUDFLARE_API_TOKEN = "<你的 Cloudflare Token>"
   node 05_外包对照\_publish_verify_file.mjs C:\path\to\BingSiteAuth.xml
   ```
4. 确认 `https://geo.wewelder.com/BingSiteAuth.xml` 返回 200 后，回 BWT 点“验证”。

> BWT 也支持“从 GSC 导入”。如果你先把 GSC 验证好，BWT 里可直接选 Import from Google Search Console，省一步。

## 提交 sitemap

验证通过后，两边都提交：
```
https://geo.wewelder.com/sitemap.xml
```

## 自检

```powershell
node 05_外包对照\_check_verify_env.mjs
```

会输出：`robots.txt`、`sitemap.xml`、`BingSiteAuth.xml` 的状态，以及 `geo.wewelder.com`/`wewelder.com` 的 TXT 记录。
