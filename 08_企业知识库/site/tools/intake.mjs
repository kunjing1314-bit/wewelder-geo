#!/usr/bin/env node
/**
 * intake.mjs — 把浏览器导出的采集表 JSON 落成知识库文件。
 *
 *   预览（不写盘）：node tools/intake.mjs ../inbox/intake-20261207.json
 *   真落盘：        node tools/intake.mjs ../inbox/intake-20261207.json --apply
 *
 * 落盘规则：
 *   - 图文都齐、长度合规的文章 → kb/entries/NN-<id>.md
 *   - 只有中文正文 / 长度不合规 → kb/inbox/pending-<stamp>-<id>.md（待翻译/待改，不参与构建）
 *   - FAQ → 合并进 kb/faq.json（按 q 去重）
 *   - 术语 → 合并进 kb/glossary.json（按 term 去重）
 *   - 事实 → 追加进 kb/claims.json，没有依据或选了「先别写」的一律 allowed:false
 *   - 公司字段 → kb/inbox/company-update-<stamp>.json（改页脚/结构化数据前要先人工确认）
 *   - 图片/资料、备注 → kb/inbox/assets-<stamp>.md、kb/inbox/notes-<stamp>.md
 *
 * 落盘后照常跑构建链（check_kb → build → check → clean_urls → publish_dist）。
 */
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const ROOT = fileURLToPath(new URL("../../", import.meta.url)); // 08_企业知识库/
const KB = path.join(ROOT, "kb");
const ENTRIES = path.join(KB, "entries");
const INBOX = path.join(KB, "inbox");
const SITE = path.join(ROOT, "site");

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith("--"));
const apply = args.includes("--apply");

if (!file) {
  console.error("usage: node tools/intake.mjs <intake.json> [--apply]");
  process.exit(1);
}

const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
const report = [];
const say = (s) => { report.push(s); console.log(s); };
const warn = (s) => { report.push("  ! " + s); console.log("  ! " + s); };

/* ---------------- helpers ---------------- */
const readJson = (p, fallback) => (existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : fallback);
const writeJson = (p, v) => writeFileSync(p, JSON.stringify(v, null, 2) + "\n", "utf8");
const kebab = (s) =>
  String(s || "")
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
const charLen = (s) => Array.from(String(s || "")).length;

const existing = new Map(); // id -> filename
for (const f of readdirSync(ENTRIES).filter((f) => f.endsWith(".md"))) {
  const id = f.replace(/^\d+-/, "").replace(/\.md$/, "");
  existing.set(id, f);
}
const nextIndex = () => {
  const nums = readdirSync(ENTRIES)
    .filter((f) => f.endsWith(".md"))
    .map((f) => parseInt(f, 10))
    .filter((n) => Number.isFinite(n));
  return String(Math.max(0, ...nums) + 1).padStart(2, "0");
};
const sitePages = () =>
  new Set(readdirSync(SITE).filter((f) => f.endsWith(".html")).map((f) => f.replace(/\.html$/, "")));

const TYPES = ["entity", "process", "product", "selection", "compatibility", "troubleshooting", "buying"];
const FAQ_GROUPS = { general: "general", consumables: "consumables", compatibility: "compatibility", troubleshooting: "troubleshooting", buying: "buying" };

const data = JSON.parse(readFileSync(file, "utf8"));
if (data.form !== "geo-intake") warn(`文件头不是 geo-intake（实际 ${data.form}），仍按字段尽力解析。`);

console.log(`\n=== intake ${path.basename(file)} ===`);
console.log(`模式：${apply ? "落盘" : "预览（加 --apply 才写文件）"}`);
console.log(`日期戳：${stamp}\n`);

/* ---------------- 1. 公司字段 ---------------- */
let companyProposal = null;
const company = data.company || {};
const companyKeys = Object.keys(company).filter((k) => company[k] !== "" && company[k] != null);
if (companyKeys.length) {
  say(`[公司] 提交了 ${companyKeys.length} 个字段：${companyKeys.join(", ")}`);
  companyProposal = { stamp, fields: Object.fromEntries(companyKeys.map((k) => [k, company[k]])) };
  say("  → 这些字段会影响页脚、Organization 结构化数据与 About 页，按流程先进 inbox 待人工核对");
} else {
  say("[公司] 未提交字段");
}

