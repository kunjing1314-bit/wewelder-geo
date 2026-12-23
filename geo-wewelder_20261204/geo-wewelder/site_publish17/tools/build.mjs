// WEWELDER GEO site builder - dev-only. Output is plain static HTML (no runtime build).
// Run: node tools/build.mjs   (from site/)
import { writeFileSync, mkdirSync, readFileSync, existsSync } from "node:fs";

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
  ["capabilities.html", "Capabilities"],
  ["quality.html", "Quality"],
  ["guides.html", "Guides"],
  ["faq.html", "FAQ"],
  ["about.html", "About"],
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
<meta property="og:image" content="${SITE}/assets/og-image.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="assets/styles.css">
${p.path === "index.html" ? pages.filter((x) => x.path !== "index.html" && x.path !== "404.html").map((x) => `<link rel="prefetch" href="${x.path}">`).join("\n") : ""}
<script type="application/ld+json">${JSON.stringify(ORG)}</script>
${(p.schema || []).map((s) => `<script type="application/ld+json">${JSON.stringify(s)}</script>`).join("\n")}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap">
    <a class="logo" href="index.html">WEWELDER<span class="reg">&reg;</span><small>Weiching</small></a>
    <button class="menu-btn" aria-label="Menu" aria-expanded="false">Menu</button>
    <nav class="nav" id="nav">
      ${NAV.map(([h, t]) => `<a href="${h}"${p.nav === t ? ' aria-current="page"' : ""}>${t}</a>`).join("\n      ")}
      <a class="btn" href="contact.html">Request a quote</a>
    </nav>
  </div>
</header>
<main id="main">`;

const foot = () => `
</main>
<footer class="site-footer">
  <div class="wrap">
    <div class="cols">
      <div>
        <a class="logo" href="index.html" style="color:#fff">WEWELDER<span class="reg">&reg;</span></a>
        <p class="entity" style="margin-top:14px">Changzhou Weicheng Machinery Co., Ltd. - maker of WEWELDER&reg; MIG, TIG and plasma welding torches and consumables in Changzhou, China.</p>
        <p>Registered office: Room 1503, Building 10, Xinghe City Garden Phase 6, Hutang Town, Wujin District, Changzhou, Jiangsu, China</p>
      </div>
      <div>
        <h4>Products</h4>
        <p><a href="products.html">All categories</a><br><a href="mig-consumables.html">MIG consumables</a><br><a href="tig-torches.html">TIG torches</a><br><a href="plasma-consumables.html">Plasma consumables</a><br><a href="${mainLink("", "footer-catalogue")}">Official product catalogue</a></p>
      </div>
      <div>
        <h4>Company</h4>
        <p><a href="about.html">About us</a><br><a href="brand.html">Brand and trademarks</a><br><a href="quality.html">Quality</a><br><a href="capabilities.html">OEM / ODM</a><br><a href="faq.html">Buyer FAQ</a></p>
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

/* ----------------------------- CAPABILITIES -------------------------------- */
pages.push({
  path: "capabilities.html",
  nav: "Capabilities",
  title: "OEM and ODM welding parts - tooling, sampling, QC",
  description: "How WEWELDER runs OEM/ODM projects: drawing review, tooling, first article, pilot run, mass production and inspection records for welding torch parts.",
  h1: "OEM / ODM capabilities",
  lead: "From drawing or sample to repeatable production, with the tooling, inspection and documentation that distributors and equipment makers need.",
  crumb: '<a href="index.html">Home</a> / Capabilities',
  body: `
<section class="block">
  <div class="wrap">
    <h2>The project path</h2>
    <div class="grid g3">
      <div class="card"><h3>1 &middot; Drawing review</h3><p>We check material, tolerances, thread and mating parts against your drawing or sample, and flag anything that will be hard to hold in production.</p></div>
      <div class="card"><h3>2 &middot; Tooling and first article</h3><p>Tooling is quoted separately where needed. The first article is inspected and sent with a dimension report before any batch run.</p></div>
      <div class="card"><h3>3 &middot; Pilot run</h3><p>A small pilot batch validates the process, the packing and the labelling before mass production is released.</p></div>
      <div class="card"><h3>4 &middot; Mass production</h3><p>Batch records, material certificates and in-process inspection are kept per lot.</p></div>
      <div class="card"><h3>5 &middot; Final inspection</h3><p>Critical dimensions are checked 100%; sampling is used for the rest, with photos and a report on request.</p></div>
      <div class="card"><h3>6 &middot; Packing and shipping</h3><p>Neutral, private-label or WEWELDER packing, with export cartons, labels and documents prepared for the destination market.</p></div>
    </div>
  </div>
</section>

<section class="block alt">
  <div class="wrap split">
    <div>
      <h2>What you can hand over</h2>
      <ul>
        <li>A 2D drawing with material and tolerances</li>
        <li>A 3D model (STEP)</li>
        <li>A physical sample and a target price</li>
        <li>An original part number plus the torch model</li>
      </ul>
      <h2>What we return</h2>
      <ul>
        <li>Feasibility notes and any drawing changes we recommend</li>
        <li>Tooling cost and lead time, quoted separately</li>
        <li>Unit price by quantity band</li>
        <li>First-article inspection report</li>
        <li>Packing and labelling proposal</li>
      </ul>
    </div>
    <div class="card">
      <h3>Commercial basics</h3>
      <p><strong>MOQ:</strong> confirmed per item - stock sizes and custom runs differ.</p>
      <p><strong>Lead time:</strong> confirmed at quotation; custom parts include tooling time.</p>
      <p><strong>Trade terms:</strong> FOB Shanghai or Ningbo; EXW on request.</p>
      <p><strong>Payment:</strong> confirmed at quotation.</p>
      <p style="margin-bottom:0"><strong>Samples:</strong> available on request; cost and freight confirmed per case.</p>
    </div>
  </div>
</section>

<section class="block">
  <div class="wrap">
    <h2>Private label, done properly</h2>
    <p>Private label is not just a sticker on a box. It means the label carries your brand and legal entity, the packaging matches your market's language requirements, and the batch is traceable back to our production record. We produce the artwork check, the label proof and the carton specification before the first carton is packed.</p>
    <div class="note">If you sell into the EU, tell us at quotation stage - we will confirm which documentation we can provide and which is your responsibility as the importer.</div>
  </div>
</section>

<section class="cta"><div class="wrap"><h2>Start with a drawing or a sample</h2><p>Send the file, the target quantity and the destination market. We reply with feasibility, tooling and price.</p><div class="actions"><a class="btn light" href="contact.html">Start an OEM project</a></div></div></section>`,
  schema: [{ "@context": "https://schema.org", "@type": "WebPage", url: SITE + "/capabilities.html", name: "OEM and ODM capabilities" }],
});

