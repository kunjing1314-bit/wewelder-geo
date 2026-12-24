# WCH MIG/TIG 编号映射

## 用途与边界

本数据集为 MIG/TIG 产品建立可追溯的公开识别交叉引用。`WCH` GIN 是 WEWELDER 知识库的公开识别标签，不是 WEWELDER 或任何第三方品牌的原厂编号本身，也不是内部 ERP 料号。

**免责声明：WCH GIN 是按 `WCH {原装编号}` 生成的公开识别标签，不构成适配、互换、安装、工程验证、库存、量产 SKU 或量产状态证明。不同品牌若原装编号相同，会按规则共享同一个 GIN 字符串，这不代表这些品牌的零件可以互换。任何选型、报价、采购、生产或使用决定前，都必须由工程人员核对原始资料与实际工况。**

## 生成命令

在 `08_企业知识库` 目录下运行，无需安装依赖：

```bash
node site/tools/build_wch_map.mjs
```

输入：

- `kb/sources/brand_products.json`：必需；10 列二维数组，可为 UTF-8 或带 BOM 的 UTF-8。
- `kb/sources/esab_products.json`：可选；采用同样的 10 列二维数组。文件暂缺时脚本正常生成其余数据；文件补齐后执行同一命令重跑即可。

10 列依次为：`part_number`、`brand`、`process`、`product_name`、`compatible_equipment`、`specifications`、`document_id`、`page`、`source_type`、`category_zh`。

只纳入过程字段为 `MIG` 或 `TIG` 且 `part_number_basis` 不是 `fallback_*` 的记录：其他过程计入 `counts.ignoredRows`，标有 `fallback_*` 的目录 SKU 回退行计入 `counts.deferredFallbackRows` 并完整列入顶级 `deferred_fallback_rows`（`wch_reference: null`、`gin: null`），二者都不分配 GIN、不进入 `mappings`。

输出：

- `kb/sources/wch_cross_reference.json`
- `kb/sources/wch_cross_reference.csv`
- `site/data/wch-cross-reference.json`
- `site/data/wch-cross-reference.csv`

两份 JSON 内容一致，两份 CSV 内容一致。站点部署后，机器读取 URL 为 `/data/wch-cross-reference.json`。

## 编号规则（v1.2.0）

唯一格式（GIN）：

```text
WCH {原装编号}
```

- GIN 以 `WCH` 加一个半角空格开头，后面直接拼接原装编号（先做 Unicode NFKC 并去首尾空白，其余字符原样保留，不转大写、不移除点号或连字符）。
  - 例：`030.0145` → `WCH 030.0145`；`10N23` → `WCH 10N23`；ESAB `0366.315.880` → `WCH 0366.315.880`。
- **保留全部分隔符与空格**：`25I-62` 与 `25I62` 是两个不同的原装编号，分别得到 `WCH 25I-62` 与 `WCH 25I62`，绝不合并，也绝不追加哈希后缀。
- **分组键**：`[process, brandIdentity, exactOriginalPartNumber]`。品牌身份 `brandIdentity` 按 NFKC、去首尾空白、合并连续空白并大写比较；`process` 为 `MIG` 或 `TIG`。**不同品牌绝不合并为一条 mapping**，而只是各自拥有独立 mapping。
- **跨品牌共享 GIN**：因为 GIN 只由 `WCH {原装编号}` 组成、不含品牌段，若不同品牌发布完全相同的原装编号，它们的两条 mapping 会拥有相同的 `wch_reference`。生成器将 `shared_cross_brand_reference` 置为 `true` 并在 `counts` 中统计。这种共享是按规则的标签重名，**不证明互换、适配或同源**。若同一 `(process, brandIdentity, exactOriginalPartNumber)` 重复生成两条 mapping，脚本直接报错终止，不会静默覆盖。
- `original_part_numbers` 每条 mapping 恒为 1 个元素（精确的原始编号），`aliases` 为空数组；所有产品名、来源文件和来源记录均在 `source_records` 中合并保留。
- `legacy_wch_reference` 记录旧版 `WCH-{MIG|TIG}-{BRAND}-{NORMALIZED_PART_NUMBER}` 形态的检索别名（不含哈希），**只用于兼容旧查询搜索，绝不在页面 GIN 列显示或作为 GIN 使用**。`normalized_part_number` 字段仅为兼容保留的字母数字大写检索值，不参与 GIN 或分组。
- `source_references` 逐项提供 `value`、`part_number_basis`、`catalog_sku_only` 和 `source_record_count`；映射顶层同时提供 `part_number_basis` 与 `catalog_sku_only`。当前 `mappings` 中所有记录的 `catalog_sku_only` 均为 `false`、`normalization_collision` 均为 `false`、`collision_hash` 均为 `""`。

### 目录 SKU 回退（catalog SKU fallback）处理

`part_number_basis` 从原始行第 6 列 `specifications` 元数据字段 `part_number_basis=...` 解析（缺省为 `source_part_number`）。凡以 `fallback_` 开头的记录（例如 CNAWELD 目录完整 SKU `CNW-MIG-ESAB-MXL201`，或 `0366.395.001-XL` 这类带目录后缀的回退值）都不是已核实的 ESAB 原厂编号：

