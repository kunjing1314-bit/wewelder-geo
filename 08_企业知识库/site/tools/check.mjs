// Static QA: run from site/ after build or clean_urls.  node tools/check.mjs
import { readFileSync, readdirSync, existsSync } from "node:fs";

const SITE = "https://geo.wewelder.com";
const files = readdirSync(".").filter((f) => f.endsWith(".html")).sort();
const html = new Map(files.map((f) => [f, readFileSync(f, "utf8")]));
const productData = JSON.parse(readFileSync("data/product-pages.json", "utf8"));
const aboutCanonical = (html.get("about.html") || "").match(/rel="canonical" href="([^"]+)"/)?.[1] || "";
const cleanUrls = aboutCanonical === `${SITE}/about`;
const pageUrl = (file) => file === "index.html" ? `${SITE}/` : `${SITE}/${cleanUrls && file !== "404.html" ? file.replace(/\.html$/, "") : file}`;
const pageHref = (file) => cleanUrls && file !== "index.html" ? file.replace(/\.html$/, "") : (cleanUrls ? "/" : file);
const localFile = (value, source = "") => {
  const path = value.split(/[?#]/)[0];
  if (!path) return source;
  if (path === "/") return "index.html";
  const relative = path.replace(/^\/+/, "");
  if (existsSync(relative)) return relative;
  return /\.[a-z0-9]+$/i.test(relative) ? relative : `${relative}.html`;
};
let fail = 0;
const warn = [];
const links = new Map();
const error = (type, file, detail = "") => { console.log(`${type.padEnd(10)} ${file} ${detail}`.trim()); fail++; };

for (const [f, h] of html) {
  const pick = (re) => (h.match(re) || [])[1] || "";
  const title = pick(/<title>([\s\S]*?)<\/title>/);
  const desc = pick(/name="description" content="([^"]*)"/);
  const canon = pick(/rel="canonical" href="([^"]+)"/);
  // 404 is intentionally excluded from clean_urls.mjs and retains its file URL.
  const expectedCanon = f === "404.html" ? `${SITE}/404.html` : pageUrl(f);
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
  const pageIds = new Set();
  for (const match of h.matchAll(/\bid="([^"]+)"/g)) {
    if (pageIds.has(match[1])) error("DUPLICATE_ID", f, match[1]);
    pageIds.add(match[1]);
  }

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
    const src = (m[0].match(/\bsrc="([^"]+)"/) || [])[1];
    if (src && !/^(?:https?:|data:)/.test(src) && !existsSync(src)) error("IMG_SRC", f, src);
  }
  for (const m of h.matchAll(/href="([^"]+)"/g)) {
    const raw = m[1];
    if (/^(https?:|mailto:|tel:)/.test(raw)) continue;
    if (!links.has(raw)) links.set(raw, new Set());
    links.get(raw).add(f);
  }
}

// Standalone products must expose evidence, a working local image and honest
// Product/FAQ/Breadcrumb schema without commercial claims we have not verified.
for (const product of productData.products) {
  const f = `product-${product.slug}.html`;
  const h = html.get(f);
  if (!h) { error("PRODUCT_PAGE", f, "missing"); continue; }
  const structured = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  const schema = structured.find((s) => s["@type"] === "Product");
  if (!schema) error("PRODUCT_SCHEMA", f, "Product missing");
  else {
    if (schema.mpn !== product.mpn || schema.brand?.name !== "WEWELDER") error("PRODUCT_IDENTITY", f);
    if (schema.image !== `${SITE}/${product.image}` || schema.url !== pageUrl(f)) error("PRODUCT_URL", f);
    if (!Array.isArray(schema.additionalProperty) || schema.additionalProperty.length !== product.specs.length) error("PRODUCT_SPECS", f);
    for (const forbidden of ["offers", "aggregateRating", "review"]) if (schema[forbidden] !== undefined) error("PRODUCT_CLAIM", f, forbidden);
  }
  if (!structured.some((s) => s["@type"] === "FAQPage") || !structured.some((s) => s["@type"] === "BreadcrumbList")) error("PRODUCT_SUPPORT_SCHEMA", f);
  if (!h.includes(`href="${product.sourceUrl}"`) || !h.includes(product.checkedDate)) error("PRODUCT_SOURCE", f);
  if (!existsSync(product.image)) error("PRODUCT_IMAGE", f, product.image);
  if (!h.includes('rel="stylesheet" href="assets/product-pages.css"')) error("PRODUCT_CSS", f);
  if (!(html.get("products.html") || "").includes(`href="${pageHref(f)}"`)) error("PRODUCT_NAV", f, "not linked from Products");
  if (!readFileSync("llms.txt", "utf8").includes(pageUrl(f))) error("PRODUCT_LLMS", f);
}

