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
  if (wch.schemaVersion !== "1.2.0" || wch.ginFormat !== "WCH {original part number}" || !Array.isArray(wch.mappings) || wch.mappings.length !== 1986) {
    throw new Error("WCH mapping changed; review the public reference index join before publishing");
  }
  const ginBySourceRecord = new Map();
  const legacyBySourceRecord = new Map();
  for (const mapping of wch.mappings) {
    const parts = mapping.original_part_numbers || [];
    if (parts.length !== 1 || mapping.wch_reference !== `WCH ${parts[0]}`) throw new Error(`Invalid GIN alias: ${mapping.wch_reference}`);
    for (const source of mapping.source_records || []) {
      const key = JSON.stringify(source.raw_record);
      const existing = ginBySourceRecord.get(key);
      if (existing && existing !== mapping.wch_reference) throw new Error(`Conflicting GIN aliases for ${key}`);
      ginBySourceRecord.set(key, mapping.wch_reference);
      if (mapping.legacy_wch_reference) legacyBySourceRecord.set(key, mapping.legacy_wch_reference);
    }
  }

  const seenGinRefs = new Set();
  let fallbackBlankRows = 0;
  const rows = rawRows.map((raw, position) => {
    if (!Array.isArray(raw) || raw.length < 7 || PROCESS_ORDER.indexOf(raw[2]) === -1) throw new Error(`Invalid reference row ${position + 1}`);
    const [reference, brand, process, part, family, specification] = raw.map((value) => String(value ?? "").trim());
    if (!reference || !brand || !part || !family) throw new Error(`Incomplete reference row ${position + 1}`);
    const gin = ginBySourceRecord.get(JSON.stringify(raw)) || "";
    const legacy = legacyBySourceRecord.get(JSON.stringify(raw)) || "";
    if (gin && (process === "Plasma" || process === "PPE")) throw new Error(`Unexpected GIN on unmapped process: ${reference}`);
    if (!gin && /(?:^|;\s*)part_number_basis=fallback_/.test(String(raw[5] ?? ""))) fallbackBlankRows += 1;
    if (gin) seenGinRefs.add(gin);
    return { reference, brand, process, part, family, specification, gin, legacy };
  });
  // MIG and TIG lead the static table so non-JS crawlers and readers encounter the
  // core product lines first; Plasma and PPE follow in document order.
  rows.sort((a, b) =>
    PROCESS_ORDER.indexOf(a.process) - PROCESS_ORDER.indexOf(b.process) ||
    a.brand.localeCompare(b.brand, "en", { numeric: true }) ||
    a.reference.localeCompare(b.reference, "en", { numeric: true }),
  );

  const mappedCount = rows.filter((row) => row.gin).length;
  const processCounts = Object.fromEntries(PROCESS_ORDER.map((process) => [process, rows.filter((row) => row.process === process).length]));
  const brands = [...new Set(rows.map((row) => row.brand))].sort((a, b) => a.localeCompare(b, "en"));
  if (rows.length !== 2214 || mappedCount !== 1986 || brands.length !== 16 || seenGinRefs.size !== 1914 || fallbackBlankRows !== 18) {
    throw new Error(`Reference index invariants changed: rows=${rows.length}, mappedRows=${mappedCount}, brands=${brands.length}, mappedGins=${seenGinRefs.size}`);
  }
  const otherBlankCount = rows.length - mappedCount - fallbackBlankRows;

  const bodyRows = rows.map((row) => {
    const ginCell = row.gin ? `<code>${esc(row.gin)}</code>` : "";
    const spec = row.specification ? esc(row.specification) : "";
    // Compact, classless <td> cells: the client script reads visible cell text and
    // CSS uses nth-child. Avoids ~1.2 MB of repeated attributes on non-JS spiders.
    return `<tr data-reference-row data-process="${esc(row.process)}"><td><code>${esc(row.reference)}</code></td><td><strong>${esc(row.brand)}</strong> <span>${esc(PROCESS_LABELS[row.process])}</span></td><td><strong>${esc(row.part)}</strong> <span>${esc(row.family)}</span></td><td>${ginCell}</td><td>${spec}</td><td></td></tr>`;
  }).join("\n");

  const brandOptions = brands.map((brand) => {
    const count = rows.filter((row) => row.brand === brand).length;
    return `<option value="${esc(brand)}">${esc(brand)} (${count})</option>`;
  }).join("");
  const processOptions = PROCESS_ORDER.map((process) => `<option value="${esc(process)}">${esc(PROCESS_LABELS[process])} (${processCounts[process]})</option>`).join("");
  const description = "Explore WEWELDER MIG and TIG torches, contact tips, nozzles, liners and consumables, plus a 2,214-row cross-reference index with WCH GIN numbers.";
  const migTigRows = (processCounts.MIG || 0) + (processCounts.TIG || 0);

  const body = `
<section class="block product-overview" aria-labelledby="core-product-ranges">
  <div class="wrap">
    <div class="section-head">
      <div class="kicker">WEWELDER products</div>
      <h2 id="core-product-ranges">MIG and TIG core product ranges</h2>
      <p>WEWELDER (Changzhou Weicheng Machinery Co., Ltd.) manufactures MIG/MAG and TIG welding torches and consumables as its primary product lines. Start with the category pages below for specifications and range coverage, or use the cross-reference table further down this page to look up an original part number.</p>
    </div>
    <div class="grid g2">
      <a class="card" href="mig-consumables.html"><h3>MIG / MAG torches and consumables</h3><p>Contact tips (CuCrZr, E-Cu, 0.6-1.6 mm), gas nozzles, diffusers, steel/Teflon liners, insulators, swan necks and back caps for common Binzel-, Tweco-, TBi- and ESAB-style systems.</p><span class="more">View MIG range &rarr;</span></a>
      <a class="card" href="tig-torches.html"><h3>TIG torches and consumables</h3><p>Air-cooled WP-17/WP-26 and water-cooled WP-12/SR TIG torches, collets, collet bodies, gas lenses, ceramic cups, tungsten electrodes and back caps.</p><span class="more">View TIG range &rarr;</span></a>
    </div>
    <p style="margin-top:18px">Other catalogue lines (secondary to this page's MIG/TIG focus): <a href="plasma-consumables.html">Plasma cutting consumables</a>, <a href="capabilities.html#automation-integrators">automation and robotic parts</a>, <a href="knowledge-welding-cables.html">welding cables</a> and <a href="capabilities.html#custom-manufacturing">custom moulded insulators</a>.</p>

    <!-- PRODUCT_DETAIL_LINKS -->
  </div>
</section>

<section class="block alt reference-index" id="wch-search">
  <div class="wrap">
    <div class="reference-intro">
      <div class="section-head">
        <div class="kicker">Cross-reference index (MIG &amp; TIG GIN scope)</div>
        <h2>Part number cross-reference table</h2>
        <p>One row per source reference in six columns: original reference, brand, part or family, WEWELDER GIN, specification and WEWELDER source. Rows are ordered MIG first, then TIG, then Plasma and PPE. The Source column is reserved for the WEWELDER catalogue and stays blank until verified catalogue items are linked.</p>
      </div>
      <div class="reference-stats" aria-label="Reference index summary">
        <div class="stat"><b>${rows.length.toLocaleString("en-US")}</b><span>reference rows</span></div>
        <div class="stat"><b>${brands.length}</b><span>brands represented</span></div>
        <div class="stat"><b>${mappedCount.toLocaleString("en-US")}</b><span>rows with a GIN</span></div>
      </div>
    </div>

    <div class="note reference-definition"><strong>How to read the GIN column.</strong> A WEWELDER GIN is <code>WCH</code> followed by a space and the exact original reference (for example <code>WCH 030.0145</code>). Dots, dashes and spaces are preserved, and different brands with the same original reference share the same GIN string by design without any claim of interchangeability. ${(rows.length - mappedCount)} rows have no GIN: ${otherBlankCount} Plasma or PPE rows outside the current MIG/TIG GIN scope and ${fallbackBlankRows} catalogue SKU fallback rows without a verified original part number. Blank cells are never inferred.</div>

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
          <select id="reference-gin-filter" name="gin"><option value="">All rows</option><option value="assigned">GIN assigned</option><option value="blank">No GIN assigned</option></select>
        </label>
      </div>
      <div class="reference-toolbar-foot">
        <p class="reference-status" id="reference-status" role="status" aria-live="polite" aria-atomic="true">Showing all ${rows.length.toLocaleString("en-US")} reference rows.</p>
        <button class="btn ghost reference-clear" id="reference-clear" type="button" hidden>Clear filters</button>
      </div>
    </form>

    <noscript><p class="note reference-noscript">JavaScript is disabled. All ${rows.length.toLocaleString("en-US")} rows are shown below in full without pagination, ordered MIG, TIG, Plasma, then PPE (brand and reference within each process). Use your browser's Find function or download the JSON or CSV index.</p></noscript>
    <p class="note reference-empty" id="reference-empty" hidden>No part-number reference rows or product pages match these filters. Clear one or more filters, try a spelling variant such as WP-12 or WP12, or contact sales with the reference you are trying to identify.</p>

    <div class="table-wrap reference-table-wrap">
      <table class="reference-table" id="reference-table" aria-describedby="reference-caption">
        <caption id="reference-caption">Cross-reference index of ${migTigRows.toLocaleString("en-US")} MIG/TIG rows (all with GIN) plus Plasma and PPE reference rows without GIN. Complete ${rows.length.toLocaleString("en-US")}-row table is present in static HTML; filters and pagination use JavaScript.</caption>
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
      <div><h3>WEWELDER GINs</h3><p>Public GIN identifiers in the exact format <code>WCH {original reference}</code>. Identical original references on different brands intentionally share the same GIN string; a shared GIN is not a fitment or equivalence claim. Source-documented catalogue SKU fallbacks and out-of-scope Plasma/PPE rows are left blank. The Source column will separately carry the WEWELDER catalogue item when available.</p></div>
      <div><h3>Source</h3><p>Reserved for a verified WEWELDER catalogue record. It is deliberately empty today; third-party catalogue documents are not linked or republished here.</p></div>
    </div>

    <p class="reference-machine"><a href="data/reference-index.json">Download this six-column index (JSON)</a> &middot; <a href="data/wch-cross-reference.json">WCH MIG/TIG GIN map (JSON)</a> &middot; <a href="data/wch-cross-reference.csv">WCH GIN map (CSV)</a> &middot; <a href="contact.html">Ask us to identify a reference</a></p>
  </div>
</section>`;

  const dataset = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    "@id": `${SITE}/products#reference-index`,
    name: "WEWELDER MIG and TIG part-number cross-reference index",
    description,
    url: `${SITE}/products`,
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
      { "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: `${SITE}/data/wch-cross-reference.csv` },
    ],
  };
  const webPage = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${SITE}/products#webpage`,
    url: `${SITE}/products`,
    name: "MIG and TIG Products and Part Number Cross-Reference",
    description,
    inLanguage: "en",
    isPartOf: { "@id": `${SITE}/#website` },
    about: { "@id": ORG_ID },
    mainEntity: { "@id": `${SITE}/products#reference-index` },
  };

  const referenceData = {
    schemaVersion: "1.0.0",
    generated: "2026-12-24",
    site: SITE,
    url: `${SITE}/products`,
    description,
    columns: ["Reference / original source", "Brand", "Part / family", "WEWELDER GINs", "Specification", "Source"],
    sourceStatus: "pending_wewelder_catalog_integration",
    ginFormat: "WCH {original part number}",
    counts: { rows: rows.length, brands: brands.length, mappedRows: mappedCount, unmappedRows: rows.length - mappedCount, uniqueGinAliases: seenGinRefs.size, distinctGins: seenGinRefs.size, processes: processCounts },
    rows: rows.map((row) => ({ reference: row.reference, brand: row.brand, process: row.process, part: row.part, family: row.family, gins: row.gin ? [row.gin] : [], specification: row.specification || null, source: null })),
  };

  return {
    path: "products.html",
    nav: "Product",
    title: "Products: MIG & TIG Torches and Consumables | WEWELDER",
    description,
    h1: "MIG and TIG Products and Part Number Cross-Reference",
    lead: "MIG/MAG consumables and TIG torches are our core product lines. Explore the MIG and TIG ranges below, then cross-reference any original part number in the 2,214-row index with WCH GIN numbers.",
    crumb: '<a href="index.html">Home</a> / Products',
    body,
    extraCss: "assets/reference-index.css",
    extraScript: "assets/reference-index.js",
    schema: [webPage, { ...dataset, "@context": undefined }, breadcrumbSchema([["Home", ""], ["Products", "products.html"]])],
    referenceData,
  };
}
