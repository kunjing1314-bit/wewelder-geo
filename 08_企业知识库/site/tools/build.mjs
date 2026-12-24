// WEWELDER GEO site builder - dev-only. Output is plain static HTML (no runtime build).
// Run: node tools/build.mjs   (from site/)
import { writeFileSync, mkdirSync, readFileSync, existsSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { buildProductPages } from "./product-pages.mjs";

const SITE = "https://geo.wewelder.com"; // GEO static knowledge base on its own subdomain; wewelder.com apex keeps its 301 to the main site.
const MAIN = "https://www.weiching-tech.com";
const ORG_ID = SITE + "/#organization";
const mainLink = (path = "", campaign = "geo-site") => `${MAIN}/${path}${path.includes("?") ? "&" : "?"}utm_source=wewelder&utm_medium=geo&utm_campaign=${campaign}`;
const escapeContent = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const ORG = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": ORG_ID,
  name: "Changzhou Weicheng Machinery Co., Ltd.",
  alternateName: "WEWELDER",
  legalName: "Changzhou Weicheng Machinery Co., Ltd.",
  url: MAIN,
  brand: { "@type": "Brand", name: "WEWELDER" },
  description:
    "Manufacturer of MIG, TIG and plasma welding torches and consumables based in Changzhou, Jiangsu, China.",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Room 1503, Building 10, Xinghe City Garden Phase 6, Hutang Town, Wujin District",
    addressLocality: "Changzhou",
    addressRegion: "Jiangsu",
    postalCode: "213000",
    addressCountry: "CN",
  },
  contactPoint: [
    {
      "@type": "ContactPoint",
      contactType: "sales",
      telephone: "+86-185-0519-6937",
      email: "sales@weiching-tech.com",
      availableLanguage: ["en", "zh"],
    },
  ],
  sameAs: [MAIN, SITE, "https://www.linkedin.com/company/weiching-tech"],
  identifier: "WEWELDER trademark 52912751 (CN, Class 07)",
};

const NAV = [
  ["products.html", "Products"],
  ["catalog.html", "Catalog"],
  ["capabilities.html", "Capabilities"],
  ["quality.html", "Quality"],
  ["knowledge.html", "Knowledge"],
  ["guides.html", "Guides"],
  ["faq.html", "FAQ"],
  ["about.html", "About"],
  ["company.html", "Company"],
];

const head = (p) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeContent(p.title)}</title>
<meta name="description" content="${escapeContent(p.description)}">
<link rel="canonical" href="${p.path === "index.html" ? SITE + "/" : SITE + "/" + p.path}">
<meta name="robots" content="${p.noindex ? "noindex, follow" : "index, follow"}">
<meta name="theme-color" content="#03253F">
<meta property="og:type" content="${p.ogType || "website"}">
<meta property="og:site_name" content="WEWELDER">
<meta property="og:title" content="${escapeContent(p.title)}">
<meta property="og:description" content="${escapeContent(p.description)}">
<meta property="og:url" content="${p.path === "index.html" ? SITE + "/" : SITE + "/" + p.path}">
<meta property="og:image" content="${p.ogImage ? SITE + "/" + p.ogImage : SITE + "/assets/og-image.png"}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="assets/styles.css">
${p.extraCss ? `<link rel="stylesheet" href="${p.extraCss}">` : ""}
<link rel="alternate" type="application/rss+xml" title="WEWELDER GEO product and knowledge updates" href="${SITE}/feed.xml">
${p.path === "index.html" ? pages.filter((x) => x.path !== "index.html" && x.path !== "404.html").map((x) => `<link rel="prefetch" href="${x.path}">`).join("\n") : ""}
<script type="application/ld+json">${JSON.stringify(ORG)}</script>
${(p.schema || []).map((s) => `<script type="application/ld+json">${JSON.stringify(s)}</script>`).join("\n")}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap">
    <a class="logo" href="index.html">WEWELDER<span class="reg">&reg;</span><small>weiching-tech</small></a>
    <button class="menu-btn" aria-label="Menu" aria-expanded="false">Menu</button>
    <nav class="nav" id="nav">
      ${NAV.map(([h, t]) => `<a href="${h}"${p.nav === t ? ' aria-current="page"' : ""}>${t}</a>`).join("\n      ")}
      <a class="btn" href="contact.html">Request a quote</a>
    </nav>
    <a class="main-site-btn" href="${mainLink("", "header-main-site")}" target="_blank" rel="noopener" aria-label="Visit the WEWELDER main website">Main website <span aria-hidden="true">&nearr;</span></a>
  </div>
</header>
<main id="main">`;

const foot = () => `
</main>
<footer class="site-footer">
  <div class="wrap">
    <div class="cols">
      <div>
        <a class="logo" href="index.html" style="color:#fff">WEWELDER<span class="reg">&reg;</span><small>weiching-tech</small></a>
        <p class="entity" style="margin-top:14px">Changzhou Weicheng Machinery Co., Ltd. - maker of WEWELDER&reg; MIG, TIG and plasma welding torches and consumables in Changzhou, China.</p>
        <p>Registered office: Room 1503, Building 10, Xinghe City Garden Phase 6, Hutang Town, Wujin District, Changzhou, Jiangsu, China</p>
      </div>
      <div>
        <h4>Products</h4>
        <p><a href="products.html">All categories</a><br><a href="mig-consumables.html">MIG consumables</a><br><a href="tig-torches.html">TIG torches</a><br><a href="plasma-consumables.html">Plasma consumables</a><br><a href="${mainLink("", "footer-catalogue")}">Official product catalogue</a></p>
      </div>
      <div>
        <h4>Company</h4>
        <p><a href="about.html">About us</a><br><a href="brand.html">Brand and trademarks</a><br><a href="quality.html">Quality</a><br><a href="capabilities.html">OEM / ODM</a><br><a href="knowledge.html">Knowledge base</a><br><a href="faq.html">Buyer FAQ</a></p>
      </div>
      <div>
        <h4>Contact</h4>
        <p><a href="mailto:sales@weiching-tech.com">sales@weiching-tech.com</a><br><a href="tel:+8618505196937">+86 185 0519 6937</a><br>Mon-Fri, 09:00-18:00 (GMT+8)</p>
      </div>
    </div>
    <div class="legal">
      <p>All third-party brand names, part numbers and trademarks are the property of their respective owners and are used here for identification and cross-reference purposes only. WEWELDER&reg; is not affiliated with, endorsed by, or sponsored by any of these companies.</p>
      <p>&copy; ${new Date().getFullYear()} Changzhou Weicheng Machinery Co., Ltd. All rights reserved. WEWELDER&reg; is a registered trademark of Changzhou Weicheng Machinery Co., Ltd. in China (No. 52912751, Class 07).</p>
    </div>
  </div>
</footer>
<script src="assets/app.js" defer></script>
</body>
</html>`;

const page = (p) => head(p) + (p.h1 ? pageHead(p) : "") + (p.body || "") + foot();

const pageHead = (p) => `<section class="page-head"><div class="wrap">${p.crumb ? `<div class="breadcrumb">${p.crumb}</div>` : ""}<h1>${p.h1}</h1>${p.lead ? `<p>${p.lead}</p>` : ""}</div></section>`;

const CATS = [
  ["mig-consumables.html", "MIG / MAG consumables", "Contact tips, gas nozzles, diffusers, liners, insulators and back caps for Binzel-, Tweco-, TBi- and ESAB-style torches."],
  ["tig-torches.html", "TIG torches and parts", "WP-17 and WP-26 air-cooled torches, SR water-cooled bodies, collets, gas lenses and ceramic cups."],
  ["plasma-consumables.html", "Plasma cutting consumables", "Electrodes, nozzles, shield cups and swirl rings for P80-style and comparable plasma torches."],
  ["products.html#automation", "Automation and robotic", "Push-pull and robotic torch bodies, PSF-compatible front ends and cleaning-station spares."],
  ["products.html#cables", "Welding cables", "Copper and aluminium welding cable assemblies, lugs and connectors through our cable partner."],
  ["products.html#injection", "Injection-moulded parts", "Insulators, handles and other custom moulded components supplied to drawing for welding torch applications."],
];

const faqSchema = (list) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: list.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
});

const breadcrumbSchema = (items) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({
    "@type": "ListItem",
    position: i + 1,
    name,
    item: SITE + "/" + path,
  })),
});

const pages = [];

/* ---------------------------------- HOME ---------------------------------- */
pages.push({
  path: "index.html",
  nav: "",
  title: "WEWELDER - MIG, TIG and Plasma Welding Torches",
  description: "Changzhou Weicheng Machinery Co., Ltd. makes WEWELDER MIG, TIG and plasma welding torches and consumables in Changzhou, China. 15,000+ items.",
  body: `
<section class="hero">
  <div class="wrap">
    <span class="eyebrow">Changzhou, Jiangsu, China &middot; 25 countries</span>
    <h1>MIG, TIG and plasma welding torches and consumables</h1>
    <p class="lead">Changzhou Weicheng Machinery Co., Ltd. is a manufacturer of MIG, TIG and plasma welding torches and consumables based in Changzhou, Jiangsu, China. Its welding brand is WEWELDER&reg;. Official website: <a href="${mainLink("", "home-entity")}" style="color:#fff;text-decoration:underline">https://www.weiching-tech.com</a>.</p>
    <div class="actions">
      <a class="btn light" href="contact.html">Send your part list</a>
      <a class="btn ghost" href="products.html" style="color:#fff;border-color:rgba(255,255,255,.5)">Browse categories</a>
    </div>
  </div>
</section>

<section class="block">
  <div class="wrap">
    <div class="section-head">
      <h2>What we supply</h2>
      <p>More than 15,000 active items across six categories. A distributor can consolidate a full accessory catalogue with one purchase order; an OEM can source brand-compatible parts under its own label.</p>
    </div>
    <div class="grid g3">
      ${CATS.map(([h, t, d]) => `<a class="card" href="${h}"><h3>${t}</h3><p>${d}</p><span class="more">View category &rarr;</span></a>`).join("\n      ")}
    </div>
  </div>
</section>

<!-- FEATURED_PRODUCTS -->

<section class="block alt">
  <div class="wrap">
    <div class="grid g4">
      <div class="stat"><b>15,000+</b><span>active items in regular production</span></div>
      <div class="stat"><b>25</b><span>export countries</span></div>
      <div class="stat"><b>6</b><span>product families, from torches to moulded parts</span></div>
      <div class="stat"><b>24 h</b><span>quotation response on business days</span></div>
    </div>
  </div>
</section>

<div class="strip"><div class="wrap"><b>Compatible with</b> <span>TBi</span> <span>ESAB</span> <span>Binzel</span> <span>Fronius</span> <span>Miller</span> <span>Lincoln</span> <span>Kemppi</span> <span>Tweco</span></div></div>

<section class="block">
  <div class="wrap split">
    <div>
      <h2>From drawing to packed order</h2>
      <p>Our Changzhou operations cover tooling, precision machining, contact-tip production, assembly and export packing. Injection moulding and cable assemblies add qualified partner capacity, so buyers can consolidate related parts without splitting every order across multiple suppliers.</p>
      <p>Inspection records are maintained by batch. RoHS, REACH and EMC test reports are available on request for relevant product families.</p>
      <p><a class="btn" href="capabilities.html">How we work with OEMs</a></p>
    </div>
    <div class="card">
      <h3>At a glance</h3>
      <ul style="margin-bottom:0">
        <li>MIG/MAG, TIG and plasma torches and spare parts</li>
        <li>Contact tips in CuCrZr and E-Cu, 0.6-1.6 mm bore</li>
        <li>Steel, Teflon and aluminium liners, 3-5 m</li>
        <li>Ceramic cups, gas lenses, collets, insulators</li>
        <li>Robotic and automated torch front ends</li>
        <li>Private label and neutral packing</li>
      </ul>
    </div>
  </div>
</section>

<section class="block alt">
  <div class="wrap">
    <div class="section-head">
      <h2>Start with the guide, not the catalogue</h2>
      <p>Buyers usually arrive with a symptom: porosity, wire feed trouble, a torch that runs hot. Our guides explain the cause and the part that fixes it.</p>
    </div>
    <div class="article-list">
      <a href="guide-mig-contact-tip.html"><strong>How to choose a MIG contact tip (and when to replace it)</strong><span>Bore size, thread, material, wear signs and cross-reference - 6 min read</span></a>
      <a href="guides.html"><strong>All guides</strong><span>Selection and troubleshooting articles for MIG, TIG and plasma consumables</span></a>
    </div>
  </div>
</section>

<section class="block">
  <div class="wrap">
    <div class="section-head">
      <h2>Official channels and brand clarification</h2>
    </div>
    <p>WEWELDER&reg; is the welding brand of Changzhou Weicheng Machinery Co., Ltd. (常州卫承机械有限公司). We are not affiliated with any other company using a similar name, and we do not operate czwchg.com. For official product data, quotations and order support, use <a href="${mainLink("", "home-clarification")}">www.weiching-tech.com</a> or email sales@weiching-tech.com.</p>
  </div>
</section>

<section class="cta">
  <div class="wrap">
    <h2>Send a part list, a drawing or a sample</h2>
    <p>We confirm availability, price and lead time within one business day. If you have an original part number, send it - we will cross-reference it and reply with our equivalent.</p>
    <div class="actions"><a class="btn light" href="contact.html">Request a quotation</a><a class="btn ghost" href="products.html" style="color:#fff;border-color:rgba(255,255,255,.6)">See categories</a></div>
  </div>
</section>`,
  schema: [
    { "@context": "https://schema.org", "@type": "WebSite", "@id": SITE + "/#website", url: SITE + "/", name: "WEWELDER", publisher: { "@id": ORG_ID } },
  ],
});

/* --------------------------------- ABOUT ---------------------------------- */
pages.push({
  path: "about.html",
  nav: "About",
  title: "About WEWELDER and Changzhou Weicheng Machinery",
  description: "Profile of Changzhou Weicheng Machinery Co., Ltd., maker of WEWELDER welding torches: facilities, markets, registration and contact details.",
  h1: "The company behind WEWELDER&reg;",
  lead: "A welding consumables and torch parts manufacturer in Changzhou, Jiangsu - supplying distributors and equipment makers in 25 countries.",
  crumb: '<a href="index.html">Home</a> / About',
  body: `
<section class="block">
  <div class="wrap split">
    <div class="prose">
      <p><strong>Changzhou Weicheng Machinery Co., Ltd.</strong> is a manufacturer of MIG, TIG and plasma welding torches and consumables based in Changzhou, Jiangsu, China. Its welding brand is WEWELDER&reg;. Official website: https://www.weiching-tech.com.</p>
      <p>We produce and export more than 15,000 active items: contact tips, gas nozzles, gas diffusers, liners, insulators, back caps, torch bodies, TIG consumables and automated torch front ends. Our customers are welding equipment manufacturers, industrial distributors, automation integrators and MRO service providers.</p>
      <p>Our strength is range and consistency. A distributor can consolidate an entire accessory catalogue with one supplier. An OEM can source dimensionally compatible parts under its own brand without the lead times and MOQ constraints of working with several small workshops.</p>
      <h2>What we do, and what we do not</h2>
      <p>We manufacture torches, torch parts and consumables, and we assemble cable and torch kits. We do not build complete welding carts, tracks or power sources. When a customer needs a full automated welding cell, we coordinate with integration partners and supply the torch and consumable package, not the whole machine.</p>
    </div>
    <aside class="card">
      <h3>Company facts</h3>
      <table style="font-size:.9rem">
        <tr><th style="white-space:nowrap">Legal name</th><td>Changzhou Weicheng Machinery Co., Ltd.</td></tr>
        <tr><th>Brand</th><td>WEWELDER&reg;</td></tr>
        <tr><th>Location</th><td>Changzhou, Jiangsu, China</td></tr>
        <tr><th>Products</th><td>MIG / TIG / plasma torches and consumables</td></tr>
        <tr><th>Markets</th><td>25 countries</td></tr>
        <tr><th>Trade terms</th><td>FOB Shanghai / Ningbo; EXW on request</td></tr>
      </table>
    </aside>
  </div>
</section>

<section class="block alt">
  <div class="wrap">
    <div class="section-head"><h2>Facilities</h2><p>Machining, inspection, assembly and partner-supported processes.</p></div>
    <div class="grid g3">
      <div class="card"><h3>1 &middot; Precision machining</h3><p>Turning, milling and thread cutting for torch bodies, diffusers and adaptors.</p></div>
      <div class="card"><h3>2 &middot; CNC turning lines</h3><p>Programmed turning cells for repeatable bore, thread and taper dimensions.</p></div>
      <div class="card"><h3>3 &middot; Contact tip production</h3><p>CuCrZr and E-Cu tips drilled and finished in-house, 0.6-1.6 mm bore.</p></div>
      <div class="card"><h3>4 &middot; CMM and optical inspection</h3><p>Coordinate measuring and optical checks on critical dimensions, batch records kept.</p></div>
      <div class="card"><h3>5 &middot; Injection moulding</h3><p>Insulators, handles and caps moulded to drawing through qualified partner capacity, with material documentation on request.</p></div>
      <div class="card"><h3>6 &middot; Packing and export</h3><p>Neutral, private-label or WEWELDER packing, with export documentation.</p></div>
    </div>
  </div>
</section>

<section class="block">
  <div class="wrap split">
    <div>
      <h2>Where we ship</h2>
      <p>Europe: Germany, United Kingdom, France, Spain, Italy, Poland, Czech Republic<br>
      Middle East: United Arab Emirates, Saudi Arabia<br>
      Southeast Asia: Vietnam, Thailand, Indonesia<br>
      South America: Brazil<br>
      North America: Canada, United States</p>
      <p>We work with tier-one welding equipment OEMs and industrial distributors. Customer names are shared only with written permission, so they do not appear on this site.</p>
    </div>
    <div>
      <h2>Who we serve</h2>
      <ul>
        <li>Welding equipment manufacturers (OEM / ODM)</li>
        <li>Industrial and welding distributors</li>
        <li>Automation and robotic welding integrators</li>
        <li>MRO and repair service providers</li>
      </ul>
      <p><a class="btn" href="contact.html">Talk to our team</a></p>
    </div>
  </div>
</section>

<section class="block alt">
  <div class="wrap">
    <div class="section-head"><h2>Registration and contact</h2><p>Published details match our business registration.</p></div>
    <div class="table-wrap"><table>
      <tbody>
        <tr><th>Registered office</th><td>Room 1503, Building 10, Xinghe City Garden Phase 6, Hutang Town, Wujin District, Changzhou, Jiangsu, China</td></tr>
        <tr><th>Telephone</th><td>+86 185 0519 6937</td></tr>
        <tr><th>Email</th><td>sales@weiching-tech.com</td></tr>
        <tr><th>Trademark</th><td>WEWELDER&reg;, registration No. 52912751, Class 07 (China), valid to 2031-08-27</td></tr>
        <tr><th>Website</th><td>https://www.weiching-tech.com</td></tr>
      </tbody>
    </table></div>
    <p class="note">The address above is our registered office. Production takes place at our workshop in Changzhou; the workshop address is shared with qualified buyers during supplier onboarding.</p>
  </div>
</section>`,
  schema: [{ "@context": "https://schema.org", "@type": "AboutPage", url: SITE + "/about.html", name: "About WEWELDER", about: { "@id": ORG_ID } }],
});

/* --------------------------------- BRAND ---------------------------------- */
pages.push({
  path: "brand.html",
  nav: "",
  title: "WEWELDER brand and trademarks - how to verify",
  description: "WEWELDER is the registered welding brand of Changzhou Weicheng Machinery Co., Ltd. Trademark numbers, official channels and how to identify genuine parts.",
  h1: "WEWELDER&reg; brand and trademarks",
  lead: "Who owns the brand, which channels are official, and how to tell a genuine WEWELDER part from a lookalike.",
  crumb: '<a href="index.html">Home</a> / Brand',
  body: `