/* ---------------- 2. 事实 ---------------- */
const facts = (data.facts || []).filter((f) => f.field || f.value);
if (facts.length) {
  const claims = readJson(path.join(KB, "claims.json"), { version: 1, claims: [] });
  const added = [];
  facts.forEach((f, i) => {
    const publicOk = f.public === "yes" && !!f.evidence;
    const id = `I-${stamp}-${String(i + 1).padStart(2, "0")}`;
    const claim = {
      id,
      statement: `${f.field ? f.field + ": " : ""}${f.value || ""}`.trim(),
      grade: "C",
      evidence: f.evidence ? `intake ${stamp}: ${f.evidence}` : `intake ${stamp}: no evidence attached`,
      allowed: publicOk,
      note:
        f.public === "no"
          ? "只内部记录（提交人选择不上站）"
          : publicOk
          ? "提交人确认可公开，且有依据；仍建议 grade 复核"
          : "缺依据或选了「先别写」；复核前不得出现在公开页",
    };
    if (!apply) { added.push(`${id} allowed=${claim.allowed}`); return; }
    if (claims.claims.some((c) => c.statement === claim.statement)) { warn(`事实重复跳过：${claim.statement.slice(0, 50)}`); return; }
    claims.claims.push(claim);
    added.push(`${id} allowed=${claim.allowed}`);
  });
  if (apply && added.length) writeJson(path.join(KB, "claims.json"), claims);
  say(`[事实] ${facts.length} 条 → claims.json 追加 ${added.length} 条：${added.join("；")}`);
  const bad = facts.filter((f) => f.public === "yes" && !f.evidence).length;
  if (bad) warn(`${bad} 条选了「可以直接写进页面」但没有依据，已按 allowed:false 处理`);
}

