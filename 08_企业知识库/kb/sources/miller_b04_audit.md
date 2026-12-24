# Miller / Weldcraft B04 补充维护记录（2026-12-24）

## 来源与范围

- 来源：用户提供的 Miller / Weldcraft《Accessories & Consumables》官方 PDF，共 106 页；文件内容 SHA-256 为 `7e7a62f9c7c763399b022638455d7f8629b32be1a79b2202f67e805ac8b28bf3`，与 `brand_documents.json` 中登记的 `B04`（`library/B04.pdf`，状态 PDF）内容一致，因此沿用文档 ID `B04`，不另造来源编号。
- 提取方法：先用 pypdf 提取文本，再以 MuPDF 页文本复核多列表格，并对多栏表格、跨行分组和多行表头用 PDF 页渲染图复核。逐条把件号、描述、适用系列、规格与指定 PDF 页码原文核对；带脚注上标的件号只在相邻官方页或该页渲染图能独立确认时接受。
- 本轮范围：补充原知识库中缺失、能直接读出的 MIG/MAG 焊枪后台件与耗材、TIG 钨极、手持等离子割炬耗材。**不是对 106 页的逐页全量转录**；未纳入字段无法可靠对齐的附图页、操作说明、认证/安全文字和 PPE（个人防护）行，也不把这些空白解释为“该品牌没有此产品”。部分型号之间共用同一张耗材图或套装说明：只按官方图/脚注明示的范围记录，不扩展到未明示的型号。
- 写入字段：`brand_products.json` 的 10 列原始数组。新增行均为 `source_type=Catalog`、`document_id=B04`，页码保留在数组第 8 列。

## 核对后的修订与排除

逐条与官方页渲染图复核后，对起草清单做了以下修正；最终净新增为 **138 行**，不是初稿的 140 行：

- **排除 2 条不适用编号**：`087300` 在 p34 的 Value Multi-Turn 规格中明确标注 `.023 in (0.6 mm) - N/A`；`187118` 在 p30 的重型锥形导电嘴标题下明确标注 `- N/A`。这两个值不是可用的参考件号，已从数据中删除，不生成 WCH 标签。
- **修正 5 条原有记录**：`176793`、`176794`、`176797`、`187117` 的适用系列由宽泛的 `M-Series` 改为官方标题所示的 `M-25 / M-40`；`246372` 的适用系列改为 `M-10/M-15/M-100/M-150`，描述修正为 `Nozzle, slip type, .500 in (12.7 mm) orifice, flush copper; 169715 brass optional`（清除原文 OCR/拼写错误 `orf`，按 p29、p32 核对）。
- **新增行的纠错**：`D-M100` 是本轮真实新增行（HEAD 中不存在），适用系列由初稿误写的 MDX-250 纠正为官方 p28 表头所示的 `MDX-100`；`4623RM`、旧有 `246372` 等草稿中的内部推断规格被清除或改为原文可证的值。没有把“由件号或外形推测”的尺寸保留为原文规格。
- **不把草稿当事实**：新增行的 `compatible_equipment` 仅保留官方表头、分组标题、脚注或专有列所示的系列/适用条件；无独立原文依据的规格留空。跨品牌共享 GIN 只表示原装编号字符串相同，不代表适配或互换。

## 净新增数量（138 行）

| PDF 页 | 工艺 / 品牌 | 新增行数 | 内容 |
|---:|---|---:|---|
| 27 | Miller MIG | 3 | MDX-250：标准/重型分流器、颈部绝缘体 |
| 28 | Miller MIG | 2 | MDX-100：无气保护喷嘴、分流器 |
| 30 | Miller MIG | 2 | M-Series：M-25 / M-40 锥形喷嘴（`176243`、`178386`） |
| 31 | Miller MIG | 9 | M-25 / M-Series：滑动喷嘴、导电嘴、药芯/铝线导电嘴 |
| 32 | Miller MIG | 1 | M-10 / M-15 / M-100 / M-150 药芯焊丝喷嘴（`226190`） |
| 33–34 | Miller MIG | 37 | Roughneck FasTip 重型/超重型/锥形/Value Multi-Turn 导电嘴，以及分流器、橡胶绝缘体 |
| 35–36 | Miller MIG | 17 | Ironmate FC-1150 / FC-1260 / FC-1260LM 绝缘喷嘴、导电嘴、鹅颈导管 |
| 49–52 | Miller Plasma | 24 | XT30 / XT40 / XT60、ICE-12C / ICE-25C / ICE-27C 核心割炬耗材 |
| 54、56 | Miller Plasma | 27 | ICE-50C / ICE-55C 与 ICE-60T 核心割炬耗材 |
| 87 | Weldcraft TIG | 16 | 2% Ceriated、2% Lanthanated、Pure、Rare Earth 钨极（10 支/包，175 mm） |
| **合计** |  | **138** |  |