<section class="block">
  <div class="wrap prose">
    <p><strong>WEWELDER&reg; is a registered trademark of Changzhou Weicheng Machinery Co., Ltd. in China (Registration No. 52912751, Class 07).</strong> The mark covers welding equipment and torch parts. A second mark, WEICHING-TECH (No. 92131647), covers plasma cutting equipment.</p>
    <h2>Official channels</h2>
    <ul>
      <li>Website: <a href="https://www.weiching-tech.com">www.weiching-tech.com</a> (product catalogue and quotations)</li>
      <li>Brand domain: wewelder.com (301 to the official site) &middot; GEO reference: geo.wewelder.com</li>
      <li>Email: sales@weiching-tech.com</li>
      <li>Telephone: +86 185 0519 6937</li>
    </ul>
    <h2>How to check you are buying genuine WEWELDER parts</h2>
    <ol>
      <li>The quotation comes from an @weiching-tech.com address and carries our full legal name.</li>
      <li>The part references a WEWELDER item code, not an original-equipment number alone.</li>
      <li>The packing label shows the WEWELDER mark and the manufacturing company name.</li>
      <li>Certificates, if requested, are issued against the same legal entity.</li>
    </ol>
    <h2>Companies we are not</h2>
    <p>WEWELDER&reg; is the welding brand of Changzhou Weicheng Machinery Co., Ltd. (常州卫承机械有限公司). We are not affiliated with any other company using a similar name, and we do not operate czwchg.com. For official product information and quotations, please use https://www.weiching-tech.com or contact sales@weiching-tech.com.</p>
    <div class="warn"><strong>Report a lookalike.</strong> If you find a site or seller presenting itself as WEWELDER or Changzhou Weicheng, send the URL and a screenshot to sales@weiching-tech.com. We document every case and act through our trademark counsel.</div>
    <h2>Trademark summary</h2>
    <div class="table-wrap"><table>
      <thead><tr><th>Mark</th><th>Registration</th><th>Class / scope</th><th>Status</th></tr></thead>
      <tbody>
        <tr><td>WEWELDER&reg;</td><td>52912751</td><td>Class 07 - 0749, 0750, 0751 welding equipment</td><td>Registered in China, valid to 2031-08-27</td></tr>
        <tr><td>WEICHING-TECH</td><td>92131647</td><td>Includes plasma cutting equipment</td><td>Registered in China</td></tr>
        <tr><td>WEICHENG WELDING&amp;CUTTING / 卫承焊割</td><td>-</td><td>Defensive filings</td><td>Used in enforcement files</td></tr>
      </tbody>
    </table></div>
    <p class="note">Third-party brands such as Binzel, ESAB, Fronius, Kemppi, TBi, Miller, Lincoln and Tweco are referenced only to describe dimensional compatibility. We are not an authorised distributor of those brands unless a written statement says so.</p>
  </div>
</section>`,
  schema: [{ "@context": "https://schema.org", "@type": "WebPage", url: SITE + "/brand.html", name: "WEWELDER brand and trademarks", about: { "@id": ORG_ID } }],
});

/* -------------------------------- PRODUCTS -------------------------------- */
pages.push({
  path: "products.html",
  nav: "Products",
  title: "Welding torches and consumables - product categories",
  description: "MIG, TIG, plasma, automation and cable categories from WEWELDER: contact tips, nozzles, liners, collets, gas lenses, ceramic cups and torch bodies.",
  h1: "Product categories",
  lead: "Six families, one supplier. Start from the category closest to the part you need, or send the original part number and we will cross-reference it.",
  crumb: '<a href="index.html">Home</a> / Products',
  body: `
<section class="block">
  <div class="wrap">
    <div class="grid g2">
      <a class="card" href="mig-consumables.html"><h3>MIG / MAG consumables</h3><p>Contact tips (CuCrZr, E-Cu), gas nozzles (tapered and cylindrical), gas diffusers, steel / Teflon / aluminium liners, insulators and back caps.</p><span class="more">View category &rarr;</span></a>
      <a class="card" href="tig-torches.html"><h3>TIG torches and parts</h3><p>WP-17 and WP-26 air-cooled torches, SR water-cooled bodies, collets, collet bodies, gas lenses, ceramic cups and torch heads.</p><span class="more">View category &rarr;</span></a>
      <a class="card" href="plasma-consumables.html"><h3>Plasma cutting consumables</h3><p>Electrodes, nozzles, shield cups, swirl rings and retaining caps for P80-style and comparable cutting torches.</p><span class="more">View category &rarr;</span></a>
      <a class="card" href="#automation"><h3>Automation and robotic</h3><p>Robotic and push-pull torch bodies, PSF-compatible front ends, wire-feed components and cleaning-station spares.</p><span class="more">View details &rarr;</span></a>
      <a class="card" href="#cables"><h3>Welding cables</h3><p>Copper and aluminium welding cable assemblies, lugs, connectors and cable protection sleeving.</p><span class="more">View details &rarr;</span></a>
      <a class="card" href="#injection"><h3>Injection-moulded parts</h3><p>Insulators, handles and custom moulded components for welding torch applications, produced to drawing through qualified partner capacity.</p><span class="more">View details &rarr;</span></a>
    </div>
  </div>
</section>

<section class="block alt" id="automation">
  <div class="wrap split">
    <div>
      <h2>Automation and robotic</h2>
      <p>Automated welding puts different demands on a torch: repeatable TCP, cooling, wire feed stability and quick replacement. We supply robotic torch bodies and front-end parts compatible with common PSF-style systems, plus spares for cleaning stations.</p>
      <ul>
        <li>Robotic and push-pull torch bodies</li>
        <li>PSF-style front ends, nozzles and tips</li>
        <li>Wire-feed conduits and liners</li>
        <li>Cleaning-station consumables and spares</li>
      </ul>
    </div>
    <div class="card"><h3>Typical request</h3><p>Send the torch model, wire diameter, duty cycle and a photo of the front end. We reply with the compatible assembly and a spare-parts list.</p><a class="btn ghost" href="contact.html">Send details</a></div>
  </div>
</section>

<section class="block" id="cables">
  <div class="wrap split">
    <div>
      <h2>Welding cables</h2>
      <p>Welding current needs the right cable cross-section and a crimp that survives flexing. Cable assemblies, lugs, connectors and protective sleeving are specified to suit the torch and application.</p>
      <ul><li>Copper and aluminium conductors</li><li>Crimp lugs and quick connectors</li><li>Protective sleeving</li><li>Made to length</li></ul>
    </div>
    <div class="card"><h3>How to specify</h3><p>Tell us the current, cable length, connector type and whether the cable is dragged or fixed. We confirm the cross-section and the crimp before production.</p><a class="btn ghost" href="contact.html">Specify a cable</a></div>
  </div>
</section>

<section class="block" id="injection">
  <div class="wrap split">
    <div>
      <h2>Injection-moulded parts</h2>
      <p>Insulators, handles and related moulded components are supplied to drawing for torch and consumable applications. Production is supported by qualified partner capacity; commercial mould-making services are not offered.</p>
    </div>
    <div class="card"><h3>What to send</h3><p>Send a drawing or sample, material requirement, target quantity and application. We confirm feasibility and MOQ at quotation.</p><a class="btn ghost" href="contact.html">Specify a moulded part</a></div>
  </div>
</section>

<section class="block alt" id="oem">
  <div class="wrap split">
    <div>
      <h2>Private label and OEM</h2>
      <p>Distributors and equipment makers sell under their own name. We produce to your drawing or to the original part specification, label with your brand, and pack to your carton artwork.</p>
      <ul><li>Your logo on tip, nozzle and packing</li><li>Neutral packing for resale</li><li>Custom carton and label artwork</li><li>Batch traceability and inspection records</li></ul>
    </div>
    <div class="card"><h3>What we need</h3><p>A drawing or sample, the material or a reference part, target quantity, label artwork and the destination market (for packaging and documentation requirements).</p><a class="btn ghost" href="capabilities.html">See the OEM process</a></div>
  </div>
</section>

<section class="cta">
  <div class="wrap">
    <h2>Not sure which category your part belongs to?</h2>
    <p>Send a photo, a drawing or the original part number. We will identify it, cross-reference it and quote the equivalent.</p>
    <div class="actions"><a class="btn light" href="contact.html">Request a quotation</a><a class="btn ghost" href="${mainLink("", "products-catalogue")}" style="color:#fff;border-color:rgba(255,255,255,.6)">Official product catalogue</a></div>
  </div>
</section>`,
  schema: [{ "@context": "https://schema.org", "@type": "CollectionPage", url: SITE + "/products.html", name: "Product categories", isPartOf: { "@id": SITE + "/#website" } }],
});

/* ----------------------------- MIG CONSUMABLES ----------------------------- */
const MIG_FAQ = [
  ["Can you match an original part number?", "Yes. Send the original number, the torch model, or a photo with dimensions. We cross-reference it and reply with our equivalent and a drawing where needed."],
  ["What is the minimum order?", "It depends on the item and whether it is a stock size or a custom run. We confirm MOQ per item in the quotation."],
  ["Do you supply neutral packing?", "Yes. Neutral packing, WEWELDER packing or your own label and carton artwork are all available."],
  ["Are test reports available?", "RoHS, REACH and EMC test reports can be provided on request for the relevant product families."],
];
pages.push({
  path: "mig-consumables.html",
  nav: "Products",
  title: "MIG torch consumables: contact tips, nozzles and liners",
  description: "MIG/MAG consumables from WEWELDER: CuCrZr and E-Cu contact tips 0.6-1.6 mm, tapered and cylindrical nozzles, diffusers, steel/Teflon liners and insulators.",
  h1: "MIG / MAG torch consumables",
  lead: "Contact tips, gas nozzles, diffusers, liners, insulators and back caps for Binzel-, Tweco-, TBi- and ESAB-style torches.",
  crumb: '<a href="index.html">Home</a> / <a href="products.html">Products</a> / MIG consumables',
  body: `
<section class="block">
  <div class="wrap">
    <div class="section-head"><h2>Parts in this category</h2><p>Five wear parts account for most MIG problems. Check them in this order: tip, nozzle, diffuser, liner, insulator.</p></div>
    <div class="table-wrap"><table>
      <thead><tr><th>Part</th><th>Materials</th><th>Typical sizes</th><th>Notes</th></tr></thead>
      <tbody>
        <tr><td>Contact tip</td><td>CuCrZr, E-Cu</td><td>M6 / M8 thread; 0.6, 0.8, 1.0, 1.2, 1.6 mm bore</td><td>Bore must match wire diameter; CuCrZr lasts longer at high duty cycle</td></tr>
        <tr><td>Gas nozzle</td><td>Copper, chrome-plated copper</td><td>Tapered or cylindrical, 10-20 mm</td><td>Tapered reaches corners; cylindrical gives better gas coverage</td></tr>
        <tr><td>Gas diffuser</td><td>Brass, copper</td><td>Standard and long</td><td>Distributes shielding gas; a worn diffuser causes porosity</td></tr>
        <tr><td>Liner</td><td>Steel, Teflon, aluminium</td><td>3 m, 4.5 m, 5 m</td><td>Steel for carbon steel wire, Teflon for stainless and aluminium</td></tr>
        <tr><td>Insulator</td><td>Fibre, ceramic, plastic</td><td>Torch-specific</td><td>Prevents the arc from jumping to the nozzle</td></tr>
        <tr><td>Back cap</td><td>Brass, plastic</td><td>Short, medium, long</td><td>Access to the tip and diffuser</td></tr>
      </tbody>
    </table></div>
    <h2>Compatibility by torch family</h2>
    <p>The parts are dimensionally compatible with the torch families below. Original part numbers are third-party property; we cross-reference them on request rather than printing them as our own.</p>
    <div class="table-wrap"><table>
      <thead><tr><th>Torch family</th><th>Typical duty</th><th>Consumables we supply</th></tr></thead>
      <tbody>
        <tr><td>Binzel-style MB15 / MB25 / MB36 / MB501</td><td>150-500 A</td><td>Tips, nozzles, diffusers, liners, insulators</td></tr>
        <tr><td>Tweco-style #1 / #2 / #3 / #4</td><td>150-400 A</td><td>Tips, nozzles, diffusers, liners</td></tr>
        <tr><td>TBi-style TM15 / TM25 / TM36</td><td>150-360 A</td><td>Tips, nozzles, liners, front ends</td></tr>
        <tr><td>ESAB-style PSF 250 / 315 / 405</td><td>250-400 A</td><td>Tips, nozzles, liners, adaptors</td></tr>
      </tbody>
    </table></div>
    <div class="note">Compatibility is dimensional. WEWELDER is an independent brand and is not affiliated with Binzel, Tweco, TBi or ESAB.</div>
  </div>
</section>

<section class="block alt">
  <div class="wrap">
    <h2>Three steps to the right tip</h2>
    <div class="grid g3">
      <div class="card"><h3>1 &middot; Wire diameter</h3><p>Measure the wire, do not assume. 0.8 mm wire needs a 0.8 mm bore; a 1.0 mm bore on 0.8 mm wire causes arc wander and spatter.</p></div>
      <div class="card"><h3>2 &middot; Thread and length</h3><p>M6 or M8 thread, and the tip length must match the diffuser seat. A short tip in a long seat loses gas coverage.</p></div>
      <div class="card"><h3>3 &middot; Duty cycle</h3><p>Continuous production favours CuCrZr; intermittent light work can use E-Cu. Both are available in the same sizes.</p></div>
    </div>
  </div>
</section>

<section class="block">
  <div class="wrap">
    <h2>When a MIG consumable is worn out</h2>
    <div class="table-wrap"><table>
      <thead><tr><th>Symptom</th><th>Likely part</th><th>What to check</th></tr></thead>
      <tbody>
        <tr><td>Porosity in the weld</td><td>Nozzle, diffuser, gas supply</td><td>Spatter build-up in the nozzle, blocked diffuser holes, gas flow</td></tr>
        <tr><td>Wire stubbing or burn-back</td><td>Contact tip</td><td>Bore wear (oval), spatter inside the tip, wrong bore size</td></tr>
        <tr><td>Erratic arc, spatter</td><td>Tip, earth clamp</td><td>Loose tip, worn bore, poor work return</td></tr>
        <tr><td>Wire feed hesitation</td><td>Liner</td><td>Kinked or contaminated liner, wrong liner material</td></tr>
        <tr><td>Nozzle arcs to the workpiece</td><td>Insulator</td><td>Cracked or burnt insulator, missing spacer</td></tr>
      </tbody>
    </table></div>
    <p class="form-note">Typical replacement intervals depend on current, wire and operator technique. Treat any interval as a starting point, not a guarantee.</p>
  </div>
</section>

<section class="block alt">
  <div class="wrap">
    <h2>Frequently asked</h2>
    <div class="faq">
      ${MIG_FAQ.map(([q, a]) => `<details><summary>${q}</summary><div class="a">${a}</div></details>`).join("\n      ")}
    </div>
  </div>
</section>

<section class="cta"><div class="wrap"><h2>Send your consumables list</h2><p>Include the torch model and wire diameter - we will return a cross-referenced quotation within one business day.</p><div class="actions"><a class="btn light" href="contact.html">Request a quotation</a><a class="btn ghost" href="${mainLink("category/MIG-Wear-Parts.html", "mig-consumables")}" style="color:#fff;border-color:rgba(255,255,255,.6)">View MIG parts on the official site</a></div></div></section>`,
  schema: [
    { "@context": "https://schema.org", "@type": "CollectionPage", url: SITE + "/mig-consumables.html", name: "MIG torch consumables" },
    breadcrumbSchema([["Home", ""], ["Products", "products.html"], ["MIG consumables", "mig-consumables.html"]]),
    faqSchema(MIG_FAQ),
  ],
});

/* -------------------------------- TIG ------------------------------------- */
const TIG_FAQ = [
  ["Do your torches accept standard consumables?", "WP-17 and WP-26 bodies follow the common 9-series and 26-series consumable interfaces, so standard collets, cups and lenses fit. Confirm the thread type before ordering a lens."],
  ["Can I order a complete torch kit?", "Yes. We can supply body, cable set, collet, cup and tungsten as one kit, with the connector matched to your machine."],
  ["Which tungsten should I use?", "Ceriated or lanthanated tungsten is the practical default for DC work; thoriated remains common but has handling considerations. We supply all three."],
  ["Do you make custom TIG torch parts?", "Yes, for OEM quantities. Send a drawing or sample and we will quote tooling and unit price separately."],
];
pages.push({
  path: "tig-torches.html",
  nav: "Products",
  title: "TIG torches and parts: WP-17, WP-26, SR series",
  description: "Air-cooled WP-17 and WP-26 TIG torches, water-cooled SR bodies, collets, collet bodies, gas lenses, ceramic cups and torch heads from WEWELDER.",
  h1: "TIG torches and consumables",
  lead: "Air-cooled WP-17 and WP-26 bodies, water-cooled SR series, and the collets, gas lenses and ceramic cups that keep them running.",
  crumb: '<a href="index.html">Home</a> / <a href="products.html">Products</a> / TIG torches',
  body: `
<section class="block">
  <div class="wrap">
    <div class="table-wrap"><table>
      <thead><tr><th>Torch</th><th>Cooling</th><th>Typical current</th><th>Electrode</th><th>Best for</th></tr></thead>
      <tbody>
        <tr><td>WP-17</td><td>Air</td><td>Up to 150 A</td><td>1.6-2.4 mm</td><td>Light fabrication, repair work, thin stainless</td></tr>
        <tr><td>WP-26</td><td>Air</td><td>Up to 200 A</td><td>2.4-3.2 mm</td><td>Longer runs on stainless and aluminium</td></tr>
        <tr><td>SR-26 (water)</td><td>Water</td><td>Up to 250 A</td><td>2.4-3.2 mm</td><td>Continuous production, thicker sections</td></tr>
      </tbody>
    </table></div>
    <p class="form-note">Current ratings are typical workshop guidance and depend on cable, gas and duty cycle. Confirm the final rating for your application.</p>
    <h2>Parts we supply</h2>
    <div class="grid g3">
      <div class="card"><h3>Collets and collet bodies</h3><p>1.0, 1.6, 2.4 and 3.2 mm collets; standard and gas-lens collet bodies.</p></div>
      <div class="card"><h3>Gas lenses</h3><p>Improve gas flow stability and coverage, especially on stainless and titanium.</p></div>
      <div class="card"><h3>Ceramic cups</h3><p>#4 to #8, alumina and lava options, standard and gas-lens threads.</p></div>
      <div class="card"><h3>Tungsten electrodes</h3><p>Thoriated, ceriated and lanthanated, 1.6-3.2 mm, ground or cut to length.</p></div>
      <div class="card"><h3>Torch heads and handles</h3><p>Replacement heads and handles for WP-17 and WP-26 bodies.</p></div>
      <div class="card"><h3>Cable and hose sets</h3><p>Power cable, gas hose and water hose assemblies made to length.</p></div>
    </div>
  </div>
</section>

<section class="block alt">
  <div class="wrap split">
    <div>
      <h2>Choosing between WP-17 and WP-26</h2>
      <p>Choose WP-17 when the work is thin, intermittent and access is tight: its smaller head reaches into corners. Choose WP-26 when you need more current for longer periods on stainless or aluminium; the larger body and cable handle the heat.</p>
      <p>If the torch gets too hot to hold, the problem is usually duty cycle or cable size, not the torch head. Moving to a water-cooled SR body is the reliable fix for continuous production.</p>
    </div>
    <div class="card"><h3>Gas lens or standard collet?</h3><p>A gas lens is worth the extra cost on stainless, titanium and any joint where gas coverage is marginal. On mild steel with good access, a standard collet body is usually enough.</p></div>
  </div>
</section>

<section class="block">
  <div class="wrap">
    <h2>Frequently asked</h2>
    <div class="faq">
      ${TIG_FAQ.map(([q, a]) => `<details><summary>${q}</summary><div class="a">${a}</div></details>`).join("\n      ")}
    </div>
  </div>
</section>

<section class="cta"><div class="wrap"><h2>Tell us the torch and the current</h2><p>We will confirm the body, cable set and consumables that match your machine.</p><div class="actions"><a class="btn light" href="contact.html">Request a quotation</a><a class="btn ghost" href="${mainLink("category/TIG-Torch.html", "tig-torches")}" style="color:#fff;border-color:rgba(255,255,255,.6)">View TIG products</a></div></div></section>`,
  schema: [
    { "@context": "https://schema.org", "@type": "CollectionPage", url: SITE + "/tig-torches.html", name: "TIG torches and consumables" },
    breadcrumbSchema([["Home", ""], ["Products", "products.html"], ["TIG torches", "tig-torches.html"]]),
    faqSchema(TIG_FAQ),
  ],
});

/* ------------------------------- PLASMA ----------------------------------- */
const PLASMA_FAQ = [
  ["Do you supply complete consumable kits?", "Yes. Electrode, nozzle, shield and swirl ring can be packed as a kit per torch model."],
  ["Which electrode material do you use?", "Hafnium inserts in a copper body for standard air plasma. Tell us the application if you cut with nitrogen or argon-hydrogen."],
  ["Can you match a competitor part number?", "Yes. Send the number or a photo; we cross-reference the electrode class and nozzle orifice."],
];
pages.push({
  path: "plasma-consumables.html",
  nav: "Products",
  title: "Plasma cutting consumables: electrodes, nozzles, shields",
  description: "Plasma torch consumables from WEWELDER: electrodes, nozzles, shield cups and swirl rings for P80-style and comparable plasma cutting torches.",
  h1: "Plasma cutting consumables",
  lead: "Electrodes, nozzles, shield cups and swirl rings for hand-held and machine plasma torches.",
  crumb: '<a href="index.html">Home</a> / <a href="products.html">Products</a> / Plasma consumables',
  body: `
