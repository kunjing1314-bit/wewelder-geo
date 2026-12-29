import { checkPublicResources } from "./public-resources.mjs";
// Static QA: run from site/ after build or clean_urls.  node tools/check.mjs
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";

const SITE = "https://geo.wewelder.com";
const files = readdirSync(".").filter((f) => f.endsWith(".html")).sort();
const html = new Map(files.map((f) => [f, readFileSync(f, "utf8")]));
const productData = JSON.parse(readFileSync("data/product-pages.json", "utf8"));
const referenceData = JSON.parse(readFileSync("data/reference-index.json", "utf8"));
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

// Product records are deliberately text-only: evidence-backed identification
// and selection guidance, without stock photography or an inferred fit claim.
for (const product of productData.products) {
  const f = `product-${product.slug}.html`;
  const h = html.get(f);
  if (!h) { error("PRODUCT_PAGE", f, "missing"); continue; }
  const structured = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  const schema = structured.find((s) => s["@type"] === "Product");
  if (!schema) error("PRODUCT_SCHEMA", f, "Product missing");
  else {
    if (schema.mpn !== product.mpn || schema.brand?.name !== "WEWELDER") error("PRODUCT_IDENTITY", f);
    if (schema.url !== pageUrl(f)) error("PRODUCT_URL", f);
    if (!Array.isArray(schema.additionalProperty) || schema.additionalProperty.length !== product.specs.length) error("PRODUCT_SPECS", f);
    for (const forbidden of ["offers", "aggregateRating", "review", "image", "logo", "photo", "thumbnailUrl", "associatedMedia"]) if (schema[forbidden] !== undefined) error("PRODUCT_CLAIM", f, forbidden);
  }
  if (!structured.some((s) => s["@type"] === "FAQPage") || !structured.some((s) => s["@type"] === "BreadcrumbList")) error("PRODUCT_SUPPORT_SCHEMA", f);
  if (!h.includes(`href="${product.sourceUrl}"`) || !h.includes(product.checkedDate)) error("PRODUCT_SOURCE", f);
  if ("image" in product) error("PRODUCT_IMAGE_FIELD", f, "unexpected image field");
  if (/<(?:img|picture|source)\b/i.test(h)) error("PRODUCT_MEDIA", f, "product detail page must be text-only");
  if (!/rel="stylesheet" href="assets\/product-pages\.css\?v=[0-9a-f]{12}"/.test(h)) error("PRODUCT_CSS", f);
  if (!(html.get("products.html") || "").includes(`href="${pageHref(f)}"`)) error("PRODUCT_NAV", f, "not linked from Products");
  if (!readFileSync("llms.txt", "utf8").includes(pageUrl(f))) error("PRODUCT_LLMS", f);
}
if (existsSync("assets/products")) error("PRODUCT_MEDIA_ASSET", "assets/products", "legacy product image directory still exists");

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

