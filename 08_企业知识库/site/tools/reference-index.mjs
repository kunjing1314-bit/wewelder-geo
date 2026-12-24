// Public WEWELDER reference index. Rows are server-rendered so the complete
// list works without JavaScript; the browser script only filters and pages it.
import { readFileSync, existsSync } from "node:fs";

const PROCESS_ORDER = ["MIG", "TIG", "Plasma", "PPE"];
const PROCESS_LABELS = { MIG: "MIG / MAG", TIG: "TIG", Plasma: "Plasma", PPE: "Personal protective equipment" };

function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8").replace(/^\uFEFF/, ""));
}

function normalise(value) {
  return String(value ?? "").normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
}

export function buildReferenceIndexPage({ KB_PATH, SITE, ORG_ID, escapeContent, breadcrumbSchema }) {
  const esc = escapeContent;
  const baseRows = readJson(KB_PATH + "sources/brand_products.json");
  const esabPath = KB_PATH + "sources/esab_products.json";
  const esabRows = existsSync(esabPath) ? readJson(esabPath) : [];
  if (!Array.isArray(baseRows) || !Array.isArray(esabRows)) throw new TypeError("Reference sources must be row arrays");

  // The dedicated ESAB file repeats rows already present in the general source.
  // Keep each identical raw row once; all four processes and all brands remain.
  const baseSignatures = new Set(baseRows.map((row) => JSON.stringify(row)));
  const rawRows = [...baseRows, ...esabRows.filter((row) => !baseSignatures.has(JSON.stringify(row)))];
  if (rawRows.length !== 2214) throw new Error(`Reference index expected 2214 rows, got ${rawRows.length}`);

  const wch = readJson("data/wch-cross-reference.json");
  if (wch.schemaVersion !== "1.1.0" || !Array.isArray(wch.mappings) || wch.mappings.length !== 2002) {
    throw new Error("WCH mapping changed; review the public reference index join before publishing");
  }
  const ginBySourceRecord = new Map();
  for (const mapping of wch.mappings) {
    if (!/^WCH-(MIG|TIG)-/.test(mapping.wch_reference || "")) throw new Error(`Invalid GIN alias: ${mapping.wch_reference}`);
    for (const source of mapping.source_records || []) {
      const key = JSON.stringify(source.raw_record);
      const existing = ginBySourceRecord.get(key);
      if (existing && existing !== mapping.wch_reference) throw new Error(`Conflicting GIN aliases for ${key}`);
      ginBySourceRecord.set(key, mapping.wch_reference);
    }
  }

  const seenGinRefs = new Set();
  const rows = rawRows.map((raw, position) => {
    if (!Array.isArray(raw) || raw.length < 7 || PROCESS_ORDER.indexOf(raw[2]) === -1) throw new Error(`Invalid reference row ${position + 1}`);
    const [reference, brand, process, part, family, specification] = raw.map((value) => String(value ?? "").trim());
    if (!reference || !brand || !part || !family) throw new Error(`Incomplete reference row ${position + 1}`);
    const gin = ginBySourceRecord.get(JSON.stringify(raw)) || "";
    if (gin && (process === "Plasma" || process === "PPE")) throw new Error(`Unexpected GIN on unmapped process: ${reference}`);
    if (gin) seenGinRefs.add(gin);
    const search = normalise([reference, brand, process, PROCESS_LABELS[process], part, family, specification, gin].join(" "));
    return { reference, brand, process, part, family, specification, gin, search };
  });
  rows.sort((a, b) => a.brand.localeCompare(b.brand, "en", { numeric: true }) || a.reference.localeCompare(b.reference, "en", { numeric: true }));

  const mappedCount = rows.filter((row) => row.gin).length;
  const processCounts = Object.fromEntries(PROCESS_ORDER.map((process) => [process, rows.filter((row) => row.process === process).length]));
  const brands = [...new Set(rows.map((row) => row.brand))].sort((a, b) => a.localeCompare(b, "en"));
  if (rows.length !== 2214 || mappedCount !== 2004 || brands.length !== 16 || seenGinRefs.size !== 2002) {
    throw new Error(`Reference index invariants changed: rows=${rows.length}, mappedRows=${mappedCount}, brands=${brands.length}, mappedGins=${seenGinRefs.size}`);
  }

  const compact = (value) => value.replace(/[^a-z0-9]/gi, "");
  const bodyRows = rows.map((row, index) => {
    const ginCell = row.gin ? `<code class="reference-gin">${esc(row.gin)}</code>` : "";
    const spec = row.specification ? esc(row.specification) : "&mdash;";
    return `<tr data-reference-row data-brand="${esc(row.brand)}" data-process="${esc(row.process)}" data-gin="${row.gin ? "assigned" : "blank"}" data-search="${esc(row.search)}" data-compact="${esc(compact(row.search))}">
      <td class="reference-number"><code>${esc(row.reference)}</code></td>
      <td class="reference-brand"><strong>${esc(row.brand)}</strong><span class="reference-process">${esc(PROCESS_LABELS[row.process])}</span></td>
      <td class="reference-part"><strong>${esc(row.part)}</strong><span>${esc(row.family)}</span></td>
      <td class="reference-gins">${ginCell}</td>
      <td class="reference-specification">${spec}</td>
      <td class="reference-source" data-source=""></td>
    </tr>`;
  }).join("\n");

  const brandOptions = brands.map((brand) => {
    const count = rows.filter((row) => row.brand === brand).length;
    return `<option value="${esc(brand)}">${esc(brand)} (${count})</option>`;
  }).join("");
  const processOptions = PROCESS_ORDER.map((process) => `<option value="${esc(process)}">${esc(PROCESS_LABELS[process])} (${processCounts[process]})</option>`).join("");
  const description = `Search 2,214 welding, plasma and PPE reference rows from ${brands.length} brands. Compare original references, parts, specifications and WEWELDER GIN cross-references.`;

  const body = `
<section class="block reference-index" id="wch-search">
  <div class="wrap">
    <div class="reference-intro">
      <div class="section-head">
        <div class="kicker">All-brand reference table</div>
        <h2>Search every original reference in one table</h2>
        <p>Six columns, one row per source reference: the original reference, brand, part or family, WEWELDER GIN, specification and WEWELDER source. The Source column is reserved for the WEWELDER catalogue and is intentionally blank until that integration is ready.</p>
      </div>
      <div class="reference-stats" aria-label="Reference index summary">
        <div class="stat"><b>${rows.length.toLocaleString("en-US")}</b><span>reference rows</span></div>
        <div class="stat"><b>${brands.length}</b><span>brands represented</span></div>
        <div class="stat"><b>${mappedCount.toLocaleString("en-US")}</b><span>rows with a GIN alias</span></div>
      </div>
    </div>

    <div class="note reference-definition"><strong>How to read the GIN column.</strong> Existing WCH identification references are shown as WEWELDER GIN aliases. They identify indexed references and do not confirm compatibility, stock, a production SKU or a WEWELDER catalogue item. ${(rows.length - mappedCount)} rows currently have no GIN alias; their cells are blank rather than inferred.</div>

    <form class="rfq reference-toolbar" id="reference-filters" role="search" action="products#wch-search" method="get" novalidate>
      <div class="row reference-filter-row">
        <label class="field reference-query">Product reference, brand, part or keyword
          <input id="reference-search-input" name="q" type="search" autocomplete="off" spellcheck="false" placeholder="e.g. 030.0145, A81 or diffuser">
        </label>
        <label class="field">Brand
          <select id="reference-brand-filter" name="brand"><option value="">All brands</option>${brandOptions}</select>
        </label>
        <label class="field">Process
          <select id="reference-process-filter" name="process"><option value="">All processes</option>${processOptions}</select>
        </label>
        <label class="field">WEWELDER GIN
          <select id="reference-gin-filter" name="gin"><option value="">All rows</option><option value="assigned">GIN alias assigned</option><option value="blank">No GIN alias yet</option></select>
        </label>
      </div>
      <div class="reference-toolbar-foot">
        <p class="reference-status" id="reference-status" role="status" aria-live="polite" aria-atomic="true">Showing all ${rows.length.toLocaleString("en-US")} reference rows.</p>
        <button class="btn ghost reference-clear" id="reference-clear" type="button" hidden>Clear filters</button>
      </div>
    </form>

    <noscript><p class="note reference-noscript">JavaScript is disabled. The complete table is shown below in brand order, without pagination. Use your browser's Find function to search it.</p></noscript>
    <p class="note reference-empty" id="reference-empty" hidden>No part-number reference rows or product pages match these filters. Clear one or more filters, try a spelling variant such as WP-12 or WP12, or contact sales with the reference you are trying to identify.</p>

    <!-- PRODUCT_DETAIL_LINKS -->

    <div class="table-wrap reference-table-wrap">
      <table class="reference-table" id="reference-table" aria-describedby="reference-caption">
        <caption id="reference-caption">WEWELDER all-brand welding and plasma reference index. Search and filters require JavaScript; the full table remains readable without it.</caption>
        <thead><tr><th scope="col">Reference / original source</th><th scope="col">Brand</th><th scope="col">Part / family</th><th scope="col">WEWELDER GINs</th><th scope="col">Specification</th><th scope="col">Source</th></tr></thead>
        <tbody id="reference-tbody">
${bodyRows}
        </tbody>
      </table>
    </div>

    <nav class="reference-pager" id="reference-pager" aria-label="Reference table pages" hidden>
      <button class="page-btn" id="reference-prev" type="button" disabled>Previous</button>
      <p class="page-info" id="reference-page-info">Page 1</p>
      <button class="page-btn" id="reference-next" type="button">Next</button>
    </nav>

    <div class="reference-notes">
      <div><h3>Reference / original source</h3><p>The part number or reference as recorded in the source row. Dot and dash variants remain as published rather than normalised to a guessed number.</p></div>
      <div><h3>WEWELDER GINs</h3><p>Identification aliases currently supplied by the maintained WCH cross-reference map. Blank means no alias is assigned yet; the Source column will separately carry the WEWELDER catalogue item when available.</p></div>
      <div><h3>Source</h3><p>Reserved for a verified WEWELDER catalogue record. It is deliberately empty today; third-party catalogue documents are not linked or republished here.</p></div>
    </div>

    <p class="reference-machine"><a href="data/reference-index.json">Download this six-column index (JSON)</a> &middot; <a href="data/wch-cross-reference.json">Download the underlying WCH identification map (JSON)</a> &middot; <a href="contact.html">Ask us to identify a reference</a></p>
  </div>
</section>`;

  const dataset = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    "@id": `${SITE}/products.html#reference-index`,
    name: "WEWELDER all-brand part-number reference index",
    description,
    url: `${SITE}/products.html`,
    creator: { "@id": ORG_ID },
    includedInDataCatalog: { "@type": "DataCatalog", name: "WEWELDER GEO knowledge base", url: SITE },
    isAccessibleForFree: true,
    dateModified: "2026-12-24",
    size: `${rows.length} rows`,
    keywords: ["welding part numbers", "torch consumables", "original references", "WEWELDER GIN", "cross-reference"],
    variableMeasured: ["Reference or original source", "Brand", "Part or family", "WEWELDER GINs", "Specification", "Source"],
    distribution: [
      { "@type": "DataDownload", encodingFormat: "application/json", contentUrl: `${SITE}/data/reference-index.json` },
      { "@type": "DataDownload", encodingFormat: "application/json", contentUrl: `${SITE}/data/wch-cross-reference.json` },
    ],
  };
  const webPage = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${SITE}/products.html#webpage`,
    url: `${SITE}/products.html`,
    name: "All-brand welding part-number reference index",
    description,
    inLanguage: "en",
    isPartOf: { "@id": `${SITE}/#website` },
    about: { "@id": ORG_ID },
    mainEntity: { "@id": `${SITE}/products.html#reference-index` },
  };

  const referenceData = {
    schemaVersion: "1.0.0",
    generated: "2026-12-24",
    site: SITE,
    url: `${SITE}/products.html`,
    description,
    columns: ["Reference / original source", "Brand", "Part / family", "WEWELDER GINs", "Specification", "Source"],
    sourceStatus: "pending_wewelder_catalog_integration",
    counts: { rows: rows.length, brands: brands.length, mappedRows: mappedCount, unmappedRows: rows.length - mappedCount, uniqueGinAliases: seenGinRefs.size, processes: processCounts },
    rows: rows.map((row) => ({ reference: row.reference, brand: row.brand, process: row.process, part: row.part, family: row.family, gins: row.gin ? [row.gin] : [], specification: row.specification || null, source: null })),
  };

  return {
    path: "products.html",
    nav: "Part numbers",
    title: `Part Number Index: ${rows.length.toLocaleString("en-US")} Welding References | WEWELDER`,
    description,
    h1: "All-brand welding part-number reference index",
    lead: `Search ${rows.length.toLocaleString("en-US")} original product references across ${brands.length} welding, plasma and PPE brands, with WEWELDER GIN aliases where mapped and a reserved Source column for our catalogue.`,
    crumb: '<a href="index.html">Home</a> / Part numbers',
    body,
    extraCss: "assets/reference-index.css",
    extraScript: "assets/reference-index.js",
    schema: [webPage, { ...dataset, "@context": undefined }, breadcrumbSchema([["Home", ""], ["Part numbers", "products.html"]])],
    referenceData,
  };
}