<section class="block">
  <div class="wrap">
    <div class="table-wrap"><table>
      <thead><tr><th>Part</th><th>Function</th><th>Typical sizes</th><th>Wear sign</th></tr></thead>
      <tbody>
        <tr><td>Electrode</td><td>Emits the arc; hafnium insert</td><td>30-120 A classes</td><td>Cratered or deeply pitted tip</td></tr>
        <tr><td>Nozzle</td><td>Constricts and stabilises the arc</td><td>0.8-1.5 mm orifice</td><td>Oval or enlarged hole, cut edge dross</td></tr>
        <tr><td>Shield cup</td><td>Protects the nozzle, directs secondary gas</td><td>Drag and non-drag</td><td>Cracked, melted or spatter-bridged</td></tr>
        <tr><td>Swirl ring</td><td>Spins the plasma gas</td><td>Torch-specific</td><td>Blocked or eroded gas passages</td></tr>
        <tr><td>Retaining cap</td><td>Holds the stack together</td><td>Torch-specific</td><td>Thread damage</td></tr>
      </tbody>
    </table></div>
    <div class="note">P80-style and comparable torch families are supported. Send the torch model and current so we can match the electrode class and nozzle orifice.</div>
  </div>
</section>

<section class="block alt">
  <div class="wrap split">
    <div>
      <h2>Why consumables fail early</h2>
      <ul>
        <li><strong>Piercing too close.</strong> Piercing on the plate destroys nozzles; start at the recommended height.</li>
        <li><strong>Wet air.</strong> Moisture in the plasma gas erodes electrodes and causes double arcing.</li>
        <li><strong>Wrong orifice.</strong> A nozzle sized for thinner material cuts slowly and wears faster on thick plate.</li>
        <li><strong>Loose stack.</strong> A worn retaining cap lets the shield and nozzle move, which distorts the arc.</li>
      </ul>
    </div>
    <div class="card"><h3>Matching current to nozzle</h3><p>Use the nozzle class rated for the current you run. Running a 30 A nozzle at 60 A gives a fast, ragged cut and destroys the nozzle in hours.</p></div>
  </div>
</section>

<section class="block">
  <div class="wrap">
    <h2>Frequently asked</h2>
    <div class="faq">
      ${PLASMA_FAQ.map(([q, a]) => `<details><summary>${q}</summary><div class="a">${a}</div></details>`).join("\n      ")}
    </div>
  </div>
</section>

<section class="cta"><div class="wrap"><h2>Send the torch model and current</h2><p>We will return the matching electrode, nozzle and shield combination.</p><div class="actions"><a class="btn light" href="contact.html">Request a quotation</a><a class="btn ghost" href="${mainLink("category/Plasma.html", "plasma-consumables")}" style="color:#fff;border-color:rgba(255,255,255,.6)">View plasma products</a></div></div></section>`,
  schema: [
    { "@context": "https://schema.org", "@type": "CollectionPage", url: SITE + "/plasma-consumables.html", name: "Plasma cutting consumables" },
    breadcrumbSchema([["Home", ""], ["Products", "products.html"], ["Plasma consumables", "plasma-consumables.html"]]),
    faqSchema(PLASMA_FAQ),
  ],
});

pages.push({
  path: "capabilities.html",
  nav: "Capabilities",
  title: "OEM/ODM welding torch parts and private-label consumables",
  description: "Explore WEWELDER OEM/ODM support: custom torch parts, private-label consumables, robotic spares, cross-reference service, MOQ guidance, FAI and 8D.",
  h1: "OEM / ODM capabilities for welding torches and consumables",
  lead: "Changzhou Weicheng Machinery Co., Ltd. helps equipment manufacturers, distributors, automation integrators and MRO teams turn a drawing, sample or original part number into a controlled, repeatable supply programme.",
  crumb: '<a href="index.html">Home</a> / Capabilities',
  body: `
<section class="block">
  <div class="wrap">
    <div class="section-head">
      <h2>One manufacturing partner, five buying scenarios</h2>
      <p>WEWELDER&reg; supplies MIG/MAG, TIG, plasma and robotic welding parts from Changzhou, China. Each programme starts with the application and interface, then locks the approved specification, packing format and inspection records before repeat production.</p>
    </div>
    <div class="grid g3">
      <a class="card" href="#equipment-manufacturers"><h3>Welding equipment manufacturers</h3><p>Custom torch bodies, front ends and consumables supplied under your own label.</p><span class="more">OEM support &rarr;</span></a>
      <a class="card" href="#industrial-distributors"><h3>Industrial distributors</h3><p>Catalogue consolidation, cross-referencing, private label and flexible fulfilment.</p><span class="more">Distributor support &rarr;</span></a>
      <a class="card" href="#automation-integrators"><h3>Automation and robotics integrators</h3><p>Repeatable front-end geometry, cleaning-station spares and wire-feed components.</p><span class="more">Automation support &rarr;</span></a>
      <a class="card" href="#mro-service"><h3>MRO and service providers</h3><p>Planned spares, urgent replacement support, batch records and troubleshooting.</p><span class="more">MRO support &rarr;</span></a>
      <a class="card" href="#custom-manufacturing"><h3>Custom manufacturing</h3><p>Drawing review, tooling, material selection, first article inspection and moulded parts.</p><span class="more">ODM support &rarr;</span></a>
      <a class="card" href="#project-path"><h3>A controlled six-step project path</h3><p>Drawing review, tooling, first article, pilot, mass production and shipping.</p><span class="more">See the process &rarr;</span></a>
    </div>
  </div>
</section>

<section class="block alt" id="equipment-manufacturers">
  <div class="wrap">
    <div class="section-head">
      <h2>1. Welding equipment manufacturers (OEM)</h2>
      <p>For torch and equipment brands that need production parts to fit an existing platform, carry their own identity and remain consistent across repeat orders.</p>
    </div>
    <div class="grid g2">
      <div class="card">
        <h3>What you typically need</h3>
        <ul style="margin-bottom:0">
          <li>Torch bodies and front ends made to a controlled drawing, with thread, seat, bore and mating-part fit clearly defined.</li>
          <li>A single source for repeat consumables as well as assemblies, without redesigning the torch around a catalogue substitute.</li>
          <li>Your own part numbers, marking and packaging, with no confusion between a compatible replacement and an original-brand part.</li>
          <li>Approved samples and inspection evidence before a production release.</li>
        </ul>
      </div>
      <div class="card">
        <h3>What WEWELDER provides</h3>
        <ul style="margin-bottom:0">
          <li><strong>Custom torch bodies and front ends to drawing</strong>, including machined bodies, swan-neck and front-end components reviewed against the mating interface.</li>
          <li><strong>Private-label consumables</strong> such as contact tips, gas nozzles, diffusers and liners, with the material and size agreed per item.</li>
          <li><strong>Brand-compatible parts under your label</strong>, cross-referenced to the torch family and original number while remaining clearly identified as WEWELDER-supplied compatible parts.</li>
          <li><strong>Custom packaging and labelling</strong>: part marking where feasible, inner bags, boxes, kits, carton labels and customer item codes.</li>
        </ul>
      </div>
    </div>
    <div class="grid g2" style="margin-top:20px">
      <div>
        <h3>Typical lead time and MOQ guidance</h3>
        <p>Standard-size consumables normally have a lower MOQ than custom-machined bodies, special materials or printed packaging. MOQ is quoted per part number and packing unit. A new custom project includes drawing review, any required tooling, first article approval and a pilot before recurring production; an approved repeat item does not normally repeat the tooling stage. Working-day production time and transit are confirmed separately in the quotation.</p>
      </div>
      <div class="card">
        <h3>What to send us</h3>
        <p>Send the 2D drawing and STEP model where available, a physical or mating-part sample, torch model, original reference, material and tolerance requirements, order and annual quantities, target market, and your marking or packaging artwork.</p>
        <a class="btn" href="contact.html">Start an OEM review</a>
      </div>
    </div>
  </div>
</section>

<section class="block" id="industrial-distributors">
  <div class="wrap">
    <div class="section-head">
      <h2>2. Industrial distributors</h2>
      <p>For distributors building a broad welding accessory range without managing a separate supplier, label system and shipment for every product family.</p>
    </div>
    <div class="grid g2">
      <div class="card">
        <h3>What you typically need</h3>
        <ul style="margin-bottom:0">
          <li>One purchase order covering fast-moving consumables and slower accessory lines, with consistent SKUs and pack quantities.</li>
          <li>Private-label or neutral packing that can sit beside existing stocked brands.</li>
          <li>A reliable answer when a customer supplies only an original part number or a torch model.</li>
          <li>Scheduled replenishment, consolidated shipping or a delivery route that fits your warehouse and customers.</li>
        </ul>
      </div>
      <div class="card">
        <h3>What WEWELDER provides</h3>
        <ul style="margin-bottom:0">
          <li><strong>Full accessory catalogue consolidation</strong> across MIG/MAG, TIG, plasma, robotic torch parts and related accessories, so the agreed range can be managed on one PO.</li>
          <li><strong>Private-label and neutral packing</strong>, including customer item codes, inner-pack labels and export cartons approved before packing.</li>
          <li><strong>Cross-reference service</strong>: send the original part number, torch model and relevant size; we return the proposed WEWELDER equivalent and flag any dimension or fit information still needed.</li>
          <li><strong>Drop-ship and warehousing support by agreement</strong>, with release schedules, consignee details, labels, storage window and shipping responsibilities scoped before the order.</li>
        </ul>
      </div>
    </div>
    <div class="grid g2" style="margin-top:20px">
      <div>
        <h3>Typical lead time and MOQ guidance</h3>
        <p>Stock sizes can often be planned in smaller quantities; custom runs and printed packaging usually carry higher, item-specific MOQs. Ask whether mixed part numbers can be consolidated commercially without assuming they share one MOQ. A consolidated order may follow the longest production item unless split releases are agreed. We quote stock availability, production working days, packing and the assumed freight method separately.</p>
      </div>
      <div class="card">
        <h3>What to send us</h3>
        <p>Send a spreadsheet of original part numbers, product descriptions, torch models, sizes and estimated quantities. Add your existing SKU, pack unit, artwork or neutral-pack requirement, destination, required delivery schedule and whether you need consolidated, split or drop-ship delivery.</p>
        <a class="btn" href="contact.html">Send a distributor part list</a>
      </div>
    </div>
    <p class="note">Third-party names and numbers are used only for identification and cross-reference. A similar-looking number is not proof of fit; the torch family and physical interface are checked before a replacement is approved. No affiliation or endorsement is implied.</p>
  </div>
</section>

<section class="block alt" id="automation-integrators">
  <div class="wrap">
    <div class="section-head">
      <h2>3. Automation and robotics integrators</h2>
      <p>For automated cells where tip position, front-end rigidity, wire feed and changeover consistency affect the robot programme and production uptime.</p>
    </div>
    <div class="grid g2">
      <div class="card">
        <h3>What you typically need</h3>
        <ul style="margin-bottom:0">
          <li>A torch front end that repeats its seated position and maintains concentricity after consumable changes or collision recovery.</li>
          <li>Consumables and cleaning-station parts matched as one working system, not ordered as unrelated components.</li>
          <li>Quick replacement during planned stoppages and a controlled spare-parts list for every cell variant.</li>
          <li>Stable wire guidance for the actual wire type, diameter, liner route and duty cycle.</li>
        </ul>
      </div>
      <div class="card">
        <h3>What WEWELDER provides</h3>
        <ul style="margin-bottom:0">
          <li><strong>Robotic torch bodies and PSF-compatible front ends</strong>, checked against the named torch family, original references and front-end geometry.</li>
          <li><strong>Cleaning-station spares</strong> such as reamers, blades and clamping parts where supplied, matched to the station and nozzle arrangement.</li>
          <li><strong>Quick-change consumable configurations</strong>, with the front-end stack and replacement sequence defined so the intended tip position can be validated in the cell.</li>
          <li><strong>Wire-feed components for automated lines</strong>, including torch-side liners, conduits and related fittings, plus push-pull torch options for suitable soft-wire applications.</li>
        </ul>
      </div>
    </div>
    <div class="grid g2" style="margin-top:20px">
      <div>
        <h3>Typical lead time and MOQ guidance</h3>
        <p>Standard consumables and established front-end references generally have lower MOQs than application-specific bodies, modified fittings or custom quick-change hardware. New integrations should allow time for fit confirmation, first article inspection where applicable and an on-cell pilot before volume release. Repeat-order timing is quoted against the approved configuration; urgent freight does not replace technical validation.</p>
      </div>
      <div class="card">
        <h3>What to send us</h3>
        <p>Send the robot and torch models, PSF or other original references, front-end photos and dimensions, cleaning-station model, wire type and diameter, current and duty cycle, target tip position or TCP concern, quantities per cell and the number of cells.</p>
        <a class="btn" href="contact.html">Specify an automated cell</a>
      </div>
    </div>
  </div>
</section>

<section class="block" id="mro-service">
  <div class="wrap">
    <div class="section-head">
      <h2>4. MRO and service providers</h2>
      <p>For maintenance teams and repair providers managing mixed torch fleets, unpredictable failures and the cost of keeping both too little and too much stock.</p>
    </div>
    <div class="grid g2">
      <div class="card">
        <h3>What you typically need</h3>
        <ul style="margin-bottom:0">
          <li>The right spare for several torch families, including older or modified equipment with incomplete part records.</li>
          <li>A practical reorder plan based on wear rate and production criticality rather than catalogue size.</li>
          <li>Fast clarification when a failed part stops a torch, cell or repair job.</li>
          <li>Traceable batches and application-aware help when the same fault keeps returning.</li>
        </ul>
      </div>
      <div class="card">
        <h3>What WEWELDER provides</h3>
        <ul style="margin-bottom:0">
          <li><strong>Stock spare-parts planning</strong> using the installed torch list, consumption by part, lead-time usage and a safety buffer for line-stop items.</li>
          <li><strong>Emergency replacement support</strong>: we check the part reference, current availability and fastest confirmed production or shipping option; no universal dispatch time is promised before that check.</li>
          <li><strong>Batch traceability</strong> through part, lot and packing records, with applicable material and inspection records available as agreed for the order.</li>
          <li><strong>Technical support and troubleshooting guides</strong> for fit, contact-tip wear, porosity, overheating and wire-feed symptoms, using photos and operating conditions to narrow the cause.</li>
        </ul>
      </div>
    </div>
    <div class="grid g2" style="margin-top:20px">
      <div>
        <h3>Typical lead time and MOQ guidance</h3>
        <p>High-wear stock sizes are usually easier to order in smaller quantities than slow-moving, obsolete-interface or made-to-order parts. Emergency timing depends on stock, any required production and the courier or freight route, and is confirmed case by case. For recurring demand, a planned reorder point or scheduled release reduces reliance on urgent shipments.</p>
      </div>
      <div class="card">
        <h3>What to send us</h3>
        <p>For planning, send the torch fleet list, original part numbers, sizes, monthly usage, current stock and criticality. For a fault or urgent replacement, add the lot or packing label, clear photos, required quantity and destination, plus current, wire, gas and duty-cycle details where relevant.</p>
        <a class="btn" href="contact.html">Request spares or failure support</a>
      </div>
    </div>
    <p><a href="knowledge-stock-spares-planning.html">Read the spares-planning guide</a> &middot; <a href="knowledge-wire-feed-troubleshooting.html">Troubleshoot wire feed</a> &middot; <a href="knowledge-torch-overheating.html">Investigate torch overheating</a></p>
  </div>
</section>

<section class="block alt" id="custom-manufacturing">
  <div class="wrap">
    <div class="section-head">
      <h2>5. Custom manufacturing (ODM)</h2>
      <p>For customers developing a new torch-related component or converting a sample into a manufacturable, inspectable specification.</p>
    </div>
    <div class="grid g2">
      <div class="card">
        <h3>What you typically need</h3>
        <ul style="margin-bottom:0">
          <li>An engineering review that distinguishes functional dimensions from details that can be adjusted for stable production.</li>
          <li>A tooling route, realistic approval stages and evidence that the first part matches the agreed drawing.</li>
          <li>Material choices based on conductivity, wear, temperature, insulation and cost rather than a generic material label.</li>
          <li>A supplier able to combine machined and moulded torch-related components in one controlled programme.</li>
        </ul>
      </div>
      <div class="card">
        <h3>What WEWELDER provides</h3>
        <ul style="margin-bottom:0">
          <li><strong>Drawing review and feasibility analysis</strong> covering material, tolerances, threads, seats, bores, mating parts and features that may be difficult to hold repeatedly.</li>
          <li><strong>Tooling design and first article inspection</strong>, with tooling scope and cost quoted where needed and an FAI report before batch release.</li>
          <li><strong>Material selection guidance</strong>, for example E-Cu or CuCrZr for contact tips and suitable metal, finish or heat-resistant moulding options for the application.</li>
          <li><strong>Injection-moulded parts to specification</strong>, including insulators, handles and related components, produced through qualified partner capacity and checked against the agreed specification.</li>
        </ul>
      </div>
    </div>
    <div class="grid g2" style="margin-top:20px">
      <div>
        <h3>Typical lead time and MOQ guidance</h3>
        <p>Custom tooling, special raw material and moulding or packaging set-up normally increase both MOQ and initial project time. The quotation separates tooling, first article, pilot and recurring production rather than hiding them in one delivery promise. Tooling ownership, maintenance and change control are agreed in writing where applicable. Mass-production time starts only after the required technical and sample approvals.</p>
      </div>
      <div class="card">
        <h3>What to send us</h3>
        <p>Send the drawing and STEP model or a measurable sample, mating-part information, material or performance targets, operating environment, annual and first-lot quantities, target price and destination market. For moulded parts, include dimensions, appearance requirements and any temperature or dielectric requirement.</p>
        <a class="btn" href="contact.html">Request an ODM feasibility review</a>
      </div>
    </div>
    <p class="note">Injection moulding uses qualified partner capacity; standalone commercial mould-making is not offered. Material recommendations are confirmed against the actual application and specification, not treated as a performance guarantee without validation.</p>
  </div>
</section>

<section class="block" id="project-path">
  <div class="wrap">
    <div class="section-head">
      <h2>The six-step OEM / ODM project path</h2>
      <p>The project advances through explicit approval gates. The drawing, approved sample, packaging revision and inspection requirements become the reference for repeat orders.</p>
    </div>
    <div class="grid g3">
      <div class="card"><h3>1 &middot; Drawing review</h3><p>We review the drawing, STEP model, sample or original reference; confirm the interface, material and critical tolerances; and return feasibility questions or recommended changes with the quotation inputs.</p><p><strong>Gate:</strong> technical scope and specification agreed.</p></div>
      <div class="card"><h3>2 &middot; Tooling</h3><p>Where required, machining fixtures, forming tools or injection tooling are designed and quoted for the chosen process. Tooling cost, ownership, maintenance and timing are stated separately where applicable.</p><p><strong>Gate:</strong> tooling and inspection plan approved.</p></div>
      <div class="card"><h3>3 &middot; First article</h3><p>The first article is compared with the agreed drawing. Dimensions, thread and bore checks, photos and an FAI report are supplied as applicable before a production batch is authorised.</p><p><strong>Gate:</strong> customer sample or FAI approval.</p></div>
      <div class="card"><h3>4 &middot; Pilot</h3><p>A small production batch verifies process repeatability, fit or application performance, marking, pack quantity, labels and export packing before full-scale release.</p><p><strong>Gate:</strong> product and packing pilot accepted.</p></div>
      <div class="card"><h3>5 &middot; Mass production</h3><p>The locked specification is used for incoming checks, in-process inspection and final inspection. Critical dimensions are checked 100%; other characteristics follow the agreed sampling plan, with records maintained by lot.</p><p><strong>Gate:</strong> batch released against inspection requirements.</p></div>
      <div class="card"><h3>6 &middot; Shipping</h3><p>Neutral, private-label or WEWELDER packing is checked against the approved artwork and packing list. Export cartons, labels, shipping documents, named-place trade terms and transit method are confirmed before dispatch.</p><p><strong>Gate:</strong> packing and dispatch documents confirmed.</p></div>
    </div>
  </div>
</section>

