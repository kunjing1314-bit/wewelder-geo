# Google Ads 接入：Google 代码（GTM/GA4）核验（2026-12-22）

> 起因：用户提供 Google Ads 建广告流程截图（「通过衡量转化情况来提高投资回报率」），询问"如何把这个代码添加进我们的网站？用于发布 google 广告"。
> 结论：**代码已经在网站上并正常工作，不需要再添加。** 保持选中「使用在您的网站上找到的 Google 代码」继续即可；切勿选「手动添加」重复贴代码。

## 一、截图显示的信息

- 页面：您的广告将在接受审核后投放 / 通过衡量转化情况来提高投资回报率。
- 已选中：**使用在您的网站上找到的 Google 代码**——"使用在 `http://weiching-tech.com` 中检测到的容器来完成设置，而无需更改您网站的源代码"。
- 检测到的容器：名称 `weiching`，状态「已添加到网站中」，ID：`GTM-KW85DVD5`, `G-T75DTHV2Y4`，目标账号：`weicheng`。
- 另有「手动添加」选项（不要选）；底部「显示更多选项」。

## 二、实测证据（2026-12-22，只读）

| 检查 | 结果 |
|---|---|
| `GET https://www.weiching-tech.com/` | HTTP 200，506,402 字符；`<head>` 中有 `googletagmanager.com/gtm.js?id=GTM-KW85DVD5` |
| 外贸通后台注入点 | 首页内嵌 `thirdPartyCodeInfo.thirdPartyCodeHead` 含 GTM 代码 + msvalidate meta，说明是后台「第三方代码 → 头部代码（Head）」全站注入，不是装修模块 |
| 其他页面 | `/site-page/2e20a3b504a74b56.html`、`/support.html`、`/thank-you.html` 均含 GTM（`sitemap.xml` 非 HTML 不含属正常） |
| GTM 容器 `gtm.js?id=GTM-KW85DVD5` | HTTP 200，558,404 字节；含 GA4 `G-T75DTHV2Y4`；**无 `AW-` 数字 ID、无旧版 `UA-`、无 WhatsApp 点击追踪** |
| 无头 Chrome 打开首页 | `gtm.js` 200；`google_tag_manager` 存在 `GTM-KW85DVD5`；`dataLayer` 有 `gtm.dom`/`gtm.load`；GA4 上报 `POST google-analytics.com/g/collect?...tid=G-T75DTHV2Y4...` 返回 **204** |
| Google Ads 请求 | 未出现（容器内目前只有 GA4 Google tag，没有 Ads 转化标签） |

### 后台「第三方代码 → Head」当前内容（解码后）

```html
<script async src="https://www.googletagmanager.com/gtm.js?id=GTM-KW85DVD5"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
</script>
<meta name="msvalidate.01" content="7283DAE08766D3738554EEAD489993C1" />
```

> 页面源码里看不到 `G-T75DTHV2Y4` 是正常的：GA4 测量 ID 配在 GTM 容器内部。
> 备注：`thirdPartyCodeHead` 里 `msvalidate.01` 与历史记录一致（Bing 验证曾误放 Body，现 Head 里仍有一份，无害）。

## 三、现在该怎么做

1. 在 Google Ads 当前页保持选中 **「使用在您的网站上找到的 Google 代码」** → 点继续/下一步，**不要**选「手动添加」，也不要再往网站贴 GTM 或 gtag.js（官方：每页只放一份 Google tag，重复安装会重复计数/冲突）。
2. 按向导选定要衡量的转化动作（例如网站询盘表单提交、潜在客户）。目前可用的真实转化入口：
   - `/support.html`：平台自带询盘表单 `form#contact-pop`（"Leave your information and we will contact you"，提交按钮 "Submit now"）；
   - 表单提交成功后的 `/thank-you.html`（THANK_YOU 类型页；注意其 title 历史问题 "Thank you - undefined"，不影响加载 GTM）。
3. 保存后进 Google Ads「转化」里确认状态为"正在记录/已启用"；新转化通常需要数小时到 48 小时才有数据。
4. 若 Google Ads 后续自动往 GTM 容器写入 Ads 转化标签或提示发布容器：到 GTM 账号（容器 `GTM-KW85DVD5`）发布一次即可，**无需改网站源代码**。若向导给出 `AW-XXXX` 独立代码，也建议在 GTM 容器里加 Google Ads 标签，不要直接贴到外贸通 Head。

## 三点五、发布时弹出的「更新您的跟踪代码管理器账号以继续」（2026-12-22 15:00 用户截图）

弹窗原文：

> 此跟踪代码管理器账号由Google Analytics控制
> 若要继续，请更新此跟踪代码管理器账号，使其可以自行管理用户。当前的所有用户权限都将从Google Analytics复制，并且访问权限级别将保持不变。
> ［更新账号］

含义与判断：

- 点「发布」后出现此弹窗，说明 **Google Ads 正在尝试通过 GTM 容器（GTM-KW85DVD5）设置/关联 Google 代码**；但该 GTM 账号目前是"由 Google Analytics 控制"的模式（用户权限随 GA 走，GTM 不能自己管理用户），Google 要求先把账号升级为自管。
- 按弹窗说明，点「更新账号」只是**更新 GTM 账号的用户管理方式**：现有用户权限从 Google Analytics 复制，访问级别不变；**不改网站源代码、不影响 GA4 现有统计、不是付款/扣费，也不等于广告已发布**。
- 建议：用 GA/GTM 管理员账号登录后点「更新账号」；之后回到流程（可能需再点一次「发布」，也可能自动继续）。
- 若更新后仍被拦：① 确认当前 Google 账号是 GA 账号的管理员；② 登录 tagmanager.google.com → 容器 `GTM-KW85DVD5`，查看是否有待发布的 Google Ads 关联/标签更改并发布；③ 若弹窗报错，记录报错原文。
- 不想动 GTM 账号也可以关掉弹窗不发布；或改走手动路线（Google Ads 目标/转化里单独建转化操作 + 有 GTM 权限的人在容器内加 Google Ads 标签）。
- 15:01 复查：`gtm.js` 仍为 558,404 字节、仍只有 `G-T75DTHV2Y4`、无 `AW-`/`awct`；首页 Head 未变 → 发布尚未成功，Google 也还没改容器。

## 四、口径

- 旧结论"Google Ads 转化未接入（无 AW-）"仍成立：**现有的是 GA4 的 Google tag**，本次步骤就是让 Google Ads 使用这个已检测到的 Google 代码来完成衡量设置。
- 不再重复安装 GTM；保持"每页一个 Google tag"。

---

*核验：2026-12-22 | 公开容器脚本 + 首页源码 + 无头 Chrome 实测 | GTM-KW85DVD5 / G-T75DTHV2Y4*
*关联：`GTM_GA4核验_20261201.md`、`外贸通后台操作手册.md` 动作 7、`状态.md`*
