/**
 * publish_dist.mjs - assemble the deployable folder in ../dist from the
 * built site. Run after: build.mjs -> check.mjs -> clean_urls.mjs -> check.mjs.
 *
 * Only publishable files are copied: html pages, assets, data,
 * _headers, robots.txt, sitemap.xml and llms.txt. Tools, sources,
 * notes, the functions folder and wrangler state stay out of the
 * upload (a deployment that contains functions/ but no built worker
 * bundle answers every request with a 500).
 */
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SITE = path.resolve(HERE, "..");
const DIST = path.resolve(SITE, "../dist");

if (existsSync(DIST)) rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });

const FILES = ["_headers", "_redirects", "robots.txt", "sitemap.xml", "llms.txt", "feed.xml"];
const DIRS = ["assets", "data"];
const SKIP_DIRS = new Set(["functions", ".wrangler", "tools", "node_modules", "kb"]);

let copied = 0;
for (const f of readdirSync(SITE)) {
  const src = path.join(SITE, f);
  if (statSync(src).isDirectory()) continue;
  if (f.endsWith(".html") || FILES.includes(f)) {
    cpSync(src, path.join(DIST, f));
    copied++;
  }
}
for (const d of DIRS) {
  const src = path.join(SITE, d);
  if (!SKIP_DIRS.has(d) && existsSync(src)) {
    cpSync(src, path.join(DIST, d), { recursive: true });
    copied++;
  }
}

/* verify every sitemap url has a file behind it */
const sitemap = readFileSync(path.join(DIST, "sitemap.xml"), "utf8");
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const missing = [];
for (const loc of locs) {
  const p = new URL(loc).pathname;
  const file = p === "/" ? "index.html" : p.endsWith("/") ? "index.html" : p.endsWith(".html") ? p.slice(1) : p.slice(1) + ".html";
  if (!existsSync(path.join(DIST, file))) missing.push([loc, file]);
}

const html = readdirSync(DIST).filter((f) => f.endsWith(".html"));
writeFileSync(path.join(SITE, "../dist-report.txt"),
  `dist built ${new Date().toISOString()}\nhtml pages: ${html.length}\nsitemap urls: ${locs.length}\n` +
  `missing html for sitemap url: ${missing.length}\n` + missing.map((m) => `${m[0]} -> ${m[1]}`).join("\n") + "\n", "utf8");

if (missing.length) {
  console.log(`FAIL ${missing.length} sitemap url(s) without a file`);
  for (const m of missing) console.log(`  ${m[0]} -> ${m[1]}`);
  process.exit(1);
}
console.log(`dist OK: ${html.length} html pages, ${locs.length} sitemap urls, ${copied} files/dirs copied -> ${DIST}`);