<section class="block alt" id="commercial-basics">
  <div class="wrap">
    <div class="section-head">
      <h2>Commercial basics</h2>
      <p>Use these rules to plan an RFQ. They are guidance, not a universal price or delivery promise; the written quotation controls the order.</p>
    </div>
    <div class="table-wrap"><table>
      <thead><tr><th>Topic</th><th>How WEWELDER handles it</th><th>What to agree before ordering</th></tr></thead>
      <tbody>
        <tr><td><strong>MOQ</strong></td><td>Confirmed per item. Stock sizes, custom production and printed packaging have different minimums.</td><td>MOQ per part number, pack multiple, whether mixed items are allowed and any tooling or set-up quantity.</td></tr>
        <tr><td><strong>Lead time</strong></td><td>Stock availability, production working days, custom tooling, approval stages and transit are considered separately.</td><td>Starting point of the lead time, approval deadlines, production completion, shipping method and transit assumption.</td></tr>
        <tr><td><strong>Trade terms</strong></td><td>FOB Shanghai or Ningbo; EXW is available on request. Other arrangements must be scoped in the quotation.</td><td>The Incoterm, named place, freight payer, insurance and import-clearance responsibilities.</td></tr>
        <tr><td><strong>Payment</strong></td><td>Payment method, currency and schedule are confirmed in the quotation or proforma invoice.</td><td>Deposit and balance milestones where applicable, plus any separate tooling payment stage.</td></tr>
        <tr><td><strong>Samples</strong></td><td>Available on request. Sample cost, tooling if needed and freight are confirmed per case.</td><td>Sample reference, quantity, test criteria, approval authority and how the approved sample controls production.</td></tr>
      </tbody>
    </table></div>
    <p class="note">For a comparable quotation, state quantities by part number, packaging, delivery term and destination. A lead time without an approval starting point or freight assumption is not a complete delivery comparison.</p>
  </div>
</section>

<section class="block" id="private-label-process">
  <div class="wrap">
    <div class="section-head">
      <h2>Private label, from artwork to repeat order</h2>
      <p>Private label is a controlled product specification, not just a sticker on a box. Product identity, approved artwork, packing units and batch records stay linked.</p>
    </div>
    <div class="grid g3">
      <div class="card"><h3>1 &middot; Lock the product</h3><p>Confirm the WEWELDER item or custom drawing, customer SKU, dimensions, material, approved sample and cross-reference. Record which original brand references are for identification only.</p></div>
      <div class="card"><h3>2 &middot; Define the pack</h3><p>Agree neutral, customer-brand or WEWELDER packing; units per bag or box; kit contents; barcode and label data; carton marks; language and destination-market information.</p></div>
      <div class="card"><h3>3 &middot; Supply artwork and rights</h3><p>The customer supplies final logo and artwork files, legal or importer markings and the required label content, and confirms it has the right to use the supplied brand assets.</p></div>
      <div class="card"><h3>4 &middot; Approve the proof</h3><p>We prepare the applicable label, marking and carton proof for review. Part number, quantity, lot field, artwork revision and packing specification are approved before the packing run.</p></div>
      <div class="card"><h3>5 &middot; Produce and inspect</h3><p>The pilot verifies marking legibility, fit and pack contents where applicable. Production and final checks cover the product and the agreed appearance, label and packing requirements.</p></div>
      <div class="card"><h3>6 &middot; Control repeats and changes</h3><p>Repeat orders reference the approved item, sample and artwork revision. Drawing, material, label or pack changes are submitted for review rather than silently substituted.</p></div>
    </div>
    <p>If you sell into the EU or another regulated market, tell us at quotation stage. We confirm which product reports or documents are available; the customer remains responsible for its own importer, brand and market-compliance obligations.</p>
  </div>
</section>

<section class="block alt" id="quality-integration">
  <div class="wrap">
    <div class="section-head">
      <h2>Quality assurance built into the programme</h2>
      <p>Inspection starts at specification review and continues through repeat supply. The exact report set is agreed by part and order; WEWELDER does not claim certifications it does not hold.</p>
    </div>
    <div class="table-wrap"><table>
      <thead><tr><th>Control</th><th>How it is integrated</th><th>Typical evidence</th></tr></thead>
      <tbody>
        <tr><td><strong>Incoming and specification control</strong></td><td>Material grade and relevant incoming dimensions are checked against the agreed specification; mating interfaces and critical characteristics are identified before production.</td><td>Material certificate where applicable, incoming record, approved drawing or sample reference.</td></tr>
        <tr><td><strong>First article inspection (FAI)</strong></td><td>The first article is measured against the drawing, including applicable thread, bore and critical dimensions, before batch release.</td><td>FAI or dimensional report, photos and customer approval record.</td></tr>
        <tr><td><strong>In-process and final inspection</strong></td><td>Critical dimensions are checked during production and 100% at final inspection; appearance and packing use the agreed sampling approach.</td><td>Patrol or in-process record, final report and packing photos on request.</td></tr>
        <tr><td><strong>Batch records and traceability</strong></td><td>Part number, lot, quantity, production and inspection information are connected to the packing reference so an affected batch can be identified.</td><td>Batch or lot reference, packing label, inspection and applicable material records.</td></tr>
        <tr><td><strong>8D corrective action</strong></td><td>A complaint triggers containment and lot identification, root-cause review, corrective action and verification. A pilot batch is used where needed to verify the process change.</td><td>8D report covering containment, cause, action and verification evidence.</td></tr>
      </tbody>
    </table></div>
    <div class="grid g2" style="margin-top:20px">
      <div class="card"><h3>Quality documents for an RFQ</h3><p>List required FAI dimensions, material certificates, inspection reports, RoHS, REACH or EMC documents and any customer template before ordering. Reports are available on request for relevant product families; applicability is confirmed before you commit.</p><a class="btn ghost" href="quality.html">See quality control</a></div>
      <div class="card"><h3>What to send for an 8D or technical review</h3><p>Send the customer and WEWELDER part numbers, order and lot or packing label, affected and received quantities, defect photos or samples, and application conditions such as current, wire, gas and duty cycle. This supports containment and separates product, set-up and consumable-selection causes.</p><a class="btn ghost" href="contact.html">Send a quality concern</a></div>
    </div>
  </div>
</section>

<section class="cta">
  <div class="wrap">
    <h2>Start with a part list, drawing or sample</h2>
    <p>Tell us your customer type, torch model or original reference, target quantities, packaging and destination market. We will respond with the next technical questions and a quotation covering feasibility, MOQ, tooling where needed, samples and lead time.</p>
    <div class="actions"><a class="btn light" href="contact.html">Start an OEM / ODM project</a><a class="btn ghost" href="mailto:sales@weiching-tech.com" style="color:#fff;border-color:rgba(255,255,255,.6)">Email sales@weiching-tech.com</a></div>
  </div>
</section>`,
  schema: [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": SITE + "/capabilities.html#webpage",
      url: SITE + "/capabilities.html",
      name: "OEM and ODM capabilities for welding torches and consumables",
      description: "OEM/ODM welding torch and consumable programmes for equipment manufacturers, distributors, automation integrators, MRO providers and custom manufacturing customers.",
      inLanguage: "en",
      isPartOf: { "@id": SITE + "/#website" },
      about: { "@id": ORG_ID },
      mainEntity: {
        "@type": "ItemList",
        name: "WEWELDER OEM/ODM support by customer type",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Welding equipment manufacturers", url: SITE + "/capabilities.html#equipment-manufacturers" },
          { "@type": "ListItem", position: 2, name: "Industrial distributors", url: SITE + "/capabilities.html#industrial-distributors" },
          { "@type": "ListItem", position: 3, name: "Automation and robotics integrators", url: SITE + "/capabilities.html#automation-integrators" },
          { "@type": "ListItem", position: 4, name: "MRO and service providers", url: SITE + "/capabilities.html#mro-service" },
          { "@type": "ListItem", position: 5, name: "Custom manufacturing", url: SITE + "/capabilities.html#custom-manufacturing" }
        ]
      }
    },
    breadcrumbSchema([["Home", "index.html"], ["Capabilities", "capabilities.html"]])
  ]
});


/* -------------------------------- QUALITY --------------------------------- */
pages.push({
  path: "quality.html",
  nav: "Quality",
  title: "Welding torch quality control | WEWELDER",
  description: "Explore WEWELDER quality controls: four-stage inspection, CMM and optical measurement, test documents, traceability and 8D corrective-action support.",
  h1: "Quality control for welding torches and consumables",
  lead: "Documented controls from incoming material to shipment, with inspection records, batch traceability and clear evidence for each product family.",
  crumb: '<a href="index.html">Home</a> / Quality',
  body: `
<section class="block" id="management-system">
  <div class="wrap">
    <div class="section-head">
      <h2>Quality management system</h2>
      <p>WEWELDER uses process-based quality controls to turn drawings, specifications and customer requirements into repeatable production and inspection records.</p>
    </div>
    <div class="note"><strong>Certification wording matters.</strong> This site does not claim ISO 9001 or ISO 14001 certification. If your tender requires a management-system certificate, send the required standard and scope so its status can be confirmed before ordering.</div>
    <div class="grid g2">
      <div class="card">
        <h3>Requirement review and inspection planning</h3>
        <p>Customer drawings, specifications and inspection requirements should be identified before acceptance so the applicable inspection criteria and release records can be agreed for the order. Nonconforming-product disposition and corrective-action requirements are confirmed for the project.</p>
      </div>
      <div class="card">
        <h3>Environmental and compliance requests</h3>
        <p>Environmental and regulatory requirements are reviewed by product, material, destination market and application. Available product-specific reports are listed below; no environmental-management certification or blanket product coverage is implied.</p>
      </div>
      <div class="card">
        <h3>Quality policy and objectives</h3>
        <ul>
          <li>Meet the agreed drawing, specification and purchase requirements.</li>
          <li>Prevent defects at source rather than relying only on final sorting.</li>
          <li>Keep inspection results and material evidence linked to the supplied lot.</li>
          <li>Investigate problems, verify corrective action and share documented feedback.</li>
        </ul>
        <p>Objectives are reviewed against product and customer requirements; any project-specific targets are agreed rather than assumed.</p>
      </div>
      <div class="card">
        <h3>Document and record control</h3>
        <p>Drawing revisions, inspection standards, process instructions and customer requirements should be identified for the agreed order. Inspection reports, material certificates and disposition records can be linked to the supplied lot where required; record scope and retention are confirmed for the project.</p>
      </div>
    </div>
  </div>
</section>

<section class="block alt" id="inspection-process">
  <div class="wrap">
    <div class="section-head">
      <h2>Four-stage inspection process</h2>
      <p>Each gate has a defined purpose: stop unsuitable inputs, approve the setup, detect process drift and prevent nonconforming parts from shipping.</p>
    </div>
    <div class="table-wrap"><table>
      <thead><tr><th>Stage</th><th>Inspection scope</th><th>Records and disposition</th></tr></thead>
      <tbody>
        <tr>
          <td><strong>1. Incoming material inspection</strong></td>
          <td>Supplier and purchase-order identity, material grade and certificates, bar, tube, copper alloy, polymer or purchased-component condition, dimensions and visual condition. Threaded or critical bought-in parts are checked where specified.</td>
          <td>Incoming inspection sheet and linked material certificate. Accepted material is identified; suspect material is quarantined pending review, return or documented concession.</td>
        </tr>
        <tr>
          <td><strong>2. First article inspection (FAI)</strong></td>
          <td>Full dimensional verification against the current drawing, including critical bores, threads, lengths, profiles, geometry and surface requirements. Material and process details are reviewed for new parts, revisions and relevant setup changes.</td>
          <td>Full dimensional FAI report, drawing or ballooned reference where required, and measurement evidence. Production proceeds after the defined approval; failures return to setup and correction.</td>
        </tr>
        <tr>
          <td><strong>3. In-process patrol inspection</strong></td>
          <td>Critical dimensions and functional features at defined intervals, plus process settings, fixture condition, tool wear and operator checks. Frequency can be tightened after a change or nonconformance.</td>
          <td>Patrol inspection record with time, lot and measured results. Drift triggers adjustment or containment of parts made since the last accepted check.</td>
        </tr>
        <tr>
          <td><strong>4. Final inspection and release</strong></td>
          <td>100% inspection of drawing-defined critical dimensions; sampling for appearance, general features, marking, quantity, packaging and label accuracy using the agreed inspection plan.</td>
          <td>Final inspection report and packing evidence where required. Only released lots move to shipment; nonconforming product is segregated and dispositioned.</td>
        </tr>
      </tbody>
    </table></div>
    <p class="form-note">Critical characteristics, sample sizes and acceptance criteria are defined by the drawing, control plan or customer agreement. If your project requires a specific sampling standard or inspection level, state it in the RFQ.</p>
  </div>
</section>

<section class="block" id="testing-compliance">
  <div class="wrap">
    <div class="section-head">
      <h2>Testing and regulatory compliance evidence</h2>
      <p>Compliance is assessed by product, material, destination market and application. A report for one product family must not be treated as blanket coverage for every WEWELDER item.</p>
    </div>
    <div class="table-wrap"><table>
      <thead><tr><th>Requirement</th><th>How we handle it</th><th>Evidence available</th></tr></thead>
      <tbody>
        <tr><td><strong>RoHS</strong></td><td>Restriction of Hazardous Substances requirements are reviewed for applicable electrical products and material selections against the requested market scope and exemptions.</td><td>Relevant test reports or declarations are available on request. Confirm the exact part number, directive scope and report validity before ordering.</td></tr>
        <tr><td><strong>REACH</strong></td><td>Registration, Evaluation, Authorisation and Restriction of Chemicals requests are reviewed with material and supplier information, including the applicable Candidate List scope for SVHC communication.</td><td>Available supplier declarations, material information or test evidence can be provided for review; coverage is product- and revision-specific.</td></tr>
        <tr><td><strong>PFAS / PAFS queries and conflict minerals</strong></td><td>Tell us the exact reporting definition and template required. For conflict minerals, the requested scope may include CMRT or EMRT supplier due-diligence information; PFAS requests require the applicable substance list and threshold.</td><td>Available supplier statements and reporting information can be coordinated on request. We do not issue an unsupported blanket declaration.</td></tr>
        <tr><td><strong>EMC testing</strong></td><td>Electromagnetic compatibility applies only to relevant product families and configurations. Passive consumables and complete electrical assemblies must not be treated as having the same test scope.</td><td>EMC test reports are available on request for relevant product families. We will identify the tested model and configuration for your review.</td></tr>
        <tr><td><strong>CE marking awareness</strong></td><td>Where CE marking applies, the product, applicable EU legislation, technical documentation and conformity-assessment route must be defined. CE is not a generic quality certificate.</td><td>Ask for the applicable declaration and supporting documents for the exact product. Applicability and documentation are confirmed before supply.</td></tr>
        <tr><td><strong>IEC / EN standards awareness</strong></td><td>Applicable requirements from standards such as the IEC/EN 60974 series for arc-welding equipment are considered when relevant to the product and market. The exact part and edition are agreed at project review.</td><td>Available test evidence can be discussed per product. Additional third-party testing may be arranged by agreement; arrangement is not a claim that certification is already held.</td></tr>
      </tbody>
    </table></div>
    <div class="note"><strong>For tenders and audits:</strong> send the part number, destination country, required standard or directive, preferred laboratory and deadline. We will confirm which current reports or declarations are available, which apply only to another configuration, and what would require new testing.</div>
  </div>
</section>

<section class="block alt" id="measuring-equipment">
  <div class="wrap">
    <div class="section-head">
      <h2>Measuring and testing equipment</h2>
      <p>CMM and optical inspection are registered in-house capabilities. Measurement method, reporting scope and any equipment-calibration evidence must be confirmed for the exact part and drawing.</p>
    </div>
    <div class="table-wrap"><table>
      <thead><tr><th>Equipment or control</th><th>Typical use</th><th>Control applied</th></tr></thead>
      <tbody>
        <tr><td><strong>Coordinate measuring machine (CMM)</strong></td><td>Complex geometry, position, concentricity, profile and full dimensional reports for machined torch and consumable parts.</td><td>Drawing-based measurement program or method, identified results and recorded critical dimensions.</td></tr>
        <tr><td><strong>Optical comparator</strong></td><td>Projected profiles, small features, contours, radii and visual dimensional comparison where optical measurement is suitable.</td><td>Appropriate magnification and measurement method for the feature being checked.</td></tr>
        <tr><td><strong>Drawing-defined critical dimensions</strong></td><td>Critical bores, threads, lengths, profiles and geometry specified for the supplied part.</td><td>100% inspection of drawing-defined critical dimensions; the drawing and acceptance criteria define the measurement requirements.</td></tr>
      </tbody>
    </table></div>
  </div>
</section>

<section class="block" id="process-control">
  <div class="wrap">
    <div class="section-head">
      <h2>Process control and batch traceability</h2>
      <p>Controls follow the risk of the feature: prevent variation where possible, measure drift during production and preserve the evidence needed to isolate an affected lot.</p>
    </div>
    <div class="grid g2">
      <div class="card">
        <h3>PPAP and automotive documentation requests</h3>
        <p>If your project requires Production Part Approval Process documentation, state the PPAP level, customer-specific requirements and required submission records in the RFQ. WEWELDER will confirm whether the requested scope can be supported before order acceptance.</p>
        <p><strong>Scope note:</strong> This is an enquiry pathway, not a claim of existing PPAP capability or IATF 16949 certification.</p>
      </div>
      <div class="card">
        <h3>SPC and capability-study requests</h3>
        <p>If statistical process control or a capability study is required, provide the characteristics, sample plan, measurement method and acceptance criteria. Feasibility and the evidence to be supplied must be agreed in writing; this section does not claim that SPC is currently applied to every process.</p>
      </div>
      <div class="card">
        <h3>Tool wear monitoring</h3>
        <p>Tool condition is reviewed through patrol dimensions, surface condition, burrs and process feedback. Offsets, insert changes or tool replacement are recorded as applicable. A worn tool is treated as a process signal: affected parts since the last accepted check are identified rather than assumed good.</p>
      </div>
      <div class="card">
        <h3>Batch traceability</h3>
        <p>Lot identification links supplied goods to relevant production and inspection records. Depending on the product, the record can connect the material certificate, incoming lot, production date or work order, inspection results and packing label. Traceability depth and retention requirements are agreed for custom or regulated projects.</p>
      </div>
    </div>
  </div>
</section>

<section class="block alt" id="corrective-action">
  <div class="wrap">
    <div class="section-head">
      <h2>Corrective action: containment through verified prevention</h2>
      <p>Customer complaints are logged with the part number, lot or label, quantity, defect description and application conditions. The feedback loop connects containment, root-cause analysis, action and verification instead of stopping at replacement parts.</p>
    </div>
    <div class="grid g2">
      <div class="card"><h3>1. Contain</h3><p>Identify affected stock, work in process and shipped lots. Stop suspect shipment, sort or quarantine as needed, and agree urgent customer protection.</p></div>
      <div class="card"><h3>2. Find the root cause</h3><p>Review evidence and use 5-Why analysis with process, material, equipment, measurement and human-factor checks. Distinguish the occurrence cause from the reason the defect escaped detection.</p></div>
      <div class="card"><h3>3. Correct and verify</h3><p>Implement action against the confirmed cause, then verify effectiveness with a pilot batch, measurements, test evidence or subsequent production results. A completed action is not assumed effective without evidence.</p></div>
      <div class="card"><h3>4. Prevent recurrence and close the loop</h3><p>Update the control plan, work instruction, inspection method, maintenance or training where needed. Document the result and communicate the agreed feedback to the customer.</p></div>
    </div>
    <h3>8D problem-solving workflow</h3>
    <div class="table-wrap"><table>
      <thead><tr><th>Discipline</th><th>Output</th></tr></thead>
      <tbody>
        <tr><td><strong>D1 - Establish the team</strong></td><td>Responsible owner and the process, quality, technical and supplier resources needed for the problem.</td></tr>
        <tr><td><strong>D2 - Describe the problem</strong></td><td>What is wrong, where and when it occurred, which parts and lots are involved, how many are affected, and the requirement that was not met.</td></tr>
        <tr><td><strong>D3 - Contain</strong></td><td>Immediate actions, affected-lot boundaries, sorting or shipment controls and evidence that containment works.</td></tr>
        <tr><td><strong>D4 - Identify root and escape causes</strong></td><td>5-Why and supporting evidence identify why the defect occurred and why existing controls did not detect it.</td></tr>
        <tr><td><strong>D5 - Select permanent corrective actions</strong></td><td>Actions address the verified causes, with risks and side effects reviewed before implementation.</td></tr>
        <tr><td><strong>D6 - Implement and validate</strong></td><td>Implementation records plus inspection, test or production evidence demonstrate that the actions work.</td></tr>
        <tr><td><strong>D7 - Prevent recurrence</strong></td><td>Relevant drawings, PFMEA, control plans, instructions, maintenance, training and similar products or processes are reviewed.</td></tr>
        <tr><td><strong>D8 - Close and recognise</strong></td><td>The team confirms closure criteria, documents lessons learned and communicates completion with the customer as agreed.</td></tr>
      </tbody>
    </table></div>
    <div class="card">
      <h3>What to send with a complaint</h3>
      <p>Provide the purchase order and part number, lot or packing-label photo, affected quantity, clear defect photos or measurements, and when the issue was found. For welding performance issues, also include current, wire diameter and type, shielding gas, torch model, duty cycle and machine settings. This helps separate product, setup and consumable-selection causes and speeds up meaningful feedback.</p>
    </div>
  </div>
</section>

