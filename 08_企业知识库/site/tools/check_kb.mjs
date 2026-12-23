/**
 * check_kb.mjs - validate the knowledge base source (kb/*.md, kb/*.json)
 * before the site build runs. Complements check.mjs, which validates the
 * generated HTML.
 */
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const KB = path.resolve(HERE, "../../kb");
const SITE = path.resolve(HERE, "..");
const problems = [];
const warns = [];
const fail = (m) => problems.push(m);
const warn = (m) => warns.push(m);

const FORBIDDEN = [
  /ISO\s*9001\s*certified/i,
  /\bCE\s*certified\b/i,
  /TÜV\s*certified/i,
  /China'?s\s+largest/i,
  /\bNo\.1\s+manufacturer/i,
  /Since\s+19\d\d/,
  /\b20XX\b/,
  /REPLACE_ME/,
  /\bTODO\b/,
  /eason\.wang@/,
  /weldhold\.com/,
  /weiching-tec\.com(?!\/)/,
];
const REQUIRED = ["id", "type", "title", "description", "h1", "lead", "keywords", "related", "updated"];
const TYPES = ["entity", "process", "product", "selection", "compatibility", "troubleshooting", "buying"];

function parseFront(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text);
  if (!m) return null;
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { meta, body: m[2] };
}

/* --------------------------------- entries -------------------------------- */
const dir = path.join(KB, "entries");
const ids = new Set();
const files = [];
for (const f of readdirSync(dir).filter((x) => x.endsWith(".md")).sort()) {
  const file = path.join(dir, f);
  files.push(f);
  const raw = readFileSync(file, "utf8").replace(/^\uFEFF/, "");
  const parsed = parseFront(raw);
  if (!parsed) {
    fail(`${f}: missing or malformed frontmatter`);
    continue;
  }
  const { meta, body } = parsed;
  for (const k of REQUIRED) if (!meta[k]) fail(`${f}: missing frontmatter field "${k}"`);
  if (meta.id) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(meta.id)) fail(`${f}: id "${meta.id}" is not kebab-case`);
    if (ids.has(meta.id)) fail(`${f}: duplicate id "${meta.id}"`);
    ids.add(meta.id);
  }
  if (meta.type && !TYPES.includes(meta.type)) fail(`${f}: unknown type "${meta.type}"`);
  if (meta.title && meta.title.length > 60) fail(`${f}: title ${meta.title.length} chars (max 60)`);
  if (meta.description) {
    const n = meta.description.length;
    if (n < 140 || n > 155) fail(`${f}: description ${n} chars (must be 140-155)`);
  }
  if (meta.h1 && meta.h1.length > 80) warn(`${f}: h1 is long (${meta.h1.length} chars)`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(meta.updated || "")) fail(`${f}: updated must be YYYY-MM-DD`);
  if (body.trim().length < 800) warn(`${f}: body is only ${body.trim().length} chars`);
  if (!/\n##\s+/.test(body)) warn(`${f}: body has no H2 sections`);
  for (const re of FORBIDDEN) {
    const hit = re.exec(body) || re.exec(meta.title || "") || re.exec(meta.description || "");
    if (hit) fail(`${f}: contains forbidden text "${hit[0]}"`);
  }
}