1. 不为这些行生成 GIN，`mappings` 中不出现 `fallback_*` 来源；
2. 这些行以完整原始行保存在顶级 `deferred_fallback_rows`（含 `source_file`、`source_index`、`original_part_number`、`part_number_basis`、`wch_reference: null`、`gin: null` 与 `reason`）；
3. 在 `site/data/reference-index.json` 与六列静态 HTML 表中，这些行正常出现，但 WEWELDER GINs 单元格留空（`gins: []`）；取得已核实的 ESAB 原厂件号并更新源数据后重跑生成器即可自然获得 `WCH {原厂编号}`。

当前数据下行数对账：`sourceRows`（2,356）= `inputRows`（2,077）+ `ignoredRows`（261，Plasma/PPE）+ `deferredFallbackRows`（18）。脚本对账不相等会直接报错停止。公开六列索引会去除跨文件重复的原始行，因此 `sourceRows` 为 2,356，而公开索引为 2,352 行。

相同输入和生成器版本下，排序、编号、来源顺序与输出内容均确定；`generatedAt` 也会依据 `inputFingerprint` 保留，因此重复运行可得到相同文件。输入或生成器变化时更新时间，但 GIN 始终按上述确定性规则计算。

## JSON schema（供 GPT / 程序读取）

顶级字段：

- `schemaVersion`：输出结构版本（当前 `1.2.0`）。
- `ginFormat`：固定为 `"WCH {original part number}"`。
- `generatedAt`：ISO 8601 生成时间。
- `inputFingerprint`：输入内容与生成器版本的 SHA-256 指纹。
- `counts`：统计信息。
- `disclaimer`：机器可读的英文免责声明。
- `sourceFields`：`source_records[].raw_record` 的 10 列字段顺序。
- `anomalies`：异常明细（v1.2.0 起恒为空数组 `[]`，不再产生规范化碰撞合并）。
- `mappings`：映射数组，主构建和 GPT 应读取此数组（当前 2,073 条）。
- `deferred_fallback_rows`：暂不分配 GIN 的目录 SKU 回退原始记录（当前 18 条，`wch_reference`/`gin` 均为 `null`）。

`counts` 包含：

- `inputRows`：实际分配 GIN 的 MIG/TIG 输入行数（2,077）；`sourceRows` 为源文件总行数（2,356），`ignoredRows` 为非 MIG/TIG 行数（261），`deferredFallbackRows` 为暂缓分配 GIN 的回退行数（18）。
- `uniqueMappings`：`mappings.length`（2,073）；`mergedRows` 为同一分组内相同原始行的合并减少行数（4）。
- `MIG`、`TIG`、`ESAB`：对应过程或品牌的 **mapping 数**（1,201、872、139），不是输入行数。
- `inputMIG`、`inputTIG`、`inputESAB`：对应已纳入输入行数（1,207、872、143）。
- `distinctWchReferences`：不同 GIN 字符串总数（2,001）；`sharedCrossBrandWchReferences`：被两个及以上不同品牌共享的 GIN 字符串数（63）；`sharedCrossBrandMappingCount`：参与跨品牌共享的 mapping 数（135）。
- `catalogSkuOnlyMappings`：当前恒为 0（回退 SKU 不进入 `mappings`）；`normalizationCollisions` 与 `normalizationCollisionRows` 当前恒为 0。
- `sourceFiles`：逐文件的存在状态、源行数、纳入行数（`inputRows`）、忽略行数（`ignoredRows`）与回退暂缓行数（`deferredFallbackRows`）。

每个 mapping 包含：

- `wch_reference`（即 GIN，`"WCH " + original_part_numbers[0]`）、`gin`（与 `wch_reference` 相同）、`legacy_wch_reference`（仅检索用旧格式）、`process`、`reference_brand`、`normalized_part_number`。
- `original_part_numbers`、`aliases`、`product_names`。
- `sources`：来源文件的项目相对路径数组。
- `source_records`：逐输入行追溯信息；`source_index` 为源二维数组中的 **1 基索引**，`raw_record` 为完整原始行。
- `source_record_count`：该 mapping 覆盖的输入行数。
- `mapping_type`，固定为 `identification_cross_reference`。
- `verification_status`，固定为 `engineering_verification_required`。
- `normalization_collision`（恒 `false`）、`collision_hash`（恒 `""`）、`shared_cross_brand_reference`（`true` 表示该 GIN 同时被其他品牌的 mapping 使用）。

GPT 查询时应优先用 `wch_reference`（或原装编号拼接 `WCH `）精确定位，并结合 `process`、`reference_brand` 或 `original_part_numbers` 过滤以区分共享同一 GIN 的不同品牌；也可按 `legacy_wch_reference` 查询旧格式编号。`wch_reference` 只是识别标签，不能单独作为适配结论；需要证据时沿 `sources` 与 `source_records` 回到原始行。

## CSV 与 Excel

CSV 与 JSON 的 `mappings` 一一对应。数组和来源记录以 JSON 字符串存入单元格，所有字段均按 RFC 4180 规则双引号转义，换行为 CRLF，并带 UTF-8 BOM，便于 Excel 正确显示中文。复杂筛选和证据追溯应使用 JSON，而不是拆分 CSV 单元格。