<section class="block" id="certifications-standards">
  <div class="wrap">
    <div class="section-head">
      <h2>Certifications and standards awareness</h2>
      <p>Marks and certificates apply only to the legal entity, manufacturing site, product model and scope printed on the document. We separate current evidence from something that may be arranged for a project.</p>
    </div>
    <div class="table-wrap"><table>
      <thead><tr><th>Item</th><th>Our position</th><th>What buyers should confirm</th></tr></thead>
      <tbody>
        <tr><td><strong>UL awareness</strong></td><td>For electrical components or assemblies, we can review whether a requested UL requirement applies and whether suitable recognised or listed components are available. No sitewide UL certification claim is made.</td><td>The exact UL category, required mark, component or end-product scope, and whether current documentary evidence is available. New evaluation or testing would need separate agreement.</td></tr>
        <tr><td><strong>CSA awareness</strong></td><td>Canadian market requirements are reviewed at quotation for the applicable product. CSA certification is not implied merely because a product can be supplied to Canada.</td><td>The required CSA or other accepted Canadian certification, exact model scope and current certificate or report. Alternatives must be accepted by the customer or authority having jurisdiction.</td></tr>
        <tr><td><strong>Additional certification or laboratory work</strong></td><td>Where technically feasible, product-specific third-party testing or certification can be discussed and arranged with an appropriate laboratory or scheme provider.</td><td>Samples, feasibility, scope, cost and timing must be confirmed before the order or tender commitment. Arranging an assessment is not the same as holding the resulting certificate.</td></tr>
      </tbody>
    </table></div>
    <div class="note"><strong>Our evidence promise:</strong> request the current document before making a compliance commitment. We will state what is held, which model or lot it covers, and what is not covered. We do not present standards awareness, a supplier declaration or a test quotation as a certification we hold.</div>
  </div>
</section>

<section class="cta"><div class="wrap"><h2>Need a quality document for a tender or audit?</h2><p>Send the part number, destination market and required report, declaration or standard. We will confirm the available evidence and any gaps before you commit.</p><div class="actions"><a class="btn light" href="contact.html">Request quality documents</a><a class="btn ghost" href="capabilities.html" style="color:#fff;border-color:rgba(255,255,255,.6)">Review OEM / ODM capabilities</a></div></div></section>`,
  schema: [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": SITE + "/quality.html#webpage",
      url: SITE + "/quality.html",
      name: "Quality control for welding torches and consumables",
      description: "Four-stage inspection, CMM and optical measurement, testing and compliance evidence, project controls, batch traceability and 8D corrective action at WEWELDER.",
      inLanguage: "en",
      isPartOf: { "@id": SITE + "/#website" },
      about: { "@id": SITE + "/#organization" },
    },
    breadcrumbSchema([["Home", ""], ["Quality", "quality.html"]]),
  ],
});


/* ----------------------- FORM-MAINTAINED CONTENT -------------------------- */
const CUSTOM = existsSync("data/content.json")
  ? JSON.parse(readFileSync("data/content.json", "utf8"))
  : { version: 1, guides: [], faqs: [] };
if (!Array.isArray(CUSTOM.guides)) CUSTOM.guides = [];
if (!Array.isArray(CUSTOM.faqs)) CUSTOM.faqs = [];

function inlineContent(value) {
  let text = escapeContent(value);
  text = text.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|[a-z0-9][a-z0-9-]*\.html)\)/g, '<a href="$2" rel="noopener">$1</a>');
  return text.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
}
function customTableCells(line) {
  return line.trim().replace(/^\||\|$/g, "").split("|").map((x) => x.trim());
}
function renderCustomBody(text) {
  const lines = String(text || "").replace(/\r/g, "").split("\n");
  let html = "", paragraph = [], list = "";
  const flushParagraph = () => { if (paragraph.length) { html += `<p>${inlineContent(paragraph.join(" "))}</p>`; paragraph = []; } };
  const flushList = () => { if (list) { html += `</${list}>`; list = ""; } };
  for (let i = 0; i < lines.length; i++) {
    const t = lines[i].trim();
    if (!t) { flushParagraph(); flushList(); continue; }
    if (t.startsWith("|") && i + 1 < lines.length && /^\|(?:\s*:?-+:?\s*\|)+$/.test(lines[i + 1].trim())) {
      flushParagraph(); flushList();
      html += `<div class="table-wrap"><table><thead><tr>${customTableCells(t).map((x) => `<th><span>${inlineContent(x)}</span></th>`).join("")}</tr></thead><tbody>`;
      i++;
      while (i + 1 < lines.length && lines[i + 1].trim().startsWith("|")) {
        i++;
        html += `<tr>${customTableCells(lines[i]).map((x) => `<td><span>${inlineContent(x)}</span></td>`).join("")}</tr>`;
      }
      html += "</tbody></table></div>";
      continue;
    }
    if (/^###\s+/.test(t)) { flushParagraph(); flushList(); html += `<h3>${inlineContent(t.replace(/^###\s+/, ""))}</h3>`; continue; }
    if (/^##\s+/.test(t)) { flushParagraph(); flushList(); html += `<h2>${inlineContent(t.replace(/^##\s+/, ""))}</h2>`; continue; }
    const bullet = t.match(/^-\s+(.+)/), numbered = t.match(/^\d+\.\s+(.+)/);
    if (bullet || numbered) {
      flushParagraph();
      const wanted = bullet ? "ul" : "ol";
      if (list !== wanted) { flushList(); html += `<${wanted}>`; list = wanted; }
      html += `<li>${inlineContent((bullet || numbered)[1])}</li>`;
      continue;
    }
    flushList(); paragraph.push(t);
  }
  flushParagraph(); flushList();
  return html;
}
const RELATED_LABELS = { "mig-consumables.html": "MIG consumables", "tig-torches.html": "TIG torches", "plasma-consumables.html": "Plasma consumables", "products.html": "All product categories" };

/* --------------------------------- GUIDES --------------------------------- */
pages.push({
  path: "guides.html",
  nav: "Guides",
  title: "Welding consumable guides - selection and troubleshooting",
  description: "Practical guides on MIG contact tips, liners, TIG gas lenses and plasma consumables: how to choose, when to replace and how to troubleshoot.",
  h1: "Guides",
  lead: "Selection and troubleshooting notes written from what we see in customer workshops.",
  crumb: '<a href="index.html">Home</a> / Guides',
  body: `
<section class="block">
  <div class="wrap prose">
    <p>Consumables fail for a small number of reasons, and most of them are visible before the weld goes bad. These guides start from the symptom and work back to the part.</p>
  </div>
  <div class="wrap" style="margin-top:28px">
    <div class="article-list">
      <a href="guide-mig-contact-tip.html"><strong>How to choose a MIG contact tip (and when to replace it)</strong><span>Bore size, thread, material, wear signs and cross-referencing an original number.</span></a>
      ${CUSTOM.guides.slice().reverse().map((g) => `<a href="guide-${escapeContent(g.slug)}.html"><strong>${escapeContent(g.title)}</strong><span>${escapeContent(g.lead)}</span></a>`).join("\n      ")}
      <a href="faq.html"><strong>Frequently asked questions</strong><span>MOQ, samples, trade terms, test reports and compatibility.</span></a>
    </div>
    <h2 style="margin-top:44px">From the knowledge base</h2>
    <div class="article-list">
      <a href="knowledge-mig-liners.html"><strong>MIG liners: steel, Teflon or aluminium</strong><span>How the wrong liner causes wire feed hesitation and bird-nesting.</span></a>
      <a href="knowledge-tig-consumables.html"><strong>TIG gas lens: is it worth it?</strong><span>When a gas lens improves coverage and when a standard collet body is enough.</span></a>
      <a href="knowledge-plasma-cut-quality.html"><strong>Plasma cut quality: dross, bevel and kerf</strong><span>Piercing height, moisture and orifice sizing - the causes of early failure.</span></a>
      <a href="knowledge-cross-reference-part-numbers.html"><strong>Cross-referencing an original part number</strong><span>What to send so the equivalent part is right the first time.</span></a>
    </div>
  </div>
</section>`,
  schema: [{ "@context": "https://schema.org", "@type": "CollectionPage", url: SITE + "/guides.html", name: "Guides" }],
});

/* ---------------------------- GUIDE ARTICLE -------------------------------- */
const ARTICLE_FAQ = [
  ["How often should a MIG contact tip be replaced?", "There is no fixed interval. Replace it when the bore is oval, when wire stubbing or burn-back starts, or when the arc becomes unstable. Under continuous production that can be daily; in light repair work a tip can last weeks."],
  ["Does a bigger bore make the wire feed easier?", "It hides a feed problem rather than fixing it. An oversized bore lets the wire wander, which causes arc instability and spatter. Match the bore to the wire diameter and fix the liner or drive rolls instead."],
  ["CuCrZr or E-Cu tips?", "CuCrZr (chromium-zirconium copper) keeps its hardness at higher temperatures, so it wears more slowly at high duty cycle. E-Cu (electrolytic copper) conducts better but softens sooner. For most production welding, CuCrZr is the better default."],
  ["How do I cross-reference an original part number?", "Send the original number, the torch model, the wire diameter and a photo or drawing with the thread and length dimensions. We match the interface and bore, then confirm the equivalent before quoting."],
];
pages.push({
  path: "guide-mig-contact-tip.html",
  nav: "Guides",
  title: "How to choose a MIG contact tip (and when to replace it)",
  description: "A practical guide to MIG contact tips: bore and thread sizing, CuCrZr vs E-Cu, wear signs, replacement timing and cross-referencing part numbers.",
  ogType: "article",
  h1: "How to choose a MIG contact tip (and when to replace it)",
  lead: "The contact tip is a small wear part that can disrupt the whole arc. Here is how to specify it and when to replace it.",
  crumb: '<a href="index.html">Home</a> / <a href="guides.html">Guides</a> / MIG contact tips',
  body: `
<section class="block">
  <div class="wrap prose">
    <p class="meta">By Eason Wang, WEWELDER &middot; Published 2026-12-04 &middot; 6 min read</p>
    <p>A MIG contact tip does two jobs: it carries the welding current into the wire, and it guides the wire to the arc. When it wears, both jobs get worse - the arc wanders, spatter increases, and eventually the wire stubs into the workpiece. Most wire-feed problems that get blamed on the machine are really a worn tip or a contaminated liner.</p>

    <h2>1. Match the bore to the wire, exactly</h2>
    <p>The bore should be the same nominal size as the wire: 0.8 mm wire, 0.8 mm bore. A tip that is one size up feels smoother for a day and then causes arc wander, because the wire no longer contacts the tip consistently. A tip that is undersized grips the wire and causes feed hesitation and burn-back.</p>
    <p>Measure the wire and confirm the consumable specification rather than relying only on the spool label. Wire diameter tolerance and surface condition both affect fit.</p>

    <h2>2. Get the thread and length right</h2>
    <p>Most MIG torches use an M6 or M8 thread. The thread alone is not enough: the tip length must match the diffuser seat, or the tip can sit in the wrong position inside the nozzle and affect gas coverage and arc stability.</p>
    <p>If you are replacing an original part, send the original number and the torch model. The number identifies the interface; the torch model confirms the seat depth.</p>

    <h2>3. Choose the material for the duty cycle</h2>
    <div class="table-wrap"><table>
      <thead><tr><th>Material</th><th>Conductivity</th><th>Wear resistance</th><th>Best for</th></tr></thead>
      <tbody>
        <tr><td>E-Cu (electrolytic copper)</td><td>Highest</td><td>Moderate</td><td>Light, intermittent work; low cost</td></tr>
        <tr><td>CuCrZr (chromium-zirconium copper)</td><td>High</td><td>High</td><td>Production welding, high duty cycle, robotic cells</td></tr>
      </tbody>
    </table></div>
    <p>CuCrZr costs more per piece and lasts longer in continuous work. In a repair shop that runs a few metres a day, E-Cu is often the economical choice. The mistake is buying E-Cu for a robot cell and replacing tips every shift.</p>

    <h2>4. Read the wear signs</h2>
    <ul>
      <li><strong>Oval bore.</strong> The wire has worn the bore in one direction; the arc will wander. Replace.</li>
      <li><strong>Spatter inside the tip.</strong> Usually a sign of burn-back or a poor gas seal. Clean or replace, and check the diffuser.</li>
      <li><strong>Blue or discoloured body.</strong> Overheating from a loose connection or too much current for the tip size.</li>
      <li><strong>Thread damage.</strong> Cross-threading during replacement; it will leak gas and loosen under heat.</li>
    </ul>

    <h2>5. Replace on condition, not on a calendar</h2>
    <p>Published replacement intervals are starting points. The real trigger is the weld: when spatter rises, the arc hisses, or the wire stubs, the tip is done. Keep a spare at the machine and change it before the weld fails, not after.</p>

    <h2>6. Cross-reference before you buy</h2>
    <p>Original part numbers belong to the torch maker. A supplier who prints them as their own product code is either copying or confusing you. The right process is: identify the interface and bore, match them to the equivalent, and confirm with a drawing or a sample. That is how we quote every cross-reference request.</p>

    <div class="note">Send us the original number, the torch model and the wire diameter. We will reply with the equivalent tip, the thread and length, and a quotation within one business day.</div>

    <h2>Frequently asked</h2>
    <div class="faq">
      ${ARTICLE_FAQ.map(([q, a]) => `<details><summary>${q}</summary><div class="a">${a}</div></details>`).join("\n      ")}
    </div>
    <p style="margin-top:30px"><a class="btn" href="contact.html">Request a contact tip quotation</a> <a class="btn ghost" href="mig-consumables.html">MIG consumables</a></p>
  </div>
</section>`,
  schema: [
    {
      "@context": "https://schema.org", "@type": "Article",
      headline: "How to choose a MIG contact tip (and when to replace it)",
      description: "Bore and thread sizing, CuCrZr vs E-Cu, wear signs, replacement timing and cross-referencing an original part number.",
      author: { "@type": "Person", name: "Eason Wang" },
      publisher: { "@id": ORG_ID },
      datePublished: "2026-12-04",
      dateModified: "2026-12-04",
      mainEntityOfPage: SITE + "/guide-mig-contact-tip.html",
    },
    breadcrumbSchema([["Home", ""], ["Guides", "guides.html"], ["MIG contact tip selection", "guide-mig-contact-tip.html"]]),
    faqSchema(ARTICLE_FAQ),
  ],
});

/* ---------------------- FORM-MAINTAINED GUIDE PAGES ----------------------- */
for (const g of CUSTOM.guides) {
  if (!g || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(g.slug || "") || !g.title || !g.description || !g.h1 || !g.body) continue;
  const file = `guide-${g.slug}.html`;
  if (pages.some((p) => p.path === file)) continue;
  const faqs = (Array.isArray(g.faqs) ? g.faqs : []).filter((f) => f && f.q && f.a).map((f) => [f.q, f.a]);
  const words = String(g.body).split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 200));
  const related = g.related && RELATED_LABELS[g.related]
    ? `<a class="btn ghost" href="${escapeContent(g.related)}">${escapeContent(RELATED_LABELS[g.related])}</a>` : "";
  const schemas = [
    {
      "@context": "https://schema.org", "@type": "Article",
      headline: g.title, description: g.description,
      author: { "@type": "Person", name: g.author || "Eason Wang" },
      publisher: { "@id": ORG_ID },
      datePublished: g.date, dateModified: g.modified || g.date,
      mainEntityOfPage: SITE + "/" + file,
    },
    breadcrumbSchema([["Home", ""], ["Guides", "guides.html"], [g.title, file]]),
  ];
  if (faqs.length) schemas.push(faqSchema(faqs));
  pages.push({
    path: file,
    nav: "Guides",
    title: g.title,
    description: g.description,
    ogType: "article",
    h1: escapeContent(g.h1),
    lead: escapeContent(g.lead),
    crumb: `<a href="index.html">Home</a> / <a href="guides.html">Guides</a> / ${escapeContent(g.title)}`,
    body: `
<section class="block">
  <div class="wrap prose">
    <p class="meta">By ${escapeContent(g.author || "Eason Wang")}, WEWELDER &middot; Published ${escapeContent(g.date)} &middot; ${minutes} min read</p>
    ${renderCustomBody(g.body)}
    <div class="note">Send your part list, torch model or original part number. We will confirm the equivalent, MOQ and lead time at quotation.</div>
    ${faqs.length ? `<h2>Frequently asked</h2><div class="faq">${faqs.map(([q, a]) => `<details><summary>${escapeContent(q)}</summary><div class="a">${escapeContent(a)}</div></details>`).join("\n")}</div>` : ""}
    <p style="margin-top:30px"><a class="btn" href="contact.html">${escapeContent(g.cta || "Request a quotation")}</a> ${related}</p>
  </div>
</section>`,
    schema: schemas,
  });
}

/* ---------------------------------- FAQ ----------------------------------- */
const FAQ = [
  ["What does WEWELDER manufacture?", "WEWELDER is the welding brand of Changzhou Weicheng Machinery Co., Ltd. We manufacture MIG, TIG and plasma welding torches, torch parts and consumables: contact tips, gas nozzles, diffusers, liners, insulators, back caps, collets, gas lenses, ceramic cups and torch bodies."],
  ["Where is the company based?", "Changzhou, Jiangsu, China. Our registered office is published on the About page, and production takes place at our workshop in Changzhou."],
  ["Which torch brands are your parts compatible with?", "Our parts are dimensionally compatible with common Binzel-, Tweco-, TBi-, ESAB-, Fronius-, Miller- and Lincoln-style torch systems. We are an independent brand and are not affiliated with those companies."],
  ["Do you sell original-brand parts?", "No. We supply WEWELDER-branded parts, neutral parts and private-label parts that fit the original interface. Original brands and part numbers belong to their owners."],
  ["What is the minimum order quantity?", "It depends on the item and whether it is a stock size or a custom production run. MOQ is confirmed per item in the quotation."],
  ["Can you match an original part number?", "Yes. Send the original number, the torch model and a photo or drawing with dimensions. We cross-reference the interface and bore and confirm the equivalent before quoting."],
  ["Do you provide samples?", "Samples are available on request. Cost and freight are confirmed per case; for custom parts, tooling may be required first."],
  ["What are your trade terms?", "FOB Shanghai or Ningbo as standard, with EXW available on request. Other terms can be discussed at quotation."],
  ["How fast do you quote?", "We aim to confirm availability, price and lead time within one business day."],
  ["Are test reports available?", "RoHS, REACH and EMC test reports can be provided on request for the relevant product families. We do not claim certifications we do not hold."],
  ["Can you produce under our brand?", "Yes. Private label and OEM production are core services: your logo on the part and packing, your carton artwork, and batch traceability."],
  ["Do you make custom parts?", "Yes, for OEM quantities. Send a drawing, a 3D model or a sample; we quote tooling separately where needed and provide a first-article report."],
  ["Do you supply complete torches or only parts?", "Both. We supply torch bodies, front ends and complete torch kits, as well as individual consumables."],
  ["Which markets do you ship to?", "We export to 25 countries across Europe, the Middle East, Southeast Asia, South America and North America."],
  ["How do I verify a genuine WEWELDER part?", "Check that the quotation comes from an @weiching-tech.com address, that the part carries a WEWELDER item code, and that the packing label shows the manufacturing company name. See the Brand page."],
  ["Is czwchg.com your website?", "No. We do not operate czwchg.com. Our official sites are weiching-tech.com and wewelder.com. See the Brand page for details."],
];
const ALL_FAQ = FAQ.slice();
for (const f of CUSTOM.faqs.filter((f) => f && f.question && f.answer)) {
  const index = ALL_FAQ.findIndex(([q]) => q.toLowerCase() === f.question.toLowerCase());
  if (index >= 0) ALL_FAQ[index] = [f.question, f.answer];
  else ALL_FAQ.push([f.question, f.answer]);
}
pages.push({
  path: "faq.html",
  nav: "FAQ",
  title: "FAQ - orders, compatibility, samples and documents",
  description: "Answers on WEWELDER welding products, compatibility, MOQ, samples, trade terms, test reports, private label and how to verify genuine parts.",
  h1: "Frequently asked questions",
  lead: "Short answers to the questions buyers ask before the first order.",
  crumb: '<a href="index.html">Home</a> / FAQ',
  body: `
<section class="block">
  <div class="wrap">
    <div class="faq">
      ${ALL_FAQ.map(([q, a]) => `<details><summary>${escapeContent(q)}</summary><div class="a">${escapeContent(a)}</div></details>`).join("\n      ")}
    </div>
    <p style="margin-top:28px">Still need an answer? <a href="contact.html">Send your question</a> - we reply within one business day.</p>
  </div>
</section>`,
  schema: [faqSchema(ALL_FAQ)],
});

