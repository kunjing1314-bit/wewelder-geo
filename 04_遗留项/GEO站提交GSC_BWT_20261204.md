# GEO 站提交 GSC / Bing Webmaster · 2026-12-04

## 结论

- **GSC 已完成**：`wewelder.com` 已作为 **域名属性**（`sc-domain:wewelder.com`）验证；域名属性自动覆盖 `geo.wewelder.com`，无需再单独验证 geo 子域。
- **站点地图已提交且读取成功**：`https://geo.wewelder.com/sitemap.xml` → GSC 状态 **成功，16 个网址**。
- **BWT 未完成**：默认 Chrome 9222 未登录 Microsoft，当前无法代操作；需要登录后提交 sitemap 或从 GSC 导入。

## 证据

| 检查 | 结果 |
|---|---|
| GSC 资源 `sc-domain:wewelder.com` | 可打开「概述/站点地图」，已通过域名验证 |
| GSC 站点地图 `https://geo.wewelder.com/sitemap.xml` | 已提交；约 1 分钟后状态=成功，已发现 16 个网址 |
| Googlebot UA 抓 sitemap | HTTP 200，`application/xml`，2,014 字节 |
| `https://geo.wewelder.com/robots.txt` | 200，`User-agent: * Allow: /`，未拦 Googlebot |
| `https://geo.wewelder.com/` | HTTP 200，不跳转，canonical 自指 |

## 说明

- 之前尝试的 `geo.wewelder.com` URL 前缀资源仍处于“未验证”。因为域名属性已经覆盖，**可以删除，也可以保留不管**，不影响 geo 页收录。
- 为 URL 前缀验证下载的 `google1e242257e4304e55.html` 已用不到；如需清理，删除本地 Downloads 中该文件即可，线上未发布。
- 不需要再加 DNS TXT；域名属性的验证已由用户完成。

## BWT 待办（需用户登录 Microsoft）

登录后二选一：

1. 直接添加 `https://geo.wewelder.com/`，提交 sitemap：
   ```text
   https://geo.wewelder.com/sitemap.xml
   ```
2. 在 BWT 使用 **Import from Google Search Console**，先导入 GSC 资源，再提交同一 sitemap。

登录后如果希望我代操作，只需要让默认 Chrome 保持 BWT 登录态；我不需要也不保存密码。

## 后续

- **收录检查**：2026-12-04 已用 GSC 网址检查，`https://geo.wewelder.com/` 状态=“网址尚未收录到 Google / Google 无法识别此网址”，符合新站状态；已点「请求编入索引」，提示“已将网址添加到优先抓取队列中”。
- 已请求收录：`https://geo.wewelder.com/`、`/guides`、`/guide-mig-torch-consumables`。
- `site:geo.wewelder.com` 当前 0 条；`site:wewelder.com` 只返回旧 `www.wewelder.com`。新站收录需数天到数周，不是故障。
- 1–2 天后在 GSC「网页」查看 geo 站是否开始出现索引；在「站点地图」确认 16 条无错误。
- BWT 搜索性能数据需 48 小时后才可见。
- 2–4 周后复测 GEO 引用基线（官网/镜像/仿冒出现次数）。
- 详细证据见 `04_遗留项/GSC_geo站收录检查_20261204.md`。
