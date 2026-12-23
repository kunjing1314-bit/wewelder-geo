# Organization sameAs 核对 · 2026-12-01

> 目的：Organization schema 的 `sameAs` 是 AI/搜索做实体消歧的关键信号。核对现在填了什么、是否可用。

## 一、当前值（首页 JSON-LD 原文）

```json
"sameAs": [
  "https://www.linkedin.com/company/wewelder/",
  "https://www.youtube.com/@wewelder",
  "https://www.wewelder.com/"
]
```

## 二、可达性实测

| URL | 本机结果 | 判断 |
|---|---|---|
| `https://www.linkedin.com/company/wewelder/` | HTTP **999**（Request denied） | LinkedIn 反爬，**不能据此断定页面不存在**；需人工无痕窗口验证 |
| `https://www.youtube.com/@wewelder` | 连接失败/超时 | 本机网络无法访问 YouTube，**不能据此断定频道不存在**；需人工验证 |
| `https://www.wewelder.com/` | apex **301 → https://www.weiching-tech.com/**；www 从本机 curl 超时，Invoke-WebRequest 跟随跳转后落到主站 | 不是独立页面，是品牌域名入口；作为 `sameAs` 价值低 |

补充：`https://wewelder.com/` 返回 301，`Location: https://www.weiching-tech.com/`；DNS 仍为 Cloudflare（104.21.83.239 / 172.67.183.117）。P0 的“301 入口”状态未变。

## 三、结论

1. `sameAs` 里真正有外部权威价值的是 **LinkedIn + YouTube**；两者都需要人工确认“页面存在且信息与官网一致”。
2. `wewelder.com` 目前是 301 到主站，把它放进 `sameAs` 等于“指向自己”，对实体消歧帮助很小。建议：
   - 若 wewelder.com 将来做独立品牌页 → 保留；
   - 若继续 301 → 从 `sameAs` 移除，换成阿里国际站店铺/微信公众号/行业目录等真实外部资料页。
3. 不要为了“填满 sameAs”放不存在的链接；错误的 sameAs 比空着更伤实体可信度。

## 四、建议的最终形态（待你确认外部页后）

```json
"sameAs": [
  "https://www.linkedin.com/company/wewelder/",
  "https://www.youtube.com/@wewelder",
  "https://<阿里国际站店铺或其它真实外部资料页>/"
]
```

> 前置：人工打开 LinkedIn/YouTube 确认可访问、简介与 `品牌实体标准文案_20261201.md` 一致；阿里店铺 URL 由你提供。

## 五、验收

- [ ] LinkedIn 公司页存在，About 含 `WEWELDER` + `Changzhou Weicheng Machinery`
- [ ] YouTube 频道存在，简介含官网链接
- [ ] `sameAs` 至少 2 个真实外部页，0 个 404/空页
- [ ] 若 wewelder.com 仍 301，则从 sameAs 移除

---

*关联：`04_遗留项/品牌实体标准文案_20261201.md`、`04_遗留项/官网实体页核对_20261201.md`、`02_主站止血/状态.md`。*