/* -------------------------------- CONTACT --------------------------------- */
pages.push({
  path: "contact.html",
  nav: "",
  title: "Contact WEWELDER - request a quotation",
  description: "Contact Changzhou Weicheng Machinery Co., Ltd. for welding torch quotations. Email sales@weiching-tech.com or send a part list through the form.",
  h1: "Request a quotation",
  lead: "Send a part list, a drawing or the original part number. We confirm availability, price and lead time within one business day.",
  crumb: '<a href="index.html">Home</a> / Contact',
  body: `
<section class="block">
  <div class="wrap split">
    <div>
      <form class="rfq" action="mailto:sales@weiching-tech.com" method="POST" enctype="text/plain">
        <div class="row">
          <div><label for="name">Name *</label><input id="name" name="name" required autocomplete="name"></div>
          <div><label for="company">Company *</label><input id="company" name="company" required autocomplete="organization"></div>
        </div>
        <div class="row">
          <div><label for="email">Email *</label><input id="email" name="email" type="email" required autocomplete="email"></div>
          <div><label for="country">Country</label><input id="country" name="country" autocomplete="country-name"></div>
        </div>
        <div><label for="message">Part list / drawing reference *</label><textarea id="message" name="message" required placeholder="Torch model, part numbers, quantities, target market"></textarea></div>
        <button class="btn" type="submit">Send RFQ</button>
        <p class="form-note">Submitting opens your email app with the enquiry pre-filled. Attach drawings or photos before sending. We use your details only to answer this enquiry.</p>
      </form>
    </div>
    <div>
      <div class="card">
        <h3>Direct contact</h3>
        <p><strong>Email:</strong> <a href="mailto:sales@weiching-tech.com">sales@weiching-tech.com</a><br>
        <strong>Phone:</strong> <a href="tel:+8618505196937">+86 185 0519 6937</a><br>
        <strong>Hours:</strong> Monday-Friday, 09:00-18:00 (GMT+8)</p>
        <p><strong>Registered office</strong><br>Room 1503, Building 10, Xinghe City Garden Phase 6, Hutang Town, Wujin District, Changzhou, Jiangsu, China</p>
      </div>
      <div class="card" style="margin-top:18px">
        <h3>What to include</h3>
        <ul style="margin-bottom:0">
          <li>Torch model or machine type</li>
          <li>Original part numbers, if any</li>
          <li>Quantities and target price</li>
          <li>Destination market (for documents)</li>
          <li>Drawing or photo for custom parts</li>
        </ul>
      </div>
    </div>
  </div>
</section>`,
  schema: [{ "@context": "https://schema.org", "@type": "ContactPage", url: SITE + "/contact.html", name: "Contact WEWELDER", mainEntity: { "@id": ORG_ID } }],
});

/* --------------------------------- 404 ------------------------------------ */
pages.push({
  path: "404.html",
  noindex: true,
  title: "Page not found - WEWELDER",
  description: "The page you requested could not be found. Return to the WEWELDER home page or contact our sales team.",
  h1: "Page not found",
  lead: "The page you requested does not exist. It may have moved when we reorganised the site.",
  body: `
<section class="block"><div class="wrap prose">
  <p>Try one of these instead:</p>
  <ul>
    <li><a href="index.html">Home</a></li>
    <li><a href="products.html">Product categories</a></li>
    <li><a href="knowledge.html">Knowledge base</a></li>
    <li><a href="guides.html">Guides</a></li>
    <li><a href="contact.html">Contact sales</a></li>
  </ul>
</div></section>`,
});

/* ------------------------------ KNOWLEDGE BASE ----------------------------- */
const HERE_DIR = fileURLToPath(new URL(".", import.meta.url));
const KB_PATH = fileURLToPath(new URL("../../kb/", import.meta.url));

/* -------------------------------- PRODUCTS -------------------------------- */
// Insert after KB_PATH is declared. This block supersedes any earlier products.html page.
const PRODUCT_BASE_ROWS = JSON.parse(
  readFileSync(KB_PATH + "sources/brand_products.json", "utf8").replace(/^\uFEFF/, ""),
);
const PRODUCT_ESAB_PATH = KB_PATH + "sources/esab_products.json";
const PRODUCT_ESAB_ROWS = existsSync(PRODUCT_ESAB_PATH)
  ? JSON.parse(readFileSync(PRODUCT_ESAB_PATH, "utf8").replace(/^\uFEFF/, ""))
  : [];
if (!Array.isArray(PRODUCT_BASE_ROWS) || !Array.isArray(PRODUCT_ESAB_ROWS)) {
  throw new TypeError("Product source files must contain two-dimensional arrays");
}
// The dedicated ESAB file also carries the four original W050 rows for a standalone audit.
// Do not count those identical source records twice on the public Products page.
const PRODUCT_BASE_SIGNATURES = new Set(PRODUCT_BASE_ROWS.map((row) => JSON.stringify(row)));
const PRODUCT_ROWS = [
  ...PRODUCT_BASE_ROWS,
  ...PRODUCT_ESAB_ROWS.filter((row) => !PRODUCT_BASE_SIGNATURES.has(JSON.stringify(row))),
];

const WCH_DATA_PATH = "data/wch-cross-reference.json";
const WCH_DATA = existsSync(WCH_DATA_PATH)
  ? JSON.parse(readFileSync(WCH_DATA_PATH, "utf8").replace(/^\uFEFF/, ""))
  : { mappings: [], counts: {} };
const WCH_MAPPINGS = Array.isArray(WCH_DATA.mappings) ? WCH_DATA.mappings : [];
const WCH_BRANDS = [...new Set(WCH_MAPPINGS.map((item) => String(item.reference_brand || "")).filter(Boolean))]
  .sort((a, b) => a.localeCompare(b, "en"));

const PRODUCT_PROCESS_ORDER = ["MIG", "TIG", "Plasma"];
const PRODUCT_BRAND_MAP = new Map();
const PRODUCT_PROCESS_COUNTS = new Map();

for (const row of PRODUCT_ROWS) {
  if (!Array.isArray(row)) continue;
  const [partNumber = "", brand = "", process = "", , , , , , , chineseLabel = ""] = row.map((value) => String(value ?? "").trim());
  if (!partNumber || !brand) continue;
  if (!PRODUCT_BRAND_MAP.has(brand)) PRODUCT_BRAND_MAP.set(brand, []);
  PRODUCT_BRAND_MAP.get(brand).push({ partNumber, process, chineseLabel });
  PRODUCT_PROCESS_COUNTS.set(process, (PRODUCT_PROCESS_COUNTS.get(process) || 0) + 1);
}

const PRODUCT_BRANDS = [...PRODUCT_BRAND_MAP.entries()]
  .map(([brand, items]) => {
    const uniqueParts = new Map();
    for (const item of items) {
      const previous = uniqueParts.get(item.partNumber);
      if (!previous || (!previous.chineseLabel && item.chineseLabel)) uniqueParts.set(item.partNumber, item);
    }
    const parts = [...uniqueParts.values()].sort((a, b) => a.partNumber.localeCompare(b.partNumber, "en", { numeric: true }));
    const processes = [...new Set(items.map((item) => item.process).filter(Boolean))].sort((a, b) => {
      const aIndex = PRODUCT_PROCESS_ORDER.indexOf(a);
      const bIndex = PRODUCT_PROCESS_ORDER.indexOf(b);
      return (aIndex < 0 ? PRODUCT_PROCESS_ORDER.length : aIndex) - (bIndex < 0 ? PRODUCT_PROCESS_ORDER.length : bIndex) || a.localeCompare(b);
    });
    return {
      brand,
      count: items.length,
      processes,
      sampleParts: parts.slice(0, 6),
      chineseLabelCount: items.filter((item) => item.chineseLabel).length,
      searchText: [brand, ...parts.flatMap((item) => [item.partNumber, item.chineseLabel])]
        .join(" ")
        .toLocaleLowerCase("en-US")
        .normalize("NFKC"),
    };
  })
  .sort((a, b) => b.count - a.count || a.brand.localeCompare(b.brand));

const PRODUCT_MAJOR_BRANDS = PRODUCT_BRANDS.filter((group) => group.count >= 50);
const PRODUCT_OTHER_BRANDS = PRODUCT_BRANDS.filter((group) => group.count < 50);
const PRODUCT_EXTRA_PROCESSES = [...PRODUCT_PROCESS_COUNTS.keys()].filter((process) => process && !PRODUCT_PROCESS_ORDER.includes(process)).sort();
const PRODUCT_FILTER_PROCESSES = [...PRODUCT_PROCESS_ORDER, ...PRODUCT_EXTRA_PROCESSES];
const productNumber = (value) => Number(value).toLocaleString("en-US");

const renderProductBrandCard = (group) => `      <article class="card" id="brand-${escapeContent(group.brand.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""))}" data-brand-card data-processes="${escapeContent(group.processes.join(" "))}" data-search="${escapeContent(group.searchText)}">
        <h3>${escapeContent(group.brand)}</h3>
        <p><strong>${productNumber(group.count)}</strong> cross-reference ${group.count === 1 ? "entry" : "entries"}</p>
        <div aria-label="Processes covered">${group.processes.map((process) => `<span class="tag">${escapeContent(process)}</span>`).join("")}</div>
        <h4>Sample source/reference numbers</h4>
        <ul>
          ${group.sampleParts.map((item) => `<li><code>${escapeContent(item.partNumber)}</code>${item.chineseLabel ? ` <span lang="zh-CN">${escapeContent(item.chineseLabel)}</span>` : ""}</li>`).join("\n          ")}
        </ul>
        <p class="form-note">Chinese labels available for ${productNumber(group.chineseLabelCount)} of ${productNumber(group.count)} entries. Samples are for identification, not a compatibility claim.</p>
      </article>`;

const renderProductBrandSection = (id, title, description, groups, alt = false) => groups.length ? `
<section class="block${alt ? " alt" : ""}" id="${id}" data-brand-group>
  <div class="wrap">
    <div class="section-head">
      <h2>${escapeContent(title)}</h2>
      <p>${escapeContent(description)}</p>
    </div>
    <div class="grid g3">
      ${groups.map(renderProductBrandCard).join("\n")}
    </div>
  </div>
</section>` : "";

// Avoid duplicate products.html entries when this block is pasted after the original page.
const PRODUCT_LEGACY_PAGE_INDEX = pages.findIndex((item) => item.path === "products.html");
if (PRODUCT_LEGACY_PAGE_INDEX !== -1) pages.splice(PRODUCT_LEGACY_PAGE_INDEX, 1);

pages.push({
  path: "products.html",
  nav: "Products",
  title: "Welding torch parts and brand cross-reference index",
  description: `Search ${productNumber(PRODUCT_ROWS.length)} MIG, TIG, plasma and PPE part references across ${PRODUCT_BRANDS.length} brands. Find WCH cross-reference IDs, Chinese labels, processes and source documents.`,
  h1: "Products and brand cross-reference index",
  lead: `Browse ${productNumber(PRODUCT_ROWS.length)} part references from ${PRODUCT_BRANDS.length} brands across MIG, TIG and plasma welding, then send us the part number you need to match.`,
  crumb: '<a href="index.html">Home</a> / Products',
  body: `
<section class="block alt">
  <div class="wrap">
    <div class="grid g4">
      <div class="stat"><b>${productNumber(PRODUCT_ROWS.length)}</b><span>parts in the cross-reference index</span></div>
      <div class="stat"><b>${productNumber(WCH_MAPPINGS.length)}</b><span>WCH references for MIG and TIG</span></div>
      <div class="stat"><b>${productNumber(PRODUCT_BRANDS.length)}</b><span>brands represented</span></div>
      <div class="stat"><b>${PRODUCT_PROCESS_ORDER.length}</b><span>welding processes: MIG, TIG and plasma</span></div>
    </div>
  </div>
</section>

<section class="block">
  <div class="wrap">
    <div class="section-head"><h2>Product categories</h2><p>Start with the WEWELDER product family, or use the brand index below to find an original part reference.</p></div>
    <div class="grid g3">
      ${CATS.map(([href, title, text]) => `<a class="card" href="${href}"><h3>${escapeContent(title)}</h3><p>${escapeContent(text)}</p><span class="more">View category &rarr;</span></a>`).join("\n      ")}
    </div>
  </div>
</section>

<!-- FEATURED_PRODUCTS -->

<section class="block alt" id="process-index">
  <div class="wrap">
    <div class="section-head">
      <h2>Browse by welding process</h2>
      <p>Counts show source entries for each welding process. A part number can appear under more than one brand.</p>
    </div>
    <div class="grid g3">
      ${PRODUCT_PROCESS_ORDER.map((process) => {
        const count = PRODUCT_PROCESS_COUNTS.get(process) || 0;
        const brandCount = PRODUCT_BRANDS.filter((group) => group.processes.includes(process)).length;
        return `<article class="card"><h3>${escapeContent(process)}</h3><p><strong>${productNumber(count)}</strong> part references from <strong>${productNumber(brandCount)}</strong> brands</p><a class="more" href="#brand-search">Search ${escapeContent(process)} parts &rarr;</a></article>`;
      }).join("\n      ")}
    </div>
    ${PRODUCT_EXTRA_PROCESSES.length ? `<p class="note" style="margin-top:24px">The ${productNumber(PRODUCT_ROWS.length)}-entry source also includes ${PRODUCT_EXTRA_PROCESSES.map((process) => `${productNumber(PRODUCT_PROCESS_COUNTS.get(process))} ${escapeContent(process)} accessory references`).join(" and ")}. These remain searchable in the brand index but are not counted as welding processes.</p>` : ""}
  </div>
</section>

<section class="block" id="wch-search">
  <div class="wrap">
    <div class="section-head">
      <h2>Find a WEWELDER WCH reference</h2>
      <p>Search ${productNumber(WCH_MAPPINGS.length)} deterministic MIG and TIG cross-references by source/reference number, WCH reference, brand or product name. Number basis is shown for every result; catalogue SKU fallbacks are not verified OEM part numbers.</p>
    </div>
    <div class="warn"><strong>Identification, not automatic fit approval.</strong> A WCH reference is a stable WEWELDER index number for sourcing and discussion. It does not claim stock, a released production SKU or verified form-fit-function compatibility. Engineering verification is required before ordering.</div>
    <form class="rfq catalog-toolbar" id="wch-filters" role="search" style="max-width:none" novalidate>
      <div class="row">
        <div>
          <label for="wch-search-input">WCH or original part number</label>
          <input id="wch-search-input" type="search" placeholder="For example: 10N23, 0366.315.880 or WCH-TIG" autocomplete="off" spellcheck="false">
        </div>
        <div>
          <label for="wch-process-filter">Process</label>
          <select id="wch-process-filter"><option value="">MIG and TIG</option><option value="MIG">MIG</option><option value="TIG">TIG</option></select>
        </div>
      </div>
      <div>
        <label for="wch-brand-filter">Reference brand</label>
        <select id="wch-brand-filter"><option value="">All reference brands</option>${WCH_BRANDS.map((brand) => `<option value="${escapeContent(brand)}">${escapeContent(brand)}</option>`).join("")}</select>
      </div>
    </form>
    <p class="data-downloads">Machine-readable data: <a href="data/wch-cross-reference.csv">Download CSV</a> · <a href="data/wch-cross-reference.json">JSON for GPT and developers</a></p>
    <p id="wch-results-status" role="status" aria-live="polite">Enter a part number or choose a filter to search the WCH index.</p>
    <div class="table-wrap" id="wch-results-wrap">
      <table>
        <thead><tr><th>WCH reference</th><th>Reference brand</th><th>Source / reference number</th><th>Process</th><th>Product and verification</th></tr></thead>
        <tbody id="wch-results-body"><tr><td colspan="5">The full index stays in the linked JSON and CSV files. Search results appear here without sending your query to a third party.</td></tr></tbody>
      </table>
    </div>
    <div class="catalog-pagination" id="wch-pagination">
      <button class="btn ghost" id="wch-prev" type="button" disabled>Previous</button>
      <span id="wch-page-status" aria-live="polite">Page 1</span>
      <button class="btn ghost" id="wch-next" type="button" disabled>Next</button>
    </div>
    <noscript><p class="note">JavaScript is disabled. Use the CSV or JSON download above to search all WCH references.</p></noscript>
  </div>
</section>

<section class="block" id="brand-search">
  <div class="wrap">
    <div class="section-head">
      <h2>Browse brands in the source library</h2>
      <p>Filter brand cards by any indexed part number. For a row-level WCH match and downloadable result, use the WCH search above.</p>
    </div>
    <div class="note" style="margin-bottom:24px"><strong>Cross-reference identification only.</strong> Third-party brand names, part numbers and trademarks belong to their respective owners and are used only to identify the requested reference. WEWELDER&reg; is not affiliated with, endorsed by, or sponsored by these companies. Confirm dimensions and compatibility before ordering.</div>
    <form class="rfq" id="product-filters" role="search" style="max-width:none" novalidate>
      <div class="row">
        <div>
          <label for="product-search">Brand name or part number</label>
          <input id="product-search" type="search" placeholder="For example: Trafimet, 10N23 or 导电嘴" autocomplete="off" spellcheck="false">
        </div>
        <div>
          <label for="product-process">Process</label>
          <select id="product-process">
            <option value="">All processes</option>
            ${PRODUCT_FILTER_PROCESSES.map((process) => `<option value="${escapeContent(process)}">${escapeContent(process)}</option>`).join("\n            ")}
          </select>
        </div>
      </div>
    </form>
    <p id="product-search-status" role="status" aria-live="polite" style="margin-top:16px">Showing all ${PRODUCT_BRANDS.length} brands.</p>
    <p class="note" id="product-no-results" hidden>No brands or part numbers match these filters. Try a shorter part number or clear the process filter.</p>
  </div>
</section>

${renderProductBrandSection("major-brands", "Major brands", "Brands with 50 or more indexed product entries, ordered by entry count.", PRODUCT_MAJOR_BRANDS, true)}
${renderProductBrandSection("other-brands", "Other brands", "Brands with fewer than 50 indexed product entries, ordered by entry count.", PRODUCT_OTHER_BRANDS)}

<section class="block alt" id="automation">
  <div class="wrap split">
    <div>
      <h2>Automation and robotic</h2>
      <p>Automated welding puts different demands on a torch: repeatable TCP, cooling, wire feed stability and quick replacement. We supply robotic torch bodies and front-end parts compatible with common PSF-style systems, plus spares for cleaning stations.</p>
      <ul><li>Robotic and push-pull torch bodies</li><li>PSF-style front ends, nozzles and tips</li><li>Wire-feed conduits and liners</li><li>Cleaning-station consumables and spares</li></ul>
    </div>
    <div class="card"><h3>Typical request</h3><p>Send the torch model, wire diameter, duty cycle and a photo of the front end. We reply with the compatible assembly and a spare-parts list.</p><a class="btn ghost" href="contact.html">Send details</a></div>
  </div>
</section>

<section class="block" id="cables">
  <div class="wrap split">
    <div>
      <h2>Welding cables</h2>
      <p>Welding current needs the right cable cross-section and a crimp that survives flexing. Cable assemblies, lugs, connectors and protective sleeving are specified to suit the torch and application.</p>
      <ul><li>Copper and aluminium conductors</li><li>Crimp lugs and quick connectors</li><li>Protective sleeving</li><li>Made to length</li></ul>
    </div>
    <div class="card"><h3>How to specify</h3><p>Tell us the current, cable length, connector type and whether the cable is dragged or fixed. We confirm the cross-section and the crimp before production.</p><a class="btn ghost" href="contact.html">Specify a cable</a></div>
  </div>
</section>

<section class="block" id="injection">
  <div class="wrap split">
    <div>
      <h2>Injection-moulded parts</h2>
      <p>Insulators, handles and related moulded components are supplied to drawing for torch and consumable applications. Production is supported by qualified partner capacity; commercial mould-making services are not offered.</p>
    </div>
    <div class="card"><h3>What to send</h3><p>Send a drawing or sample, the material requirement, target quantity and application. We confirm feasibility and MOQ at quotation.</p><a class="btn ghost" href="contact.html">Specify a moulded part</a></div>
  </div>
</section>

<section class="block alt" id="oem">
  <div class="wrap split">
    <div>
      <h2>Private label and OEM</h2>
      <p>Distributors and equipment makers sell under their own name. We produce to your drawing or to the original part specification, label with your brand, and pack to your carton artwork.</p>
      <ul><li>Your logo on tip, nozzle and packing</li><li>Neutral packing for resale</li><li>Custom carton and label artwork</li><li>Batch traceability and inspection records</li></ul>
    </div>
    <div class="card"><h3>What we need</h3><p>A drawing or sample, the material or a reference part, target quantity, label artwork and the destination market (for packaging and documentation requirements).</p><a class="btn ghost" href="capabilities.html">See the OEM process</a></div>
  </div>
</section>

<section class="cta">
  <div class="wrap">
    <h2>Found a reference or still not sure?</h2>
    <p>Send a photo, a drawing or the original part number. We will identify it, cross-reference it and quote the equivalent.</p>
    <div class="actions"><a class="btn light" href="contact.html">Request a quotation</a><a class="btn ghost" href="${mainLink("", "products-catalogue")}" style="color:#fff;border-color:rgba(255,255,255,.6)">Official product catalogue</a></div>
  </div>
</section>
<script src="assets/wch-search.js" defer></script>
<script>
(() => {
  const form = document.getElementById("product-filters");
  const search = document.getElementById("product-search");
  const process = document.getElementById("product-process");
  const status = document.getElementById("product-search-status");
  const noResults = document.getElementById("product-no-results");
  const cards = Array.from(document.querySelectorAll("[data-brand-card]"));
  const groups = Array.from(document.querySelectorAll("[data-brand-group]"));
  if (!form || !search || !process || !status || !noResults) return;

  form.addEventListener("submit", (event) => event.preventDefault());
  const filterBrands = () => {
    const query = search.value.trim().toLocaleLowerCase("en-US").normalize("NFKC");
    const terms = query.split(/\\s+/).filter(Boolean);
    const selectedProcess = process.value;
    let visible = 0;

    for (const card of cards) {
      const searchText = card.getAttribute("data-search") || "";
      const processes = (card.getAttribute("data-processes") || "").split(" ");
      const matches = terms.every((term) => searchText.includes(term)) && (!selectedProcess || processes.includes(selectedProcess));
      card.hidden = !matches;
      if (matches) visible += 1;
    }
    for (const group of groups) {
      group.hidden = !Array.from(group.querySelectorAll("[data-brand-card]")).some((card) => !card.hidden);
    }
    status.textContent = query || selectedProcess ? "Showing " + visible + " of " + cards.length + " brands." : "Showing all " + cards.length + " brands.";
    noResults.hidden = visible !== 0;
  };

  search.addEventListener("input", filterBrands);
  process.addEventListener("change", filterBrands);
  filterBrands();
})();
</script>`,
  schema: [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": SITE + "/products.html#collection",
      url: SITE + "/products.html",
      name: "Welding torch parts and brand cross-reference index",
      description: `A searchable index of ${productNumber(PRODUCT_ROWS.length)} source references across ${PRODUCT_BRANDS.length} brands, including ${productNumber(WCH_MAPPINGS.length)} WCH MIG and TIG identification mappings.`,
      inLanguage: "en",
      isPartOf: { "@id": SITE + "/#website" },
      about: { "@id": ORG_ID },
      mainEntity: {
        "@type": "ItemList",
        name: "Brands represented in the cross-reference index",
        numberOfItems: PRODUCT_BRANDS.length,
        itemListOrder: "https://schema.org/ItemListUnordered",
        itemListElement: PRODUCT_BRANDS.map((group, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: group.brand,
        })),
      },
    },
    breadcrumbSchema([["Home", ""], ["Products", "products.html"]]),
  ],
});


