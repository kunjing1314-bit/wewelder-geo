# WhatsApp 企业号内容设置指导（WEWELDER / 常州卫承机械）

> 号码：**+86 18505196937** ｜ 邮箱：sales@weiching-tech.com ｜ 主站：https://www.weiching-tech.com
> 用途：把 WhatsApp 变成第二个"落地页"——客户在 Google/AI 里找到你、加你 WhatsApp 后，第一眼看到的商业资料和自动回复，决定他是否留下询盘。

---

## 一、先确认账号类型

用 **WhatsApp Business（商家版）** App，不是普通 WhatsApp。

- 如果 18505196937 现在还绑的是普通 WhatsApp，需要做「个人版 → 商家版」迁移（设置里有"切换到商业账号"，聊天记录可保留）。
- 一个号码只能绑一种，不能同时。

---

## 二、商业资料（Profile）——客户第一眼，最重要

| 字段 | 填写内容 | 说明 |
|---|---|---|
| 公司名称 | **WEWELDER (Changzhou Weicheng Machinery Co., Ltd.)** | 品牌名在前，公司名在后 |
| 类别 | 制造业 / 工业设备 / 焊接设备 | 选系统里最接近的 |
| 描述 | `Welding torches & consumables manufacturer in Changzhou, China. MIG / TIG / plasma torches, contact tips, gas nozzles, liners.` | 139 字符内，一句话讲清：产品 + 产地 + 定位 |
| 地址 | 〔工厂实际地址，待你确认〕 | 用工厂地址，别用注册的住宅地址 |
| 邮箱 | sales@weiching-tech.com | 与网站一致 |
| 网站 | https://www.weiching-tech.com | 主站 |
| 营业时间 | Mon–Sat 08:30–17:30 (GMT+8) | 按实际 |

> ⚠️ 商业资料和网站的 Organization schema、Google 商家资料三处必须**完全一致**（公司名/邮箱/网站/地址），这是 GEO 实体一致性的核心。

---

## 三、自动化消息（省人力，秒回）

### 3.1 问候语（Greeting Message）
客户**第一次**发消息时自动弹出。建议用英文（外贸客户为主），可中英双语：

```
Hi! Thanks for contacting WEWELDER® — a welding torch & consumables
manufacturer in Changzhou, China. Please send the model or part number
you need (MIG / TIG / plasma), and our team will reply shortly.

您好！感谢联系 WEWELDER®（常州卫承机械）。我们是焊接焊枪与易耗件
制造商（MIG/TIG/等离子）。请告知所需型号或料号，我们会尽快回复。
```

### 3.2 离开消息（Away Message）
非工作时间自动回复：

```
Thanks for your message. We're currently offline (Mon–Sat 08:30–17:30
GMT+8). Please leave your model / part number and email, and we'll reply
within 1 business day.
```

### 3.3 快捷回复（Quick Replies）——预设常用答复

| 关键词 | 快捷回复文案 |
|---|---|
| 报价 / quote | `Please send the part number, quantity and destination port. We'll quote within 24 hours.` |
| 交期 / lead time | `Standard lead time: samples 3–5 days, bulk order 15–25 days after deposit.` |
| 样品 / sample | `Samples available — we'll send by DHL/FedEx. Please confirm the item and address.` |
| 目录 / catalog | `Full catalog and specs: https://www.weiching-tech.com` |
| MOQ | `MOQ depends on the item; most consumables start from 1,000 pcs. We also support mixed orders.` |

---

## 四、产品目录（Catalog）

- 上传核心产品：**照片 + 名称 + 描述 + 链接**（价格可留空）。
- 优先级：MIG 焊枪 → TIG 焊枪 → 等离子焊枪 → 导电嘴 → 气体喷嘴 → 内衬管 → 电极。
- 每个产品的链接指向 weiching-tech.com 对应产品页（带 slug 的，如 `/products/Binzel-Style-AUT-36KD-Swan-Neck.html`）。

---

## 五、标签（Labels）+ 状态（Status）

- 标签：`新询盘` / `已报价` / `已下单` / `老客户` / `待跟进`（分类管理客户）。
- 状态：定期更新一句（如 `New MIG torch models now in stock`），客户会看到你的动态。

---

## 六、三处一致性核对（GEO 关键）

| 位置 | 公司名 | 邮箱 | 网站 |
|---|---|---|---|
| WhatsApp 商业资料 | WEWELDER (Changzhou Weicheng Machinery) | sales@weiching-tech.com | weiching-tech.com |
| 网站 Organization schema | Changzhou Weicheng Machinery Co., Ltd. | sales@weiching-tech.com | weiching-tech.com |
| Google 商家资料（如有） | 同上 | 同上 | 同上 |

三处一致，AI（ChatGPT/Gemini）才会把「WEWELDER = 常州卫承机械 = 这个网站 = 这个电话」认成一个实体，这是 GEO 引用正确性的地基。
