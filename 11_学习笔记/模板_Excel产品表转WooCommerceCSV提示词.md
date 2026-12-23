# 模板：Excel 产品表 → WooCommerce CSV 提示词

配套笔记：[20261220_视频学习_WooCommerce产品表批量导入.md](20261220_视频学习_WooCommerce产品表批量导入.md)

---

## A. 视频原文（逐字抄录，可直接用）

适用：产品表列名就是下面这几个英文名，目标是“新建草稿商品”。

```text
Convert this Excel sheet into a WooCommerce-compatible UTF-8 CSV for importing new products as drafts.
Map Product Name → Name, Short Description → Short description, Long Description → Description, Product Category → Categories, and Tags → Tags.
Map Material and Application as local product attributes using WooCommerce's standard numbered attribute columns. Set attribute visibility to 1 and global to 0. Set Type to simple and Published to -1.
Preserve all content, exclude empty rows, and provide the downloadable CSV file.
```

视频里的配套表头（工作表 `Products`）：

```text
Product Name | Short Description | Long Description | Product Category | Tags | Material | Application
```

---

## B. 参数化模板（改进版：我只补了字段占位与护栏，核心沿用原文）

> 用法：把 `[...]` 换成实际内容后，连同 Excel 文件一起发给 AI；或者把同一段要求交给本地脚本执行。**这一版不是视频原文**，而是便于复用到其他产品表的版本。

```text
Convert the attached Excel sheet into a WooCommerce-compatible UTF-8 CSV for importing new products as drafts.

Input columns: [Product Name], [Short Description], [Long Description], [Product Category], [Tags], [Material], [Application], [其他列（可删）].

Mapping:
- [Product Name] → Name
- [Short Description] → Short description
- [Long Description] → Description
- [Product Category] → Categories
- [Tags] → Tags
- [Material] → first local product attribute (Attribute 1 name / value(s) / visible / global)
- [Application] → second local product attribute (Attribute 2 name / value(s) / visible / global)

Rules:
- Use WooCommerce's standard importer column names. Output UTF-8 CSV with the header row.
- Set Type to simple and Published to -1 (draft) for every row.
- For each attribute set visibility to 1 and global to 0.
- Preserve all source content faithfully. Do not invent or translate specifications, numbers, certifications or claims.
- Keep line breaks inside Description; quote fields correctly per CSV rules (commas, quotes, newlines).
- Exclude empty rows and rows explicitly marked as test/demo.
- Do not put multiple attributes in one cell; one attribute per numbered pair.
- After conversion, report: input row count, output product count, skipped rows and why, attributes created, any missing required fields (name/description/price/SKU), and any content you could not map.
- Provide the downloadable CSV file and a short preview of its first data row.
```

### 要额外补的字段（视频没做，正式上架再做）

如果源表有这些列，可在映射里加上；没有就明确留空，不要编：

| 业务需求 | WooCommerce CSV 列（常见名称） | 说明 |
|---|---|---|
| 唯一标识/防重复 | `ID` 或 `SKU` | 更新旧商品时必须配合勾选 `Update existing products` |
| 售价 | `Regular price`、`Sale price` | 视频未提供，前台购买/询价依赖主题逻辑 |
| 库存 | `In stock?`、`Stock` | 未设置时视频站显示 In stock |
| 主图/图库 | `Images` | 通常填已上传到媒体的 URL 列表；更稳妥是先传图再导入 |
| SEO | Yoast/Rank Math 导入字段或导入后批量编辑 | 视频没有用提示词生成 SEO 标题/描述 |
| 多语言 | 各语言版本的商品表 + 翻译关联 | 视频站用 Polylang，导英语不会自动生成中文 |

---

## C. 导入前后人工检查清单

**导入前**

- [ ] 表格已存为 `.xlsx`（LibreOffice 警告时选 `Use Excel 2007 Format`）。
- [ ] 表头拼写与提示词一致；无合并单元格；属性是单独列。
- [ ] 无测试数据、空行、重复行；标签已去重。
- [ ] 属性值是真实值且有单位；不是 `Testing material` 这类占位。
- [ ] 知道本次是“新建”还是“更新”：新建确保标题/URL 不与现有商品冲突；更新必须有 ID/SKU。

**拿到 CSV 后**

- [ ] 用文本/表格工具打开：编码 UTF-8、列数正确、多行 Description 被引号包住、引号转义正常。
- [ ] 行数 = 表里的有效产品数；空行被排除。
- [ ] `Type = simple`；`Published = -1`（草稿）。
- [ ] 检查两组属性列：`Attribute N name` / `Attribute N value(s)` / `Attribute N visible=1` / `Attribute N global=0`。
- [ ] 人工对照 AI 的摘要与真实 CSV，AI 说“已验证”不能替代自己检查。

**导入中**

- [ ] `WooCommerce → Products → Import`；新建时不勾 `Update existing products`。
- [ ] 在 `Map CSV fields to products` 页逐列核对下拉框（Type / Published / Name / Short description / Description / Categories / Tags / 两组 Attribute）。
- [ ] 先小样本（视频只导 1 条）跑通，再考虑批量。

**导入后**

- [ ] 完成页显示 `Import complete! N product(s) imported.`，检查失败/跳过列表（视频没有失败项）。
- [ ] 列表：状态为 Draft、分类/标签正确、计数符合预期。
- [ ] 打开编辑页：标题、长描述（格式/字数）、短描述、分类、标签、Product data、属性都在。
- [ ] 前台预览：标题区、属性显示、Description、Additional information；图片、价格、多语言是否满足上线要求。
- [ ] 正式发布前再确认没有重复测试商品、slug 不冲突（视频生成了 `...-light-housing-2/`）。

---

## D. 视频里各字段 -> WooCommerce 字段速查

| 表格列 | CSV / 导入器字段 | 视频值 |
|---|---|---|
| （隐含） | `Type` | `simple` |
| （隐含） | `Published` | `-1`（草稿） |
| Product Name | `Name` | `Automotive Light Housing` |
| Short Description | `Short description` | Custom automotive light housing … for your project. |
| Long Description | `Description` | 开头段 + `Project specifications` + `Component features` |
| Product Category | `Categories` | `Automotive Parts` |
| Tags | `Tags` | `Test , Test`（导入后去重为 `Test`） |
| Material | `Attribute 1 name` = Material；`Attribute 1 value(s)` = Testing material；visible 1；global 0 | 本地、可见 |
| Application | `Attribute 2 name` = Application；`Attribute 2 value(s)` = Automotive lighting assemblies；visible 1；global 0 | 本地、可见 |