const TYPE_LABELS = {
  entity: "Company",
  process: "Company practice",
  product: "Product",
  selection: "Selection",
  compatibility: "Compatibility",
  troubleshooting: "Troubleshooting",
  buying: "Buying",
};
const KB_ENTRIES = [];
const kbEntriesDir = KB_PATH + "entries";
if (existsSync(kbEntriesDir)) {
  for (const file of readdirSync(kbEntriesDir).filter((f) => f.endsWith(".md")).sort()) {
    const raw = readFileSync(kbEntriesDir + "/" + file, "utf8").replace(/\r/g, "");
    const split = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
    if (!split) { console.log("kb: skip (no frontmatter)", file); continue; }
    const fm = {};
    for (const line of split[1].split("\n")) {
      const i = line.indexOf(":");
      if (i > 0) fm[line.slice(0, i).trim()] = line.slice(i + 1).trim();
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(fm.id || "") || !fm.title || !fm.description || !fm.h1) {
      console.log("kb: skip (invalid frontmatter)", file);
      continue;
    }
    KB_ENTRIES.push({ ...fm, body: split[2] });
  }
}
const KB_BY_FILE = new Map(KB_ENTRIES.map((e) => ["knowledge-" + e.id + ".html", e]));
const KB_RELATED_LABELS = {
  "about.html": "About us",
  "brand.html": "Brand and trademarks",
  "capabilities.html": "Capabilities",
  "catalog.html": "Product catalogue",
  "company.html": "Company profile",
  "contact.html": "Contact",
  "faq.html": "Buyer FAQ",
  "glossary.html": "Glossary",
  "guides.html": "Guides",
  "knowledge.html": "Knowledge base",
  "mig-consumables.html": "MIG consumables",
  "plasma-consumables.html": "Plasma consumables",
  "products.html": "Product categories",
  "quality.html": "Quality",
  "tig-torches.html": "TIG torches",
  "guide-mig-contact-tip.html": "MIG contact tip guide",
};
const kbLabel = (target) => {
  if (KB_BY_FILE.has(target)) return KB_BY_FILE.get(target).title;
  if (KB_RELATED_LABELS[target]) return KB_RELATED_LABELS[target];
  const known = pages.find((x) => x.path === target);
  return known ? known.title.replace(/\s+[-\u2013|].*$/, "") : target;
};
const kbLinkExists = (target) =>
  KB_BY_FILE.has(target) || target === "glossary.html" || target === "knowledge.html" || existsSync(target) || pages.some((p) => p.path === target);

for (const entry of KB_ENTRIES) {
  const file = "knowledge-" + entry.id + ".html";
  if (pages.some((p) => p.path === file)) continue;
  const related = String(entry.related || "")
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s && s !== file && kbLinkExists(s));
  const relatedHtml = related.length
    ? `<div class="kb-related"><h2>Related</h2><ul>${related.map((r) => `<li><a href="${r}">${escapeContent(kbLabel(r))}</a></li>`).join("")}</ul></div>`
    : "";
  const updated = entry.updated || "2026-12";
  pages.push({
    path: file,
    nav: "Knowledge",
    title: entry.title,
    description: entry.description,
    ogType: "article",
    h1: escapeContent(entry.h1),
    lead: escapeContent(entry.lead || ""),
    crumb: `<a href="index.html">Home</a> / <a href="knowledge.html">Knowledge</a> / ${escapeContent(entry.title)}`,
    body: `
<section class="block">
  <div class="wrap prose">
    <p class="meta">${escapeContent(TYPE_LABELS[entry.type] || "Knowledge")} &middot; Updated ${escapeContent(updated)}</p>
    ${renderCustomBody(entry.body)}
    ${relatedHtml}
    <p style="margin-top:30px"><a class="btn" href="contact.html">Send your part list</a> <a class="btn ghost" href="knowledge.html">Knowledge base</a></p>
  </div>
</section>`,
    schema: [
      {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: entry.title,
        description: entry.description,
        author: { "@type": "Person", name: "Eason Wang" },
        publisher: { "@id": ORG_ID },
        datePublished: "2026-12-07",
        dateModified: updated,
        mainEntityOfPage: SITE + "/" + file,
        keywords: entry.keywords || "",
      },
      breadcrumbSchema([["Home", ""], ["Knowledge", "knowledge.html"], [entry.title, file]]),
    ],
  });
}

const KB_GROUPS = Object.keys(TYPE_LABELS).filter((t) => KB_ENTRIES.some((e) => e.type === t));
const kbCard = (e) =>
  `<a class="card" href="knowledge-${e.id}.html"><h3>${escapeContent(e.title)}</h3><p>${escapeContent(e.description)}</p><span class="more">Read &rarr;</span></a>`;

pages.push({
  path: "knowledge.html",
  nav: "Knowledge",
  title: "Welding knowledge base - torches, consumables, repair",
  description: "WEWELDER knowledge base: how MIG, TIG and plasma torches and consumables work, how to select, troubleshoot and buy them, and how to check compatibility.",
  h1: "Welding knowledge base",
  lead: "Technical notes on torch parts, consumables, troubleshooting and buying - written from what we see in customer workshops.",
  crumb: '<a href="index.html">Home</a> / Knowledge',
  body: `
<section class="block">
  <div class="wrap prose">
    <p>These articles describe how the parts work and how they fail, so a buyer, a welding engineer or a maintenance planner can specify the right item and recognise wear before it becomes a defect. They are general technical notes, not a substitute for the torch maker's instructions or the welding procedure.</p>
  </div>
</section>
${KB_GROUPS.map((type) => `<section class="block${type === "product" ? " alt" : ""}">
  <div class="wrap">
    <div class="section-head"><h2>${escapeContent(TYPE_LABELS[type])}</h2><p>${escapeContent(KB_ENTRIES.filter((e) => e.type === type).map((e) => e.title).join("; "))}</p></div>
    <div class="grid g3">
      ${KB_ENTRIES.filter((e) => e.type === type).map(kbCard).join("\n      ")}
    </div>
  </div>
</section>`).join("\n")}
<section class="block">
  <div class="wrap">
    <div class="article-list">
      <a href="glossary.html"><strong>Welding glossary</strong><span>MIG, TIG, plasma and torch-part terms explained in one place.</span></a>
      <a href="faq.html"><strong>Buyer questions</strong><span>MOQ, samples, trade terms, test reports and compatibility.</span></a>
      <a href="guides.html"><strong>Guides</strong><span>Selection and troubleshooting guides for consumables.</span></a>
    </div>
    <div class="note">Machine-readable index: <a href="data/knowledge.json">data/knowledge.json</a>. Plain-text summary for AI systems: <a href="llms.txt">llms.txt</a>.</div>
  </div>
</section>`,
  schema: [
    { "@context": "https://schema.org", "@type": "CollectionPage", url: SITE + "/knowledge.html", name: "Welding knowledge base", hasPart: KB_ENTRIES.map((e) => ({ "@type": "Article", headline: e.title, url: SITE + "/knowledge-" + e.id + ".html" })) },
    breadcrumbSchema([["Home", ""], ["Knowledge", "knowledge.html"]]),
  ],
});

/* --------------------------------- GLOSSARY -------------------------------- */
const GLOSSARY = existsSync(KB_PATH + "glossary.json") ? JSON.parse(readFileSync(KB_PATH + "glossary.json", "utf8")) : { terms: [] };
const GLOSSARY_TERMS = (GLOSSARY.terms || []).filter((t) => t && t.term && t.definition).sort((a, b) => a.term.localeCompare(b.term));
const glossaryMarkdown = [
  "| Term | Also known as | Definition |",
  "|---|---|---|",
  ...GLOSSARY_TERMS.map((t) => `| **${t.term}** | ${t.aka || ""} | ${t.definition} |`),
].join("\n");
pages.push({
  path: "glossary.html",
  nav: "Knowledge",
  title: "Welding glossary - MIG, TIG and plasma terms",
  description: "A welding glossary for buyers and engineers: MIG, TIG and plasma processes, torch parts, consumables, defects and trade terms, defined in plain English.",
  h1: "Welding glossary",
  lead: "Terms used across this site, defined in the sense a welding buyer or engineer would use them.",
  crumb: '<a href="index.html">Home</a> / <a href="knowledge.html">Knowledge</a> / Glossary',
  body: `
<section class="block">
  <div class="wrap prose">
    <p>${GLOSSARY_TERMS.length} terms covering the processes, the torch parts, the consumables, the defects and the buying vocabulary used elsewhere in the knowledge base.</p>
    ${renderCustomBody(glossaryMarkdown)}
    <div class="note">Part of the <a href="knowledge.html">welding knowledge base</a>. Where a term has a more detailed article, the article is linked from the relevant section.</div>
  </div>
</section>`,
  schema: [
    { "@context": "https://schema.org", "@type": "DefinedTermSet", name: "WEWELDER welding glossary", url: SITE + "/glossary.html", hasDefinedTerm: GLOSSARY_TERMS.map((t) => ({ "@type": "DefinedTerm", name: t.term, description: t.definition })) },
    breadcrumbSchema([["Home", ""], ["Knowledge", "knowledge.html"], ["Glossary", "glossary.html"]]),
  ],
});

mkdirSync("data", { recursive: true });

/* ----------------------------- COMPANY PROFILE ----------------------------- */
const COMPANY = existsSync(KB_PATH + "company.json") ? JSON.parse(readFileSync(KB_PATH + "company.json", "utf8")) : null;
const CATALOG = existsSync(KB_PATH + "catalog.json") ? JSON.parse(readFileSync(KB_PATH + "catalog.json", "utf8")) : null;

if (COMPANY) {
  const shown = (COMPANY.identity || []).filter((f) => f && f.value && f.allowed);
  const aboutParas = ((COMPANY.about || {}).paragraphs || []).filter(Boolean);
  const modelLines = ((COMPANY.products || {}).modelLines || []).filter(Boolean);
  const applications = ((COMPANY.products || {}).applications || []).filter((a) => a && a.industry);
  const publishedCases = (COMPANY.cases || []).filter((c) => c && c.title && c.status === "case");
  const channels = [...(COMPANY.social || []).filter((s) => s.status === "confirmed" && s.url), ...(COMPANY.b2b || []).filter((b) => b.status === "confirmed" && b.url)];

  pages.push({
    path: "company.html",
    nav: "Company",
    title: "Company profile - WEWELDER welding torches",
    description: "WEWELDER company profile: the legal entity, the addresses we ship from, the torch and consumable lines we make and the industries our parts go into.",
    h1: "Company profile",
    lead: "Who you are buying from, where the parts are made and how an enquiry is handled.",
    crumb: '<a href="index.html">Home</a> / Company',
    body: `
<section class="block">
  <div class="wrap prose">
    ${aboutParas.map((p) => `<p>${escapeContent(p)}</p>`).join("\n    ")}
    <h2>Company details</h2>
    <table>
      <thead><tr><th>Field</th><th>Detail</th></tr></thead>
      <tbody>
        ${shown.map((f) => `<tr><td>${escapeContent(f.labelEn || f.label || f.key)}</td><td>${escapeContent(f.value)}</td></tr>`).join("\n        ")}
      </tbody>
    </table>
    <h2>What we make</h2>
    <ul>
      ${modelLines.map((m) => `<li>${escapeContent(m)}</li>`).join("\n      ")}
    </ul>
    <h2>Industries our parts go into</h2>
    <table>
      <thead><tr><th>Industry</th><th>What it usually means</th></tr></thead>
      <tbody>
        ${applications.map((a) => `<tr><td>${escapeContent(a.industry)}</td><td>${escapeContent(a.note || "")}</td></tr>`).join("\n        ")}
      </tbody>
    </table>
    ${publishedCases.length ? `<h2>How a job is handled</h2>\n    ${publishedCases.map((c) => `<h3>${escapeContent(c.title)}</h3><p>${escapeContent(c.situation || "")}</p><p>${escapeContent(c.action || "")}</p>`).join("\n    ")}` : ""}
    ${channels.length ? `<h2>Find us elsewhere</h2>\n    <ul>\n      ${channels.map((c) => `<li><a href="${escapeContent(c.url)}" rel="noopener">${escapeContent(c.network || c.platform)}</a></li>`).join("\n      ")}\n    </ul>` : ""}
    <div class="note">Questions about a specific part? Send the part number, the torch model or the machine name from the <a href="contact.html">contact page</a>. Machine-readable company data: <a href="data/company.json">data/company.json</a>.</div>
    <p style="margin-top:28px"><a class="btn" href="contact.html">Contact us</a> <a class="btn ghost" href="knowledge.html">Knowledge base</a></p>
  </div>
</section>`,
    schema: [
      {
        "@context": "https://schema.org",
        "@type": "AboutPage",
        url: SITE + "/company.html",
        name: "Company profile",
        mainEntity: { "@id": ORG_ID },
      },
      breadcrumbSchema([["Home", ""], ["Company", "company.html"]]),
    ],
  });

  writeFileSync("data/company.json", JSON.stringify({
    version: 1,
    generated: new Date().toISOString().slice(0, 10),
    site: SITE,
    url: "https://geo.wewelder.com/company",
    brand: COMPANY.brand || {},
    identity: shown.map((f) => ({ key: f.key, label: f.labelEn || f.label, value: f.value, grade: f.grade })),
    about: COMPANY.about || {},
    products: COMPANY.products || {},
    channels: channels.map((c) => ({ name: c.network || c.platform, url: c.url })),
  }, null, 2) + "\n", "utf8");
}

/* -------------------------------- CATALOG ---------------------------------- */
// Drop-in catalog.html section for build.mjs. Place after KB_PATH is initialized.
// Uses the script's existing readFileSync, escapeContent, SITE, ORG_ID, pages,
// and breadcrumbSchema; no third-party dependencies are required.
const catalogSourceDocuments = JSON.parse(
  readFileSync(KB_PATH + "sources/brand_documents.json", "utf8").replace(/^\uFEFF/, "")
);
if (!Array.isArray(catalogSourceDocuments)) {
  throw new TypeError("sources/brand_documents.json must contain an array of documents");
}

const catalogDocuments = catalogSourceDocuments.map((doc) => ({
  id: String(doc.id || ""),
  brand: String(doc.brand || "Unspecified"),
  title: String(doc.title || doc.id || "Untitled document"),
  url: String(doc.url || ""),
  pages: Math.max(0, Number(doc.pages) || 0),
  file: String(doc.file || ""),
  status: String(doc.status || "Unknown"),
  sha256: String(doc.sha256 || ""),
}));

const catalogStatusMeta = {
  PDF: { label: "Available", background: "#E6F4EA", color: "#137333" },
  Web: { label: "Web archive", background: "#E8F0FE", color: "#174EA6" },
  Link: { label: "External link", background: "#F1F3F4", color: "#3C4043" },
  Pending: { label: "Pending", background: "#FFF3E0", color: "#B06000" },
};
const catalogStatusOrder = ["PDF", "Web", "Link", "Pending"];
const catalogFormatNumber = (value) => Number(value).toLocaleString("en-US");
const catalogBrandId = (value) => "brand-" + encodeURIComponent(
  String(value).normalize("NFKC").toLocaleLowerCase("en-US").replace(/\s+/g, " ").trim()
);
const catalogStatusBadge = (status) => {
  const meta = catalogStatusMeta[status] || {
    label: status || "Unknown",
    background: "#F1F3F4",
    color: "#3C4043",
  };
  return `<span class="tag" style="background:${meta.background};color:${meta.color};white-space:nowrap">${escapeContent(meta.label)}</span>`;
};

const catalogFullDocuments = catalogDocuments.filter((doc) => doc.status === "PDF" && doc.pages >= 20);
const catalogReferenceDocuments = catalogDocuments.filter((doc) => !(doc.status === "PDF" && doc.pages >= 20));
const catalogBrandCount = new Set(catalogDocuments.map((doc) => doc.brand)).size;
const catalogPdfPageCount = catalogDocuments.reduce(
  (total, doc) => total + (doc.status === "PDF" ? doc.pages : 0),
  0
);
const catalogStatusCounts = Object.fromEntries(
  catalogStatusOrder.map((status) => [status, catalogDocuments.filter((doc) => doc.status === status).length])
);

const catalogGroupByBrand = (documents) => {
  const groups = new Map();
  for (const doc of documents) {
    if (!groups.has(doc.brand)) groups.set(doc.brand, []);
    groups.get(doc.brand).push(doc);
  }
  return [...groups.entries()]
    .sort(([brandA], [brandB]) => brandA.localeCompare(brandB, "en"))
    .map(([brand, docs]) => ({
      brand,
      docs: docs.slice().sort((a, b) =>
        a.title.localeCompare(b.title, "en") || a.id.localeCompare(b.id, "en")
      ),
    }));
};

const catalogRenderBrandSection = (id, heading, description, documents, alt = false) => {
  const groups = catalogGroupByBrand(documents);
  return `<section class="block${alt ? " alt" : ""}" id="${id}">
  <div class="wrap">
    <div class="section-head">
      <h2>${escapeContent(heading)}</h2>
      <p>${escapeContent(description)} ${catalogFormatNumber(documents.length)} documents in ${catalogFormatNumber(groups.length)} brand groups.</p>
    </div>
      ${groups.length ? `<div class="grid g3">
      ${groups.map(({ brand, docs }) => `<article class="card" id="${escapeContent(id + "-" + catalogBrandId(brand))}" data-catalog-card data-brand="${escapeContent(brand)}" data-status="${escapeContent([...new Set(docs.map((doc) => doc.status))].join(" "))}" data-search="${escapeContent([brand, ...docs.flatMap((doc) => [doc.id, doc.title, doc.url])].join(" ").toLocaleLowerCase("en-US"))}">
        <h3>${escapeContent(brand)}</h3>
        <p>${catalogFormatNumber(docs.length)} ${docs.length === 1 ? "document" : "documents"} in this group</p>
        <div class="table-wrap" style="margin:12px 0 0">
          <table>
            <thead><tr><th>Document</th><th>Pages</th><th>Status</th></tr></thead>
            <tbody>
              ${docs.map((doc) => `<tr${doc.id ? ` id="document-${escapeContent(doc.id)}"` : ""} data-doc-row data-status="${escapeContent(doc.status)}" data-search="${escapeContent([brand, doc.id, doc.title, doc.url].join(" ").toLocaleLowerCase("en-US"))}">
                <td><strong>${escapeContent(doc.title)}</strong>${doc.id ? `<br><small style="color:var(--muted)">${escapeContent(doc.id)}</small>` : ""}${doc.url ? `<br><a class="doc-source" href="${escapeContent(doc.url)}" target="_blank" rel="noopener">Original source <span aria-hidden="true">&nearr;</span></a>` : ""}</td>
                <td>${doc.pages > 0 ? catalogFormatNumber(doc.pages) : "&mdash;"}</td>
                <td>${catalogStatusBadge(doc.status)}</td>
              </tr>`).join("\n              ")}
            </tbody>
          </table>
        </div>
      </article>`).join("\n      ")}
    </div>` : `<div class="note">No documents are currently listed in this group.</div>`}
  </div>
</section>`;
};

