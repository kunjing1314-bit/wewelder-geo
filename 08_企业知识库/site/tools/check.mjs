// Static QA: run from site/ after build.  node tools/check.mjs
import { readFileSync, readdirSync, existsSync } from "node:fs";

const SITE = "https://geo.wewelder.com";
const files = readdirSync(".").filter((f) => f.endsWith(".html")).sort();
const html = new Map(files.map((f) => [f, readFileSync(f, "utf8")]));
let fail = 0;
const warn = [];
const links = new Map();
const error = (type, file, detail = "") => { console.log(`${type.padEnd(10)} ${file} ${detail}`.trim()); fail++; };

for (const [f, h] of html) {
  const pick = (re) => (h.match(re) || [])[1] || "";
  const title = pick(/<title>([\s\S]*?)<\/title>/);
  const desc = pick(/name="description" content="([^"]*)"/);
  const canon = pick(/rel="canonical" href="([^"]+)"/);
  const expectedCanon = `${SITE}/${f === "index.html" ? "" : f}`;
  const h1 = (h.match(/<h1[\s>]/g) || []).length;
  const noindex = /name="robots" content="noindex/.test(h);

  if (!title || title.length > 60) error("TITLE", f, title.length);
  if (!noindex && (desc.length < 140 || desc.length > 155)) error("META", f, desc.length);
  if (h1 !== 1) error("H1", f, h1);
  if (canon !== expectedCanon) error("CANON", f, canon || "missing");
  if (/\uFFFD/.test(h)) error("MOJIBAKE", f);
  if (/REPLACE_ME|\[20XX\]|\bTODO\b|weiching-tec\.com|eason\.wang@|weldhold\.com/i.test(h)) error("PLACEHOLDER", f);
  if (/China'?s (largest|leading)|\bNo\.1 manufacturer\b|\bISO 9001 certified\b|\bCE certified\b|\bTÜV certified\b|\bSince 19\d\d\b/i.test(h)) error("CLAIM", f);
  if (!/Changzhou Weicheng Machinery Co\., Ltd\./.test(h)) error("ENTITY", f);

  const schemas = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  let hasOrganization = false;
  for (const m of schemas) {
    try {
      const data = JSON.parse(m[1]);
      if (data["@type"] === "Organization") hasOrganization = true;
    } catch (e) { error("JSONLD", f, e.message); }
  }
  if (!hasOrganization) error("SCHEMA", f, "Organization missing");

  for (const m of h.matchAll(/<img\b[^>]*>/g)) {
    if (!/\salt="[^"]+"/.test(m[0])) error("IMG_ALT", f);
  }
  for (const m of h.matchAll(/href="([^"]+)"/g)) {
    const raw = m[1];
    if (/^(https?:|mailto:|tel:)/.test(raw)) continue;
    if (!links.has(raw)) links.set(raw, new Set());
    links.get(raw).add(f);
  }
}

for (const [raw, from] of links) {
  const [file, fragment] = raw.split("#");
  for (const source of from) {
    const target = file || source;
    if (!existsSync(target)) {
      error("LINK", raw, `<- ${source}`);
    } else if (fragment && html.has(target)) {
      const escaped = fragment.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      if (!new RegExp(`id="${escaped}"`).test(html.get(target))) error("ANCHOR", raw, `<- ${source}`);
    }
  }
}

const sm = readFileSync("sitemap.xml", "utf8");
const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(/^https:\/\/[^/]+\//, "") || "index.html");
for (const l of locs) if (!existsSync(l)) error("SITEMAP", l);
const expect = files.filter((f) => f !== "404.html").length;
if (locs.length !== expect) error("SITEMAP", "count", `${locs.length} != ${expect}`);

const robots = readFileSync("robots.txt", "utf8");
if (!robots.includes(`Sitemap: ${SITE}/sitemap.xml`)) error("ROBOTS", "sitemap URL");

const ll = readFileSync("llms.txt", "utf8");
if (ll.length > 4000) warn.push(`llms.txt ${ll.length} chars`);
for (const [label, re] of Object.entries({ entity: /Changzhou Weicheng Machinery Co\., Ltd\./, official: /weiching-tech\.com/, clarification: /czwchg\.com/, reports: /RoHS, REACH and EMC/ })) {
  if (!re.test(ll)) error("LLMS", label);
}
if (ll.includes("https://www.wewelder.com")) error("LLMS", "legacy host");
if (!ll.includes(`GEO reference site: ${SITE}`)) error("LLMS", "GEO reference site");
for (const path of ["about.html", "brand.html", "products.html", "quality.html", "faq.html", "contact.html"]) {
  if (!ll.includes(`${SITE}/${path}`)) error("LLMS", `missing ${path}`);
}
const maintained = JSON.parse(readFileSync("data/content.json", "utf8"));
for (const guide of maintained.guides || []) {
  if (!ll.includes(`${SITE}/guide-${guide.slug}.html`)) error("LLMS", `missing guide ${guide.slug}`);
}
for (const f of ["data/company.json", "data/organization.jsonld", "data/faq.json", "data/products.json", "data/content.json"]) {
  try { JSON.parse(readFileSync(f, "utf8")); } catch (e) { error("DATA", f, e.message); }
}

console.log(warn.length ? "WARN: " + warn.join(" | ") : "no warnings");
console.log(fail ? `FAIL ${fail} issue(s)` : `PASS ${files.length} pages, ${links.size} internal links; schema, anchors, sitemap, data and claims checked`);
process.exit(fail ? 1 : 0);