/* ------------------------------- related links ----------------------------- */
const targets = ids;
const staticPages = new Set(
  readdirSync(SITE).filter((f) => f.endsWith(".html")).map((f) => f.replace(/\.html$/, "").replace(/^knowledge-/, ""))
);
for (const f of files) {
  const raw = readFileSync(path.join(dir, f), "utf8");
  const parsed = parseFront(raw);
  if (!parsed) continue;
  const related = (parsed.meta.related || "").split(",").map((s) => s.trim()).filter(Boolean);
  if (related.length < 2) warn(`${f}: only ${related.length} related link(s)`);
  for (const rel of related) {
    if (!rel.endsWith(".html")) fail(`${f}: related link "${rel}" must end in .html`);
    const bare = rel.replace(/\.html$/, "");
    if (bare.startsWith("knowledge-")) {
      const id = bare.slice("knowledge-".length);
      if (!targets.has(id)) fail(`${f}: related link "${rel}" has no matching entry id`);
    } else if (!staticPages.has(bare)) {
      fail(`${f}: related link "${rel}" has no matching page in site/`);
    }
  }
  // inline markdown links in body
  const inline = [...parsed.body.matchAll(/\[[^\]]+\]\(([^)\s]+)\)/g)].map((m) => m[1]);
  for (const href of inline) {
    if (/^https?:|^mailto:|^#/.test(href)) continue;
    const bare = href.replace(/\.html$/, "");
    if (bare.startsWith("knowledge-")) {
      if (!targets.has(bare.slice("knowledge-".length))) fail(`${f}: inline link "${href}" has no matching entry id`);
    } else if (!staticPages.has(bare)) {
      fail(`${f}: inline link "${href}" has no matching page in site/`);
    }
  }
}

/* ---------------------------------- data ---------------------------------- */
function loadJson(p, label) {
  if (!existsSync(p)) return fail(`${label}: file not found`);
  try {
    return JSON.parse(readFileSync(p, "utf8").replace(/^\uFEFF/, ""));
  } catch (e) {
    return fail(`${label}: invalid JSON - ${e.message}`);
  }
}

const faq = loadJson(path.join(KB, "faq.json"), "faq.json");
if (faq) {
  const groups = faq.groups || [];
  if (!groups.length) fail("faq.json: no groups");
  let n = 0;
  for (const g of groups) {
    if (!g.id || !(g.title || g.label)) fail("faq.json: group missing id or title");
    for (const item of g.items || []) {
      n++;
      if (!item.q || !item.a) fail(`faq.json: item in "${g.id}" missing q or a`);
      if (item.a && (item.a.length < 40 || item.a.length > 600)) warn(`faq.json: answer length ${item.a.length} in "${g.id}"`);
    }
  }
  if (n < 12) warn(`faq.json: only ${n} questions`);
}

const glossary = loadJson(path.join(KB, "glossary.json"), "glossary.json");
if (glossary) {
  const terms = glossary.terms || [];
  if (terms.length < 30) warn(`glossary.json: only ${terms.length} terms`);
  const seen = new Set();
  for (const t of terms) {
    if (!t.term || !t.definition) fail("glossary.json: term missing term or definition");
    const k = (t.term || "").toLowerCase();
    if (seen.has(k)) fail(`glossary.json: duplicate term "${t.term}"`);
    seen.add(k);
  }
}

const claims = loadJson(path.join(KB, "claims.json"), "claims.json");
if (claims) {
  const rows = claims.claims || [];
  if (!rows.length) fail("claims.json: no claims");
  for (const c of rows) {
    if (!c.id || !c.statement || !c.grade) fail(`claims.json: claim "${c.id || "?"}" missing id/statement/grade`);
    if (c.grade && !["A", "B", "C", "D"].includes(c.grade)) fail(`claims.json: claim "${c.id}" has grade "${c.grade}"`);
    if (typeof c.allowed !== "boolean") fail(`claims.json: claim "${c.id}" must set allowed true/false`);
  }
}

/* ---------------------------------- report --------------------------------- */
for (const w of warns) console.log(`WARN ${w}`);
for (const p of problems) console.log(`FAIL ${p}`);
const entryCount = files.length;
if (problems.length) {
  console.log(`\nFAILED ${problems.length} issue(s) across ${entryCount} entries`);
  process.exit(1);
}
console.log(`KB OK: ${entryCount} entries, ${(glossary?.terms || []).length} glossary terms, ` +
  `${(faq?.groups || []).reduce((a, g) => a + (g.items || []).length, 0)} FAQ items, ` +
  `${(claims?.claims || []).length} registered claims`);