for (const [raw, from] of links) {
  const [file, fragment] = raw.split("#");
  for (const source of from) {
    const target = localFile(file, source);
    if (!existsSync(target)) {
      error("LINK", raw, `<- ${source}`);
    } else if (fragment && html.has(target)) {
      const escaped = fragment.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      if (!new RegExp(`id="${escaped}"`).test(html.get(target))) error("ANCHOR", raw, `<- ${source}`);
    }
  }
}

const sm = readFileSync("sitemap.xml", "utf8");
const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => localFile(m[1].replace(/^https:\/\/[^/]+\//, ""), "index.html"));
for (const l of locs) if (!existsSync(l)) error("SITEMAP", l);
const expect = files.filter((f) => f !== "404.html").length;
if (locs.length !== expect) error("SITEMAP", "count", `${locs.length} != ${expect}`);

// RSS: each item points to a built page and every evidence-led product is
// discoverable through the same feed linked from every HTML head.
if (!existsSync("feed.xml")) error("RSS", "feed.xml missing");
else {
  const feed = readFileSync("feed.xml", "utf8");
  const itemBlocks = [...feed.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => m[1]);
  const links = itemBlocks.map((item) => (item.match(/<link>([^<]+)<\/link>/) || [])[1] || "");
  if (!feed.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"') || !/<\/channel>\s*<\/rss>\s*$/.test(feed)) error("RSS", "document structure");
  if (!feed.includes('<atom:link href="https://geo.wewelder.com/feed.xml" rel="self" type="application/rss+xml"/>')) error("RSS", "self link");
  if (!itemBlocks.length || itemBlocks.some((item) => !/<title>[^<]+<\/title>/.test(item) || !/<description>[^<]+<\/description>/.test(item) || !/<pubDate>[^<]+GMT<\/pubDate>/.test(item) || !/<guid isPermaLink="true">[^<]+<\/guid>/.test(item))) error("RSS", "incomplete item", itemBlocks.length);
  if (links.length !== new Set(links).size) error("RSS", "duplicate item link");
  for (const link of links) {
    const target = localFile(link.replace(/^https:\/\/geo\.wewelder\.com\//, ""), "index.html");
    if (!link.startsWith(`${SITE}/`) || !existsSync(target) || target === "404.html") error("RSS_LINK", link);
  }
  for (const product of productData.products) {
    if (!links.includes(pageUrl(`product-${product.slug}.html`))) error("RSS_PRODUCT", product.slug);
  }
  for (const [file, h] of html) {
    if (!h.includes('<link rel="alternate" type="application/rss+xml" title="WEWELDER GEO product and knowledge updates" href="https://geo.wewelder.com/feed.xml">')) error("RSS_DISCOVERY", file);
  }
}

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
  if (!ll.includes(pageUrl(path))) error("LLMS", `missing ${path}`);
}
const maintained = JSON.parse(readFileSync("data/content.json", "utf8"));
for (const guide of maintained.guides || []) {
  if (!ll.includes(pageUrl(`guide-${guide.slug}.html`))) error("LLMS", `missing guide ${guide.slug}`);
}
for (const f of ["data/company.json", "data/organization.jsonld", "data/faq.json", "data/products.json", "data/content.json", "data/wch-cross-reference.json"]) {
  try { JSON.parse(readFileSync(f, "utf8")); } catch (e) { error("DATA", f, e.message); }
}

// WCH is a generated public identification index, not a hand-maintained SKU list.
// Check the invariants on every build so an incomplete data copy cannot silently deploy.
try {
  const wch = JSON.parse(readFileSync("data/wch-cross-reference.json", "utf8"));
  const mappings = wch.mappings;
  if (!Array.isArray(mappings) || !mappings.length) throw new Error("mappings must be a non-empty array");
  const ids = new Set();
  const processCounts = { MIG: 0, TIG: 0 };
  for (const [index, row] of mappings.entries()) {
    if (!/^WCH-(MIG|TIG)-[A-Z0-9]+-.+$/.test(row.wch_reference || "")) error("WCH_ID", String(index), row.wch_reference);
    if (ids.has(row.wch_reference)) error("WCH_DUPLICATE", String(index), row.wch_reference);
    ids.add(row.wch_reference);
    if (!(row.process in processCounts)) error("WCH_PROCESS", String(index), row.process);
    else processCounts[row.process]++;
    if (!row.reference_brand || !Array.isArray(row.original_part_numbers) || !row.original_part_numbers.length || row.original_part_numbers.some((part) => !String(part).trim())) {
      error("WCH_SOURCE", String(index), "blank brand or original part numbers");
    }
    if (!Array.isArray(row.source_records) || !row.source_records.length) error("WCH_EVIDENCE", String(index), row.wch_reference);
    if (!Array.isArray(row.source_references) || !row.source_references.length) error("WCH_BASIS", String(index), row.wch_reference);
    else for (const source of row.source_references) {
      if (!source.value || !/^[a-z0-9_]+$/i.test(source.part_number_basis || "") || !Number.isInteger(source.source_record_count) || source.source_record_count < 1) error("WCH_BASIS", String(index), source.part_number_basis);
      if (source.catalog_sku_only !== (source.part_number_basis.startsWith("fallback_") || source.part_number_basis === "mixed_source_number_basis" && source.catalog_sku_only)) error("WCH_FALLBACK_FLAG", String(index), source.value);
    }
  }
  const esabSource = JSON.parse(readFileSync("../kb/sources/esab_products.json", "utf8"));
  const esabExpected = new Set(esabSource.map((row) => String(row[0]))).size;
  const esabActual = mappings.filter((row) => row.reference_brand === "ESAB").length;
  if (esabActual !== esabExpected) error("WCH_ESAB", "coverage", `${esabActual} != ${esabExpected}`);
  if (wch.counts?.uniqueMappings !== mappings.length || wch.counts?.MIG !== processCounts.MIG || wch.counts?.TIG !== processCounts.TIG) {
    error("WCH_COUNTS", "metadata", JSON.stringify({ declared: wch.counts, actual: { uniqueMappings: mappings.length, ...processCounts } }));
  }
  const products = html.get("products.html") || "";
  const productFilters = readFileSync("assets/product-filters.js", "utf8");
  if (!products.includes('src="assets/product-filters.js"') || !productFilters.includes("query.split(/\\s+/)")) error("PRODUCT_SEARCH", "external filter script or whitespace regex missing");
  if (!products.includes('href="data/wch-cross-reference.csv"') || !products.includes('src="assets/wch-search.js"')) error("WCH_PAGE", "downloads or script missing");
  const wchPosition = products.indexOf('id="wch-search"');
  const firstSupportingSection = Math.min(
    products.indexOf('id="featured-products"'),
    products.indexOf('id="process-index"'),
    products.indexOf('id="brand-search"'),
  );
  if (wchPosition === -1 || products.indexOf('id="wch-search"', wchPosition + 1) !== -1 || firstSupportingSection === -1 || wchPosition > firstSupportingSection) {
    error("WCH_DISCOVERY", "products.html", "the all-brand part-number search must appear once, before featured products and category/brand indexes");
  }
  if (!products.includes("Search original brand part numbers and WCH references")) error("WCH_SEARCH_HEADING", "products.html", "all-brand search heading missing");
  for (const [name, doc] of html) {
    if (!doc.includes('<a href="products.html#wch-search"') && !doc.includes('<a href="products#wch-search"')) error("PART_NUMBER_NAV", name, "Part numbers link missing from navigation");
  }
  const homeHtml = html.get("index.html") || "";
  if (!/class="btn light" href="products(?:\.html)?#wch-search">Search all part numbers/.test(homeHtml)) error("PART_NUMBER_HOME_CTA", "index.html", "hero search CTA missing");
  for (const [name, doc] of html) {
    if (name.startsWith("product-") && !/class="product-button product-button-dark" href="products(?:\.html)?#wch-search">Search all part numbers/.test(doc)) {
      error("PART_NUMBER_PRODUCT_CTA", name, "hero link to the all-brand index missing");
    }
  }
  for (const [name, doc] of html) {
    const executableMarkup = doc.replace(/<script\b[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/gi, "");
    if (/<script(?![^>]*\bsrc=)[^>]*>/i.test(executableMarkup)) error("CSP_INLINE_SCRIPT", name, "inline executable script is blocked by script-src 'self'");
  }
  const wchSearch = readFileSync("assets/wch-search.js", "utf8");
  if (!wchSearch.includes("text(raw[6]).trim()") || wchSearch.includes('raw[5] ? "#document-"')) error("WCH_SOURCE_LINK", "document_id must come from raw_record[6]");
  if (!wchSearch.includes('sourceValues.join(" ")') || !wchSearch.includes("text(raw[9]).trim()")) error("WCH_CHINESE_SEARCH", "raw source labels must be searchable and visible");
  const catalogHtml = html.get("catalog.html") || "";
  if (!catalogHtml.includes('id="document-W050"')) error("WCH_SOURCE_ANCHOR", "catalog.html", "document-W050 missing");
  if (!catalogHtml.includes('data-catalog-card data-brand="ESAB"')) error("CATALOG_BRAND_ID", "catalog.html", "ESAB brand card missing");
  const catalogCards = (catalogHtml.match(/data-catalog-card data-brand=/g) || []).length;
  const catalogCardIds = (catalogHtml.match(/<article class="card" id="(?:full-catalogs|reference-documents)-brand-[^"]+" data-catalog-card data-brand=/g) || []).length;
  if (catalogCards !== catalogCardIds) error("CATALOG_BRAND_IDS", "catalog.html", `${catalogCardIds} IDs for ${catalogCards} cards`);
  const documentTargets = new Map();
  const decodeText = (value) => value.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
  for (const card of catalogHtml.matchAll(/<article class="card" id="([^"]+)" data-catalog-card data-brand="([^"]+)"[^>]*>([\s\S]*?)<\/article>/g)) {
    for (const row of card[3].matchAll(/<tr id="document-([^"]+)"/g)) {
      documentTargets.set(row[1], { cardId: card[1], brand: decodeText(card[2]) });
    }
  }
  for (const row of mappings) {
    const documentId = String(row.source_records?.[0]?.raw_record?.[6] || "").trim();
    if (!documentId) continue;
    const target = documentTargets.get(documentId);
    if (!target) error("WCH_DOCUMENT_TARGET", row.wch_reference, documentId);
    else {
      // A single source document may legitimately cover a combined brand group,
      // for example Miller / Weldcraft (B04). The hash must select that actual
      // document-owning card, not the first card with a similar query brand.
      const coveredBrands = target.brand.split(/\s*\/\s*/);
      if (!coveredBrands.includes(row.reference_brand)) error("WCH_DOCUMENT_BRAND", row.wch_reference, `${documentId}: ${target.brand} != ${row.reference_brand}`);
    }
  }
  const appJs = readFileSync("assets/app.js", "utf8");
  if (!appJs.includes("new URLSearchParams(window.location.search)") || !appJs.includes('parameters.get("brand")') || !appJs.includes('closest(target, "[data-catalog-card]")') || !appJs.includes("scrollIntoView")) error("CATALOG_DEEP_LINK", "document-owned card/hash reveal missing");
  if (appJs.includes("catalogTarget.scrollIntoView")) error("CATALOG_DEEP_LINK_RACE", "assets/app.js", "queued callback must not dereference the cleared global target");
  if (wchSearch.includes("Original part number") || !wchSearch.includes("Catalog SKU")) error("WCH_PUBLIC_BASIS", "fallback must not be labelled original OEM number");
  const csvLines = readFileSync("data/wch-cross-reference.csv", "utf8").trim().split(/\r?\n/);
  if (csvLines.length !== mappings.length + 1) error("WCH_CSV", "row count", `${csvLines.length - 1} != ${mappings.length}`);
} catch (e) { error("WCH_DATA", "validation", e.message); }

console.log(warn.length ? "WARN: " + warn.join(" | ") : "no warnings");
console.log(fail ? `FAIL ${fail} issue(s)` : `PASS ${files.length} pages, ${links.size} internal links; schema, anchors, sitemap, data and claims checked`);
process.exit(fail ? 1 : 0);