/* ---------------- 3. 文章 ---------------- */
const entries = (data.entries || []).filter((e) => e.titleZh || e.titleEn || e.bodyZh || e.bodyEn);
const pending = [];
if (entries.length) {
  const pages = sitePages();
  entries.forEach((e, i) => {
    const n = i + 1;
    const problems = [];
    const title = (e.titleEn || "").trim();
    const desc = (e.descEn || "").trim();
    const bodyEn = (e.bodyEn || "").trim();
    const bodyZh = (e.bodyZh || "").trim();
    if (!title) problems.push("缺英文 title");
    else if (charLen(title) > 60) problems.push(`title ${charLen(title)} 字符（>60）`);
    if (!desc) problems.push("缺英文 description");
    else if (charLen(desc) < 140 || charLen(desc) > 155) problems.push(`description ${charLen(desc)} 字符（需 140-155）`);
    if (!bodyEn) problems.push(bodyZh ? "只有中文正文，待翻译" : "缺正文");
    else if (bodyEn.length < 800) problems.push(`英文正文 ${bodyEn.length} 字符（<800）`);
    else if (!/^##\s+/m.test(bodyEn)) problems.push("英文正文没有 ## 小标题");
    const type = TYPES.includes(e.type) ? e.type : "product";
    if (!TYPES.includes(e.type)) problems.push(`type ${e.type} 不在枚举里，按 product 处理`);

    const id = kebab(e.titleEn || e.h1 || e.titleZh) || `untitled-${stamp}-${n}`;
    if (existing.has(id)) problems.push(`id ${id} 已存在（会写成同 id 的第二篇）`);

    const related = (e.related || [])
      .map((r) => String(r).trim().replace(/^knowledge-/, "").replace(/\.html$/, ""))
      .filter(Boolean)
      .map((r) => `knowledge-${r}.html`);
    const relKey = (r) => r.replace(/^knowledge-/, "").replace(/\.html$/, "");
    const missingRel = related.filter((r) => !pages.has(r) && !existing.has(relKey(r)));
    if (missingRel.length) problems.push(`关联页不存在：${missingRel.join(", ")}`);

    if (problems.length && (problems.some((p) => !/按 product 处理/.test(p)))) {
      pending.push({ n, id, title, problems, bodyZh, bodyEn, type, related, desc, h1: e.h1 });
      say(`[文章 ${n}] ❌ 未落库：${title || id} → ${problems.join("；")}`);
      return;
    }

    const idx = nextIndex();
    const leadSource = (bodyEn.split(/\n{2,}/).map((s) => s.trim()).find((s) => s && !/^[#\->|*\d]/.test(s)) ||
      bodyEn.split(/\n{2,}/)[0] ||
      "")
      .replace(/^#+\s*/, "")
      .replace(/[*_`]/g, "");
    const fm = [
      "---",
      `id: ${id}`,
      `type: ${type}`,
      `title: ${title}`,
      `description: ${desc}`,
      `h1: ${(e.h1 || title).trim()}`,
      `lead: ${leadSource.slice(0, 240)}`,
      `keywords: ${(e.keywords || "").trim()}`,
      `related: ${related.join(", ")}`,
      `updated: ${new Date().toISOString().slice(0, 10)}`,
      "---",
      "",
    ].join("\n");
    const fname = `${idx}-${id}.md`;
    if (apply) {
      writeFileSync(path.join(ENTRIES, fname), fm + bodyEn + "\n", "utf8");
      existing.set(id, fname);
    }
    say(`[文章 ${n}] ✅ ${apply ? "写入" : "将写入"} kb/entries/${fname}`);
  });
}

/* ---------------- 4. FAQ ---------------- */
const faqs = (data.faqs || []).filter((f) => f.qEn || f.aEn || f.qZh);
if (faqs.length) {
  const faq = readJson(path.join(KB, "faq.json"), { version: 1, groups: [] });
  let added = 0;
  faqs.forEach((f, i) => {
    if (!f.qEn || !f.aEn) { warn(`FAQ ${i + 1} 缺英文问题或答案，跳过`); return; }
    const gid = FAQ_GROUPS[f.group] || "general";
    let g = faq.groups.find((x) => x.id === gid);
    if (!g) { g = { id: gid, title: "Company and orders", items: [] }; faq.groups.push(g); }
    if (g.items.some((x) => x.q.trim().toLowerCase() === f.qEn.trim().toLowerCase())) { warn(`FAQ 重复跳过：${f.qEn.slice(0, 50)}`); return; }
    g.items.push({ q: f.qEn.trim(), a: f.aEn.trim() });
    added++;
  });
  if (apply && added) writeJson(path.join(KB, "faq.json"), faq);
  const total = faq.groups.reduce((s, g) => s + g.items.length, 0);
  say(`[FAQ] ${apply ? "写入" : "将写入"} ${added} 条，合并后共 ${total} 条`);
}

/* ---------------- 5. 术语 ---------------- */
const terms = (data.terms || []).filter((t) => t.term);
if (terms.length) {
  const gl = readJson(path.join(KB, "glossary.json"), { version: 1, terms: [] });
  let added = 0;
  terms.forEach((t) => {
    const term = String(t.term).trim();
    if (gl.terms.some((x) => x.term.toLowerCase() === term.toLowerCase())) { warn(`术语重复跳过：${term}`); return; }
    gl.terms.push({ term, aka: (t.aka || "").trim(), definition: (t.definition || "").trim() });
    added++;
  });
  gl.terms.sort((a, b) => a.term.localeCompare(b.term));
  if (apply && added) writeJson(path.join(KB, "glossary.json"), gl);
  say(`[术语] ${apply ? "写入" : "将写入"} ${added} 个，合并后共 ${gl.terms.length} 个`);
}

/* ---------------- 5.5 公司档案 / 社媒 / B2B / 案例 / 动态 ---------------- */
const companyFile = readJson(path.join(KB, "company.json"), null);
const changed = [];
const PROSE = ["products", "applications", "capabilities", "quality", "markets", "differentiators"];
const prose = {};

if (companyFile) {
  const idByKey = Object.fromEntries((companyFile.identity || []).map((x) => [x.key, x]));
  const cmap = {
    nameZh: "legalNameZh",
    nameEn: "legalNameEn",
    brand: "brand",
    region: "region",
    phone: "phone",
    email: "email",
    website: "website",
    address: "registeredAddress",
    factoryAddress: "factoryAddress",
    whatsapp: "whatsapp",
    founded: "founded",
    floorArea: "floorArea",
    employees: "employees",
    capacity: "capacity",
  };
  for (const [formKey, idKey] of Object.entries(cmap)) {
    const v = String((data.company || {})[formKey] || "").trim();
    const f = idByKey[idKey];
    if (!v || !f) continue;
    if (String(f.value || "").trim() === v) continue;
    changed.push({ field: idKey, old: f.value || "（空）", next: v, grade: f.grade, allowed: f.allowed });
    if (apply) {
      f.value = v;
      f.source = "content intake form";
      if (f.grade !== "A") {
        f.allowed = false;
        f.note = "采集表填写，未提供依据，待确认";
      }
      if (f.grade === "D") f.grade = "C";
    }
  }
  for (const k of PROSE) {
    const v = String((data.company || {})[k] || "").trim();
    if (v) prose[k] = v;
  }

  const mergeList = (arrKey, nameKey, src, statusOf) => {
    if (!Array.isArray(companyFile[arrKey])) companyFile[arrKey] = [];
    for (const item of src || []) {
      const name = String(item[nameKey] || "").trim();
      if (!name) continue;
      const url = String(item.url || "").trim();
      const ex = companyFile[arrKey].find((x) => String(x[nameKey] || "").toLowerCase() === name.toLowerCase());
      if (ex) {
        if (url && ex.url !== url) {
          changed.push({ field: `${arrKey}:${name}`, old: ex.url || "（空）", next: url });
          if (apply) { ex.url = url; ex.status = /^https?:\/\//.test(url) ? statusOf(url) : "to_confirm"; }
        } else if (!url && !ex.url) {
          warn(`${arrKey} ${name} 还没有地址，保持待确认`);
        }
      } else if (url || name) {
        changed.push({ field: `${arrKey}:${name}`, old: "（无）", next: url || "（只登记平台名）" });
        if (apply) companyFile[arrKey].push({ [nameKey]: name, url, status: /^https?:\/\//.test(url) ? statusOf(url) : "to_confirm", note: item.note || "" });
      }
    }
  };
  mergeList("social", "network", data.social, () => "confirmed");
  mergeList("b2b", "platform", data.b2b, () => "confirmed");

  for (const c of data.cases || []) {
    const title = String(c.title || "").trim();
    if (!title) continue;
    if ((companyFile.cases || []).some((x) => String(x.title).toLowerCase() === title.toLowerCase())) {
      warn(`案例重复跳过：${title.slice(0, 40)}`);
      continue;
    }
    changed.push({ field: `case:${title}`, old: "（无）", next: `public=${c.public || "ask"}` });
    if (apply) {
      (companyFile.cases ||= []).push({
        title,
        situation: c.situation || "",
        finding: c.finding || "",
        action: c.action || "",
        parts: c.parts || "",
        status: c.public === "yes" ? "case" : "typical",
        note: c.public === "yes" ? "" : "Needs approval before publishing.",
      });
    }
  }
  for (const n of data.news || []) {
    const title = String(n.title || "").trim();
    if (!title) continue;
    if ((companyFile.news || []).some((x) => String(x.title).toLowerCase() === title.toLowerCase())) {
      warn(`动态重复跳过：${title.slice(0, 40)}`);
      continue;
    }
    changed.push({ field: `news:${title}`, old: "（无）", next: n.date || "" });
    if (apply) (companyFile.news ||= []).push({ date: n.date || "", type: n.type || "site", title, url: n.url || "", note: n.note || "" });
  }

  if (apply && changed.length) writeJson(path.join(KB, "company.json"), companyFile);
  if (changed.length) {
    say(`[公司档案] ${apply ? "已更新" : "将更新"} ${changed.length} 处`);
    for (const c of changed) say(`  · ${c.field}: ${String(c.old).slice(0, 40)} → ${String(c.next).slice(0, 40)}`);
  }
  const pendingFields = (companyFile.identity || []).filter((x) => !x.value || x.allowed === false).map((x) => `${x.key}（${x.allowed === false ? "不可公开" : "空"}）`);
  if (pendingFields.length) say(`  ! 仍需确认的字段：${pendingFields.join(", ")}`);
}

/* 分类与件号：和 kb/catalog.json 对比 */
const catsText = String(data.cats || "").trim();
const catalog = readJson(path.join(KB, "catalog.json"), null);
const catReport = [];
if (catsText && catalog && Array.isArray(catalog.families)) {
  const have = catalog.families.map((f) => f.name);
  const missing = have.filter((n) => !catsText.includes(n));
  const extra = catsText
    .split("\n")
    .map((l) => l.split("（")[0].trim())
    .filter(Boolean)
    .filter((n) => !have.some((h) => h.toLowerCase() === n.toLowerCase()));
  catReport.push(`- 目录里的家族：${have.length} 个；分类框里没提到的：${missing.length ? missing.join("、") : "无"}`);
  if (extra.length) catReport.push(`- 分类框里有、目录里没有：${extra.join("、")}`);
  say(`[分类] ${catReport[0]}`);
  if (extra.length) say(`[分类] 多出来的：${extra.join("、")}`);
}

/* ---------------- 6. 写盘 ---------------- */
if (apply) {
  mkdirSync(INBOX, { recursive: true });

  if (pending.length) {
    const lines = [
      `# 采集表待处理 ${stamp}`,
      "",
      "以下文章没有直接落库，原因是没通过校验（多半是缺英文正文或长度不合规）。",
      "补完英文内容后，把 frontmatter 补齐即可放进 `kb/entries/`。",
      "",
    ];
    for (const p of pending) {
      lines.push(`## 文章 ${p.n}：${p.title || p.id}`, "", `- 类型：${p.type}`, `- 建议 id：\`${p.id}\``, `- 问题：${p.problems.join("；")}`, "");
      if (p.desc) lines.push(`description（${charLen(p.desc)} 字符）：`, "", "> " + p.desc, "");
      if (p.related.length) lines.push(`关联页：${p.related.join(", ")}`, "");
      if (p.bodyZh) lines.push("### 中文正文", "", p.bodyZh, "");
      if (p.bodyEn) lines.push("### 英文正文", "", p.bodyEn, "");
    }
    writeFileSync(path.join(INBOX, `pending-${stamp}.md`), lines.join("\n"), "utf8");
    say(`[待处理] ${pending.length} 篇 → kb/inbox/pending-${stamp}.md`);
  }

  const assets = (data.assets || []).filter((a) => a.name);
  if (assets.length) {
    const lines = [`# 资料清单 ${stamp}`, "", "文件请放在 `kb/inbox/`（或 `assets/` 下），下面登记用途。", ""];
    for (const a of assets) lines.push(`- **${a.name}** — 用在哪：${a.use || "未填"}｜说明：${a.note || "—"}`);
    writeFileSync(path.join(INBOX, `assets-${stamp}.md`), lines.join("\n") + "\n", "utf8");
    say(`[资料] ${assets.length} 个文件登记 → kb/inbox/assets-${stamp}.md`);
  }

  if ((data.notes || "").trim()) {
    writeFileSync(path.join(INBOX, `notes-${stamp}.md`), `# 采集表备注 ${stamp}\n\n${data.notes.trim()}\n`, "utf8");
    say(`[备注] 已记录 → kb/inbox/notes-${stamp}.md`);
  }

  if (Object.keys(prose).length || catReport.length || changed.length) {
    const lines = [
      `# 公司档案更新 ${stamp}`,
      "",
      "`kb/company.json` 已自动合并结构化字段（见下），散文型字段需要人工决定放哪一页。",
      "",
      "## 已自动合并",
      "",
      ...(changed.length ? changed.map((c) => `- ${c.field}：${String(c.old).slice(0, 60)} → ${String(c.next).slice(0, 60)}`) : ["- （无）"]),
      "",
      "## 需要人工决定位置的文字",
      "",
    ];
    for (const [k, v] of Object.entries(prose)) {
      lines.push(`### ${k}`, "", v, "");
    }
    if (!Object.keys(prose).length) lines.push("（本次没填）", "");
    if (catReport.length) lines.push("## 产品分类对比", "", ...catReport, "");
    const f = path.join(INBOX, `company-update-${stamp}.md`);
    writeFileSync(f, lines.join("\n"), "utf8");
    say(`[公司] 明细 → kb/inbox/company-update-${stamp}.md`);
  }
}

/* ---------------- 7. 收尾 ---------------- */
const touched =
  (data.entries || []).length +
  (data.faqs || []).length +
  (data.terms || []).length +
  (data.facts || []).length +
  (data.social || []).length +
  (data.b2b || []).length +
  (data.cases || []).length +
  (data.news || []).length;
if (!touched) say("\n这次没带任何文章/FAQ/术语/事实/渠道/案例，只有公司字段或备注。");

if (apply) {
  console.log("\n下一步（在 08_企业知识库/site 里按顺序跑）:");
  console.log("  node tools/check_kb.mjs && node tools/build.mjs && node tools/check.mjs && node tools/clean_urls.mjs && node tools/check.mjs && node tools/publish_dist.mjs");
  console.log("  然后按 上线清单_20261207.md 部署；新文章记得在 related 里补反向链接。");
} else {
  console.log("\n预览结束，没有写任何文件。确认无误后加 --apply 再跑一次。");
}
