# ESAB MIG 数据提取与质量审计

## 范围与数量结论

数据来源为 `kb/catalog.json` 中两个 CNAWELD 目录分类，以及 `kb/sources/brand_products.json` 已有且可追溯的 4 条 ESAB MIG 记录。只新建 `kb/sources/esab_products.json` 和本审计文件；未修改 `brand_products.json`、构建脚本或 HTML/CSS。

| 指标 | 数量 / 结果 |
|---|---:|
| 目录输入 | **158 条** |
| └ MIG Consumables / ESAB Compatible | 141 条 |
| └ MIG/MAG Torches / ESAB Compatible | 17 条 |
| 有效非空目录 SKU | **158/158** |
| 名称中显式括号件号 | **140 条** |
| 缺显式件号的编号异常 | **18 条** |
| 原始精确 SKU 重复 | 0 条 |
| 编号格式别名 | **5 组 / 10 条** |
| 去重合并的多余行 | **5 条** |
| 去重后目录记录 | **153 条** |
| 加入已有文档支撑记录 | **4 条** |
| 最终输出 | **157 条** |
| 最终规范化编号唯一 | **157/157** |
| 因空编号剔除 | 0 条 |

最终分类为 **140 条耗材**（136 条目录记录 + 4 条已有文档记录）和 **17 条整枪**。

“有效编号”仅表示非空、可追溯，不表示 ESAB 原厂编号真实性已经核实。“去重”只合并大小写、空格和点号不同而规范化后相同的编号，不是对产品等同性或适配关系的独立验证。

## 输出 schema

`esab_products.json` 是与 `brand_products.json` 兼容的 **10 列二维数组**，不是对象结构；所有单元格均为字符串。

| 列 | 含义 | 本次填法 |
|---|---|---|
| 0 | part_number | 取源名称括号中的原编号；格式别名优先保留点号形式。18 条例外使用下述目录 SKU 回退并明确标注。 |
| 1 | brand | `ESAB` |
| 2 | process | `MIG` |
| 3 | product_name / description | 源目录产品描述；整枪型号移到兼容设备列。合并记录保留不同描述。 |
| 4 | compatible_equipment | 仅转录源名称中 `for ESAB ...` 后的文本或整枪型号；多个来源用 ` | ` 连接，未作适配验证。 |
| 5 | specifications / traceability | 保存 `source_name`、`catalog_sku`、`source_category`、`category_url`、`part_number_basis`，保证原 SKU、原产品名、类别和 URL 可追溯。 |
| 6 | document_id | 153 条目录记录为空；已有 4 条保留真实 ID `W050`。 |
| 7 | page | 153 条目录记录为空；已有 4 条保留源页码 `1`。 |
| 8 | source_type / source_class | 目录记录为 `CNAWELD catalog mirror`；已有 4 条保留 `Data sheet`。 |
| 9 | category_zh | 受控中文词类标签，不是新增技术规格；目录记录覆盖 **153/153**，已有 4 条原样保留空值。 |

第 3 列中出现的尺寸、材料等仍是源产品名的一部分；第 5 列主要用于追溯，不代表独立参数表或已验证规格。

## 编号异常与回退（18 条）

这些名称的括号只有 `ESAB Compatible`，没有显式件号。回退值只是目录标识符，不得称为已核实的 ESAB 原厂件号。

| 原目录 SKU | 输出 part_number | 处理方式 |
|---|---|---|
| CN-0366.395.001-XL | 0366.395.001-XL | PSF515 Adapter；目录 SKU 去掉 `CN-` 前缀 |
| CNW-MIG-ESAB-MXL201 | CNW-MIG-ESAB-MXL201 | 整枪；保留完整目录 SKU |
| CNW-MIG-ESAB-MXL271 | CNW-MIG-ESAB-MXL271 | 整枪；保留完整目录 SKU |
| CNW-MIG-ESAB-MXL341 | CNW-MIG-ESAB-MXL341 | 整枪；保留完整目录 SKU |
| CNW-MIG-ESAB-PSF250 | CNW-MIG-ESAB-PSF250 | 整枪；保留完整目录 SKU |
| CNW-MIG-ESAB-PSF260 | CNW-MIG-ESAB-PSF260 | 整枪；保留完整目录 SKU |
| CNW-MIG-ESAB-PSF305 | CNW-MIG-ESAB-PSF305 | 整枪；保留完整目录 SKU |
| CNW-MIG-ESAB-PSF315 | CNW-MIG-ESAB-PSF315 | 整枪；保留完整目录 SKU |
| CNW-MIG-ESAB-PSF405 | CNW-MIG-ESAB-PSF405 | 整枪；保留完整目录 SKU |
| CNW-MIG-ESAB-PSF410W | CNW-MIG-ESAB-PSF410W | 整枪；保留完整目录 SKU |
| CNW-MIG-ESAB-PSF411W | CNW-MIG-ESAB-PSF411W | 整枪；保留完整目录 SKU |
| CNW-MIG-ESAB-PSF415 | CNW-MIG-ESAB-PSF415 | 整枪；保留完整目录 SKU |
| CNW-MIG-ESAB-PSF420W | CNW-MIG-ESAB-PSF420W | 整枪；保留完整目录 SKU |
| CNW-MIG-ESAB-PSF505 | CNW-MIG-ESAB-PSF505 | 整枪；保留完整目录 SKU |
| CNW-MIG-ESAB-PSF510W | CNW-MIG-ESAB-PSF510W | 整枪；保留完整目录 SKU |
| CNW-MIG-ESAB-PSF511W | CNW-MIG-ESAB-PSF511W | 整枪；保留完整目录 SKU |
| CNW-MIG-ESAB-PSF515 | CNW-MIG-ESAB-PSF515 | 整枪；保留完整目录 SKU |
| CNW-MIG-ESAB-PSF520W | CNW-MIG-ESAB-PSF520W | 整枪；保留完整目录 SKU |