// Local form actions and JSON-LD URLs must also use clean canonical URLs so a
// no-JS form GET (or a crawler reading structured data) does not hit a .html 308.
for (const [f, h] of html) {
  for (const m of h.matchAll(/<form\b[^>]*\baction="([^"]+)"/g)) {
    const action = m[1];
    if (/^(?:[a-z]+:|\/\/)/i.test(action)) continue;
    if (/\.html(?=$|[?#])/.test(action) && f !== "404.html") error("FORM_ACTION", f, action, "local form action must use a clean URL");
    if (!existsSync(localFile(action, f))) error("FORM_ACTION", f, action, "<- missing target");
  }
  for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    for (const u of m[1].matchAll(/https:\/\/geo\.wewelder\.com\/[A-Za-z0-9._-]+\.html/g)) {
      if (!u[0].endsWith("/404.html")) error("SCHEMA_URL", f, u[0], "schema URL must be clean, not .html");
    }
  }
}

// The reference index must render its full 2,352-row, 6-column table in static HTML
// (no-JS completeness), not only inside client-side JavaScript.
{
  const phtml = html.get("products.html") || "";
  const staticRows = (phtml.match(/data-reference-row/g) || []).length;
  if (staticRows !== referenceData.rows.length) error("REFERENCE_STATIC_ROWS", "products.html", `${staticRows} != ${referenceData.rows.length}`);
  const requiredCols = ["Reference / original source", "Brand", "Part / family", "WEWELDER GINs", "Specification", "Source"];
  const thead = (phtml.match(/<thead>([\s\S]*?)<\/thead>/) || [])[1] || "";
  const ths = [...thead.matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)].map((m) => m[1].replace(/<[^>]+>/g, "").trim());
  if (JSON.stringify(ths) !== JSON.stringify(requiredCols)) error("REFERENCE_COLUMNS", "products.html", ths.join(" | "));

  // Featured product cards sit inside the search results area (before the reference
  // table) and carry normalized search attributes for client-side filtering.
  const productCards = [...phtml.matchAll(/<a\b[^>]*\bdata-product-card\b[^>]*>/g)].map((m) => m[0]);
  if (productCards.length !== 4) error("PRODUCT_CARDS_COUNT", "products.html", `${productCards.length} != 4`);
  for (const tag of productCards) {
    if (!/\bdata-search="[^"]+"/.test(tag) || !/\bdata-compact="[a-z0-9]+"/.test(tag)) {
      error("PRODUCT_CARD_ATTRS", "products.html", tag);
    }
  }
  const panelPos = phtml.indexOf('class="reference-product-links"');
  const tablePos = phtml.indexOf('id="reference-table"');
  if (panelPos === -1 || tablePos === -1 || panelPos > tablePos) {
    error("PRODUCT_CARDS_PLACEMENT", "products.html", "product cards panel must appear before the reference table");
  }

  // AI-spider hygiene: no triplicated search strings in row attributes, compact
  // HTML size, clean canonical schema URLs, and MIG/TIG before Plasma/PPE.
  const tbodyHtml = (phtml.match(/<tbody id="reference-tbody">([\s\S]*?)<\/tbody>/) || [])[1] || "";
  if (/data-(?:search|compact)=/.test(tbodyHtml)) error("REFERENCE_ATTR_BLOAT", "products.html", "tr rows must not duplicate visible text in data-search/data-compact");
  if (Buffer.byteLength(phtml, "utf8") > 1000000) error("REFERENCE_HTML_SIZE", "products.html", `${Buffer.byteLength(phtml, "utf8")} bytes exceeds 1 MB crawler ceiling`);
  const rowProcs = [...tbodyHtml.matchAll(/data-process="([^"]+)"/g)].map((m) => m[1]);
  const procRank = { MIG: 0, TIG: 1, Plasma: 2, PPE: 3 };
  for (let i = 1; i < rowProcs.length; i++) {
    if ((procRank[rowProcs[i]] ?? 9) < (procRank[rowProcs[i - 1]] ?? 9)) { error("REFERENCE_PROCESS_ORDER", "products.html", `${rowProcs[i - 1]} -> ${rowProcs[i]} at row ${i}`); break; }
  }
  const structured = [...phtml.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  const ds = structured.find((s) => s["@type"] === "Dataset");
  if (!ds || ds.url !== pageUrl("products.html")) error("REFERENCE_DATASET_URL", ds && ds.url);
  if (pageUrl("products.html") === `${SITE}/products` && referenceData.url !== `${SITE}/products`) error("REFERENCE_JSON_URL", referenceData.url);
}

// Detail pages must link to their relevant process category. Cross-process
// recommendations are forbidden; distinct plasma records may link only with an
// explicit non-substitute label. This replaces the former all-to-all rule.
{
  const categoryByProduct = {
    "product-panasonic-tdt90016-liner.html": "mig-consumables",
    "product-wp12-tig-torch.html": "tig-torches",
    "product-a81-plasma-torch.html": "plasma-consumables",
    "product-s45-plasma-consumables.html": "plasma-consumables",
  };
  const productPages = [...html.keys()].filter((f) => /^product-.*\.html$/.test(f) && f !== "products.html");
  for (const file of productPages) {
    const h = html.get(file) || "";
    const category = categoryByProduct[file];
    if (!category) { error("PRODUCT_CATEGORY", file, "unregistered product category"); continue; }
    if (!h.includes(`href="${category}"`)) error("PRODUCT_CATEGORY", file, `missing link to ${category}`);
    const categoryHtml = html.get(category + ".html") || "";
    if (!categoryHtml.includes(`href="${file.replace(/\.html$/, "")}"`)) error("PRODUCT_CATEGORY_LINK", file, "category must link back to exact detail");
    for (const other of productPages) {
      if (other === file) continue;
      const target = other.replace(/\.html$/, "");
      const linked = h.includes(`href="${target}"`);
      const sameProcess = categoryByProduct[other] === category;
      if (linked && !sameProcess) error("PRODUCT_UNRELATED_LINK", file, target);
      if (sameProcess && (!linked || !h.includes("records (not substitutes)"))) error("PRODUCT_RELATED_LINK", file, target);
    }
  }
}

