// Evidence-led, reusable product detail pages for the WEWELDER GEO static site.
// Build-time only: the returned body contains no scripts or runtime dependencies.
import { readFileSync } from "node:fs";

const DATA = JSON.parse(readFileSync(new URL("../data/product-pages.json", import.meta.url), "utf8"));
const SITE_ORIGIN = "https://geo.wewelder.com";

function validateProduct(product) {
  const required = [
    "slug", "sourceUrl", "checkedDate", "title", "description", "name", "mpn",
    "eyebrow", "summary", "cardLabel", "cardText",
    "selectionTitle", "compatibilityNote",
  ];
  for (const key of required) {
    if (typeof product[key] !== "string" || !product[key].trim()) {
      throw new Error(`Product ${product.slug || "(unknown)"}: ${key} is required`);
    }
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(product.slug)) {
    throw new Error(`Product ${product.slug}: slug must be stable lowercase kebab-case`);
  }
  if (product.title.length > 60) throw new Error(`Product ${product.slug}: title exceeds 60 characters`);
  if (product.description.length < 140 || product.description.length > 155) {
    throw new Error(`Product ${product.slug}: description is ${product.description.length} characters; expected 140-155`);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(product.checkedDate)) {
    throw new Error(`Product ${product.slug}: checkedDate must use YYYY-MM-DD`);
  }
  for (const key of ["badges", "specs", "selectionPoints", "faqs", "knowledgeLinks"]) {
    if (!Array.isArray(product[key]) || !product[key].length) {
      throw new Error(`Product ${product.slug}: ${key} must be a non-empty array`);
    }
  }
  for (const spec of product.specs) {
    if (!spec.name || !spec.value) throw new Error(`Product ${product.slug}: every spec needs name and value`);
  }
  for (const faq of product.faqs) {
    if (!faq.question || !faq.answer) throw new Error(`Product ${product.slug}: every FAQ needs question and answer`);
  }
  if (product.searchAliases !== undefined && (!Array.isArray(product.searchAliases) || product.searchAliases.some((a) => typeof a !== "string" || !a.trim()))) {
    throw new Error(`Product ${product.slug}: searchAliases must be an array of non-empty strings when present`);
  }
}

function checkedDateLabel(isoDate) {
  const [year, month, day] = isoDate.split("-").map(Number);
  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  return `${day} ${months[month - 1]} ${year}`;
}

/**
 * Return page objects ready for pages.push(...buildProductPages(...)).
 * No p.h1 is set: each body owns exactly one H1.
 */