每行的 `part_number_basis` 分别写为 `fallback_full_catalog_sku` 或 `fallback_catalog_sku_without_CN_prefix`；其余目录行写为 `explicit_part_number_in_catalog_name`。

## 格式别名去重（5 组）

比较键为编号转大写后移除非 A-Z0-9 字符。全部原 SKU、原产品名和不同适配表述仍保留在追溯字段及兼容设备列，没有静默丢源。

| 输出编号 | 合并的原编号写法 | 原目录 SKU |
|---|---|---|
| 0468.502.003 | 0468 502 003 ↔ 0468.502.003 | CN-0468 502 003、CN-0468.502.003 |
| 0700.025.801 | 0700 025 801 ↔ 0700.025.801 | CN-0700 025 801、CN-0700.025.801 |
| 0700.200.087 | 0700 200 087 ↔ 0700.200.087 | CN-0700 200 087、CN-0700.200.087 |
| 0700.200.088 | 0700 200 088 ↔ 0700.200.088 | CN-0700 200 088、CN-0700.200.088 |
| 0700.200.098 | 0700 200 098 ↔ 0700.200.098 | CN-0700 200 098、CN-0700.200.098 |

## 文档关联与来源限制

1. 来源是 **CNAWELD 目录镜像**（https://cnaweld.com），不是 ESAB 官方适配清单。尺寸、材料、额定电流、长度及 compatible equipment 都是 as-listed 转录，未做实测、跨资料核对或适配验证。
2. 分类 URL 取自 `kb/_catalog_cache/_categories.json` 中真实 `permalink`：
   - https://cnaweld.com/product-category/mig-consumables/mig-cons-esab/
   - https://cnaweld.com/product-category/mig-mag-torches/mig-esab-compatible/
   采集记录没有单产品 URL，因此保存的是**分类 URL**，不是伪造的产品深链；目录记录也没有页码。
3. `brand_documents.json` 中唯一 ESAB 产品资料为 **W050 / ESAB MT250 SG / ARC-23211**，源 URL 为 https://www.gasandsupply.com/docs/ESA_ARC-23211%20MT-250%20Spool%20Gun%20Data%20Page%20Email.pdf ，文件登记为 `library/W050.pdf`。当前项目树未找到该 PDF 实体，因此本次只沿用已有真实文档 ID、URL 和原有 4 条记录，不声称重新核验了 PDF 内容。它只支撑已有 4 条 MT-250 SG 送丝轮/导丝件记录，不能外推至 153 条 PSF/MXL 目录记录。
4. 未找到能支撑目录中 PSF/MXL 产品的可核验 ESAB 官方文档，所以这些行的 `document_id` 和 `page` 留空。本次没有下载任何 PDF，也没有把分类镜像 URL 冒充官方文档 ID。
5. ESAB 仅用于兼容识别；不得据此声称 CNAWELD 与 ESAB 存在授权、原厂或商标关联。

## 其他字段与源质量问题

- **15 条**源名称包含 HTML 数字实体 `&#215;`；输出解码为 `×`，只修复编码，不改变数值。
- **1 条**源名称出现 `lnsulation`（首字符为小写 L 的拼写问题）；源产品名仍在追溯字段中保留，未擅自把源文本改成已核实术语。
- 源目录中 `PSF 250`、`PSF250` 等型号空格风格不统一；除编号比较键外不做激进归一化，避免误并不同型号。
- 中文标签空值共 **4 条**，全部是已有 W050 文档记录的原样空值；153 条目录记录均有受控中文词类标签。
- 目录记录无官方文档 ID、页码及单产品 URL 是**来源缺口**，不是校验错误；不得以猜测值补齐。

## 数据校验

生成阶段及独立只读复核检查以下项目：

- 输入分类计数为 141 + 17 = 158；158 个原 SKU 均能在且只能在一条合并后目录记录中精确追溯。
- 输出为 157 行；每行严格 10 列、全部为字符串；`brand=ESAB`、`process=MIG`。
- 名称显式件号 140 条、SKU 回退 18 条，标识与来源名称一致。
- 5 组格式别名已合并；最终规范化 part_number 无重复。
- 153 条目录行均为空 document_id/page，带 CNAWELD 分类 URL 和来源类别；4 条已有行的 W050 均存在于 `brand_documents.json`。
- 原 `brand_products.json` 的 4 条 ESAB MIG 行在新文件末尾逐字段保持一致。