- 分品牌/工艺：Miller MIG **71** 行、Miller Plasma **51** 行、Weldcraft TIG **16** 行；Miller 共 122 行，Weldcraft 16 行。
- 净新增的 MIG/TIG 共 **87 条**（71 + 16）按现有确定性规则纳入 WCH 映射；Plasma 属当前非 GIN 范围，保留原始行供检索与后续扩展。
- 数据文件从 2,061 行增至 2,199 行（+138）。HEAD 中原有 134 条 Miller/Weldcraft B04 记录，其中 5 条按官方页更正字段，其余不变；当前 Miller/Weldcraft B04 共 272 条。

## 派生数据与对账

已运行 `site/tools/build_wch_map.mjs` 重新生成 WCH 映射，并在更新构建器/检查器的数量断言后运行 `site/tools/build.mjs` 与 `site/tools/check.mjs`。以下数字必须一致：

| 指标 | 维护前（HEAD） | 维护后 |
|---|---:|---:|
| `brand_products.json` 行数 | 2,061 | 2,199 |
| WCH 源总行数 `sourceRows`（含 ESAB 157） | 2,218 | 2,356 |
| WCH 输入 MIG/TIG 行 `inputRows` | 1,990 | 2,077 |
| WCH `ignoredRows`（Plasma/PPE） | 210 | 261 |
| `deferredFallbackRows` | 18 | 18 |
| 公开六列索引行数 | 2,214 | 2,352 |
| WCH mapping 数 `uniqueMappings` | 1,986 | 2,073 |
| MIG mapping | 1,130 | 1,201 |
| TIG mapping | 856 | 872 |
| ESAB mapping（含在 MIG/TIG 中） | 139 | 139 |
| 不同 GIN 字符串 `distinctWchReferences` | 1,914 | 2,001 |
| 公开索引 GIN 留空行 | 228 | 279 |
| 公开索引 Plasma 行 | 183 | 234 |

- 对账关系：`sourceRows` 2,356 = `inputRows` 2,077 + `ignoredRows` 261 + `deferredFallbackRows` 18；`uniqueMappings` 2,073 = `inputRows` 2,077 − 合并重复 4。公开索引 2,352 行 = 2,073 行有 GIN + 279 行留空（261 Plasma/PPE + 18 ESAB 回退）。
- WCH 仅做格式确定性映射：`WCH {原始编号}`，不为 Plasma 分配 GIN。87 条新增映射全部保留 `source_records`（含 1 基 `source_index` 与完整 `raw_record`），可沿 B04 页码复查。
- 新增 MIG/TIG 记录按规则获得 GIN，原始件号中的前导零、点号、连字符、字母大小写等按原样保留，例如 `WCH 000067`、`WCH 206191`、`WCH WC040X7`。编号只是公开识别标签，不是适配、互换、库存或量产声明。
- 未新增 ESAB 行；原 18 条 fallback 行和 ESAB 139 条映射边界不变。共享 GIN 仍为 63 个字符串、135 条 mapping。
- 源数据与生成产物的关系：`brand_products.json` 是输入；`wch_cross_reference.json/.csv`、`site/data/wch-cross-reference.json/.csv`、`site/data/reference-index.json` 与静态 `products.html` 是派生输出，不手改。

## 复核重点与已知边界

- 件号前导零、字母数字混合与连字符：`000067`、`000068`、`000069`、`087299`、`WC040X7` 等均保留；被排除的 `087300`、`187118` 不在数据或 WCH 映射中。
- 不混淆同名但尺寸/包装不同的耗材：如 `223016`（10 支/包）与 `206186`（25 支/包）；`223200` 与 `206190`。
- 不将“同一编号在多个系列表中出现”擅自解释为跨系列通用；`compatible_equipment` 只记录官方页明示的系列或适用条件。例如 XT40 与 XT30/XT60 的共享耗材仅按官方套装脚注/附图所列范围记录，不推断为其他未列型号通用；ICE-60 仅记录核心列出的系列，未扩展至可能共用同一 torch family 的其他列。
- 原文未列出的尺寸、认证、适配或性能不做补写；`specifications` 只转写所给参数（如线径、孔径、伸出量、电流、材质、包装数量）。原文明确 `N/A`、仅出现于目录标题而无独立确定件号对应关系的值不纳入。
- 本轮是面向已确认可对齐字段的补充与纠错，不是对全部 106 页的穷尽性质量声明，也不替代官方最新目录或工程选型核实。