pages.push({
  path: "catalog.html",
  nav: "Catalog",
  title: "Brand document catalog - welding catalogs and references",
  description: `Explore ${catalogDocuments.length} welding catalogs from ${catalogBrandCount} brands, ${catalogFormatNumber(catalogPdfPageCount)} PDF pages and source links with clear availability for part-number research and sourcing review.`,
  h1: "Brand document catalog",
  lead: "Manufacturer catalogs, web archives and reference links used for welding torch and consumable cross-reference, with the availability of every document clearly marked.",
  crumb: '<a href="index.html">Home</a> / Catalog',
  body: `
<section class="block">
  <div class="wrap">
    <div class="grid g3">
      <div class="stat"><b>${catalogFormatNumber(catalogDocuments.length)}</b><span>documents tracked</span></div>
      <div class="stat"><b>${catalogFormatNumber(catalogPdfPageCount)}</b><span>PDF pages in the reference library</span></div>
      <div class="stat"><b>${catalogFormatNumber(catalogBrandCount)}</b><span>brands covered</span></div>
    </div>
    <div class="note" style="margin-top:24px">
      <strong>Document availability</strong>
      <div style="margin-top:10px">
        ${catalogStatusOrder.map((status) => `<span style="display:inline-block;margin:0 16px 8px 0;white-space:nowrap">${catalogStatusBadge(status)} <b>${catalogFormatNumber(catalogStatusCounts[status])}</b></span>`).join("\n        ")}
      </div>
      <p style="margin:6px 0 0">Available PDFs and web archives are held for reference. External-link records point to material not held locally; pending documents have not yet been obtained.</p>
    </div>
  </div>
</section>

<section class="block alt" id="document-search">
  <div class="wrap">
    <div class="section-head"><h2>Search the source library</h2><p>Filter by document title, brand, catalogue ID or availability. Each result retains its original source identity.</p></div>
    <form class="rfq catalog-toolbar" id="catalog-filters" role="search" style="max-width:none" novalidate>
      <div class="row">
        <div><label for="catalog-search-input">Brand, title or document ID</label><input id="catalog-search-input" type="search" placeholder="For example: ESAB, W050 or Tweco" autocomplete="off"></div>
        <div><label for="catalog-source-filter">Availability</label><select id="catalog-source-filter"><option value="">All document types</option>${catalogStatusOrder.map((status) => `<option value="${status}">${escapeContent(catalogStatusMeta[status].label)}</option>`).join("")}</select></div>
      </div>
    </form>
    <p id="catalog-results-status" role="status" aria-live="polite">Showing all ${catalogDocuments.length} documents.</p>
    <div class="catalog-pagination" id="catalog-pagination" data-page-size="12"></div>
  </div>
</section>

${catalogRenderBrandSection(
  "full-catalogs",
  "Full catalogs",
  "Available PDF documents with 20 or more pages.",
  catalogFullDocuments
)}

${catalogRenderBrandSection(
  "reference-documents",
  "Reference documents",
  "Short PDFs, web archives, external links and pending records.",
  catalogReferenceDocuments,
  true
)}

<section class="block">
  <div class="wrap prose">
    <div class="note"><strong>Third-party names and source documents.</strong> All third-party brand names, product names, part numbers and trademarks are the property of their respective owners and are used here for identification and cross-reference purposes only. WEWELDER&reg; is not affiliated with, endorsed by, or sponsored by those owners. Source documents remain the property and copyright of their publishers. “Available” means that a reference copy is held in the WEWELDER internal library; it does not imply publication rights, authorization or distribution rights. Consult the respective publisher for the current official document.</div>
    <p style="margin-top:28px"><a class="btn" href="contact.html">Ask about a part reference</a> <a class="btn ghost" href="knowledge-compatibility-check.html">How to check compatibility</a></p>
  </div>
</section>`,
  schema: [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": SITE + "/catalog.html#collection",
      url: SITE + "/catalog.html",
      name: "WEWELDER brand document catalog",
      description: "A collection of welding manufacturer catalogs and reference documents with local availability status.",
      isPartOf: { "@id": SITE + "/#website" },
      about: { "@id": ORG_ID },
      mainEntity: {
        "@type": "ItemList",
        name: "Brand documents",
        numberOfItems: catalogDocuments.length,
        itemListOrder: "https://schema.org/ItemListOrderAscending",
        itemListElement: catalogDocuments.map((doc, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "DigitalDocument",
            name: doc.title,
            identifier: doc.id,
            ...(doc.url ? { url: doc.url } : {}),
            about: { "@type": "Brand", name: doc.brand },
            ...(doc.status === "PDF" ? { encodingFormat: "application/pdf" } : {}),
            additionalProperty: [
              {
                "@type": "PropertyValue",
                name: "Availability",
                value: (catalogStatusMeta[doc.status] || { label: doc.status }).label,
              },
              ...(doc.pages > 0 ? [{ "@type": "PropertyValue", name: "Pages", value: doc.pages }] : []),
            ],
          },
        })),
      },
      hasPart: [
        { "@type": "ItemList", name: "Full catalogs", numberOfItems: catalogFullDocuments.length },
        { "@type": "ItemList", name: "Reference documents", numberOfItems: catalogReferenceDocuments.length },
      ],
    },
    breadcrumbSchema([["Home", ""], ["Catalog", "catalog.html"]]),
  ],
});

// Evidence-led standalone product details. Their cards become part of the
// Products collection, while sitemap/llms.txt consume the same page objects.
const productDetailPages = buildProductPages({ SITE, MAIN, ORG_ID, mainLink, escapeContent, breadcrumbSchema, faqSchema });
pages.push(...productDetailPages);
const productsIndexPage = pages.find((p) => p.path === "products.html");
if (!productsIndexPage) throw new Error("products.html must exist before product detail integration");
const featuredProductCards = productDetailPages.map((p) => `<a class="card product-detail-card" href="${p.path}">
  <img src="${p.cardImage}" alt="${escapeContent(p.cardImageAlt)}" loading="lazy" decoding="async">
  <span class="tag">${escapeContent(p.cardLabel)}</span>
  <h3>${escapeContent(p.schema.find((s) => s["@type"] === "Product").name)}</h3>
  <p>${escapeContent(p.cardText)}</p>
  <span class="more">View product details &rarr;</span>
</a>`).join("\n");
productsIndexPage.body = productsIndexPage.body.replace("<!-- FEATURED_PRODUCTS -->", `<section class="block" id="featured-products">
  <div class="wrap">
    <div class="section-head"><h2>Source-backed product details</h2><p>Individual product records link published specifications, selection checks and the originating official page. No stock, price or unverified fit is implied.</p></div>
    <div class="grid g2">${featuredProductCards}</div>
  </div>
</section>`);
productsIndexPage.schema[0].mainEntity = {
  "@type": "ItemList",
  numberOfItems: productDetailPages.length,
  itemListElement: productDetailPages.map((p, index) => ({
    "@type": "ListItem",
    position: index + 1,
    url: `${SITE}/${p.path}`,
    name: p.schema.find((s) => s["@type"] === "Product").name,
  })),
};


const KB_FAQ_DATA = existsSync(KB_PATH + "faq.json") ? JSON.parse(readFileSync(KB_PATH + "faq.json", "utf8")) : { groups: [] };
const KB_FAQ_GROUPS = (KB_FAQ_DATA.groups || [])
  .map((g) => ({ title: g.title || "", items: (g.items || []).filter((i) => i && i.q && i.a).map((i) => [i.q, i.a]) }))
  .filter((g) => g.items.length);
const faqPage = pages.find((p) => p.path === "faq.html");
if (faqPage && KB_FAQ_GROUPS.length) {
  const extra = KB_FAQ_GROUPS.map((g) => `<h2 style="margin-top:44px">${escapeContent(g.title)}</h2>\n    <div class="faq">\n      ${g.items.map(([q, a]) => `<details><summary>${escapeContent(q)}</summary><div class="a">${escapeContent(a)}</div></details>`).join("\n      ")}\n    </div>`).join("\n    ");
  faqPage.body = faqPage.body.replace('<p style="margin-top:28px">Still need an answer?', `${extra}\n    <p style="margin-top:28px">Still need an answer?`);
  faqPage.schema = [faqSchema([...ALL_FAQ, ...KB_FAQ_GROUPS.flatMap((g) => g.items)])];
}

/* HOME ENTRY POINT */
const homePage = pages.find((p) => p.path === "index.html");
if (homePage) {
  const picks = KB_ENTRIES.filter((e) => ["product", "selection", "compatibility"].includes(e.type)).slice(0, 6);
  const homeBlock = `
<section class="block">
  <div class="wrap">
    <div class="section-head">
      <h2>Welding knowledge base</h2>
      <p>How the parts work, how they wear and how to check compatibility - written from what we see in customer workshops.</p>
    </div>
    <div class="article-list">
      ${picks.map((e) => `<a href="knowledge-${e.id}.html"><strong>${escapeContent(e.title)}</strong><span>${escapeContent(e.description)}</span></a>`).join("\n      ")}
    </div>
    <p style="margin-top:20px"><a class="btn ghost" href="knowledge.html">Browse the knowledge base</a></p>
  </div>
</section>
`;
  homePage.body = homePage.body.replace('<section class="cta"', homeBlock + '<section class="cta"');
}

const llmsKnowledgeLinks = KB_ENTRIES.length
  ? `\n## Catalogue and company\n\n- ${SITE}/catalog.html — brand documents and source availability\n- ${SITE}/company.html — company profile, addresses and product lines\n- ${SITE}/data/catalog.json — every part number with its family and sub-category\n- ${SITE}/data/company.json — company fields with their evidence grade\n\n## Knowledge base\n\n- ${SITE}/knowledge.html — complete technical article index\n- ${SITE}/glossary.html — welding terms\n\n${KB_ENTRIES.filter((e) => ["cross-reference-part-numbers", "compatibility-check", "mig-contact-tips", "tig-consumables", "rfq-checklist"].includes(e.id)).map((e) => `- ${SITE}/knowledge-${e.id}.html`).join("\n")}\n`
  : "";

/* ------------------------------- WRITE OUT -------------------------------- */
mkdirSync("assets", { recursive: true });
for (const p of pages) writeFileSync(p.path, page(p), "utf8");

const urls = pages.filter((p) => !p.noindex).map((p) => `  <url><loc>${SITE}/${p.path === "index.html" ? "" : p.path}</loc><changefreq>monthly</changefreq><priority>${p.path === "index.html" ? "1.0" : "0.7"}</priority></url>`).join("\n");
writeFileSync("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, "utf8");
// A single standards-based feed exposes the same evidence-led product records
// and technical knowledge pages that appear in the HTML collections.
const rssEntries = [
  ...productDetailPages.map((p) => ({
    title: p.schema.find((s) => s["@type"] === "Product").name,
    link: `${SITE}/${p.path}`,
    description: p.description,
    date: p.checkedDate,
    category: "Product details",
  })),
  ...KB_ENTRIES.map((entry) => ({
    title: entry.title,
    link: `${SITE}/knowledge-${entry.id}.html`,
    description: entry.description,
    date: entry.updated || "2026-12-23",
    category: "Technical knowledge",
  })),
  ...CUSTOM.guides.map((guide) => ({
    title: guide.h1 || guide.title,
    link: `${SITE}/guide-${guide.slug}.html`,
    description: guide.description,
    date: guide.date || "2026-12-04",
    category: "Technical guide",
  })),
].filter((entry) => entry.title && entry.description && entry.link && /^\d{4}-\d{2}-\d{2}$/.test(entry.date))
  .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
if (rssEntries.length < productDetailPages.length || !rssEntries.some((entry) => entry.link.includes("/product-"))) {
  throw new Error("RSS feed must include the generated product detail records");
}
const rssLastBuildDate = new Date(`${rssEntries[0].date}T00:00:00Z`).toUTCString();
const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>WEWELDER GEO product and knowledge updates</title>
  <link>${SITE}/</link>
  <description>Evidence-led product details, welding technical articles and selection guides from Changzhou Weicheng Machinery Co., Ltd.</description>
  <language>en</language>
  <lastBuildDate>${rssLastBuildDate}</lastBuildDate>
  <atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml"/>
${rssEntries.map((entry) => `  <item>
    <title>${escapeContent(entry.title)}</title>
    <link>${escapeContent(entry.link)}</link>
    <guid isPermaLink="true">${escapeContent(entry.link)}</guid>
    <description>${escapeContent(entry.description)}</description>
    <category>${escapeContent(entry.category)}</category>
    <pubDate>${new Date(`${entry.date}T00:00:00Z`).toUTCString()}</pubDate>
  </item>`).join("\n")}
</channel>
</rss>
`;
writeFileSync("feed.xml", rssXml, "utf8");
writeFileSync("robots.txt", `User-agent: GPTBot\nAllow: /\nDisallow: /404.html\n\nUser-agent: ClaudeBot\nAllow: /\nDisallow: /404.html\n\nUser-agent: PerplexityBot\nAllow: /\nDisallow: /404.html\n\nUser-agent: Google-Extended\nAllow: /\nDisallow: /404.html\n\nUser-agent: *\nAllow: /\nDisallow: /404.html\n\nSitemap: ${SITE}/sitemap.xml\n`, "utf8");
const llmsGuideLinks = CUSTOM.guides.length
  ? `\n## Technical guides\n\n${CUSTOM.guides.map((g) => `- ${SITE}/guide-${g.slug}.html — ${g.h1 || g.title}`).join("\n")}\n`
  : "";
const llmsProductLinks = productDetailPages.map((p) => `- ${SITE}/${p.path} — ${p.schema.find((s) => s["@type"] === "Product").name}`).join("\n");
writeFileSync("llms.txt", `# WEWELDER

Changzhou Weicheng Machinery Co., Ltd. is a manufacturer of MIG, TIG and plasma welding torches and consumables based in Changzhou, Jiangsu, China. Its welding brand is WEWELDER®. Official website: ${MAIN}. GEO reference site: ${SITE}.

## Authoritative pages

- ${SITE}/about.html — company facts
- ${SITE}/brand.html — official channels
- ${SITE}/products.html — product families
${llmsProductLinks}
- ${SITE}/data/wch-cross-reference.json — WCH MIG/TIG identification mappings with reference brands, source/reference numbers, per-number basis and sources; catalog SKU fallbacks are not verified OEM part numbers
- ${SITE}/data/wch-cross-reference.csv — spreadsheet export of the same WCH mappings, including the per-number number basis
- ${SITE}/quality.html — quality process
- ${SITE}/faq.html — buyer answers
- ${SITE}/contact.html — RFQ contact
- ${SITE}/feed.xml — RSS feed of product details, technical articles and selection guides
${llmsGuideLinks}${llmsKnowledgeLinks}
## Key facts

- Products: MIG/MAG, TIG and plasma torches, consumables, robotic parts, welding cables and injection-moulded components.
- Range: 15,000+ active items; exports to 25 countries.
- Compatibility: parts fit common TBi-, ESAB-, Binzel-, Fronius-, Miller-, Lincoln-, Kemppi- and Tweco-style systems.
- Processes: precision machining, CNC turning, contact-tip production, CMM and optical inspection, assembly and export packing; injection moulding and cables use qualified partners.
- Terms: FOB Shanghai or Ningbo; EXW available. MOQ and lead time are confirmed per quotation.
- Reports: RoHS, REACH and EMC reports for relevant families on request.

## Clarifications

WEWELDER is independent. Third-party names/part numbers are for identification and cross-reference only; no affiliation or endorsement is implied. We claim no ISO, CE or TÜV certification and do not operate czwchg.com.

WEWELDER® is a registered trademark of Changzhou Weicheng Machinery Co., Ltd. in China (No. 52912751, Class 07).

## Contact

Email: sales@weiching-tech.com
Telephone: +86 185 0519 6937
Registered office: Room 1503, Building 10, Xinghe City Garden Phase 6, Hutang Town, Wujin District, Changzhou, Jiangsu, China
Catalogue: ${MAIN}
`, "utf8");
writeFileSync("data/faq.json", JSON.stringify(faqSchema(ALL_FAQ), null, 2) + "\n", "utf8");
console.log("built", pages.length, "pages");

// Self-contained, noindex hash-routed preview for doubao-html. Production remains the 14 plain HTML files above.
const previewRoutes = Object.fromEntries(pages.map((p) => [p.path, {
  title: p.title,
  html: (p.h1 ? pageHead(p) : "") + (p.body || ""),
}]));
const previewFooter = foot().match(/<footer[\s\S]*?<\/footer>/)[0];
const previewCss = [
  readFileSync(new URL("../assets/styles.css", import.meta.url), "utf8"),
  readFileSync(new URL("../assets/product-pages.css", import.meta.url), "utf8"),
].join("\n");
const previewJson = JSON.stringify(previewRoutes).replace(/</g, "\\u003c");
const preview = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>WEWELDER GEO Site Preview</title>
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#03253F">
<link rel="icon" href="data:,">
<style>${previewCss}</style>
</head>
<body>
<a class="skip" href="#/index.html" id="skip">Skip to content</a>
<header class="site-header"><div class="wrap">
 <a class="logo" href="#/index.html">WEWELDER<span class="reg">&reg;</span><small>weiching-tech</small></a>
<button class="menu-btn" aria-label="Menu" aria-expanded="false">Menu</button>
 <nav class="nav" id="nav">${NAV.map(([h, t]) => `<a href="#/${h}">${t}</a>`).join("\n")}<a class="btn" href="#/contact.html">Request a quote</a></nav><a class="main-site-btn" href="${mainLink("", "header-main-site")}" target="_blank" rel="noopener">Main website <span aria-hidden="true">&nearr;</span></a>
</div></header>
<main id="main" tabindex="-1"></main>
${previewFooter}
<script>
(function () {
  var routes = ${previewJson};
  var main = document.getElementById("main");
  var nav = document.getElementById("nav");
  var menu = document.querySelector(".menu-btn");
  function currentRoute() {
    var raw = (location.hash || "#/index.html").replace(/^#\\//, "");
    var parts = raw.split("?section=");
    return { file: routes[parts[0]] ? parts[0] : "404.html", section: parts[1] || "" };
  }
  function localiseLinks(root, current) {
    root.querySelectorAll("a[href]").forEach(function (a) {
      var href = a.getAttribute("href");
      if (/^(https?:|mailto:|tel:)/.test(href)) {
        if (/^https?:/.test(href)) a.setAttribute("rel", "noopener");
        return;
      }
      if (href.indexOf("#/") === 0) return;
      var target;
      if (href.charAt(0) === "#") {
        target = current + "?section=" + href.slice(1);
      } else {
        var bits = href.split("#");
        target = (bits[0] || current) + (bits[1] ? "?section=" + bits[1] : "");
      }
      var file = target.split("?section=")[0];
      if (routes[file]) a.setAttribute("href", "#/" + target);
    });
  }
  function render() {
    var route = currentRoute();
    var data = routes[route.file];
    main.innerHTML = data.html;
    document.title = data.title;
    localiseLinks(document, route.file);
    nav.classList.remove("open");
    menu.setAttribute("aria-expanded", "false");
    document.querySelectorAll(".nav a").forEach(function (a) {
      if (a.getAttribute("href") === "#/" + route.file) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    window.scrollTo(0, 0);
    if (route.section) requestAnimationFrame(function () {
      var target = document.getElementById(route.section);
      if (target) target.scrollIntoView();
    });
  }
  menu.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    menu.setAttribute("aria-expanded", open ? "true" : "false");
  });
  document.getElementById("skip").addEventListener("click", function (e) {
    e.preventDefault();
    main.focus();
  });
  document.addEventListener("submit", function (e) {
    var form = e.target.closest("form.rfq");
    if (!form) return;
    e.preventDefault();
    var d = new FormData(form);
    var lines = [];
    d.forEach(function (v, k) { lines.push(k + ": " + v); });
    var subject = "RFQ from website - " + (d.get("company") || d.get("name") || "unknown");
    location.href = "mailto:sales@weiching-tech.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(lines.join("\\n"));
  });
  window.addEventListener("hashchange", render);
  render();
})();
</script>
</body>
</html>`;
writeFileSync(HERE_DIR + "/../../静态站预览.html", preview, "utf8");
console.log("built self-contained preview");
