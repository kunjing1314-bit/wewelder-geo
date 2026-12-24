# WCH MIG/TIG 编号映射

## 用途与边界

本数据集为 MIG/TIG 产品建立可追溯的公开识别交叉引用。`WCH` 编号只是 WEWELDER 知识库标识，不是 WEWELDER 或任何第三方品牌的原厂编号，也不是内部 ERP 料号。

**免责声明：WCH 编号不构成适配、互换、安装、工程验证、库存、量产 SKU 或量产状态证明。任何选型、报价、采购、生产或使用决定前，都必须由工程人员核对原始资料与实际工况。**

## 生成命令

在项目根目录运行，无需安装依赖：

```bash
node site/tools/build_wch_map.mjs
```

输入：

- `kb/sources/brand_products.json`：必需；10 列二维数组，可为 UTF-8 或带 BOM 的 UTF-8。
- `kb/sources/esab_products.json`：可选；采用同样的 10 列二维数组。文件暂缺时脚本正常生成其余数据；文件补齐后执行同一命令重跑即可。

10 列依次为：`part_number`、`brand`、`process`、`product_name`、`compatible_equipment`、`specifications`、`document_id`、`page`、`source_type`、`category_zh`。只纳入过程字段为 `MIG` 或 `TIG` 的记录，其他过程计入 `counts.ignoredRows`，不会混入映射。

输出：

- `kb/sources/wch_cross_reference.json`
- `kb/sources/wch_cross_reference.csv`
- `site/data/wch-cross-reference.json`
- `site/data/wch-cross-reference.csv`

两份 JSON 内容一致，两份 CSV 内容一致。站点部署后，机器读取 URL 为 `/data/wch-cross-reference.json`。

## 编号规则

常规格式：

```text
WCH-{MIG|TIG}-{BRAND}-{NORMALIZED_PART_NUMBER}
```

- 编号始终以 `WCH-` 开头。
- 零件号仅用于编号和分组时先做 Unicode NFKC 规范化、转为大写，再移除 ASCII `A-Z` 和 `0-9` 以外的字符。例如 `030.0145` 的规范化结果是 `0300145`。
- 品牌组件使用大写 ASCII 字母、数字和单个连字符；空格等分隔符合并为连字符，`&` 转为 `AND`。
- `original_part_numbers`、`raw_record` 等字段保留输入中的原始显示编号，不用规范化值替换原始编号。
- `source_references` 逐项提供 `value`、`part_number_basis`、`catalog_sku_only` 和 `source_record_count`；映射顶层同时提供 `part_number_basis` 与 `catalog_sku_only`，避免把目录 SKU 误称为 OEM 原厂编号。
- ESAB 的 18 条 `fallback_catalog_sku_without_CN_prefix` 仅为 CNAWELD 目录 SKU 回退值，不是已核实的 ESAB 原厂编号。公共界面统一使用“Source / reference number”，回退项必须显式显示该限制。
- 同一过程、同一品牌身份、同一规范化零件号的输入行合并为一个 mapping；品牌身份按 NFKC、去首尾空白、合并连续空白和大写比较。**不同品牌绝不合并，即使过程与零件号相同。**
- `original_part_numbers` 按确定性顺序保留全部原始编号；第一项为主显示值，其余项同时列入 `aliases`。所有产品名、来源文件和来源记录均合并保留。

### 规范化碰撞

如果同一过程/品牌/规范化零件号下出现多个不同的原始显示编号，脚本会：

1. 保留并合并全部原始编号和来源，不静默覆盖；
2. 在顶级 `anomalies` 中记录 `normalization_collision`；
3. 在基础编号后追加 8 位大写 SHA-256 短哈希：

```text
WCH-{MIG|TIG}-{BRAND}-{NORMALIZED_PART_NUMBER}-{SHORT_HASH}
```

哈希输入为确定性 JSON 数组 `[process, normalizedBrandIdentity, normalizedPartNumber, sortedOriginalPartNumbers]`。mapping 中的 `normalization_collision` 和 `collision_hash` 明示该状态。最终写出前还会检查 WCH 编号唯一性和输入行覆盖数，发现重复或漏行会报错并停止，不会静默覆盖。

相同输入和生成器版本下，排序、编号、来源顺序与输出内容均确定；`generatedAt` 也会依据 `inputFingerprint` 保留，因此重复运行可得到相同文件。输入或生成器变化时更新时间，但既有编号仍按上述确定性规则计算。

## JSON schema（供 GPT / 程序读取）

顶级字段：

- `schemaVersion`：输出结构版本。
- `generatedAt`：ISO 8601 生成时间。
- `inputFingerprint`：输入内容与生成器版本的 SHA-256 指纹。
- `counts`：统计信息。
- `disclaimer`：机器可读的英文免责声明。
- `sourceFields`：`source_records[].raw_record` 的 10 列字段顺序。
- `anomalies`：规范化碰撞等异常明细。
- `mappings`：映射数组，主构建和 GPT 应读取此数组。

`counts` 至少包含：

- `inputRows`：纳入的 MIG/TIG 输入行数；`sourceRows` 为源文件总行数，`ignoredRows` 为非 MIG/TIG 行数。
- `uniqueMappings`：`mappings.length`；`mergedRows` 为合并减少的行数。
- `MIG`、`TIG`、`ESAB`：对应过程或品牌的 **mapping 数**，不是输入行数。
- `inputMIG`、`inputTIG`、`inputESAB`：对应输入行数。
- `normalizationCollisions`：碰撞 mapping 数；`normalizationCollisionRows` 为涉及的输入行数。
- `sourceFiles`：逐文件的存在状态、源行数与纳入行数。

每个 mapping 包含：

- `wch_reference`、`process`、`reference_brand`、`normalized_part_number`。
- `original_part_numbers`、`aliases`、`product_names`。
- `sources`：来源文件的项目相对路径数组。
- `source_records`：逐输入行追溯信息；`source_index` 为源二维数组中的 **1 基索引**，`raw_record` 为完整原始行。
- `source_record_count`：该 mapping 覆盖的输入行数。
- `mapping_type`，固定为 `identification_cross_reference`。
- `verification_status`，固定为 `engineering_verification_required`。
- `normalization_collision`、`collision_hash`。

GPT 查询时应优先用 `wch_reference` 精确定位，也可按 `process`、`reference_brand` 或 `original_part_numbers` 过滤。规范化值只用于识别和归并，不能单独作为适配结论；需要证据时沿 `sources` 与 `source_records` 回到原始行。

## CSV 与 Excel

CSV 与 JSON 的 `mappings` 一一对应。数组和来源记录以 JSON 字符串存入单元格，所有字段均按 RFC 4180 规则双引号转义，换行为 CRLF，并带 UTF-8 BOM，便于 Excel 正确显示中文。复杂筛选和证据追溯应使用 JSON，而不是拆分 CSV 单元格。
