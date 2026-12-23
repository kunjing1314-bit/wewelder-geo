#!/usr/bin/env node
/**
 * 把知识库里的公司档案与产品目录，注入内容采集表（form/intake.html）作为默认值。
 *
 * 用法（在 08_企业知识库/site 下）：
 *   node tools/make_form_defaults.mjs
 *
 * 输入：
 *   ../kb/company.json   公司档案（identity 里 allowed=false 的字段不会预填）
 *   ../kb/catalog.json   产品目录（可选，没有就跳过分类预填）
 * 输出：
 *   ../form/intake.html  写进 <!--DEFAULTS-START--> 与 <!--DEFAULTS-END--> 之间的 <script id="kbDefaults">
 *
 * 原则：
 * - 只有 A 级、allowed=true 的字段才预填；C/D 级留空，让填写的人自己确认。
 * - 预填只是省事，不是事实承诺：任何字段都可以被表单里改掉。
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const kb = (name) => fileURLToPath(new URL("../../kb/" + name, import.meta.url));
const FORM = fileURLToPath(new URL("../../form/intake.html", import.meta.url));

const company = JSON.parse(readFileSync(kb("company.json"), "utf8"));
const catalog = existsSync(kb("catalog.json")) ? JSON.parse(readFileSync(kb("catalog.json"), "utf8")) : null;
const faq = existsSync(kb("faq.json")) ? JSON.parse(readFileSync(kb("faq.json"), "utf8")) : null;

const id = Object.fromEntries((company.identity || []).map((x) => [x.key, x]));
const val = (key) => {
  const f = id[key];
  return f && f.allowed && f.value ? f.value : "";
};

const modelLines = (company.products && company.products.modelLines) || [];
const applications = (company.products && company.products.applications) || [];
const aboutParas = (company.about && company.about.paragraphs) || [];

const companyDefaults = {
  nameZh: val("legalNameZh"),
  nameEn: val("legalNameEn"),
  brand: val("brand"),
  region: val("region"),
  phone: val("phone"),
  email: val("email"),
  website: val("website"),
  address: val("registeredAddress"),
  factoryAddress: val("factoryAddress"),
  whatsapp: val("whatsapp"),
  founded: val("founded"),
  floorArea: val("floorArea"),
  employees: val("employees"),
  capacity: val("capacity"),
  products: modelLines.join(" / "),
  applications: applications.map((a) => `${a.industry} — ${a.note}`).join("\n"),
  capabilities:
    "Torch assembly and consumable manufacturing for MIG, TIG and plasma; compatible replacements for Tweco, ESAB, Binzel, Fronius, Kemppi, Lincoln, Miller, Panasonic, OTC, Bernard, TBI, Trafimet and other major platforms; OEM and private label production.",
  quality: "RoHS, REACH and EMC test reports available on request. No ISO or CE certificates are claimed.",
  markets: "25+ countries (company figure, to be confirmed)",
  differentiators: aboutParas.join("\n\n").slice(0, 1200),
};

const social = (company.social || []).map((s) => ({ network: s.network, url: s.url, note: s.note || "" }));
const b2b = (company.b2b || []).map((b) => ({ platform: b.platform, url: b.url, note: b.note || "" }));
const cases = (company.cases || []).map((c) => ({
  title: c.title,
  situation: c.situation,
  finding: c.finding,
  action: c.action,
  parts: c.parts,
  public: c.status === "typical" ? "ask" : c.status || "ask",
}));
const news = (company.news || []).map((n) => ({ date: n.date, type: n.type, title: n.title, url: n.url, note: n.note || "" }));

let cats = "";
if (catalog && Array.isArray(catalog.families)) {
  cats = catalog.families
    .map((f) => {
      const subs = (f.subs || [])
        .slice(0, 6)
        .map((s) => `${s.name} ${s.count}`)
        .join(" · ");
      return `${f.name}（${f.count}）：${subs}${(f.subs || []).length > 6 ? " …" : ""}`;
    })
    .join("\n");
}

const payload = {
  meta: {
    generated: new Date().toISOString().slice(0, 10),
    sources: ["kb/company.json", catalog ? "kb/catalog.json" : null, faq ? "kb/faq.json" : null].filter(Boolean),
    note: "A-level facts only. C/D fields are left blank on purpose.",
  },
  company: companyDefaults,
  social,
  b2b,
  cases,
  news,
  cats,
};

const json = JSON.stringify(payload);
const html = readFileSync(FORM, "utf8");
const re = /<!--DEFAULTS-START-->[\s\S]*?<!--DEFAULTS-END-->/;
if (!re.test(html)) {
  console.error("表单里找不到 <!--DEFAULTS-START--> / <!--DEFAULTS-END--> 标记块");
  process.exit(1);
}
const block = `<!--DEFAULTS-START-->\n<script type="application/json" id="kbDefaults">${json}</script>\n<!--DEFAULTS-END-->`;
writeFileSync(FORM, html.replace(re, block), "utf8");

const filled = Object.entries(companyDefaults).filter(([, v]) => v).length;
console.log(
  `defaults 注入完成：公司字段 ${filled}/${Object.keys(companyDefaults).length}、社媒 ${social.length}、B2B ${b2b.length}、案例 ${cases.length}、动态 ${news.length}、分类 ${cats ? cats.split("\n").length : 0} 行`
);
console.log(`  C/D 级留空：${["factoryAddress", "founded", "floorArea", "employees", "capacity", "whatsapp"].filter((k) => !companyDefaults[k]).join(", ") || "无"}`);