// Preserve the superseded product URL with an exact redirect, not a stale active detail.
{
  const redirectText = readFileSync("_redirects", "utf8");
  const expected = ["/product-panasonic-tdt90016-red-liner", "/product-panasonic-tdt90016-red-liner.html", "/product-panasonic-tdt90016-red-liner/"];
  for (const legacy of expected) if (!redirectText.includes(legacy + " /product-panasonic-tdt90016-liner 301")) error("LEGACY_PRODUCT_REDIRECT", legacy);
  if (existsSync("product-panasonic-tdt90016-red-liner.html") || !existsSync("product-panasonic-tdt90016-liner.html")) error("LEGACY_PRODUCT_PAGE", "TDT90016 route");
}
// Local JS/CSS under /assets/* are cached immutable for 1 year (_headers); every
// reference must carry a ?v= content-hash query matching the file bytes on disk.
for (const [f, h] of html) {
  for (const m of h.matchAll(/\b(?:src|href)="([^"]+)"/g)) {
    const url = m[1];
    if (/^(?:[a-z]+:|\/\/)/i.test(url)) continue;
    const [rawPath, query = ""] = url.split("?");
    const rel = rawPath.replace(/^\.\//, "").replace(/^\//, "");
    if (!/^assets\/[^/]+\.(?:js|css)$/i.test(rel)) continue;
    const version = (query.match(/(?:^|&)v=([0-9a-f]{12})(?:&|$)/) || [])[1] || "";
    const expected = createHash("sha256").update(readFileSync(rel)).digest("hex").slice(0, 12);
    if (version !== expected) error("ASSET_VERSION", f, `${url} expected ?v=${expected}`);
  }
}