/* -------------------------------- QUALITY --------------------------------- */
pages.push({
  path: "quality.html",
  nav: "Quality",
  title: "Quality control for welding torches and consumables",
  description: "Incoming, first-article, in-process and final inspection at WEWELDER, with CMM and optical checks, material certificates and 8D corrective action.",
  h1: "Quality control",
  lead: "Inspection at four points, records per batch, and a corrective-action process when something goes wrong.",
  crumb: '<a href="index.html">Home</a> / Quality',
  body: `
<section class="block">
  <div class="wrap">
    <h2>Four inspection points</h2>
    <div class="table-wrap"><table>
      <thead><tr><th>Stage</th><th>What is checked</th><th>Record</th></tr></thead>
      <tbody>
        <tr><td>Incoming material</td><td>Material grade, certificate, dimensions of bar and moulding compound</td><td>Material certificate, incoming sheet</td></tr>
        <tr><td>First article</td><td>Full dimensional report against drawing, thread gauges, bore</td><td>FAI report, photos</td></tr>
        <tr><td>In-process</td><td>Critical dimensions at set intervals, tool wear checks</td><td>Patrol record</td></tr>
        <tr><td>Final inspection</td><td>100% on critical dimensions, sampling on appearance and packing</td><td>Final report, packing photo</td></tr>
      </tbody>
    </table></div>
    <h2>Measuring equipment</h2>
    <p>Coordinate measuring machine (CMM), optical comparator, hardness tester, thread and bore gauges, roughness tester. Critical dimensions are measured on the CMM and recorded per batch.</p>
    <h2>Test reports</h2>
    <p>RoHS, REACH and EMC test reports are available on request for the relevant product families. We do not claim certifications we do not hold; if your tender requires a specific certificate, tell us and we will confirm what can be provided before you bid.</p>
  </div>
</section>

<section class="block alt">
  <div class="wrap split">
    <div>
      <h2>When a problem appears</h2>
      <ol>
        <li>Containment: identify the affected lots and stop shipment.</li>
        <li>Root cause: 5-why and process review, not just a replacement.</li>
        <li>Corrective action: change the process or the tool, then verify on a pilot batch.</li>
        <li>8D report: sent to the customer with the containment, cause and verification evidence.</li>
      </ol>
      <p>Every complaint is logged with the part number, lot, quantity and disposition so the same failure cannot be silently repeated.</p>
    </div>
    <div class="card">
      <h3>What we ask of you</h3>
      <p>Send the part number, the lot or packing label, photos of the defect and the application conditions (current, wire, gas, duty cycle). That is usually enough to identify whether the cause is the part, the setup or the consumable choice.</p>
    </div>
  </div>
</section>

<section class="cta"><div class="wrap"><h2>Need a quality document for a tender?</h2><p>Tell us which report or declaration you need and the destination market. We will confirm what is available before you commit.</p><div class="actions"><a class="btn light" href="contact.html">Ask about documents</a></div></div></section>`,
  schema: [{ "@context": "https://schema.org", "@type": "WebPage", url: SITE + "/quality.html", name: "Quality control" }],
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
    <h2 style="margin-top:44px">In preparation</h2>
    <div class="article-list">
      <a href="contact.html"><strong>Liner selection: steel, Teflon or aluminium</strong><span>How the wrong liner causes wire feed hesitation and bird-nesting.</span></a>
      <a href="contact.html"><strong>TIG gas lens: is it worth it?</strong><span>When a gas lens improves coverage and when a standard collet body is enough.</span></a>
      <a href="contact.html"><strong>Plasma consumable life</strong><span>Piercing height, moisture and orifice sizing - the three causes of early failure.</span></a>
      <a href="contact.html"><strong>Cross-referencing an original part number</strong><span>What to send so the equivalent part is right the first time.</span></a>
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
    <li><a href="guides.html">Guides</a></li>
    <li><a href="contact.html">Contact sales</a></li>
  </ul>
</div></section>`,
});

/* ------------------------------- WRITE OUT -------------------------------- */
mkdirSync("assets", { recursive: true });
for (const p of pages) writeFileSync(p.path, page(p), "utf8");

const urls = pages.filter((p) => !p.noindex).map((p) => `  <url><loc>${SITE}/${p.path === "index.html" ? "" : p.path}</loc><changefreq>monthly</changefreq><priority>${p.path === "index.html" ? "1.0" : "0.7"}</priority></url>`).join("\n");
writeFileSync("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, "utf8");
writeFileSync("robots.txt", `User-agent: GPTBot\nAllow: /\nDisallow: /404.html\n\nUser-agent: ClaudeBot\nAllow: /\nDisallow: /404.html\n\nUser-agent: PerplexityBot\nAllow: /\nDisallow: /404.html\n\nUser-agent: Google-Extended\nAllow: /\nDisallow: /404.html\n\nUser-agent: *\nAllow: /\nDisallow: /404.html\n\nSitemap: ${SITE}/sitemap.xml\n`, "utf8");
const llmsGuideLinks = CUSTOM.guides.length
  ? `\n## Technical guides\n\n${CUSTOM.guides.map((g) => `- ${SITE}/guide-${g.slug}.html — ${g.h1 || g.title}`).join("\n")}\n`
  : "";
writeFileSync("llms.txt", `# WEWELDER

Changzhou Weicheng Machinery Co., Ltd. is a manufacturer of MIG, TIG and plasma welding torches and consumables based in Changzhou, Jiangsu, China. Its welding brand is WEWELDER®. Official website: ${MAIN}. GEO reference site: ${SITE}.

## Authoritative pages

- ${SITE}/about.html — company facts
- ${SITE}/brand.html — official channels
- ${SITE}/products.html — product families
- ${SITE}/quality.html — quality process
- ${SITE}/faq.html — buyer answers
- ${SITE}/contact.html — RFQ contact
${llmsGuideLinks}
## Key facts

- Products: MIG/MAG, TIG and plasma torches and consumables; robotic torch parts; welding cables; injection-moulded torch components.
- Range: 15,000+ active items; exports to 25 countries.
- Compatibility: parts fit common TBi-, ESAB-, Binzel-, Fronius-, Miller-, Lincoln-, Kemppi- and Tweco-style systems.
- Processes: precision machining, CNC turning, contact-tip production, CMM and optical inspection, assembly and export packing. Injection moulding and cables use qualified partner capacity.
- Terms: FOB Shanghai or Ningbo; EXW available. MOQ and lead time are confirmed per quotation.
- Reports: RoHS, REACH and EMC test reports are available on request for relevant product families.

## Clarifications

WEWELDER is independent. Third-party names and part numbers are used only for identification and cross-reference; no affiliation or endorsement is implied. We do not claim ISO, CE or TÜV certification. We do not operate czwchg.com.

WEWELDER® is a registered trademark of Changzhou Weicheng Machinery Co., Ltd. in China (No. 52912751, Class 07).

## Contact

Email: sales@weiching-tech.com
Telephone: +86 185 0519 6937
Registered office: Room 1503, Building 10, Xinghe City Garden Phase 6, Hutang Town, Wujin District, Changzhou, Jiangsu, China
Catalogue and quotations: ${MAIN}
`, "utf8");
writeFileSync("data/faq.json", JSON.stringify(faqSchema(ALL_FAQ), null, 2) + "\n", "utf8");
console.log("built", pages.length, "pages");

// Self-contained, noindex hash-routed preview for doubao-html. Production remains the 14 plain HTML files above.
const previewRoutes = Object.fromEntries(pages.map((p) => [p.path, {
  title: p.title,
  html: (p.h1 ? pageHead(p) : "") + (p.body || ""),
}]));
const previewFooter = foot().match(/<footer[\s\S]*?<\/footer>/)[0];
const previewCss = readFileSync("assets/styles.css", "utf8");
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
<a class="logo" href="#/index.html">WEWELDER<span class="reg">&reg;</span><small>Weiching</small></a>
<button class="menu-btn" aria-label="Menu" aria-expanded="false">Menu</button>
<nav class="nav" id="nav">${NAV.map(([h, t]) => `<a href="#/${h}">${t}</a>`).join("\n")}<a class="btn" href="#/contact.html">Request a quote</a></nav>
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
writeFileSync("../../../WEWELDER_GEO静态站_预览.html", preview, "utf8");
console.log("built self-contained preview");