export function buildProductPages({ SITE, MAIN, ORG_ID, mainLink, escapeContent, breadcrumbSchema, faqSchema }) {
  for (const [name, value] of Object.entries({ SITE, MAIN, ORG_ID })) {
    if (typeof value !== "string" || !value) throw new Error(`buildProductPages: ${name} is required`);
  }
  for (const [name, value] of Object.entries({ mainLink, escapeContent, breadcrumbSchema, faqSchema })) {
    if (typeof value !== "function") throw new Error(`buildProductPages: ${name} must be a function`);
  }

  return DATA.products.map((product) => {
    validateProduct(product);
    if (!product.sourceUrl.startsWith(`${MAIN}/`)) {
      throw new Error(`Product ${product.slug}: sourceUrl must be on the official MAIN host`);
    }
    const source = DATA.sources[product.sourceId];
    if (!source || source.url !== product.sourceUrl || source.checkedDate !== product.checkedDate) {
      throw new Error(`Product ${product.slug}: sourceId, sourceUrl and checkedDate must match sources`);
    }

    const path = `product-${product.slug}.html`;
    const url = `${SITE}/${path}`;
    const esc = escapeContent;
    const officialMainLink = mainLink("", `product-${product.slug}`);
    const faqPairs = product.faqs.map((faq) => [faq.question, faq.answer]);
    // Only same process where a separately listed family is relevant as a navigation aid, never interchangeability.
    const process = product.eyebrow.toLowerCase().includes("plasma") ? "Plasma" : product.eyebrow.toLowerCase().includes("tig") ? "TIG" : "MIG / MAG";
    const relatedProducts = DATA.products.filter((other) => other.slug !== product.slug && process === "Plasma" && other.eyebrow.toLowerCase().includes("plasma"));
    const categoryRoute = process === "Plasma" ? "plasma-consumables.html" : process === "TIG" ? "tig-torches.html" : "mig-consumables.html";
    const rfqLink = "contact.html?model=" + encodeURIComponent(product.mpn);
    const sourceDate = checkedDateLabel(product.checkedDate);
    const cardSearch = [product.mpn, product.name, product.cardText, ...(product.searchAliases || [])].join(" ").toLowerCase();
    const cardCompact = cardSearch.replace(/[^a-z0-9]/g, "");

    const body = `
<article class="product-page">
  <section class="product-hero">
    <div class="product-shell">
      <nav class="product-breadcrumbs" aria-label="Breadcrumb">
        <a href="index.html">Home</a><span aria-hidden="true">/</span>
        <a href="products.html">Products</a><span aria-hidden="true">/</span>
        <a href="${categoryRoute}">${esc(process)}</a><span aria-hidden="true">/</span>
        <span aria-current="page">${esc(product.name)}</span>
      </nav>
      <div class="product-hero-grid">
        <div class="product-hero-copy">
          <p class="product-eyebrow">${esc(product.eyebrow)}</p>
          <h1>${esc(product.name)}</h1>
          <p class="product-lead">${esc(product.summary)}</p>
          <ul class="product-badges" aria-label="Key specifications">
            ${product.badges.map((badge) => `<li>${esc(badge)}</li>`).join("\n            ")}
          </ul>
          <div class="product-actions">
            <a class="product-button product-button-primary" href="${rfqLink}">Request a quote <span aria-hidden="true">&rarr;</span></a>
            <a class="product-button product-button-light" href="${esc(product.sourceUrl)}" target="_blank" rel="noopener noreferrer">WEWELDER product source <span aria-hidden="true">&nearr;</span></a>
            <a class="product-button product-button-dark" href="products.html#wch-search">Search all part numbers <span aria-hidden="true">&rarr;</span></a>
          </div>
          <p class="product-reference">Model / reference <strong>${esc(product.mpn)}</strong><span>WEWELDER / weiching-tech</span></p>
        </div>
        <aside class="product-hero-index" aria-label="Product identification">
          <span class="product-index-label">PRODUCT REFERENCE</span>
          <strong>${esc(product.mpn)}</strong>
          <span class="product-index-category">${esc(product.cardLabel)}</span>
          <div class="product-index-source"><span>Source verified</span><time datetime="${esc(product.checkedDate)}">${esc(sourceDate)}</time></div>
          <a href="#product-specifications">View technical specifications <span aria-hidden="true">↓</span></a>
        </aside>
      </div>
    </div>
  </section>

  <section class="product-section" aria-labelledby="product-specifications">
    <div class="product-shell product-content-grid">
      <div class="product-specifications">
        <div class="product-section-heading">
          <p class="product-kicker">Source-backed product data</p>
          <h2 id="product-specifications">Verified specifications</h2>
          <p>Published values for this exact product record. Confirm options and fit before ordering.</p>
        </div>
        <table class="product-spec-table">
          <tbody>
            ${product.specs.map((spec) => `<tr><th scope="row">${esc(spec.name)}</th><td>${esc(spec.value)}</td></tr>`).join("\n            ")}
          </tbody>
        </table>
${product.disambiguation ? `        <aside class="product-disambiguation"><strong>Reference disambiguation</strong><p>${esc(product.disambiguation)}</p></aside>` : ""}
      </div>
      <aside class="product-selection" aria-labelledby="product-selection">
        <p class="product-kicker">Compatibility / selection</p>
        <h2 id="product-selection">${esc(product.selectionTitle)}</h2>
        <ul>${product.selectionPoints.map((point) => `<li>${esc(point)}</li>`).join("\n          ")}</ul>
        <p class="product-selection-note">${esc(product.compatibilityNote)}</p>
        <a class="product-text-link" href="${rfqLink}">Check this product for my application <span aria-hidden="true">&rarr;</span></a>
      </aside>
    </div>
  </section>

  <section class="product-section product-section-muted" aria-labelledby="product-resources">
    <div class="product-shell">
      <div class="product-source">
        <div>
          <p class="product-kicker">Evidence and official channels</p>
          <p>Source: WEWELDER main-site product record · checked <time datetime="${esc(product.checkedDate)}">${esc(checkedDateLabel(product.checkedDate))}</time>. Compare the published product record and confirm the order specification.</p>
        </div>
        <a class="product-button product-button-outline" href="${esc(product.sourceUrl)}" target="_blank" rel="noopener noreferrer">WEWELDER product source <span aria-hidden="true">&nearr;</span></a>
      </div>
      <div class="product-section-heading product-resources-heading">
        <p class="product-kicker">Continue with product selection</p>
        <h2 id="product-resources">Selection resources &amp; product records</h2>
      </div>
      ${relatedProducts.length ? `<h3 class="product-subhead">Other ${esc(process)} records (not substitutes)</h3>
      <div class="product-link-grid product-link-grid-3">
        ${relatedProducts.map((other) => `<a class="product-link-card" href="product-${esc(other.slug)}.html"><span>${esc(other.cardLabel)}</span><strong>${esc(other.name)}</strong><span>${esc(other.cardText)}</span><b aria-hidden="true">&rarr;</b></a>`).join("\n        ")}
      </div>` : ""}
      <h3 class="product-subhead">Selection and cross-reference resources</h3>
      <div class="product-link-grid">
        <a class="product-link-card" href="${categoryRoute}"><span>${esc(process)} category</span><strong>Browse ${esc(process)} product family</strong><span>See product categories and selection information.</span><b aria-hidden="true">&rarr;</b></a>
        <a class="product-link-card" href="products.html#wch-search"><span>WEWELDER part-number index</span><strong>Search the six-column reference table</strong><span>Look up an original reference, brand, part or family and its current WEWELDER GIN.</span><b aria-hidden="true">&rarr;</b></a>
        ${product.knowledgeLinks.map((link) => `<a class="product-link-card" href="${esc(link.href)}"><span>Selection resource</span><strong>${esc(link.label)}</strong><span>${esc(link.text)}</span><b aria-hidden="true">&rarr;</b></a>`).join("\n        ")}
      </div>
    </div>
  </section>

  <section class="product-section" aria-labelledby="product-faq">
    <div class="product-shell product-faq-layout">
      <div class="product-section-heading">
        <p class="product-kicker">Product questions</p>
        <h2 id="product-faq">Frequently asked questions</h2>
        <p>Answers distinguish the published specification from details that need written confirmation.</p>
      </div>
      <div class="product-faq-list">
        ${product.faqs.map((faq, index) => `<details${index === 0 ? " open" : ""}><summary>${esc(faq.question)}</summary><div class="product-faq-answer"><p>${esc(faq.answer)}</p></div></details>`).join("\n        ")}
      </div>
    </div>
  </section>

  <section class="product-rfq" aria-labelledby="product-rfq-heading">
    <div class="product-shell product-rfq-grid">
      <div>
        <p class="product-kicker">Request a product-specific quotation</p>
        <h2 id="product-rfq-heading">Confirm ${esc(product.mpn)} for your application</h2>
        <p>Send the model or reference, equipment details and required options. Price, MOQ, availability and lead time are confirmed only in the quotation; none is assumed on this page.</p>
      </div>
      <div class="product-rfq-actions">
        <a class="product-button product-button-primary" href="${rfqLink}">Request a quote <span aria-hidden="true">&rarr;</span></a>
        <a class="product-button product-button-dark" href="${esc(officialMainLink)}" target="_blank" rel="noopener noreferrer">WEWELDER main website <span aria-hidden="true">&nearr;</span></a>
      </div>
    </div>
  </section>
</article>`;

    const productSchema = {
      "@context": "https://schema.org",
      "@type": "Product",
      "@id": `${url}#product`,
      name: product.name,
      description: product.description,
      mpn: product.mpn,
      brand: { "@type": "Brand", name: "WEWELDER" },
      url,
      additionalProperty: product.specs.map((spec) => ({
        "@type": "PropertyValue",
        name: spec.name,
        value: spec.value,
      })),
      subjectOf: {
        "@type": "WebPage",
        name: `Official product source: ${product.name}`,
        url: product.sourceUrl,
      },
    };

    return {
      path,
      nav: "Product",
      title: product.title,
      description: product.description,
      ogType: "product",
      extraCss: "assets/product-pages.css",
      body,
      schema: [
        productSchema,
        breadcrumbSchema([["Home", ""], ["Products", "products.html"], [product.name, path]]),
        faqSchema(faqPairs),
      ],
      checkedDate: product.checkedDate,
      cardLabel: product.cardLabel,
      cardText: product.cardText,
      cardSearch,
      cardCompact,
    };
  });
}

// Useful to integration smoke tests without making the builder depend on a second data file.
export const PRODUCT_PAGE_COUNT = DATA.products.length;
export const PRODUCT_PAGE_SOURCE = SITE_ORIGIN;