const sm = readFileSync("sitemap.xml", "utf8");
const rawLocs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const locs = rawLocs.map((u) => localFile(u.replace(/^https:\/\/[^/]+\//, ""), "index.html"));
for (const l of locs) if (!existsSync(l)) error("SITEMAP", l);
for (const u of rawLocs) if (u.endsWith(".html")) error("SITEMAP_CLEAN", u, "sitemap must list clean canonical URLs, not .html redirects");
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
for (const bot of ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "PerplexityBot", "Google-Extended"]) {
  if (!robots.includes(`User-agent: ${bot}\nAllow: /`)) error("ROBOTS_BOT", bot, "explicit AI crawler allow block missing");
}

const ll = readFileSync("llms.txt", "utf8");
if (ll.length > 4000) warn.push(`llms.txt ${ll.length} chars`);
if (/catalog\.html|data\/catalog\.json|brand-documents/i.test(ll)) error("LLMS", "legacy source-document catalogue still listed");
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
for (const f of ["data/company.json", "data/organization.jsonld", "data/faq.json", "data/products.json", "data/content.json", "data/wch-cross-reference.json", "data/reference-index.json", "data/product-pages.json"]) {
  try { JSON.parse(readFileSync(f, "utf8")); } catch (e) { error("DATA", f, e.message); }
}

// WCH is a generated public identification index, not a hand-maintained SKU list.
// Check the invariants on every build so an incomplete data copy cannot silently deploy.
try {
  const wch = JSON.parse(readFileSync("data/wch-cross-reference.json", "utf8"));
  const mappings = wch.mappings;
  if (!Array.isArray(mappings) || !mappings.length) throw new Error("mappings must be a non-empty array");
  const ids = new Set();
  const tupleIds = new Set();
  const brandsByWch = new Map();
  const processCounts = { MIG: 0, TIG: 0 };
  for (const [index, row] of mappings.entries()) {
    if (typeof row.wch_reference !== "string" || !row.wch_reference.startsWith("WCH ") || row.wch_reference.length <= 4 || row.wch_reference.slice(4) !== row.wch_reference.slice(4).trim()) {
      error("WCH_ID", String(index), row.wch_reference);
    }
    if (!Array.isArray(row.original_part_numbers) || row.original_part_numbers.length !== 1 || row.wch_reference !== `WCH ${row.original_part_numbers[0]}` || row.normalization_collision || row.collision_hash !== "") {
      error("WCH_ORIGINAL_FORMAT", String(index), "GIN must be 'WCH ' + exact single original reference without merging or hash suffixes");
    }
    const tupleKey = JSON.stringify([row.process, String(row.reference_brand || "").normalize("NFKC").trim().replace(/\s+/g, " ").toUpperCase(), row.original_part_numbers?.[0] || ""]);
    if (tupleIds.has(tupleKey)) error("WCH_DUPLICATE", String(index), tupleKey);
    tupleIds.add(tupleKey);
    ids.add(row.wch_reference);
    const brandKey = String(row.reference_brand || "").normalize("NFKC").trim().replace(/\s+/g, " ").toUpperCase();
    if (!brandsByWch.has(row.wch_reference)) brandsByWch.set(row.wch_reference, new Set());
    brandsByWch.get(row.wch_reference).add(brandKey);
    if (!(row.process in processCounts)) error("WCH_PROCESS", String(index), row.process);
    else processCounts[row.process]++;
    if (!row.reference_brand || !Array.isArray(row.original_part_numbers) || !row.original_part_numbers.length || row.original_part_numbers.some((part) => !String(part).trim())) {
      error("WCH_SOURCE", String(index), "blank brand or original part numbers");
    }
    if (row.catalog_sku_only === true) error("WCH_FALLBACK_ASSIGNED", String(index), "catalog SKU fallback mapping must not carry a GIN");
    if (!Array.isArray(row.source_records) || !row.source_records.length) error("WCH_EVIDENCE", String(index), row.wch_reference);
    if (!Array.isArray(row.source_references) || !row.source_references.length) error("WCH_BASIS", String(index), row.wch_reference);
    else for (const source of row.source_references) {
      if (!source.value || !/^[a-z0-9_]+$/i.test(source.part_number_basis || "") || !Number.isInteger(source.source_record_count) || source.source_record_count < 1) error("WCH_BASIS", String(index), source.part_number_basis);
      if ((source.part_number_basis || "").startsWith("fallback_")) error("WCH_FALLBACK_ASSIGNED", String(index), `fallback source ${source.value} must not carry a GIN`);
      if (source.catalog_sku_only !== (source.part_number_basis.startsWith("fallback_") || source.part_number_basis === "mixed_source_number_basis" && source.catalog_sku_only)) error("WCH_FALLBACK_FLAG", String(index), source.value);
    }
  }
  for (const [wchRef, brands] of brandsByWch) {
    const brandCount = mappings.filter((m) => m.wch_reference === wchRef).length;
    if (brands.size !== brandCount) error("WCH_CROSS_BRAND_ONLY", wchRef, "a GIN may only be shared across distinct brands");
  }
  if (!Array.isArray(wch.deferred_fallback_rows) || wch.deferred_fallback_rows.length !== 18 || wch.deferred_fallback_rows.some((r) => r.wch_reference !== null)) {
    error("WCH_DEFERRED_FALLBACKS", "metadata", "expected exactly 18 unassigned deferred catalog-SKU fallback records");
  }
  const esabSource = JSON.parse(readFileSync("../kb/sources/esab_products.json", "utf8").replace(/^\uFEFF/, ""));
  const esabExpected = new Set(esabSource.filter((row) => !/(?:^|;\s*)part_number_basis=fallback_/.test(String(row[5] ?? ""))).map((row) => String(row[0]).normalize("NFKC").trim())).size;
  const esabActual = mappings.filter((row) => row.reference_brand === "ESAB").length;
  if (esabActual !== esabExpected) error("WCH_ESAB", "coverage", `${esabActual} != ${esabExpected}`);
  if (wch.counts?.uniqueMappings !== mappings.length || wch.counts?.MIG !== processCounts.MIG || wch.counts?.TIG !== processCounts.TIG) {
    error("WCH_COUNTS", "metadata", JSON.stringify({ declared: wch.counts, actual: { uniqueMappings: mappings.length, ...processCounts } }));
  }
  const products = html.get("products.html") || "";
  for (const stale of ["catalog.html", "data/catalog.json", "assets/wch-search.js", "assets/product-filters.js", "assets/products"]) {
    if (existsSync(stale)) error("LEGACY_ASSET", stale, "source-document catalogue or image asset still present");
  }
  if (/"(?:image|images|photo|photos|visual|visuals|thumbnail|thumbnailUrl)"\s*:/i.test(JSON.stringify(productData))) error("PRODUCT_MEDIA_FIELD", "data/product-pages.json", "media or image field still present");
  for (const [name, doc] of html) {
    if (!/<a\b[^>]*\bhref="products(?:\.html)?"[^>]*>Product<\/a>/.test(doc)) error("PRODUCT_NAV_LABEL", name, "Product navigation link missing or mislabelled");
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

  // Public six-column data: one row per source/reference record, in the same
  // stable order as the server-rendered table. A GIN appears only when the
  // maintained WCH map names that exact raw row; the WEWELDER Source stays blank.
  const baseRows = JSON.parse(readFileSync("../kb/sources/brand_products.json", "utf8").replace(/^\uFEFF/, ""));
  const esabRows = JSON.parse(readFileSync("../kb/sources/esab_products.json", "utf8").replace(/^\uFEFF/, ""));
  if (!Array.isArray(baseRows) || !Array.isArray(esabRows)) throw new TypeError("Reference sources must be row arrays");
  const baseSignatures = new Set(baseRows.map((row) => JSON.stringify(row)));
  const rawRows = [...baseRows, ...esabRows.filter((row) => !baseSignatures.has(JSON.stringify(row)))];
  const expectedRows = rawRows.map((raw, index) => {
    if (!Array.isArray(raw) || raw.length < 7) throw new TypeError(`Invalid reference source row ${index + 1}`);
    const [reference, brand, process, part, family, specification] = raw.map((value) => String(value ?? "").trim());
    if (!reference || !brand || !part || !family) throw new TypeError(`Incomplete reference source row ${index + 1}`);
    return { reference, brand, process, part, family, specification: specification || null, source: null, gins: [], rawSignature: JSON.stringify(raw) };
  }).sort((a, b) => { const order = ["MIG", "TIG", "Plasma", "PPE"]; return order.indexOf(a.process) - order.indexOf(b.process) || a.brand.localeCompare(b.brand, "en", { numeric: true }) || a.reference.localeCompare(b.reference, "en", { numeric: true }); });
  const publicRowIndices = new Map();
  expectedRows.forEach((row, index) => {
    if (!publicRowIndices.has(row.rawSignature)) publicRowIndices.set(row.rawSignature, []);
    publicRowIndices.get(row.rawSignature).push(index);
  });
  const assigned = new Map();
  for (const mapping of mappings) {
    for (const source of mapping.source_records || []) {
      const raw = source.raw_record;
      const key = Array.isArray(raw) ? JSON.stringify(raw) : "";
      const matches = publicRowIndices.get(key) || [];
      if (!matches.length) error("REFERENCE_SOURCE_JOIN", mapping.wch_reference, "source record does not resolve to a public row");
      for (const index of matches) {
        if (assigned.has(index) && assigned.get(index) !== mapping.wch_reference) error("REFERENCE_GIN_CONFLICT", expectedRows[index].reference, "multiple GIN aliases for one source row");
        assigned.set(index, mapping.wch_reference);
      }
    }
  }
  for (const [index, gin] of assigned) expectedRows[index].gins = [gin];
  const expectedMapped = expectedRows.filter((row) => row.gins.length).length;
  const expectedGins = new Set(expectedRows.flatMap((row) => row.gins)).size;
  const expectedBrands = new Set(expectedRows.map((row) => row.brand)).size;
  const expectedProcessCounts = { MIG: 0, TIG: 0, Plasma: 0, PPE: 0 };
  for (const row of expectedRows) if (row.process in expectedProcessCounts) expectedProcessCounts[row.process]++;
  if (expectedRows.length !== 2352 || expectedMapped !== 2073 || expectedGins !== 2001 || expectedBrands !== 16) {
    throw new Error(`Reference source invariants changed: rows=${expectedRows.length}, mapped=${expectedMapped}, GINs=${expectedGins}, brands=${expectedBrands}`);
  }
  const expectedBlankGins = expectedRows.filter((row) => !row.gins.length).length;
  if (expectedBlankGins !== 279 || wch.counts?.deferredFallbackRows !== 18) error("REFERENCE_BLANK_GINS", "products.html", `${expectedBlankGins} blank GIN rows or fallback count mismatch`);
  if (referenceData.schemaVersion !== "1.0.0" || referenceData.site !== SITE || referenceData.url !== pageUrl("products.html")) error("REFERENCE_META", "data/reference-index.json", "schema, site or URL changed");
  if (referenceData.ginFormat !== "WCH {original part number}") error("REFERENCE_GIN_FORMAT", "data/reference-index.json", referenceData.ginFormat);
  if (referenceData.sourceStatus !== "pending_wewelder_catalog_integration") error("REFERENCE_SOURCE_STATUS", "data/reference-index.json", "Source column must remain reserved and blank");
  const expectedColumns = ["Reference / original source", "Brand", "Part / family", "WEWELDER GINs", "Specification", "Source"];
  if (JSON.stringify(referenceData.columns) !== JSON.stringify(expectedColumns)) error("REFERENCE_COLUMNS", "data/reference-index.json");
  if (!Array.isArray(referenceData.rows) || referenceData.rows.length !== expectedRows.length) error("REFERENCE_COUNT", "rows", `${referenceData.rows?.length} != ${expectedRows.length}`);
  else {
    let mismatches = 0;
    let firstMismatch = "";
    for (let i = 0; i < expectedRows.length; i++) {
      const actual = referenceData.rows[i];
      const expected = expectedRows[i];
      const same = actual && expectedColumns.length === 6 && ["reference", "brand", "process", "part", "family", "specification", "source"].every((field) => actual[field] === expected[field]) && Array.isArray(actual.gins) && actual.gins.length === expected.gins.length && actual.gins.every((gin, j) => gin === expected.gins[j]);
      if (!same) {
        mismatches++;
        if (!firstMismatch) firstMismatch = `row ${i + 1} (${expected.reference})`;
      }
    }
    if (mismatches) error("REFERENCE_ROWS", "data/reference-index.json", `${mismatches} mismatches, first ${firstMismatch}`);
  }
  if (referenceData.counts?.rows !== expectedRows.length || referenceData.counts?.brands !== expectedBrands || referenceData.counts?.mappedRows !== expectedMapped || referenceData.counts?.unmappedRows !== expectedRows.length - expectedMapped || referenceData.counts?.uniqueGinAliases !== expectedGins) error("REFERENCE_COUNTS", "data/reference-index.json", JSON.stringify(referenceData.counts));
  for (const process of Object.keys(expectedProcessCounts)) if (referenceData.counts?.processes?.[process] !== expectedProcessCounts[process]) error("REFERENCE_PROCESS_COUNTS", process, `${referenceData.counts?.processes?.[process]} != ${expectedProcessCounts[process]}`);

  if (!products.includes('id="wch-search"') || (products.match(/id="wch-search"/g) || []).length !== 1) error("REFERENCE_PAGE", "products.html", "reference table anchor must appear exactly once");
  if (!/href="assets\/reference-index\.css\?v=[0-9a-f]{12}"/.test(products) || !/src="assets\/reference-index\.js\?v=[0-9a-f]{12}"/.test(products)) error("REFERENCE_ASSETS", "products.html", "reference CSS or external script missing or missing version fingerprint");
  if (!products.includes('href="data/reference-index.json"') || !products.includes('href="data/wch-cross-reference.json"')) error("REFERENCE_DOWNLOADS", "products.html", "machine-readable reference links missing");
  if (/<(?:img|picture|source)\b/i.test(products) || /data-catalog-card|document-[A-Z]\d+/.test(products)) error("REFERENCE_LEGACY_CONTENT", "products.html", "old source-doc catalogue or images remain");
  const columnHeaders = [...products.matchAll(/<th scope="col">([\s\S]*?)<\/th>/g)].map((m) => m[1]);
  if (columnHeaders.length !== 6 || columnHeaders.some((label, index) => label !== expectedColumns[index] && !(index === 0 && label === "Reference / original source"))) error("REFERENCE_HEADERS", "products.html", columnHeaders.join(" | "));
  const tableBody = products.match(/<tbody id="reference-tbody">([\s\S]*?)<\/tbody>/)?.[1] || "";
  const renderedRows = [...tableBody.matchAll(/<tr data-reference-row\b[\s\S]*?<\/tr>/g)].map((m) => m[0]);
  if (renderedRows.length !== expectedRows.length) error("REFERENCE_HTML_ROWS", "products.html", `${renderedRows.length} != ${expectedRows.length}`);
  let malformedRows = 0;
  for (const row of renderedRows) {
    if ((row.match(/<td\b/g) || []).length !== 6 || !row.endsWith("<td></td></tr>")) malformedRows++;
  }
  if (malformedRows) error("REFERENCE_HTML_SHAPE", "products.html", `${malformedRows} rows are not blank-source six-cell rows`);
  const renderedGinCells = [...tableBody.matchAll(/<tr data-reference-row\b[^>]*>([\s\S]*?)<\/tr>/g)].map((m) => { const tds = [...m[1].matchAll(/<td>([\s\S]*?)<\/td>/g)].map((x) => x[1]); return tds[3] || ""; });
  const nonEmptyGinCells = renderedGinCells.filter((cell) => cell.includes("<code>")).length;
  if (nonEmptyGinCells !== expectedMapped || renderedGinCells.some((cell) => cell && !/^<code>WCH .+<\/code>$/.test(cell))) error("REFERENCE_HTML_GINS", "products.html", `${nonEmptyGinCells} GIN cells != ${expectedMapped} or invalid format`);
  if (!products.includes('id="reference-empty"') || !products.includes('id="reference-clear"') || !products.includes('id="reference-pager"')) error("REFERENCE_CONTROLS", "products.html", "empty, clear or pager control missing");
  if (!products.includes("No part-number reference rows or product pages match these filters.")) error("REFERENCE_EMPTY_COPY", "products.html");
  for (const product of productData.products) if (!products.includes(`href="${pageHref(`product-${product.slug}.html`)}"`)) error("REFERENCE_PRODUCT_LINK", "products.html", product.slug);
  const refJs = readFileSync("assets/reference-index.js", "utf8");
  for (const marker of ['"reference-filters"', '"reference-tbody"', "PAGE_SIZE = 25", "data-search", "history.replaceState", "URLSearchParams", "reference-clear", "reference-empty", "reference-pager"]) {
    if (!refJs.includes(marker)) error("REFERENCE_SCRIPT", "assets/reference-index.js", `missing ${marker}`);
  }
  if (!refJs.includes('query.split(" ")') || !refJs.includes("entry.compact.indexOf(short)") || !refJs.includes("selectedGin && entry.gin !== selectedGin")) error("REFERENCE_FILTER", "assets/reference-index.js", "query, compact punctuation or GIN filtering missing");
  const csvLines = readFileSync("data/wch-cross-reference.csv", "utf8").trim().split(/\r?\n/);
  if (csvLines.length !== mappings.length + 1) error("WCH_CSV", "row count", `${csvLines.length - 1} != ${mappings.length}`);
} catch (e) { error("WCH_DATA", "validation", e.message); }

try { checkPublicResources(); } catch (e) { error("PUBLIC_RESOURCES", "validation", e.message); }

console.log(warn.length ? "WARN: " + warn.join(" | ") : "no warnings");
console.log(fail ? `FAIL ${fail} issue(s)` : `PASS ${files.length} pages, ${links.size} internal links; schema, anchors, sitemap, data and claims checked`);
process.exit(fail ? 1 : 0);

